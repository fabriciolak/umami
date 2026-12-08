// Entry for the published page: inlined into the saved HTML as <script data-esfx-runtime>.
// Does nothing inside the Estúdio editor (the canvas drives motion there).
import { createFx, type Fx } from './runtime';

declare global {
  interface Window {
    StudioFX?: Fx;
    __esCanvas?: boolean;
  }
}

if (!window.StudioFX) {
  const fx = createFx();
  window.StudioFX = fx;
  const boot = () => {
    if (!window.__esCanvas) fx.start();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
}
