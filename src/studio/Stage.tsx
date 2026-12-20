import { useRef, type PointerEvent as RPointerEvent } from 'react';
import { Presenter } from './Shell';
import { CAPTION_STYLES, type Draft, type El, type Scene } from './store';

export const ratioValue = (r: Draft['ratio']) => (r === '16:9' ? 16 / 9 : r === '9:16' ? 9 / 16 : 1);

function ElementView({ el }: { el: El }) {
  if (el.kind === 'text') {
    return (
      <div className="sg-text" style={{
        color: el.color, fontWeight: el.weight ?? 600, textAlign: el.align ?? 'left', fontSize: `${el.size ?? 4}cqw`,
        background: el.bg, borderRadius: el.bg ? '999px' : undefined, justifyContent: el.bg ? 'center' : undefined,
        fontFamily: el.font ? `'${el.font}', var(--font)` : undefined,
      }}>{el.text}</div>
    );
  }
  if (el.kind === 'image') {
    return el.image?.startsWith('data:')
      ? <img className="sg-img" src={el.image} alt="" draggable={false} />
      : <div className="sg-img" style={{ background: el.image ?? el.color }} />;
  }
  const s = el.shape ?? 'rect';
  return (
    <svg className="sg-shape" viewBox="0 0 100 100" preserveAspectRatio="none">
      {s === 'rect' && <rect x="0" y="0" width="100" height="100" rx="6" fill={el.color} />}
      {s === 'circle' && <ellipse cx="50" cy="50" rx="50" ry="50" fill={el.color} />}
      {s === 'triangle' && <path d="M50 0L100 100H0z" fill={el.color} />}
      {s === 'line' && <rect x="0" y="44" width="100" height="12" rx="6" fill={el.color} />}
    </svg>
  );
}

type Props = {
  scene: Scene; ratio: Draft['ratio']; captions?: string | null; captionText?: string;
  interactive?: boolean; selected?: string | null; onSelect?: (id: string | null) => void;
  onChange?: (id: string, patch: Partial<El>) => void; onEditText?: (id: string, text: string) => void;
};

/** Draws one scene at any size: everything is in percent of the frame, text in container units. */
export default function Stage({ scene, ratio, captions, captionText, interactive, selected, onSelect, onChange, onEditText }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = (e: RPointerEvent, el: El, mode: 'move' | 'resize') => {
    if (!interactive || !ref.current) return;
    e.stopPropagation();
    onSelect?.(el.id);
    if ((e.target as HTMLElement).isContentEditable) return;
    e.preventDefault();
    const box = ref.current.getBoundingClientRect();
    const sx = e.clientX, sy = e.clientY, start = { ...el };
    const move = (ev: PointerEvent) => {
      const dx = ((ev.clientX - sx) / box.width) * 100, dy = ((ev.clientY - sy) / box.height) * 100;
      if (mode === 'move') onChange?.(el.id, { x: Math.round((start.x + dx) * 10) / 10, y: Math.round((start.y + dy) * 10) / 10 });
      else onChange?.(el.id, { w: Math.max(3, Math.round((start.w + dx) * 10) / 10), h: Math.max(2, Math.round((start.h + dy) * 10) / 10) });
    };
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  const cap = CAPTION_STYLES.find((c) => c.id === captions);
  const capText = captionText ?? scene.script.split(/(?<=[.!?])\s+/)[0];
  const avatarPos = scene.layout === 'left' ? 'left' : scene.layout === 'right' ? 'right' : 'center';
  return (
    <div ref={ref} className="sg" style={{ aspectRatio: String(ratioValue(ratio)), background: scene.bg }}
      onPointerDown={() => interactive && onSelect?.(null)}>
      {scene.avatar && (
        <div className={`sg-avatar ${avatarPos}${selected === 'avatar' ? ' selected' : ''}`}
          onPointerDown={(e) => { if (interactive) { e.stopPropagation(); onSelect?.('avatar'); } }}>
          <Presenter look={scene.look} />
        </div>
      )}
      {scene.elements.map((el) => (
        <div key={el.id} className={`sg-el${selected === el.id ? ' selected' : ''}`}
          style={{ left: `${el.x}%`, top: `${el.y}%`, width: `${el.w}%`, height: `${el.h}%`, opacity: el.opacity ?? 1 }}
          onPointerDown={(e) => drag(e, el, 'move')}
          onDoubleClick={(e) => {
            if (!interactive || el.kind !== 'text') return;
            const t = (e.currentTarget.querySelector('.sg-text') as HTMLElement | null);
            if (!t) return;
            t.contentEditable = 'true'; t.focus();
            document.getSelection()?.selectAllChildren(t);
            t.onblur = () => { t.contentEditable = 'false'; onEditText?.(el.id, t.innerText); };
          }}>
          <ElementView el={el} />
          {interactive && selected === el.id && <span className="sg-handle" onPointerDown={(e) => drag(e, el, 'resize')} aria-hidden="true" />}
        </div>
      ))}
      {cap && capText && (
        <div className="sg-caption"><span style={{ color: cap.color, background: cap.box }}>{capText}</span></div>
      )}
    </div>
  );
}
