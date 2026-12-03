'use client';

import { ClipboardPaste, Copy } from 'lucide-react';
import { commands, effectiveStyle } from '@sb/ops';
import { iconExists } from '@sb/renderer';
import { TYPE_LABELS, displayName, isContainerType, isTokenRef, type Breakpoint, type Node, type Style, type StyleKey } from '@sb/schema';
import { useEditor } from './store';
import { ColorField, Field, NumberInput, Segmented, Select, SpaceField, TextInput } from './fields';

const BP_LABEL: Record<Breakpoint, string> = { base: 'Desktop', tablet: 'Tablet', mobile: 'Celular' };

export function Inspector() {
  const doc = useEditor((s) => s.doc);
  const selected = useEditor((s) => s.selected);
  const editMode = useEditor((s) => s.editMode);
  const tab = useEditor((s) => s.inspectorTab);
  const setTab = useEditor((s) => s.setInspectorTab);
  const node = selected ? doc.nodes[selected] : null;

  if (!node) return <PageSettings />;

  const simple = editMode === 'simple';
  return (
    <div className="inspector">
      <header className="inspector__head">
        <span className="inspector__type">{TYPE_LABELS[node.type]}</span>
        <span className="inspector__name">{displayName(node)}</span>
        {node.locked && <span className="badge">travado</span>}
      </header>

      <ContentFields node={node} simple={simple} />

      {!simple && (
        <>
          <div className="tabs" role="tablist">
            {(['style', 'layout'] as const).map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'is-active' : ''} onClick={() => setTab(t)}>
                {t === 'style' ? 'Estilo' : 'Layout'}
              </button>
            ))}
            <button type="button" role="tab" disabled title="Chega depois do MVP">
              Movimento
            </button>
            <button type="button" role="tab" disabled title="Chega depois do MVP">
              Efeitos
            </button>
          </div>
          <BreakpointNote />
          {tab === 'style' ? <StyleTab node={node} /> : <LayoutTab node={node} />}
        </>
      )}
    </div>
  );
}

function BreakpointNote() {
  const viewport = useEditor((s) => s.viewport);
  if (viewport === 'base') return <p className="panel-hint">Editando o desktop. Tablet e celular herdam estes valores.</p>;
  return (
    <p className="panel-hint panel-hint--bp">
      Editando só o <strong>{BP_LABEL[viewport].toLowerCase()}</strong>. Campos com ponto azul diferem do desktop.
    </p>
  );
}

// ─── Hooks de estilo ────────────────────────────────────────────────────────

function useStyle(node: Node) {
  const viewport = useEditor((s) => s.viewport);
  const dispatch = useEditor((s) => s.dispatch);
  const get = <K extends StyleKey>(key: K) => effectiveStyle(node.style, viewport, key).value as Style[K];
  const overridden = (key: StyleKey) => viewport !== 'base' && node.style[viewport]?.[key] !== undefined;
  const set = (key: StyleKey, value: unknown, merge = false) =>
    dispatch(commands.setStyle(node.id, viewport, key, value), merge ? { mergeKey: `${node.id}:${viewport}:${key}` } : undefined);
  const reset = (key: StyleKey) => dispatch(commands.setStyle(node.id, viewport, key, undefined));
  const field = (key: StyleKey) => ({ overridden: overridden(key), onReset: () => reset(key) });
  return { get, set, field, viewport };
}

// ─── Conteúdo ───────────────────────────────────────────────────────────────

function ContentFields({ node, simple }: { node: Node; simple: boolean }) {
  const dispatch = useEditor((s) => s.dispatch);
  const set = (key: string, value: unknown) => dispatch(commands.setProp(node.id, key, value));
  const allowed = (path: string) => !simple || !!node.slots?.some((s) => s.path === path || path.startsWith(`${s.path}.`));
  const fields: React.ReactNode[] = [];

  switch (node.type) {
    case 'text':
      if (allowed('props.content'))
        fields.push(
          <Field key="c" label="Texto">
            <TextInput multiline value={node.props.content} onCommit={(v) => set('content', v)} />
          </Field>,
        );
      if (!simple)
        fields.push(
          <Field key="t" label="Tag">
            <Segmented value={node.props.tag} onChange={(v) => set('tag', v)} options={(['h1', 'h2', 'h3', 'h4', 'p', 'span'] as const).map((v) => ({ value: v, label: v }))} />
          </Field>,
        );
      break;
    case 'button':
      if (allowed('props.label'))
        fields.push(
          <Field key="l" label="Texto do botão">
            <TextInput value={node.props.label} onCommit={(v) => set('label', v)} />
          </Field>,
        );
      if (allowed('props.link'))
        fields.push(
          <Field key="k" label="Link">
            <div className="stack-sm">
              <Select
                value={node.props.link.kind}
                onChange={(v) => v && set('link', { ...node.props.link, kind: v })}
                options={[
                  { value: 'url', label: 'Endereço (URL)' },
                  { value: 'anchor', label: 'Seção desta página' },
                  { value: 'email', label: 'E-mail' },
                  { value: 'phone', label: 'Telefone' },
                ]}
              />
              <TextInput value={node.props.link.value} onCommit={(v) => set('link', { ...node.props.link, value: v })} placeholder="https://" />
              <label className="check">
                <input type="checkbox" checked={!!node.props.link.newTab} onChange={(e) => set('link', { ...node.props.link, newTab: e.target.checked || undefined })} />
                Abrir em nova aba
              </label>
            </div>
          </Field>,
        );
      if (!simple)
        fields.push(
          <Field key="v" label="Variante">
            <Segmented
              value={node.props.variant}
              onChange={(v) => set('variant', v)}
              options={[
                { value: 'primary', label: 'Principal' },
                { value: 'secondary', label: 'Contorno' },
                { value: 'ghost', label: 'Leve' },
              ]}
            />
          </Field>,
        );
      break;
    case 'image':
      if (allowed('props.src'))
        fields.push(
          <Field key="s" label="Imagem (URL)">
            <TextInput value={node.props.src} onCommit={(v) => set('src', v.trim())} placeholder="vazio = imagem provisória" validate={(v) => (/[;{}<>\\"`]/.test(v) ? 'URL inválida' : null)} />
          </Field>,
          <Field key="a" label="Texto alternativo">
            <TextInput value={node.props.alt} onCommit={(v) => set('alt', v)} />
          </Field>,
        );
      break;
    case 'icon':
      if (allowed('props.name'))
        fields.push(
          <Field key="n" label="Ícone (Lucide)">
            <TextInput value={node.props.name} onCommit={(v) => set('name', v.trim())} validate={(v) => (iconExists(v.trim()) ? null : 'Ícone não encontrado')} placeholder="arrow-right" />
          </Field>,
        );
      if (!simple)
        fields.push(
          <Field key="z" label="Tamanho">
            <NumberInput value={node.props.size} min={8} max={160} suffix="px" onChange={(v) => set('size', v)} />
          </Field>,
        );
      break;
    case 'shape':
      if (!simple)
        fields.push(
          <Field key="k" label="Forma">
            <Segmented
              value={node.props.kind}
              onChange={(v) => set('kind', v)}
              options={[
                { value: 'glow', label: 'Brilho' },
                { value: 'blob', label: 'Bolha' },
                { value: 'ring', label: 'Anel' },
                { value: 'dots', label: 'Pontos' },
              ]}
            />
          </Field>,
          <Field key="c" label="Cor">
            <ShapeColor node={node} />
          </Field>,
        );
      break;
    case 'section':
      if (!simple)
        fields.push(
          <Field key="t" label="Tag">
            <Segmented
              value={node.props.tag}
              onChange={(v) => set('tag', v)}
              options={[
                { value: 'header', label: 'Topo' },
                { value: 'section', label: 'Seção' },
                { value: 'footer', label: 'Rodapé' },
              ]}
            />
          </Field>,
          <Field key="a" label="Âncora">
            <TextInput
              value={node.props.anchor ?? ''}
              onCommit={(v) => set('anchor', v.trim() || undefined)}
              placeholder="precos"
              validate={(v) => (v === '' || /^[a-z0-9-]+$/.test(v) ? null : 'Use letras minúsculas, números e hífen')}
            />
          </Field>,
          <Field key="p" label="Objetivo (contexto para a IA)">
            <TextInput multiline value={node.props.purpose ?? ''} onCommit={(v) => set('purpose', v.trim() || undefined)} />
          </Field>,
        );
      break;
  }

  if (!simple && node.parent)
    fields.unshift(
      <Field key="__name" label="Nome na camada">
        <TextInput value={node.name ?? ''} placeholder={displayName({ ...node, name: undefined } as Node)} onCommit={(v) => dispatch({ ops: [{ op: 'update', id: node.id, path: 'name', value: v.trim() || undefined }], label: 'Renomear', author: 'user' })} />
      </Field>,
    );

  if (!fields.length) return simple ? <p className="panel-hint">Nada editável neste bloco.</p> : null;
  return <div className="group">{fields}</div>;
}

function ShapeColor({ node }: { node: Extract<Node, { type: 'shape' }> }) {
  const tokens = useEditor((s) => s.doc.tokens);
  const dispatch = useEditor((s) => s.dispatch);
  return <ColorField value={node.props.color} tokens={tokens} onChange={(v) => v && dispatch(commands.setProp(node.id, 'color', v))} />;
}

// ─── Estilo ─────────────────────────────────────────────────────────────────

function StyleTab({ node }: { node: Node }) {
  const tokens = useEditor((s) => s.doc.tokens);
  const clipboard = useEditor((s) => s.styleClipboard);
  const copyStyle = useEditor((s) => s.copyStyle);
  const dispatch = useEditor((s) => s.dispatch);
  const doc = useEditor((s) => s.doc);
  const { get, set, field } = useStyle(node);
  const isTextual = node.type === 'text' || node.type === 'button';
  const bg = get('background');
  const radius = get('radius');
  const border = get('border');
  const shadow = get('shadow');

  return (
    <div className="group">
      <div className="row-actions">
        <button type="button" className="btn btn--small" onClick={() => copyStyle(node.style)}>
          <Copy size={12} /> Copiar estilo
        </button>
        <button type="button" className="btn btn--small" disabled={!clipboard} onClick={() => clipboard && dispatch(commands.pasteStyle(doc, node.id, clipboard))}>
          <ClipboardPaste size={12} /> Colar estilo
        </button>
      </div>

      {isTextual && (
        <Field label="Estilo de texto" {...field('textStyle')}>
          <Select value={get('textStyle')} placeholder="padrão" onChange={(v) => set('textStyle', v)} options={Object.keys(tokens.type).map((k) => ({ value: k, label: `${k} · ${tokens.type[k]!.size}px` }))} />
        </Field>
      )}
      {(isTextual || node.type === 'icon' || node.type === 'divider' || isContainerType(node.type) || node.type === 'section') && (
        <Field label={isTextual || node.type === 'icon' ? 'Cor do texto' : node.type === 'divider' ? 'Cor da linha' : 'Cor do conteúdo'} {...field('color')}>
          <ColorField value={get('color') as never} tokens={tokens} onChange={(v) => set('color', v)} />
        </Field>
      )}
      {node.type === 'text' && (
        <Field label="Alinhamento" {...field('textAlign')}>
          <Segmented value={get('textAlign')} onChange={(v) => set('textAlign', v)} options={[{ value: 'left', label: 'Esq.' }, { value: 'center', label: 'Centro' }, { value: 'right', label: 'Dir.' }]} />
        </Field>
      )}

      {node.type !== 'text' && node.type !== 'divider' && node.type !== 'shape' && (
        <Field label="Fundo" {...field('background')}>
          {bg && bg.kind !== 'color' ? (
            <span className="muted">{bg.kind === 'gradient' ? 'Gradiente' : 'Imagem'} (edição completa em breve)</span>
          ) : (
            <ColorField value={bg?.kind === 'color' ? (bg.color as never) : undefined} tokens={tokens} onChange={(v) => set('background', v === undefined ? undefined : { kind: 'color', color: v })} />
          )}
        </Field>
      )}

      {node.type !== 'text' && node.type !== 'divider' && (
        <Field label="Cantos" {...field('radius')}>
          {Array.isArray(radius) ? (
            <div className="corners">
              {(['↖', '↗', '↘', '↙'] as const).map((label, i) => (
                <label key={label} title={['Superior esquerdo', 'Superior direito', 'Inferior direito', 'Inferior esquerdo'][i]}>
                  <span>{label}</span>
                  <NumberInput
                    value={radius[i]}
                    min={0}
                    max={999}
                    onChange={(v) => {
                      const next = [...radius] as [number, number, number, number];
                      next[i] = v ?? 0;
                      set('radius', next, true);
                    }}
                  />
                </label>
              ))}
              <button type="button" className="link-btn" onClick={() => set('radius', radius[0])}>
                todos iguais
              </button>
            </div>
          ) : (
            <div className="stack-sm">
              <SpaceField group="radius" value={radius as never} scale={tokens.radius} onChange={(v) => set('radius', v, true)} />
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  const n = isTokenRef(radius) ? tokens.radius[radius.token.split('.')[1]!] ?? 0 : (radius as number | undefined) ?? 0;
                  set('radius', [n, n, n, n]);
                }}
              >
                por canto
              </button>
            </div>
          )}
        </Field>
      )}

      {node.type !== 'text' && node.type !== 'divider' && node.type !== 'shape' && (
        <Field label="Borda" {...field('border')}>
          <div className="stack-sm">
            <NumberInput
              value={border?.width}
              min={0}
              max={32}
              suffix="px"
              placeholder="0"
              onChange={(w) => set('border', w ? { width: w, style: border?.style ?? 'solid', color: border?.color ?? { token: 'color.border' } } : undefined, true)}
            />
            {border && <ColorField value={border.color as never} tokens={tokens} onChange={(c) => c && set('border', { ...border, color: c })} />}
          </div>
        </Field>
      )}

      {node.type !== 'text' && node.type !== 'divider' && node.type !== 'shape' && (
        <Field label="Sombra" {...field('shadow')}>
          <Select
            value={isTokenRef(shadow) ? shadow.token.split('.')[1] : shadow ? '__custom' : undefined}
            placeholder="nenhuma"
            onChange={(v) => v !== '__custom' && set('shadow', v ? { token: `shadow.${v}` } : undefined)}
            options={[...Object.keys(tokens.shadow).map((k) => ({ value: k, label: k })), ...(shadow && !isTokenRef(shadow) ? [{ value: '__custom', label: 'personalizada' }] : [])]}
          />
        </Field>
      )}

      <Field label="Opacidade" {...field('opacity')}>
        <span className="range">
          <input type="range" min={0} max={1} step={0.05} value={get('opacity') ?? 1} onChange={(e) => set('opacity', Number(e.target.value) === 1 ? undefined : Number(e.target.value), true)} />
          <span className="muted">{Math.round((get('opacity') ?? 1) * 100)}%</span>
        </span>
      </Field>
    </div>
  );
}

// ─── Layout ─────────────────────────────────────────────────────────────────

const ALIGN = [
  { value: 'start', label: 'Início' },
  { value: 'center', label: 'Centro' },
  { value: 'end', label: 'Fim' },
  { value: 'stretch', label: 'Esticar' },
] as const;

function LayoutTab({ node }: { node: Node }) {
  const tokens = useEditor((s) => s.doc.tokens);
  const dispatch = useEditor((s) => s.dispatch);
  const { get, set, field, viewport } = useStyle(node);
  const isBox = node.type === 'section' || isContainerType(node.type);
  const display = get('display') ?? (node.type === 'grid' ? 'grid' : isBox ? 'flex' : undefined);
  const padding = get('padding');
  const [pv, ph] = Array.isArray(padding) ? [padding[0], padding[1]] : [padding, padding];
  const setPadding = (v: typeof pv, h: typeof ph) => {
    if (v === undefined && h === undefined) return set('padding', undefined);
    if (JSON.stringify(v) === JSON.stringify(h)) return set('padding', v, true);
    set('padding', [v ?? 0, h ?? 0, v ?? 0, h ?? 0], true);
  };
  const width = get('width');

  return (
    <div className="group">
      {viewport !== 'base' && node.parent && (
        <Field label={`Visível no ${viewport === 'tablet' ? 'tablet' : 'celular'}`} {...field('display')}>
          <Segmented
            value={get('display') === 'none' ? 'hide' : 'show'}
            onChange={(v) => set('display', v === 'hide' ? 'none' : undefined)}
            options={[
              { value: 'show', label: 'Mostrar' },
              { value: 'hide', label: 'Ocultar' },
            ]}
          />
        </Field>
      )}

      {isBox && (
        <>
          <Field label="Arranjo" {...field('display')}>
            <Segmented
              value={display === 'grid' ? 'grid' : 'flex'}
              onChange={(v) => set('display', v)}
              options={[
                { value: 'flex', label: 'Flex' },
                { value: 'grid', label: 'Grade' },
              ]}
            />
          </Field>
          {display === 'grid' ? (
            <Field label="Colunas" {...field('columns')}>
              <NumberInput value={get('columns')} min={1} max={12} onChange={(v) => set('columns', v, true)} />
            </Field>
          ) : (
            <>
              <Field label="Direção" {...field('direction')}>
                <Segmented
                  value={get('direction') ?? 'column'}
                  onChange={(v) => set('direction', v)}
                  options={[
                    { value: 'column', label: 'Vertical' },
                    { value: 'row', label: 'Horizontal' },
                  ]}
                />
              </Field>
              <Field label="Quebrar linha" {...field('wrap')}>
                <Segmented value={get('wrap') ? 'yes' : 'no'} onChange={(v) => set('wrap', v === 'yes' || undefined)} options={[{ value: 'no', label: 'Não' }, { value: 'yes', label: 'Sim' }]} />
              </Field>
              <Field label="Distribuir" {...field('justify')}>
                <Select
                  value={get('justify')}
                  placeholder="início"
                  onChange={(v) => set('justify', v)}
                  options={[
                    { value: 'center', label: 'centro' },
                    { value: 'end', label: 'fim' },
                    { value: 'between', label: 'espaço entre' },
                    { value: 'around', label: 'espaço em volta' },
                  ]}
                />
              </Field>
            </>
          )}
          <Field label="Alinhar itens" {...field('align')}>
            <Segmented value={get('align')} onChange={(v) => set('align', v)} options={ALIGN.map((a) => ({ ...a }))} />
          </Field>
          <Field label="Espaço entre itens" {...field('gap')}>
            <SpaceField value={get('gap') as never} scale={tokens.space} onChange={(v) => set('gap', v, true)} />
          </Field>
          <Field label="Respiro vertical" {...field('padding')}>
            <SpaceField value={pv as never} scale={tokens.space} onChange={(v) => setPadding(v as never, ph)} />
          </Field>
          <Field label="Respiro lateral" {...field('padding')}>
            <SpaceField value={ph as never} scale={tokens.space} onChange={(h) => setPadding(pv, h as never)} />
          </Field>
        </>
      )}

      {node.type !== 'section' && (
        <>
          <Field label="Largura" {...field('width')}>
            <div className="stack-sm">
              <Select
                value={typeof width === 'number' ? '__px' : (width as string | undefined)}
                placeholder="automática"
                onChange={(v) => set('width', v === '__px' ? 320 : v)}
                options={[
                  { value: 'fill', label: 'preencher' },
                  { value: 'fit', label: 'ajustar ao conteúdo' },
                  { value: '__px', label: 'fixa (px)' },
                ]}
              />
              {typeof width === 'number' && <NumberInput value={width} min={0} max={4000} suffix="px" onChange={(v) => set('width', v ?? 0, true)} />}
            </div>
          </Field>
          <Field label="Largura máxima" {...field('maxWidth')}>
            <NumberInput value={typeof get('maxWidth') === 'number' ? (get('maxWidth') as number) : undefined} min={0} max={4000} suffix="px" placeholder="—" onChange={(v) => set('maxWidth', v, true)} />
          </Field>
          <Field label="Posição no pai" {...field('alignSelf')}>
            <Segmented value={get('alignSelf')} onChange={(v) => set('alignSelf', v)} options={ALIGN.map((a) => ({ ...a }))} />
          </Field>
        </>
      )}

      {node.type === 'image' && (
        <Field label="Proporção" {...field('aspect')}>
          <Select
            value={get('aspect')}
            placeholder="original"
            onChange={(v) => set('aspect', v)}
            options={['1/1', '4/3', '3/2', '16/9', '16/7', '4/5', '3/4'].map((v) => ({ value: v, label: v.replace('/', ':') }))}
          />
        </Field>
      )}

      {node.type === 'shape' && (
        <>
          <Field label="Tamanho" {...field('width')}>
            <NumberInput
              value={typeof width === 'number' ? width : undefined}
              min={0}
              max={4000}
              suffix="px"
              onChange={(v) => {
                const tx = commands.setStyle(node.id, viewport, 'width', v);
                tx.ops.push(...commands.setStyle(node.id, viewport, 'height', v).ops);
                dispatch(tx, { mergeKey: `${node.id}:${viewport}:size` });
              }}
            />
          </Field>
          {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
            <Field key={side} label={{ top: 'Topo', right: 'Direita', bottom: 'Base', left: 'Esquerda' }[side]} {...field(side)}>
              <NumberInput value={typeof get(side) === 'number' ? (get(side) as number) : undefined} min={-4000} max={4000} suffix="px" placeholder="—" onChange={(v) => set(side, v, true)} />
            </Field>
          ))}
        </>
      )}
    </div>
  );
}

// ─── Sem seleção ────────────────────────────────────────────────────────────

function PageSettings() {
  const doc = useEditor((s) => s.doc);
  const pageId = useEditor((s) => s.pageId);
  const editMode = useEditor((s) => s.editMode);
  const dispatch = useEditor((s) => s.dispatch);
  const page = doc.nodes[pageId];
  if (!page || page.type !== 'page') return null;
  const set = (key: string, v: unknown) => dispatch(commands.setProp(pageId, key, v, 'Editar página'));

  return (
    <div className="inspector">
      <header className="inspector__head">
        <span className="inspector__type">Página</span>
        <span className="inspector__name">{page.props.path}</span>
      </header>
      {editMode === 'advanced' ? (
        <div className="group">
          <Field label="Título (aba e buscadores)">
            <TextInput value={page.props.title} onCommit={(v) => set('title', v)} />
          </Field>
          <Field label="Descrição">
            <TextInput multiline value={page.props.description ?? ''} onCommit={(v) => set('description', v || undefined)} />
          </Field>
        </div>
      ) : (
        <p className="panel-hint">Clique num texto, imagem ou botão destacado para editar.</p>
      )}
      <div className="shortcuts">
        <h3 className="panel-title">Atalhos</h3>
        <dl>
          <dt>Clique</dt>
          <dd>seleciona a seção; cliques seguidos descem um nível</dd>
          <dt>Duplo clique</dt>
          <dd>vai direto ao elemento e edita o texto</dd>
          <dt>Esc / Enter</dt>
          <dd>sobe / desce um nível</dd>
          <dt>Ctrl/Cmd Z</dt>
          <dd>desfaz (Shift para refazer)</dd>
          <dt>Ctrl/Cmd D</dt>
          <dd>duplica</dd>
          <dt>Alt ↑ ↓</dt>
          <dd>move entre irmãos</dd>
          <dt>Delete</dt>
          <dd>exclui</dd>
        </dl>
      </div>
    </div>
  );
}
