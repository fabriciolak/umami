import fs from 'node:fs';
import path from 'node:path';

const DATA_SRC =
  'C:\\Users\\mathe\\OpenBot\\Agents\\agent-d0d25c5a-fac5-44b5-9421-b1ac14bb8f72\\design-refs\\ui-ux-pro-max\\.claude\\skills\\ui-ux-pro-max\\data';
const OUT_FILE =
  'C:\\Users\\mathe\\OpenBot\\Agents\\agent-d0d25c5a-fac5-44b5-9421-b1ac14bb8f72\\estudio\\data\\catalog.json';

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\n') {
        row.push(field.replace(/\r$/, ''));
        if (row.some((c) => c.trim() !== '')) rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }
  if (field || row.length) {
    row.push(field.replace(/\r$/, ''));
    if (row.some((c) => c.trim() !== '')) rows.push(row);
  }
  const [header, ...body] = rows;
  return body.map((r) => {
    const obj = {};
    header.forEach((h, idx) => {
      obj[h.trim()] = (r[idx] || '').trim();
    });
    return obj;
  });
}

// 1. Palettes from colors.csv (194 real industry palettes)
const rawColors = parseCsv(fs.readFileSync(path.join(DATA_SRC, 'colors.csv'), 'utf8'));
const palettes = rawColors
  .filter((r) => r['Product Type'] && /^#[0-9a-fA-F]{6}$/.test(r.Background || ''))
  .map((r, i) => ({
    id: 'pal-' + (i + 1),
    name: r['Product Type'],
    accent: r.Primary || r.Accent || '#18181B',
    secondary: r.Accent || r.Secondary || '#52525B',
    bg: r.Background || '#FFFFFF',
    ink: r.Foreground || '#18181B',
    card: r.Card || '#FFFFFF',
    notes: (r.Notes || '').slice(0, 90),
  }));

// 2. Typography pairs from typography.csv (74 real font pairings)
const rawTypo = parseCsv(fs.readFileSync(path.join(DATA_SRC, 'typography.csv'), 'utf8'));
const typography = rawTypo
  .filter((r) => r['Font Pairing Name'] && r['Heading Font'] && r['Body Font'])
  .map((r, i) => ({
    id: 'typ-' + (i + 1),
    name: r['Font Pairing Name'],
    category: r.Category || '',
    headingFont: r['Heading Font'],
    bodyFont: r['Body Font'],
    mood: (r['Mood/Style Keywords'] || '').split(',').slice(0, 3).join(', '),
    bestFor: (r['Best For'] || '').slice(0, 80),
  }));

// 3. UX Guidelines from ux-guidelines.csv
const rawUx = parseCsv(fs.readFileSync(path.join(DATA_SRC, 'ux-guidelines.csv'), 'utf8'));
const uxGuidelines = rawUx
  .filter((r) => r.Issue || r.Category)
  .slice(0, 80)
  .map((r, i) => ({
    id: 'ux-' + (i + 1),
    category: r.Category || 'UX',
    title: r.Issue || r.Platform || 'Regra UX',
    doText: (r.Do || r.Description || '').slice(0, 140),
    dontText: (r["Don't"] || '').slice(0, 110),
    severity: r.Severity || 'Medium',
  }));

// 4. Curated Cards & Buttons Library (Uiverse + MagicUI + HyperUI + AntiWebSlop)
const cards = [
  {
    id: 'card-glass',
    name: 'Vidro (Glass)',
    tags: 'glass blur translucido moderno',
    styles: {
      background: 'rgba(255,255,255,0.72)',
      backdropFilter: 'blur(14px)',
      border: '1px solid rgba(20,20,22,0.1)',
      borderRadius: '18px',
      boxShadow: '0 12px 32px -12px rgba(0,0,0,0.14)',
    },
  },
  {
    id: 'card-elevated',
    name: 'Elevado Premium',
    tags: 'limpo branco sombra saas',
    styles: {
      background: '#FFFFFF',
      color: '#141416',
      border: '1px solid rgba(20,20,22,0.06)',
      borderRadius: '20px',
      boxShadow: '0 24px 48px -18px rgba(0,0,0,0.18)',
      dataPcFx: 'hover-lift',
    },
  },
  {
    id: 'card-editorial',
    name: 'Editorial 1px',
    tags: 'swiss reto minimalista hairline',
    styles: {
      background: '#FAF9F6',
      color: '#141416',
      border: '1px solid rgba(20,20,22,0.22)',
      borderRadius: '6px',
      boxShadow: 'none',
    },
  },
  {
    id: 'card-dark',
    name: 'Grafite Escuro',
    tags: 'dark preto contraste pro',
    styles: {
      background: '#141416',
      color: '#F4F4F5',
      border: '1px solid rgba(255,255,255,0.12)',
      borderRadius: '18px',
      boxShadow: '0 22px 48px -16px rgba(0,0,0,0.48)',
    },
  },
  {
    id: 'card-bento',
    name: 'Bento Suave',
    tags: 'bento apple cinza suave',
    styles: {
      background: '#F4F4F1',
      color: '#141416',
      border: '1px solid rgba(20,20,22,0.07)',
      borderRadius: '24px',
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.8)',
    },
  },
  {
    id: 'card-brutal',
    name: 'Neo-Brutal Limpo',
    tags: 'brutalista borda grossa sombra dura',
    styles: {
      background: '#FFFFFF',
      color: '#111111',
      border: '2px solid #141416',
      borderRadius: '10px',
      boxShadow: '5px 5px 0px #141416',
    },
  },
  {
    id: 'card-shimmer',
    name: 'Shimmer MagicUI',
    tags: 'magicui brilho animado destaque',
    styles: {
      background: '#18181B',
      color: '#FAF9F6',
      border: '1px solid rgba(255,255,255,0.16)',
      borderRadius: '18px',
      boxShadow: '0 18px 40px -14px rgba(0,0,0,0.42)',
      dataPcFx: 'shimmer-beam',
    },
  },
  {
    id: 'card-3d-tilt',
    name: 'Card 3D Tilt',
    tags: '3d perspectiva interativo hover',
    styles: {
      background: '#FFFFFF',
      color: '#141416',
      border: '1px solid rgba(20,20,22,0.1)',
      borderRadius: '18px',
      boxShadow: '0 16px 36px -14px rgba(0,0,0,0.16)',
      dataPcFx: 'tilt-3d',
    },
  },
  {
    id: 'card-paper',
    name: 'Papel Marfim',
    tags: 'quente editorial livro',
    styles: {
      background: '#FBF8F3',
      color: '#1E1916',
      border: '1px solid rgba(30,25,22,0.12)',
      borderRadius: '14px',
      boxShadow: '0 6px 20px -10px rgba(30,25,22,0.12)',
    },
  },
  {
    id: 'card-outline',
    name: 'Contorno Fantasma',
    tags: 'transparente minimalista linha',
    styles: {
      background: 'transparent',
      border: '1px solid rgba(20,20,22,0.2)',
      borderRadius: '14px',
      boxShadow: 'none',
    },
  },
];

const buttons = [
  {
    id: 'btn-pill-dark',
    name: 'Pílula Grafite',
    tags: 'solido arredondado primario',
    styles: {
      background: '#141416',
      color: '#FFFFFF',
      borderRadius: '999px',
      border: '1px solid transparent',
      boxShadow: '0 10px 24px -8px rgba(0,0,0,0.34)',
      dataPcFx: 'hover-lift',
    },
  },
  {
    id: 'btn-shimmer',
    name: 'Shimmer MagicUI',
    tags: 'magicui brilho animado cta',
    styles: {
      background: '#141416',
      color: '#FFFFFF',
      borderRadius: '999px',
      border: '1px solid rgba(255,255,255,0.18)',
      boxShadow: '0 12px 28px -8px rgba(0,0,0,0.4)',
      dataPcFx: 'shimmer-beam',
    },
  },
  {
    id: 'btn-outline',
    name: 'Contorno Nítido',
    tags: 'secundario transparente borda',
    styles: {
      background: 'transparent',
      color: '#141416',
      border: '1.5px solid #141416',
      borderRadius: '999px',
      boxShadow: 'none',
    },
  },
  {
    id: 'btn-editorial',
    name: 'Reto SaaS 6px',
    tags: 'linear vercel reto moderno',
    styles: {
      background: '#141416',
      color: '#FAF9F6',
      borderRadius: '6px',
      border: '1px solid transparent',
      boxShadow: '0 2px 6px rgba(0,0,0,0.14)',
    },
  },
  {
    id: 'btn-soft',
    name: 'Suave Neutro',
    tags: 'cinza claro discreto',
    styles: {
      background: '#ECECE8',
      color: '#141416',
      borderRadius: '10px',
      border: '1px solid rgba(20,20,22,0.08)',
      boxShadow: 'none',
    },
  },
  {
    id: 'btn-brutal',
    name: 'Brutalista 3px',
    tags: 'sombra dura uiverse retro',
    styles: {
      background: '#FFFFFF',
      color: '#141416',
      border: '2px solid #141416',
      borderRadius: '8px',
      boxShadow: '3px 3px 0px #141416',
    },
  },
  {
    id: 'btn-glass',
    name: 'Vidro Fosco',
    tags: 'glass blur sobre imagem',
    styles: {
      background: 'rgba(255,255,255,0.75)',
      color: '#141416',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(20,20,22,0.15)',
      borderRadius: '999px',
      boxShadow: '0 8px 20px -8px rgba(0,0,0,0.16)',
    },
  },
  {
    id: 'btn-white-pop',
    name: 'Branco Destaque',
    tags: 'fundo escuro contraste',
    styles: {
      background: '#FFFFFF',
      color: '#141416',
      borderRadius: '999px',
      border: '1px solid rgba(20,20,22,0.08)',
      boxShadow: '0 10px 26px -10px rgba(0,0,0,0.28)',
      dataPcFx: 'hover-lift',
    },
  },
];

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(
  OUT_FILE,
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      source: 'ui-ux-pro-max + MagicUI + Uiverse curated',
      counts: {
        palettes: palettes.length,
        typography: typography.length,
        cards: cards.length,
        buttons: buttons.length,
        uxGuidelines: uxGuidelines.length,
      },
      palettes,
      typography,
      cards,
      buttons,
      uxGuidelines,
    },
    null,
    2
  ),
  'utf8'
);

console.log('Catalog built:', {
  palettes: palettes.length,
  typography: typography.length,
  cards: cards.length,
  buttons: buttons.length,
  uxGuidelines: uxGuidelines.length,
});
