// Small client for the Estúdio local server.
export interface WorkspaceInfo {
  workspaceDir: string;
  exists: boolean;
  files: { name: string; size: number; modifiedAt: string }[];
}

async function json<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || `HTTP ${res.status}`);
  return data as T;
}

export const post = <T = unknown>(url: string, body: unknown) =>
  fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => json<T>(r));

export const getWorkspace = () => fetch('/api/workspace').then((r) => json<WorkspaceInfo>(r));
export const setWorkspace = (dir: string) => post<WorkspaceInfo>('/api/workspace', { workspaceDir: dir });
export const saveFile = (file: string, html: string) => post<{ ok: boolean; savedAt: string }>('/api/save', { file, html });

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

/** Uploads into <workspace>/.estudio/uploads and returns a src relative to the page. */
export async function uploadImage(file: File): Promise<string> {
  const dataUrl = await readAsDataUrl(file);
  const r = await post<{ src: string }>('/api/upload-image', { dataUrl });
  return r.src;
}

/** Diagnostic line → data/client.log on the local server. Never throws. */
export function diag(event: string, data: Record<string, unknown> = {}) {
  try {
    const body = JSON.stringify({ src: 'editor', event, ...data });
    if (!navigator.sendBeacon?.('/api/client-log', new Blob([body], { type: 'application/json' })))
      fetch('/api/client-log', { method: 'POST', body, keepalive: true }).catch(() => {});
  } catch {}
}

export interface VideoReady {
  /** path relative to the page, without extension (base.mp4, base-m.mp4, base.jpg, base-m.jpg) */
  base: string;
  /** seconds */
  duration: number;
}

/**
 * Sends a video to <workspace>/.estudio/uploads and waits for the local ffmpeg conversion.
 * onStep: ('upload' | 'convert', 0–1). No AI involved.
 */
export function uploadVideo(file: File, onStep: (phase: 'upload' | 'convert', p: number) => void): Promise<VideoReady> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload-video');
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
    xhr.setRequestHeader('X-Filename', encodeURIComponent(file.name));
    xhr.upload.onprogress = (e) => e.lengthComputable && onStep('upload', e.loaded / e.total);
    xhr.onerror = () => reject(new Error('Falhou o envio do vídeo.'));
    xhr.onload = () => {
      let data: { job?: string; error?: string } = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status !== 200 || !data.job) return reject(new Error(data.error || `HTTP ${xhr.status}`));
      onStep('convert', 0);
      const poll = () =>
        fetch(`/api/video-job?id=${encodeURIComponent(data.job!)}`)
          .then((r) => json<{ state: string; progress: number; error: string; base: string; duration: number }>(r))
          .then((j) => {
            if (j.state === 'done') return resolve({ base: j.base, duration: j.duration || 0 });
            if (j.state === 'error') return reject(new Error(j.error || 'Não consegui preparar o vídeo.'));
            onStep('convert', j.progress || 0);
            setTimeout(poll, 600);
          }, reject);
      poll();
    };
    xhr.send(file);
  });
}
