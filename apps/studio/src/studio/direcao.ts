// Identidade visual: tipos, rascunho local (zero token), CSS do tema e montagem da página.
import { PALETTES } from '../shared/themes';
import { BLOCKS, blockHtml, type BlockCat, type BlockDef, type BlockLook } from '../shared/blocks';

export const TIPOS_SECAO = [
  'cabecalho', 'abertura', 'apresentacao', 'sobre', 'recursos', 'vitrine', 'como-funciona', 'numeros', 'trabalhos',
  'galeria', 'lista', 'depoimentos', 'prova', 'precos', 'perguntas', 'contato', 'chamada', 'rodape',
] as const;
export type TipoSecao = (typeof TIPOS_SECAO)[number];

export const SECAO_LABEL: Record<TipoSecao, string> = {
  cabecalho: 'Cabeçalho', abertura: 'Abertura', apresentacao: 'Apresentação', sobre: 'Sobre', recursos: 'Recursos',
  vitrine: 'Vitrine', 'como-funciona': 'Como funciona', numeros: 'Números', trabalhos: 'Trabalhos', galeria: 'Galeria',
  lista: 'Lista', depoimentos: 'Depoimentos', prova: 'Prova', precos: 'Preços', perguntas: 'Perguntas', contato: 'Contato',
  chamada: 'Chamada final', rodape: 'Rodapé',
};

const BLOCK_CAT: Record<TipoSecao, BlockCat> = {
  cabecalho: 'header', abertura: 'hero', apresentacao: 'intro', sobre: 'about', recursos: 'features', vitrine: 'showcase',
  'como-funciona': 'how', numeros: 'stats', trabalhos: 'work', galeria: 'gallery', lista: 'list', depoimentos: 'testimonial',
  prova: 'proof', precos: 'pricing', perguntas: 'faq', contato: 'contact', chamada: 'cta', rodape: 'footer',
};

export interface Secao { id: string; tipo: TipoSecao; titulo: string; mensagem: string; forma: string; efeito: string }
export interface Cores { estrategia: 'contida' | 'comprometida' | 'paleta' | 'banhada'; fundo: string; superficie: string; texto: string; apoio: string; destaque: string; sobreDestaque: string; linha: string }
export interface Direcao {
  conceito: string;
  tensao: string;
  palavras: string[];
  assinatura: string;
  fora: string[];
  cores: Cores;
  fontes: { titulo: string; texto: string; pesoTitulo: number; pesoTexto: number; titulos: 'apertados' | 'abertos' };
  forma: { raio: number; densidade: 'arejado' | 'equilibrado' | 'denso'; escala: 'contida' | 'media' | 'dramatica' };
  imagem: string;
  movimento: string;
  assets: { tipo: string; oque: string; onde: string }[];
  marca: string;
  acao: { texto: string; destino: string };
  secoes: Secao[];
}

export interface Briefing { descricao?: string; publico?: string; acao?: string; palavras?: string; naoParecer?: string; contato?: string; material?: string }
export interface Orientacao { clima?: string; cor?: string; tipografia?: string; fundo?: string; cantos?: string; ritmo?: string; movimento?: string }

// ── Opções da etapa de orientação ──
export interface Opcao { id: string; label: string; dica: string }
export const ORIENTACOES: { key: keyof Orientacao; titulo: string; opcoes: Opcao[] }[] = [
  { key: 'clima', titulo: 'Clima', opcoes: [
    { id: 'sobrio', label: 'Sóbrio', dica: 'confiável, direto' },
    { id: 'acolhedor', label: 'Acolhedor', dica: 'próximo, humano' },
    { id: 'ousado', label: 'Ousado', dica: 'marcante, forte' },
    { id: 'refinado', label: 'Refinado', dica: 'leve, elegante' },
  ] },
  { key: 'cor', titulo: 'Cor', opcoes: [
    { id: 'contida', label: 'Contida', dica: 'neutros e um destaque' },
    { id: 'comprometida', label: 'Comprometida', dica: 'uma cor forte' },
    { id: 'paleta', label: 'Paleta', dica: 'três cores com papéis' },
    { id: 'banhada', label: 'Cor no fundo', dica: 'o fundo é a cor' },
  ] },
  { key: 'tipografia', titulo: 'Letra', opcoes: [
    { id: 'classica', label: 'Clássica', dica: 'serifa com personalidade' },
    { id: 'moderna', label: 'Moderna', dica: 'grotesca limpa' },
    { id: 'condensada', label: 'Condensada', dica: 'alta e apertada' },
    { id: 'expressiva', label: 'Expressiva', dica: 'cheia de caráter' },
  ] },
  { key: 'fundo', titulo: 'Fundo', opcoes: [
    { id: 'claro', label: 'Claro', dica: '' },
    { id: 'escuro', label: 'Escuro', dica: '' },
  ] },
  { key: 'cantos', titulo: 'Cantos', opcoes: [
    { id: 'retos', label: 'Retos', dica: '' },
    { id: 'suaves', label: 'Suaves', dica: '' },
    { id: 'redondos', label: 'Redondos', dica: '' },
  ] },
  { key: 'ritmo', titulo: 'Ritmo', opcoes: [
    { id: 'arejado', label: 'Arejado', dica: 'muito respiro' },
    { id: 'denso', label: 'Denso', dica: 'mais informação' },
  ] },
  { key: 'movimento', titulo: 'Movimento', opcoes: [
    { id: 'discreto', label: 'Discreto', dica: 'só o essencial' },
    { id: 'marcante', label: 'Marcante', dica: 'um momento forte' },
  ] },
];

/** O clima sugere o resto, até a pessoa mexer. */
export const CLIMA_PADRAO: Record<string, Orientacao> = {
  sobrio: { cor: 'contida', tipografia: 'moderna', fundo: 'claro', cantos: 'retos', ritmo: 'arejado', movimento: 'discreto' },
  acolhedor: { cor: 'comprometida', tipografia: 'classica', fundo: 'claro', cantos: 'suaves', ritmo: 'arejado', movimento: 'discreto' },
  ousado: { cor: 'banhada', tipografia: 'condensada', fundo: 'escuro', cantos: 'retos', ritmo: 'denso', movimento: 'marcante' },
  refinado: { cor: 'contida', tipografia: 'classica', fundo: 'claro', cantos: 'retos', ritmo: 'arejado', movimento: 'discreto' },
};

// Pares do Google Fonts, longe dos reflexos mais comuns.
export const FONTES: Record<string, [string, string][]> = {
  classica: [['Young Serif', 'Hanken Grotesk'], ['Gloock', 'Figtree'], ['Libre Caslon Display', 'Karla']],
  moderna: [['Bricolage Grotesque', 'Hanken Grotesk'], ['Schibsted Grotesk', 'Schibsted Grotesk'], ['Familjen Grotesk', 'Figtree']],
  condensada: [['Anton', 'Archivo'], ['Big Shoulders Display', 'Public Sans'], ['Oswald', 'Karla']],
  expressiva: [['Unbounded', 'Rethink Sans'], ['Bagel Fat One', 'Figtree'], ['Shrikhand', 'Karla']],
};
const PESO_TITULO: Record<string, number> = { 'Anton': 400, 'Bagel Fat One': 400, 'Shrikhand': 400, 'Young Serif': 400, 'Gloock': 400, 'Libre Caslon Display': 400 };

// ── Cor ──
const clamp = (n: number, a = 0, b = 255) => Math.min(b, Math.max(a, n));
function rgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
const toHex = (r: number, g: number, b: number) => '#' + [r, g, b].map((v) => clamp(Math.round(v)).toString(16).padStart(2, '0')).join('');
export function mix(a: string, b: string, t: number) {
  const x = rgb(a), y = rgb(b);
  return toHex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
}
function lum(hex: string) {
  const c = rgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contraste(a: string, b: string) {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
/** Empurra `fg` para preto ou branco até ter contraste `min` com `bg`. */
function legivel(fg: string, bg: string, min = 4.5) {
  const alvo = lum(bg) > 0.4 ? '#0b0b0c' : '#ffffff';
  let c = fg;
  for (let t = 0.12; contraste(c, bg) < min && t <= 1; t += 0.12) c = mix(fg, alvo, t);
  return contraste(c, bg) < min ? alvo : c;
}
function hsl(hex: string): [number, number, number] {
  const [r, g, b] = rgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}
function fromHsl(h: number, s: number, l: number) {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return toHex(f(0) * 255, f(8) * 255, f(4) * 255);
}
export const girarMatiz = (hex: string, graus: number) => {
  const [h, s, l] = hsl(hex);
  return fromHsl((h + graus + 360) % 360, Math.max(s, 0.35), Math.min(Math.max(l, 0.32), 0.58));
};

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return Math.abs(h);
}

/** Paleta pela descrição do negócio (casa palavras com o nome das 194 paletas). */
function paletaPara(texto: string, seed: string) {
  const words = new Set(norm(texto).split(/[^a-z0-9]+/).filter((w) => w.length > 3));
  let best = PALETTES[hash(seed) % PALETTES.length];
  let score = 0;
  for (const p of PALETTES) {
    const sc = norm(p.name).split(/[^a-z0-9]+/).filter((w) => w.length > 3 && [...words].some((x) => x.startsWith(w.slice(0, 5)))).length;
    if (sc > score) [best, score] = [p, sc];
  }
  return best;
}

export function coresPara(accent: string, secondary: string, estrategia: Cores['estrategia'], escuro: boolean): Cores {
  let fundo: string, superficie: string, texto: string, destaque = accent;
  if (estrategia === 'banhada') {
    fundo = escuro ? mix(accent, '#000000', 0.55) : mix(accent, '#ffffff', 0.12);
    texto = legivel(lum(fundo) > 0.4 ? mix('#0b0b0c', accent, 0.25) : mix('#ffffff', accent, 0.06), fundo, 7);
    superficie = mix(fundo, texto, 0.07);
    destaque = contraste(secondary, fundo) >= 3 ? secondary : texto;
  } else if (escuro) {
    fundo = mix('#0c0c0e', accent, 0.07);
    superficie = mix(fundo, '#ffffff', estrategia === 'comprometida' ? 0.09 : 0.05);
    texto = mix('#f4f3ef', accent, 0.04);
    if (contraste(destaque, fundo) < 3) destaque = mix(accent, '#ffffff', 0.35);
  } else {
    fundo = mix('#fcfbf9', accent, estrategia === 'contida' ? 0.025 : 0.05);
    superficie = estrategia === 'paleta' ? mix('#ffffff', secondary, 0.14) : mix('#ffffff', accent, estrategia === 'comprometida' ? 0.16 : 0.06);
    texto = legivel(mix('#141414', accent, 0.12), fundo, 7);
    if (contraste(destaque, fundo) < 3) destaque = mix(accent, '#000000', 0.3);
  }
  texto = legivel(texto, fundo, 7);
  const apoio = legivel(mix(texto, fundo, 0.34), fundo, 4.5);
  const linha = mix(texto, fundo, 0.84);
  const sobreDestaque = contraste('#ffffff', destaque) >= contraste('#0b0b0c', destaque) ? '#ffffff' : '#0b0b0c';
  return { estrategia, fundo, superficie, texto, apoio, destaque, sobreDestaque, linha };
}

function destinoDe(contato = '') {
  const c = contato.trim();
  const email = /[\w.+-]+@[\w-]+\.[\w.]+/.exec(c);
  if (email) return `mailto:${email[0]}`;
  const url = /https?:\/\/\S+/.exec(c);
  if (url) return url[0];
  const digits = c.replace(/\D/g, '');
  if (digits.length >= 10) return `https://wa.me/${digits.length <= 11 ? '55' + digits : digits}`;
  return '#contato';
}

const TITULOS_PADRAO: Partial<Record<TipoSecao, string>> = {
  apresentacao: 'O que fazemos', sobre: 'Quem está por trás', recursos: 'O que você recebe', 'como-funciona': 'Como funciona',
  depoimentos: 'Quem já passou por aqui', perguntas: 'Perguntas frequentes', precos: 'Planos', contato: 'Fale com a gente',
  chamada: 'Vamos começar?', trabalhos: 'Trabalhos', galeria: 'Galeria', numeros: 'Em números', vitrine: 'Destaques',
};

function estruturaPara(b: Briefing): TipoSecao[] {
  const t = norm(`${b.descricao} ${b.acao} ${b.material}`);
  if (/(preco|plano|valor|mensal|assinatura)/.test(t)) return ['cabecalho', 'abertura', 'recursos', 'depoimentos', 'precos', 'perguntas', 'chamada', 'rodape'];
  if (/(portfolio|trabalhos|projetos|fotograf|arquitet|designer)/.test(t)) return ['cabecalho', 'abertura', 'trabalhos', 'sobre', 'contato', 'rodape'];
  if (/(consulta|clinica|advog|escritorio|servico|agend|atendimento)/.test(t)) return ['cabecalho', 'abertura', 'apresentacao', 'como-funciona', 'depoimentos', 'perguntas', 'contato', 'rodape'];
  return ['cabecalho', 'abertura', 'apresentacao', 'recursos', 'depoimentos', 'chamada', 'rodape'];
}

const CONCEITO_CLIMA: Record<string, string> = {
  sobrio: 'Direto ao ponto, com cara de quem sabe o que faz.',
  acolhedor: 'Perto de quem chega, sem enfeite.',
  ousado: 'Forte na primeira olhada.',
  refinado: 'Leve, preciso, sem excesso.',
};
/** Corta no limite sem quebrar palavra. */
function curta(t: string, max: number) {
  const s = t.trim();
  if (s.length <= max) return s;
  return s.slice(0, s.lastIndexOf(' ', max) > 20 ? s.lastIndexOf(' ', max) : max).trim();
}

/** Rascunho instantâneo da direção a partir do briefing e da orientação. Não chama IA. */
export function rascunho(ws: { id: string; nome: string }, b: Briefing, o: Orientacao, ajuste = { cor: 0, fonte: 0 }): Direcao {
  const pal = paletaPara(`${b.descricao} ${b.publico} ${ws.nome}`, ws.id);
  const accent = ajuste.cor ? girarMatiz(pal.accent, ajuste.cor * 47) : pal.accent;
  const estrategia = (o.cor as Cores['estrategia']) || 'contida';
  const cores = coresPara(accent, pal.secondary, estrategia, o.fundo === 'escuro');
  const grupo = FONTES[o.tipografia || 'moderna'] || FONTES.moderna;
  const [titulo, texto] = grupo[(hash(ws.id) + ajuste.fonte) % grupo.length];
  const palavras = (b.palavras || '').split(/[,;/]| e /).map((s) => s.trim()).filter(Boolean).slice(0, 3);
  const acaoTexto = (b.acao || '').trim().replace(/\.$/, '').slice(0, 40) || 'Fale com a gente';
  const tipos = estruturaPara(b);
  const primeiraFrase = curta((b.descricao || '').split(/[.!?\n,;:]/)[0], 60);
  return {
    conceito: palavras.length ? `${(palavras.length > 1 ? `${palavras.slice(0, -1).join(', ')} e ${palavras[palavras.length - 1]}` : palavras[0]).replace(/^./, (c) => c.toUpperCase())}.` : CONCEITO_CLIMA[o.clima || ''] || 'Claro no que oferece, fácil de agir.',
    tensao: '',
    palavras,
    assinatura: '',
    fora: b.naoParecer ? [b.naoParecer.slice(0, 80)] : [],
    cores,
    fontes: { titulo, texto, pesoTitulo: PESO_TITULO[titulo] ?? 700, pesoTexto: 400, titulos: o.tipografia === 'classica' ? 'abertos' : 'apertados' },
    forma: {
      raio: o.cantos === 'redondos' ? 20 : o.cantos === 'suaves' ? 8 : 0,
      densidade: o.ritmo === 'denso' ? 'denso' : 'arejado',
      escala: o.clima === 'ousado' || o.movimento === 'marcante' ? 'dramatica' : o.clima === 'sobrio' ? 'contida' : 'media',
    },
    imagem: '',
    movimento: o.movimento === 'marcante' ? 'Um momento marcante na abertura.' : 'Respostas discretas nos botões e links.',
    assets: [],
    marca: ws.nome,
    acao: { texto: acaoTexto, destino: destinoDe(b.contato) },
    secoes: tipos.map((tipo, i) => ({
      id: tipo,
      tipo,
      titulo: tipo === 'abertura' ? primeiraFrase || ws.nome : tipo === 'cabecalho' || tipo === 'rodape' ? ws.nome : TITULOS_PADRAO[tipo] || SECAO_LABEL[tipo],
      mensagem: tipo === 'abertura' ? curta(b.descricao || '', 150) : '',
      forma: '',
      efeito: i === 1 && o.movimento === 'marcante' ? 'entrada marcante do título' : '',
    })),
  };
}

// ── Tema e página ──
export const fontesUrl = (fams: string[]) =>
  `https://fonts.googleapis.com/css2?${[...new Set(fams.filter(Boolean))].map((f) => `family=${encodeURIComponent(f).replace(/%20/g, '+')}:wght@300;400;500;600;700;800`).join('&')}&display=swap`;

const ESCALA = {
  contida: ['clamp(2.6rem,6vw,4.5rem)', 'clamp(1.9rem,3.4vw,2.75rem)'],
  media: ['clamp(3rem,8vw,6.25rem)', 'clamp(2rem,4vw,3.25rem)'],
  dramatica: ['clamp(3.4rem,11vw,9.5rem)', 'clamp(2.2rem,5vw,4.25rem)'],
};
const RESPIRO = { arejado: 'clamp(80px,12vw,160px)', equilibrado: 'clamp(64px,9vw,120px)', denso: 'clamp(48px,6vw,88px)' };
const fam = (f: string, serif = false) => `'${f}', ${serif ? 'Georgia, serif' : 'system-ui, sans-serif'}`;
const ehSerifa = (f: string) => /serif|caslon|gloock|garamond/i.test(f) && !/grotesk|sans/i.test(f);

export function temaCss(d: Direcao) {
  const c = d.cores;
  const [gigante, titulo] = ESCALA[d.forma.escala] || ESCALA.media;
  return `:root{--cor-fundo:${c.fundo};--cor-superficie:${c.superficie};--cor-texto:${c.texto};--cor-apoio:${c.apoio};--cor-destaque:${c.destaque};--cor-sobre-destaque:${c.sobreDestaque};--cor-linha:${c.linha};--fonte-titulo:${fam(d.fontes.titulo, ehSerifa(d.fontes.titulo))};--fonte-texto:${fam(d.fontes.texto, ehSerifa(d.fontes.texto))};--peso-titulo:${d.fontes.pesoTitulo};--peso-texto:${d.fontes.pesoTexto};--raio:${d.forma.raio}px;--largura:1200px;--respiro:${RESPIRO[d.forma.densidade] || RESPIRO.arejado};--t-gigante:${gigante};--t-titulo:${titulo};--t-subtitulo:1.5rem;--t-abertura:1.25rem;--t-corpo:1.0625rem;--t-rotulo:.8125rem;--curva:cubic-bezier(.22,1,.36,1)}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{margin:0;background:var(--cor-fundo);color:var(--cor-texto);font-family:var(--fonte-texto);font-weight:var(--peso-texto);font-size:var(--t-corpo);line-height:1.55;-webkit-font-smoothing:antialiased}
h1,h2,h3,h4{font-family:var(--fonte-titulo);font-weight:var(--peso-titulo);line-height:1.04;letter-spacing:${d.fontes.titulos === 'abertos' ? '0' : '-0.025em'};text-wrap:balance;margin:0}
p{margin:0;text-wrap:pretty}
img,svg,video{max-width:100%;display:block}
a{color:inherit}
::selection{background:var(--cor-destaque);color:var(--cor-sobre-destaque)}
:focus-visible{outline:2px solid var(--cor-destaque);outline-offset:2px}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important}}`;
}

export function lookDe(d: Direcao): BlockLook {
  return {
    bg: d.cores.fundo,
    ink: d.cores.texto,
    accent: d.cores.destaque,
    accentInk: d.cores.sobreDestaque,
    display: fam(d.fontes.titulo, ehSerifa(d.fontes.titulo)),
    body: fam(d.fontes.texto, ehSerifa(d.fontes.texto)),
    radius: `${d.forma.raio}px`,
    btnRadius: d.forma.raio >= 20 ? '999px' : `${d.forma.raio}px`,
  };
}

const TEXTO_EXEMPLO = /caracteres( cada| por linha)|^\s*Uma (frase|legenda) (de|sobre|em)/i;
const SENTINELA = 'Zqzqzk';
const marcaPropria = new Map<string, boolean>();
/** O bloco mostra a marca fora da barra de menu que some com esb-nonav? Então ele tem cabeçalho próprio. */
function temMarcaPropria(def: BlockDef): boolean {
  if (marcaPropria.has(def.id)) return marcaPropria.get(def.id)!;
  const look: BlockLook = { bg: '#fff', ink: '#000', accent: '#00f', accentInk: '#fff', display: 'serif', body: 'sans-serif', radius: '0', btnRadius: '0' };
  const doc = new DOMParser().parseFromString(`<body>${blockHtml(def, look, { brand: SENTINELA, cta: 'x', year: '2026', hasNav: true })}</body>`, 'text/html');
  doc.querySelectorAll('.esb-top, style').forEach((n) => n.remove());
  const tem = (doc.body.textContent || '').replace(/[-\s]/g, '').includes(SENTINELA);
  marcaPropria.set(def.id, tem);
  return tem;
}

/** Seção feita com a biblioteca pronta, vestida com a identidade. Serve de rascunho e de plano B sem IA. */
export function secaoLocal(d: Direcao, s: Secao, seed: string): string {
  const cat = BLOCK_CAT[s.tipo] || 'intro';
  const daCat = BLOCKS.filter((b) => b.cat === cat);
  // com cabeçalho na página, fora os blocos que trazem marca ou menu próprios (senão o menu aparece duas vezes)
  const semMenu = s.tipo === 'cabecalho' || s.tipo === 'rodape' ? daCat : daCat.filter((b) => !temMarcaPropria(b));
  const opcoes = semMenu.length ? semMenu : daCat;
  if (!opcoes.length) return `<section id="${s.id}" data-secao="${s.id}"><h2>${esc(s.titulo)}</h2></section>`;
  const def = opcoes[hash(seed + s.id) % opcoes.length];
  const temCabecalho = d.secoes.some((x) => x.tipo === 'cabecalho');
  const html = blockHtml(def, lookDe(d), { brand: d.marca, cta: d.acao.texto, year: String(new Date().getFullYear()), hasNav: temCabecalho && s.tipo !== 'cabecalho' });
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
  const root = doc.body.firstElementChild as HTMLElement | null;
  if (!root) return html;
  root.id = s.id;
  root.setAttribute('data-secao', s.id);
  if (s.titulo && s.tipo !== 'cabecalho' && s.tipo !== 'rodape') {
    const h = root.querySelector('h1, h2');
    if (h) h.textContent = s.titulo;
    // primeiro parágrafo depois do título recebe a mensagem da seção, quando houver
    const p = s.mensagem && h ? [...root.querySelectorAll('p')].find((x) => h.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING) : null;
    if (p && s.mensagem) p.textContent = s.mensagem;
  }
  if (s.tipo !== 'abertura') root.querySelectorAll('h1').forEach((h) => {
    const h2 = doc.createElement('h2');
    for (const a of [...h.attributes]) h2.setAttribute(a.name, a.value);
    h2.innerHTML = h.innerHTML;
    h.replaceWith(h2);
  });
  root.querySelectorAll('a.esb-btn').forEach((a) => a.setAttribute('href', d.acao.destino));
  // texto de exemplo da biblioteca ("Uma frase de apoio de até 40 caracteres...") sai: vira a mensagem da seção ou some
  let usada = false;
  root.querySelectorAll('p, span, small').forEach((el) => {
    if (el.children.length || !TEXTO_EXEMPLO.test(el.textContent || '')) return;
    if (s.mensagem && !usada) {
      el.textContent = s.mensagem;
      usada = true;
    } else el.remove();
  });
  return root.outerHTML;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);

export function montarPagina(d: Direcao, secoes: string[], descricao = '') {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(d.marca)}</title>
<meta name="description" content="${esc(descricao.slice(0, 155))}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${fontesUrl([d.fontes.titulo, d.fontes.texto])}">
<style id="tema">
${temaCss(d)}
</style>
</head>
<body>
${secoes.join('\n')}
</body>
</html>
`;
}

// ── Ajustes locais (sem IA) ──
/** Gira a cor de destaque e refaz os papéis mantendo a estratégia. Zero token. */
export function outraCor(d: Direcao, graus = 47): Direcao {
  const accent = girarMatiz(d.cores.destaque, graus);
  const escuro = contraste(d.cores.fundo, '#ffffff') > contraste(d.cores.fundo, '#000000');
  return { ...d, cores: coresPara(accent, girarMatiz(accent, 150), d.cores.estrategia, escuro) };
}

/** Troca para o próximo par de fontes do mesmo grupo (ou do próximo grupo). Zero token. */
export function outraFonte(d: Direcao): Direcao {
  const pares = Object.values(FONTES).flat();
  const i = pares.findIndex(([t]) => t === d.fontes.titulo);
  const grupo = Object.values(FONTES).find((g) => g.some(([t]) => t === d.fontes.titulo));
  const lista = grupo || pares;
  const j = grupo ? (grupo.findIndex(([t]) => t === d.fontes.titulo) + 1) % grupo.length : (i + 1) % pares.length;
  const [titulo, texto] = lista[j];
  return { ...d, fontes: { ...d.fontes, titulo, texto, pesoTitulo: PESO_TITULO[titulo] ?? 700 } };
}

/** Escuro ou claro, olhando o fundo. */
export const fundoEscuro = (d: Direcao) => contraste(d.cores.fundo, '#ffffff') > contraste(d.cores.fundo, '#000000');
