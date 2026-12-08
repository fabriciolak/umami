// Rotas dos workspaces e da IA do onboarding (identidade visual e construção por seção).
import fs from 'node:fs';
import path from 'node:path';
import { availableEngines, defaultEngine, extractHtml, extractJson, runAI } from './ai.mjs';
import { loadSkills, skillsFor, skillsText } from './skills.mjs';
import { RECURSOS_BACK, recursosValidos, TIPOS } from './workspaces.mjs';

export const TIPOS_SECAO = [
  'cabecalho', 'abertura', 'apresentacao', 'sobre', 'recursos', 'vitrine', 'como-funciona', 'numeros', 'trabalhos',
  'galeria', 'lista', 'depoimentos', 'prova', 'precos', 'perguntas', 'contato', 'chamada', 'rodape',
];

const HEX = /^#[0-9a-f]{6}$/i;
const str = (v, max = 300) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const list = (v, max = 6, len = 120) => (Array.isArray(v) ? v.map((x) => str(x, len)).filter(Boolean).slice(0, max) : []);

/** Garante o formato da direção, completando com o rascunho local onde a IA falhou. */
export function normalizeDirecao(d, base = {}) {
  const b = base || {};
  const cor = (k) => (HEX.test(d?.cores?.[k]) ? d.cores[k] : b.cores?.[k] || '#777777');
  const ids = new Set();
  const secoes = (Array.isArray(d?.secoes) && d.secoes.length ? d.secoes : b.secoes || []).slice(0, 12).map((s, i) => {
    const tipo = TIPOS_SECAO.includes(s?.tipo) ? s.tipo : 'apresentacao';
    let id = str(s?.id || tipo, 30).toLowerCase().replace(/[^a-z0-9-]+/g, '-') || `secao-${i + 1}`;
    while (ids.has(id)) id = `${id}-${i + 1}`;
    ids.add(id);
    return { id, tipo, titulo: str(s?.titulo, 140), mensagem: str(s?.mensagem, 280), forma: str(s?.forma, 280), efeito: str(s?.efeito, 120) };
  });
  return {
    conceito: str(d?.conceito || b.conceito, 160),
    tensao: str(d?.tensao || b.tensao, 160),
    palavras: list(d?.palavras, 4, 30).length ? list(d.palavras, 4, 30) : b.palavras || [],
    assinatura: str(d?.assinatura || b.assinatura, 240),
    fora: list(d?.fora, 4).length ? list(d.fora, 4) : b.fora || [],
    cores: {
      estrategia: ['contida', 'comprometida', 'paleta', 'banhada'].includes(d?.cores?.estrategia) ? d.cores.estrategia : b.cores?.estrategia || 'contida',
      fundo: cor('fundo'), superficie: cor('superficie'), texto: cor('texto'), apoio: cor('apoio'),
      destaque: cor('destaque'), sobreDestaque: cor('sobreDestaque'), linha: cor('linha'),
    },
    fontes: {
      titulo: str(d?.fontes?.titulo || b.fontes?.titulo || 'Hanken Grotesk', 40),
      texto: str(d?.fontes?.texto || b.fontes?.texto || 'Hanken Grotesk', 40),
      pesoTitulo: Number(d?.fontes?.pesoTitulo) || b.fontes?.pesoTitulo || 700,
      pesoTexto: Number(d?.fontes?.pesoTexto) || b.fontes?.pesoTexto || 400,
      titulos: d?.fontes?.titulos === 'abertos' ? 'abertos' : 'apertados',
    },
    forma: {
      raio: Math.max(0, Math.min(40, Number(d?.forma?.raio ?? b.forma?.raio ?? 6))),
      densidade: ['arejado', 'equilibrado', 'denso'].includes(d?.forma?.densidade) ? d.forma.densidade : b.forma?.densidade || 'arejado',
      escala: ['contida', 'media', 'dramatica'].includes(d?.forma?.escala) ? d.forma.escala : b.forma?.escala || 'media',
    },
    imagem: str(d?.imagem || b.imagem, 240),
    movimento: str(d?.movimento || b.movimento, 200),
    assets: (Array.isArray(d?.assets) ? d.assets : b.assets || []).slice(0, 4).map((a) => ({ tipo: str(a?.tipo, 30), oque: str(a?.oque, 160), onde: str(a?.onde, 60) })),
    marca: str(d?.marca || b.marca, 60),
    acao: { texto: str(d?.acao?.texto || b.acao?.texto || 'Fale com a gente', 50), destino: str(d?.acao?.destino || b.acao?.destino || '#contato', 200) },
    secoes,
  };
}

const FORMATO_DIRECAO = `{
 "conceito": "frase única que explica o site inteiro",
 "tensao": "a tensão do negócio e o lado escolhido",
 "palavras": ["até 4 palavras-chave"],
 "assinatura": "o elemento que será lembrado e onde aparece",
 "fora": ["3 coisas que o site não vai ter"],
 "cores": {"estrategia": "contida|comprometida|paleta|banhada", "fundo": "#hex", "superficie": "#hex", "texto": "#hex", "apoio": "#hex", "destaque": "#hex", "sobreDestaque": "#hex", "linha": "#hex"},
 "fontes": {"titulo": "família do Google Fonts", "texto": "família do Google Fonts", "pesoTitulo": 700, "pesoTexto": 400, "titulos": "apertados|abertos"},
 "forma": {"raio": 0, "densidade": "arejado|equilibrado|denso", "escala": "contida|media|dramatica"},
 "imagem": "tipo de imagem e tratamento",
 "movimento": "o movimento marcante e onde",
 "assets": [{"tipo": "foto|icone|3d|textura|ilustracao|motion", "oque": "o asset", "onde": "id da seção"}],
 "marca": "nome da marca",
 "acao": {"texto": "texto do botão principal", "destino": "link real informado ou #contato"},
 "secoes": [{"id": "curto-sem-espaco", "tipo": "${TIPOS_SECAO.join('|')}", "titulo": "título real da seção", "mensagem": "o que ela diz em uma frase", "forma": "como a seção é resolvida visualmente", "efeito": "movimento, se houver"}]
}`;

function briefingText(ws, briefing, orientacao, refs) {
  const b = briefing || {};
  const o = orientacao || {};
  const linhas = [
    `Tipo: ${ws.tipo}. Nome do workspace: ${ws.nome}.${ws.cliente ? ` Cliente: ${ws.cliente}.` : ''}`,
    `Descrição: ${str(b.descricao, 2000)}`,
    b.publico && `Público: ${str(b.publico, 300)}`,
    b.acao && `Ação principal: ${str(b.acao, 200)}`,
    b.palavras && `Como deve parecer: ${str(b.palavras, 200)}`,
    b.naoParecer && `Não quer parecer: ${str(b.naoParecer, 200)}`,
    b.contato && `Contato real: ${str(b.contato, 200)}`,
    b.material && `Material que já existe: ${str(b.material, 600)}`,
    '',
    'Orientação escolhida no onboarding:',
    ...Object.entries(o).map(([k, v]) => `- ${k}: ${str(v, 60)}`),
  ];
  if (refs?.length) linhas.push('', `Referências visuais anexadas (${refs.length}). O que a pessoa gostou em cada uma:`, ...refs.map((r, i) => `${i + 1}. ${r.nota || 'sem nota'}`));
  return linhas.filter((l) => l !== false && l !== undefined).join('\n');
}

function direcaoResumo(d) {
  return [
    `Conceito: ${d.conceito}`,
    `Assinatura: ${d.assinatura}`,
    `Fica de fora: ${d.fora.join('; ')}`,
    `Cores (${d.cores.estrategia}): use as variáveis do tema; destaque ${d.cores.destaque} sobre fundo ${d.cores.fundo}.`,
    `Fontes: títulos ${d.fontes.titulo} ${d.fontes.pesoTitulo}, ${d.fontes.titulos}; texto ${d.fontes.texto} ${d.fontes.pesoTexto}.`,
    `Forma: raio ${d.forma.raio}px, ${d.forma.densidade}, escala ${d.forma.escala}.`,
    `Imagem: ${d.imagem}`,
    `Movimento: ${d.movimento}`,
    `Marca: ${d.marca}. Ação principal: "${d.acao.texto}" → ${d.acao.destino}`,
    '',
    'Estrutura aprovada (na ordem):',
    ...d.secoes.map((s, i) => `${i + 1}. [${s.id}] ${s.tipo}: "${s.titulo}". ${s.mensagem}${s.forma ? ` Forma: ${s.forma}` : ''}${s.efeito ? ` Movimento: ${s.efeito}` : ''}`),
  ].join('\n');
}

/** Até 15 linhas: o que a IA do editor precisa saber para não destoar da identidade aprovada. */
export function designDna(ws) {
  const d = normalizeDirecao(ws.onboarding.direcao);
  const b = ws.onboarding.briefing || {};
  return [
    `# ${d.marca}`,
    b.descricao && `Negócio: ${str(b.descricao, 240)}`,
    b.publico && `Público: ${str(b.publico, 160)}`,
    ...direcaoResumo(d).split('\n').slice(0, 9),
    'Use sempre as variáveis do :root (--cor-*, --fonte-*, --raio, --respiro). Nada de cor ou fonte solta.',
  ]
    .filter((l) => l && !/: $/.test(l))
    .join('\n') + '\n';
}

export function createOnboarding({ workspaces, skillsDir, readBody, sendJson, sendFile, openDir }) {
  const ia = { engine: defaultEngine(), quality: process.env.ESTUDIO_QUALITY || 'good' };

  async function identidade(ws, body) {
    const skills = skillsFor(loadSkills(skillsDir), { etapa: 'identidade', tipo: ws.tipo });
    const refs = (ws.onboarding.referencias || []).slice(0, 4);
    const images = refs.map((r) => path.join(workspaces.dirOf(ws.id), 'referencias', r.file)).filter((f) => fs.existsSync(f));
    const ajuste = str(body.ajuste, 600);
    const atual = body.atual ? normalizeDirecao(body.atual, body.rascunho) : null;
    const prompt = [
      '# Briefing',
      briefingText(ws, body.briefing || ws.onboarding.briefing, body.orientacao || ws.onboarding.orientacao, refs),
      '',
      atual && ajuste ? `# Direção atual\n${JSON.stringify(atual)}\n\n# Pedido de ajuste\n${ajuste}\nMude só o que o pedido pede e devolva a direção inteira.` : '# Tarefa\nCrie a direção visual e a estrutura deste site.',
      '',
      `Responda SOMENTE com um JSON neste formato, em português do Brasil, textos curtos:\n${FORMATO_DIRECAO}`,
      'De 6 a 9 seções, começando por cabecalho e abertura e terminando em rodape. Cores em hex com contraste legível. Nada inventado como prova real.',
    ].join('\n');
    const r = await runAI({
      engine: ia.engine,
      quality: ia.quality,
      system: {
        fixo: `Você é diretor de arte de uma agência que cria sites sob medida. Decide a identidade visual e a estrutura de um site a partir do briefing, seguindo as regras abaixo.\n\n${skillsText(skills)}`,
      },
      prompt,
      images: atual ? [] : images, // no ajuste a leitura das referências já está na direção atual
      maxTokens: 4000,
    });
    const direcao = normalizeDirecao(extractJson(r.text), body.rascunho);
    workspaces.logUso(ws.id, { etapa: ajuste ? 'ajuste de identidade' : 'identidade', engine: ia.engine, ...r.usage });
    return { direcao, usage: r.usage };
  }

  async function secao(ws, body) {
    const d = normalizeDirecao(body.direcao);
    const s = d.secoes[Number(body.indice)];
    if (!s) throw new Error('Seção não encontrada.');
    const skills = skillsFor(loadSkills(skillsDir), { etapa: 'construcao', tipo: ws.tipo });
    const tag = s.tipo === 'cabecalho' ? 'header' : s.tipo === 'rodape' ? 'footer' : 'section';
    const prompt = [
      `Construa a seção ${Number(body.indice) + 1} de ${d.secoes.length}: [${s.id}] ${s.tipo}.`,
      `Título: ${s.titulo}`,
      `Mensagem: ${s.mensagem}`,
      s.forma && `Forma: ${s.forma}`,
      s.efeito && `Movimento: ${s.efeito}`,
      s.tipo === 'abertura' && 'Esta seção tem o único h1 da página.',
      ws.onboarding?.briefing?.contato && `Contato real: ${str(ws.onboarding.briefing.contato, 200)}`,
      ws.tipo === 'plataforma' && `API disponível (use fetch com JSON quando a seção tiver formulário ou lista): ${recursosValidos(ws.onboarding?.recursos).flatMap((r) => RECURSOS_BACK[r].rotas).join('; ')}`,
      '',
      `Responda SOMENTE com o HTML, começando por <${tag} class="s-${s.id}" id="${s.id}"> e com um <style> logo no início, todos os seletores dentro de .s-${s.id}.`,
    ]
      .filter(Boolean)
      .join('\n');
    const r = await runAI({
      engine: ia.engine,
      quality: ia.quality,
      system: {
        fixo: `Você é designer front-end sênior. Escreve UMA seção de um site em HTML e CSS puros, sem bibliotecas, seguindo a direção aprovada e as regras abaixo. As variáveis do tema já estão declaradas em :root na página.\n\n${skillsText(skills)}`,
        variavel: `# Direção aprovada\n${direcaoResumo(d)}`,
      },
      cacheVariavel: true,
      prompt,
      maxTokens: 7000,
    });
    const html = extractHtml(r.text);
    if (!/<(section|header|footer)\b/i.test(html)) throw new Error('A IA não devolveu a seção.');
    workspaces.logUso(ws.id, { etapa: `seção ${s.id}`, engine: ia.engine, ...r.usage });
    // guarda a seção paga: se a página recarregar no meio da construção, ela não é pedida de novo
    const chave = str(body.chave, 40);
    if (chave) {
      const atual = workspaces.get(ws.id)?.onboarding?.secoesIa;
      const html0 = atual?.chave === chave ? atual.html || {} : {};
      workspaces.update(ws.id, { onboarding: { secoesIa: { chave, html: { ...html0, [s.id]: html } } } });
    }
    return { html, usage: r.usage };
  }

  /** Devolve true quando a rota foi tratada aqui. */
  return async function handle(req, res, pathname) {
    if (!pathname.startsWith('/api/ws') && pathname !== '/api/skills' && pathname !== '/api/ia') return false;
    try {
      if (pathname === '/api/ia') {
        if (req.method === 'POST') {
          const b = await readBody(req);
          if (b.engine && availableEngines().includes(b.engine)) ia.engine = b.engine;
          if (['fast', 'good', 'max'].includes(b.quality)) ia.quality = b.quality;
        }
        sendJson(res, 200, { ...ia, engines: availableEngines() });
        return true;
      }
      if (pathname === '/api/skills') {
        const all = loadSkills(skillsDir);
        sendJson(res, 200, { dir: skillsDir, skills: all.map(({ body, ...s }) => ({ ...s, resumo: body.slice(0, 220) })) });
        return true;
      }
      if (pathname === '/api/ws' && req.method === 'GET') {
        sendJson(res, 200, { workspaces: workspaces.list(), tipos: TIPOS });
        return true;
      }
      if (pathname === '/api/ws' && req.method === 'POST') {
        const b = await readBody(req, 8 * 1024 * 1024);
        const ws = workspaces.create(b);
        // importar: o HTML já veio pronto (de outra IA, do v0, de um site antigo). Pula o onboarding.
        if (b.html) {
          const html = String(b.html);
          if (!/<html[\s>]|<body[\s>]|<section[\s>]/i.test(html)) throw new Error('Esse arquivo não parece um HTML de página.');
          fs.writeFileSync(path.join(workspaces.dirOf(ws.id), 'index.html'), html, 'utf8');
          return sendJson(res, 200, workspaces.update(ws.id, { status: 'pronto', onboarding: { etapa: 'pronto', importado: true } })), true;
        }
        sendJson(res, 200, ws);
        return true;
      }
      const m = /^\/api\/ws\/([a-z0-9-]+)(?:\/(.*))?$/.exec(pathname);
      if (!m) return false;
      const [, id, rest = ''] = m;
      const ws = workspaces.get(id);
      if (!ws) {
        sendJson(res, 404, { error: 'Workspace não encontrado.' });
        return true;
      }
      if (!rest && req.method === 'GET') return sendJson(res, 200, ws), true;
      if (!rest && req.method === 'PATCH') return sendJson(res, 200, workspaces.update(id, await readBody(req))), true;
      if (rest === 'open' && req.method === 'POST') {
        openDir(workspaces.dirOf(id));
        return sendJson(res, 200, { ok: true, dir: workspaces.dirOf(id) }), true;
      }
      if (rest === 'site' && req.method === 'GET') {
        // HTML cru do site, usado nas miniaturas da home (o iframe fica sem scripts)
        const full = path.join(workspaces.dirOf(id), 'index.html');
        if (!fs.existsSync(full)) return sendJson(res, 404, { error: 'Ainda sem página.' }), true;
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(fs.readFileSync(full));
        return true;
      }
      if (rest === 'backend' && req.method === 'GET') return sendJson(res, 200, { files: workspaces.backendFiles(id) }), true;
      if (rest === 'referencias' && req.method === 'POST') {
        const b = await readBody(req, 8 * 1024 * 1024);
        return sendJson(res, 200, { referencias: workspaces.saveReference(id, b.dataUrl, b.nota) }), true;
      }
      if (rest.startsWith('referencias/')) {
        const file = path.basename(rest.slice('referencias/'.length));
        if (req.method === 'DELETE') return sendJson(res, 200, { referencias: workspaces.removeReference(id, file) }), true;
        const full = path.join(workspaces.dirOf(id), 'referencias', file);
        if (!fs.existsSync(full)) return sendJson(res, 404, { error: 'Imagem não encontrada.' }), true;
        sendFile(req, res, full);
        return true;
      }
      if (rest === 'ia/identidade' && req.method === 'POST') return sendJson(res, 200, await identidade(ws, await readBody(req))), true;
      if (rest === 'ia/secao' && req.method === 'POST') return sendJson(res, 200, await secao(ws, await readBody(req))), true;
      if (rest === 'publicar-rascunho' && req.method === 'POST') {
        // grava o index.html montado pelo onboarding e marca o workspace como pronto
        const b = await readBody(req);
        const html = String(b.html || '');
        if (!/<html[\s>]/i.test(html)) return sendJson(res, 400, { error: 'HTML inválido.' }), true;
        fs.writeFileSync(path.join(workspaces.dirOf(id), 'index.html'), html, 'utf8');
        // a identidade aprovada vira o DNA de design que a IA do editor lê a cada pedido
        if (ws.onboarding?.direcao) {
          const dir = path.join(workspaces.dirOf(id), '.estudio');
          fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(path.join(dir, 'design.md'), designDna(ws), 'utf8');
        }
        return sendJson(res, 200, workspaces.update(id, { status: 'pronto', onboarding: { etapa: 'pronto' } })), true;
      }
      sendJson(res, 404, { error: 'Rota não encontrada.' });
      return true;
    } catch (err) {
      sendJson(res, 400, { error: err.message || String(err) });
      return true;
    }
  };
}
