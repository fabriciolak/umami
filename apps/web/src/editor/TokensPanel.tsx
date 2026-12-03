'use client';

import { commands } from '@sb/ops';
import { REQUIRED_COLOR_TOKENS } from '@sb/schema';
import { useEditor } from './store';
import { toHex } from './fields';

const COLOR_LABELS: Record<string, string> = {
  primary: 'Principal',
  onPrimary: 'Texto sobre principal',
  background: 'Fundo',
  surface: 'Superfície',
  text: 'Texto',
  muted: 'Texto secundário',
  border: 'Borda',
};

/** Tokens globais: mudar aqui repinta o site inteiro. */
export function TokensPanel() {
  const tokens = useEditor((s) => s.doc.tokens);
  const dispatch = useEditor((s) => s.dispatch);
  const readOnly = useEditor((s) => s.editMode === 'simple');

  return (
    <div className="tokens-panel">
      <h3 className="panel-title">Cores</h3>
      {Object.entries(tokens.color).map(([key, value]) => (
        <label key={key} className="token-row">
          <input
            type="color"
            value={toHex(value)}
            disabled={readOnly}
            onChange={(e) => dispatch(commands.setToken(`color.${key}`, e.target.value), { mergeKey: `token:${key}` })}
          />
          <span className="token-row__name">
            {COLOR_LABELS[key] ?? key}
            {(REQUIRED_COLOR_TOKENS as readonly string[]).includes(key) ? null : <em> · extra</em>}
          </span>
          <code>{value}</code>
        </label>
      ))}

      <h3 className="panel-title">Fontes</h3>
      {(['heading', 'body'] as const).map((k) => (
        <label key={k} className="field">
          <span className="field__label">{k === 'heading' ? 'Títulos' : 'Texto'}</span>
          <input
            className="input"
            defaultValue={tokens.font[k].family}
            key={tokens.font[k].family}
            disabled={readOnly}
            onBlur={(e) => {
              const v = e.target.value.trim();
              if (v && v !== tokens.font[k].family) dispatch(commands.setToken(`font.${k}.family`, v));
            }}
          />
        </label>
      ))}
      <p className="panel-hint">Nome de uma família do Google Fonts.</p>

      <h3 className="panel-title">Estilos de texto</h3>
      {Object.entries(tokens.type).map(([key, t]) => (
        <div key={key} className="token-row token-row--type">
          <span className="token-row__name">{key}</span>
          <input
            type="number"
            className="input input--num"
            value={t.size}
            min={8}
            max={240}
            disabled={readOnly}
            title="Tamanho no desktop"
            onChange={(e) => dispatch(commands.setToken(`type.${key}.size`, Number(e.target.value)), { mergeKey: `type:${key}` })}
          />
          <span className="muted">px</span>
        </div>
      ))}
    </div>
  );
}
