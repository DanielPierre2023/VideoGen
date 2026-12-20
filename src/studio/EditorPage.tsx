import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, navigate, setParam, useLocation } from '../router';
import Icon from './Icon';
import { Mark, Modal, HelpPanel } from './Shell';
import Stage from './Stage';
import {
  AiPanel, BrandPanel, CaptionsPanel, ElementsPanel, InteractivityPanel, LayersPanel, MediaPanel, MusicPanel, ScenePanel, ScreenPanel, TemplatesPanel,
  type PanelApi,
} from './Panels';
import { MUSIC, VOICES, fmtTime, newScene, sceneSeconds, uid, useStudio, words, type Draft, type El, type Scene } from './store';

const MENUS = [
  { id: 'scene', icon: 'avatar', label: 'Avatar', title: 'Avatar' },
  { id: 'brand', icon: 'brand', label: 'Brand', title: 'Brand' },
  { id: 'ai', icon: 'sparkle', label: 'AI Tools', title: 'AI Tools' },
  { id: 'media', icon: 'media', label: 'Media', title: 'Media' },
  { id: 'element', icon: 'element', label: 'Elements', title: 'Elements' },
  { id: 'music', icon: 'music', label: 'Music', title: 'Music' },
  { id: 'caption', icon: 'cc', label: 'Captions', title: 'Captions' },
  { id: 'interactivity', icon: 'pointer', label: 'Interactivity', title: 'Interactivity' },
  { id: 'screenRecord', icon: 'screen', label: 'Screen Recorder', title: 'Screen Recorder' },
  { id: 'templates', icon: 'templates', label: 'Templates', title: 'Templates' },
  { id: 'layer', icon: 'layers', label: 'Layers', title: 'Layers' },
];

/* ---------- preview player ---------- */
function Player({ draft, onClose }: { draft: Draft; onClose: () => void }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [t, setT] = useState(0);
  const total = draft.scenes.reduce((a, s) => a + sceneSeconds(s, draft.speed), 0);
  const before = draft.scenes.slice(0, i).reduce((a, s) => a + sceneSeconds(s, draft.speed), 0);
  const scene = draft.scenes[i];
  const len = scene ? sceneSeconds(scene, draft.speed) : 0;
  const [spoken, setSpoken] = useState('');

  useEffect(() => {
    if (!playing || !scene) return;
    const synth = window.speechSynthesis;
    let done = false;
    const next = () => { if (done) return; done = true; if (i + 1 < draft.scenes.length) { setI(i + 1); setT(0); } else setPlaying(false); };
    let timer = 0;
    const start = performance.now();
    const tick = window.setInterval(() => setT((performance.now() - start) / 1000), 100);
    if (synth && scene.script.trim()) {
      synth.cancel();
      const u = new SpeechSynthesisUtterance(scene.script);
      u.rate = draft.speed; u.pitch = draft.pitch;
      const vs = synth.getVoices(); if (vs.length) u.voice = vs[VOICES.indexOf(draft.voice) % vs.length];
      u.onboundary = (e) => setSpoken(scene.script.slice(0, e.charIndex).split(/(?<=[.!?])\s+/).pop() ?? '');
      u.onend = next;
      synth.speak(u);
      timer = window.setTimeout(next, (len + 4) * 1000); // safety net if speech never ends
    } else timer = window.setTimeout(next, len * 1000);
    return () => { done = true; clearTimeout(timer); clearInterval(tick); synth?.cancel(); };
  }, [i, playing]); // eslint-disable-line react-hooks/exhaustive-deps

  const sentence = (() => {
    if (!scene) return '';
    const parts = scene.script.split(/(?<=[.!?])\s+/);
    const idx = Math.min(parts.length - 1, Math.floor((t / Math.max(1, len)) * parts.length));
    return spoken ? scene.script.split(/(?<=[.!?])\s+/).find((p) => p.startsWith(spoken.split(' ')[0] ?? '')) ?? parts[idx] : parts[idx];
  })();
  const music = MUSIC.find((m) => m.id === draft.music);
  return (
    <div className="ed-player">
      <div className={`ed-player-stage t-${scene?.transition ?? 'none'}`} key={i}>
        {scene && <Stage scene={scene} ratio={draft.ratio} captions={draft.captions} captionText={sentence} />}
      </div>
      <div className="ed-player-bar">
        <button type="button" className="st-icon-btn dark" aria-label={playing ? 'Pause' : 'Play'} onClick={() => { if (!playing && i === draft.scenes.length - 1 && t >= len) { setI(0); } setPlaying(!playing); }}>
          <Icon name={playing ? 'pause' : 'play'} size={18} />
        </button>
        <div className="ed-progress"><span style={{ width: `${Math.min(100, ((before + Math.min(t, len)) / Math.max(1, total)) * 100)}%` }} /></div>
        <span className="ed-time">{fmtTime(before + Math.min(t, len))} / {fmtTime(total)}</span>
        <span className="ed-player-meta">Scene {i + 1} of {draft.scenes.length}{music ? ` · ♪ ${music.name}` : ''}</span>
        <button type="button" className="st-btn st-btn-line sm" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

/* ---------- editor ---------- */
export default function EditorPage() {
  const { search } = useLocation();
  const panel = search.get('panel') ?? 'scene';
  const { draft, setDraft, notify, setVideos, settings } = useStudio();
  const [sceneId, setSceneId] = useState(draft.scenes[0]?.id);
  const [selected, setSelected] = useState<string | null>(null);
  const [timeline, setTimeline] = useState(true);
  const [panelOpen, setPanelOpen] = useState(true);
  const [preview, setPreview] = useState(false);
  const [submit, setSubmit] = useState(false);
  const [res, setRes] = useState(settings.defaultResolution);
  const history = useRef<{ past: Draft[]; future: Draft[]; last: number }>({ past: [], future: [], last: 0 });
  const [, force] = useState(0);

  const sceneIndex = Math.max(0, draft.scenes.findIndex((s) => s.id === sceneId));
  const scene = draft.scenes[sceneIndex] ?? draft.scenes[0];
  useEffect(() => { if (!draft.scenes.some((s) => s.id === sceneId)) setSceneId(draft.scenes[0]?.id); }, [draft.scenes, sceneId]);

  const update = useCallback((fn: (d: Draft) => Draft) => {
    setDraft((d) => {
      const h = history.current;
      if (Date.now() - h.last > 700) { h.past = [...h.past.slice(-60), d]; h.future = []; }
      h.last = Date.now();
      return fn(d);
    });
    force((n) => n + 1);
  }, [setDraft]);
  const undo = () => { const h = history.current; const p = h.past.pop(); if (!p) return; h.future.push(draft); h.last = 0; setDraft(p); force((n) => n + 1); };
  const redo = () => { const h = history.current; const f = h.future.pop(); if (!f) return; h.past.push(draft); h.last = 0; setDraft(f); force((n) => n + 1); };

  const updateScene = useCallback((patch: Partial<Scene> | ((s: Scene) => Scene)) => {
    update((d) => ({ ...d, scenes: d.scenes.map((s) => (s.id !== scene.id ? s : typeof patch === 'function' ? patch(s) : { ...s, ...patch })) }));
  }, [update, scene?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const addElement = (el: Omit<El, 'id'>) => {
    const id = uid();
    updateScene((s) => {
      // Step a new item down (then right) until it no longer sits on top of an existing one.
      let { x, y } = el;
      const clash = (cx: number, cy: number) => s.elements.some((e) => Math.abs(e.x - cx) < 4 && Math.abs(e.y - cy) < Math.max(4, el.h * 0.8));
      for (let n = 0; n < 12 && clash(x, y); n++) {
        if (y + el.h + 2 + el.h <= 100) y += el.h + 2; else { y = el.y; x = Math.min(100 - el.w, x + 6); }
      }
      return { ...s, elements: [...s.elements, { ...el, x, y, id }] };
    });
    setSelected(id);
  };
  const patchEl = (id: string, p: Partial<El>) => updateScene((s) => ({ ...s, elements: s.elements.map((e) => (e.id === id ? { ...e, ...p } : e)) }));
  const removeSelected = () => {
    if (!selected) return;
    if (selected === 'avatar') updateScene({ avatar: false });
    else updateScene((s) => ({ ...s, elements: s.elements.filter((e) => e.id !== selected) }));
    setSelected(null);
  };
  const addScene = (after = sceneIndex, copy?: Scene) => {
    const s = copy ? { ...copy, id: uid(), elements: copy.elements.map((e) => ({ ...e, id: uid() })) } : { ...newScene(scene?.look ?? 'avery'), bg: scene?.bg ?? '#f7f8fa' };
    update((d) => ({ ...d, scenes: [...d.scenes.slice(0, after + 1), s, ...d.scenes.slice(after + 1)] }));
    setSceneId(s.id);
  };
  const deleteScene = (id: string) => {
    if (draft.scenes.length <= 1) { notify('A video needs at least one scene'); return; }
    update((d) => ({ ...d, scenes: d.scenes.filter((s) => s.id !== id) }));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !typing) { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y' && !typing) { e.preventDefault(); redo(); }
      else if ((e.key === 'Delete' || e.key === 'Backspace') && selected && !typing) { e.preventDefault(); removeSelected(); }
      else if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const api: PanelApi = { draft, scene, sceneIndex, update, updateScene, addElement, selected, setSelected, setPanel: (p) => setParam('panel', p) };
  const menu = MENUS.find((m) => m.id === panel) ?? MENUS[0];
  const total = draft.scenes.reduce((a, s) => a + sceneSeconds(s, draft.speed), 0);
  const selEl = scene?.elements.find((e) => e.id === selected);

  const doSubmit = () => {
    const v = { id: uid(), name: draft.name || 'Untitled Video', created: Date.now(), scenes: draft.scenes.length, color: draft.scenes[0]?.bg ?? '#f7f8fa', duration: total, status: 'processing' as const };
    setVideos((vs) => [v, ...vs]);
    setSubmit(false);
    notify(`“${v.name}” submitted at ${res}. Find it in Projects.`);
  };

  if (!scene) return null;
  return (
    <div className="ed">
      <header className="ed-head">
        <div className="ed-head-left">
          <Link to="/home" className="st-icon-btn" aria-label="Back to Home"><Icon name="arrowLeft" size={18} /></Link>
          <Mark size={24} />
          <label className="ed-name">
            <span className="sr-only">Video name</span>
            <input value={draft.name} onChange={(e) => update((d) => ({ ...d, name: e.target.value }))} placeholder="Untitled Video" />
          </label>
        </div>
        <div className="ed-head-mid">
          <button type="button" className="st-icon-btn" aria-label="Undo" disabled={!history.current.past.length} onClick={undo}><Icon name="undo" size={18} /></button>
          <button type="button" className="st-icon-btn" aria-label="Redo" disabled={!history.current.future.length} onClick={redo}><Icon name="redo" size={18} /></button>
          <span className="ed-divider" />
          <label className="ed-ratio"><Icon name="ratio" size={16} />
            <select aria-label="Video size" value={draft.ratio} onChange={(e) => update((d) => ({ ...d, ratio: e.target.value as Draft['ratio'] }))}>
              <option value="16:9">Landscape 16:9</option><option value="9:16">Portrait 9:16</option><option value="1:1">Square 1:1</option>
            </select>
          </label>
        </div>
        <div className="ed-head-right">
          <button type="button" className="st-btn st-btn-line" onClick={() => setPreview(true)}><Icon name="play" size={14} />Preview</button>
          <button type="button" className="st-btn st-btn-dark" onClick={() => setSubmit(true)}>Submit</button>
        </div>
      </header>

      <div className="ed-body">
        <nav className="ed-rail" aria-label="Editor tools">
          {MENUS.map((m) => (
            <button key={m.id} type="button" className={`ed-rail-btn${panel === m.id && panelOpen ? ' on' : ''}`} aria-pressed={panel === m.id}
              disabled={m.id === 'layer' && scene.elements.length === 0 && !scene.avatar}
              onClick={() => { if (panel === m.id) setPanelOpen(!panelOpen); else { setParam('panel', m.id); setPanelOpen(true); } }}>
              <span className="ed-rail-icon"><Icon name={m.icon} size={20} /></span><span>{m.label}</span>
            </button>
          ))}
        </nav>

        {panelOpen && (
          <aside className="ed-panel" aria-label={menu.title}>
            <div className="ed-panel-head">
              <h2>{menu.title}{menu.id === 'scene' && <span className="ed-panel-sub"> · Scene {sceneIndex + 1}</span>}</h2>
              <button type="button" className="st-icon-btn" aria-label="Close panel" onClick={() => setPanelOpen(false)}><Icon name="chevronLeft" size={18} /></button>
            </div>
            <div className="ed-panel-body" key={menu.id + scene.id}>
              {menu.id === 'scene' && <ScenePanel api={api} />}
              {menu.id === 'brand' && <BrandPanel api={api} />}
              {menu.id === 'ai' && <AiPanel api={api} />}
              {menu.id === 'media' && <MediaPanel api={api} />}
              {menu.id === 'element' && <ElementsPanel api={api} />}
              {menu.id === 'music' && <MusicPanel api={api} />}
              {menu.id === 'caption' && <CaptionsPanel api={api} />}
              {menu.id === 'interactivity' && <InteractivityPanel api={api} />}
              {menu.id === 'screenRecord' && <ScreenPanel api={api} />}
              {menu.id === 'templates' && <TemplatesPanel api={api} />}
              {menu.id === 'layer' && <LayersPanel api={api} />}
            </div>
          </aside>
        )}

        <section className="ed-work">
          <div className="ed-canvas" onPointerDown={() => setSelected(null)}>
            {selected && (
              <div className="ed-toolbar" onPointerDown={(e) => e.stopPropagation()}>
                {selEl?.kind === 'text' && (<>
                  <button type="button" className="st-icon-btn" aria-label="Smaller text" onClick={() => patchEl(selEl.id, { size: Math.max(1, (selEl.size ?? 4) - 0.4) })}>A−</button>
                  <span className="ed-tb-val">{(selEl.size ?? 4).toFixed(1)}</span>
                  <button type="button" className="st-icon-btn" aria-label="Bigger text" onClick={() => patchEl(selEl.id, { size: (selEl.size ?? 4) + 0.4 })}>A+</button>
                  <button type="button" className={`st-icon-btn${(selEl.weight ?? 600) >= 700 ? ' on' : ''}`} aria-label="Bold" onClick={() => patchEl(selEl.id, { weight: (selEl.weight ?? 600) >= 700 ? 500 : 800 })}><b>B</b></button>
                  <select aria-label="Text align" value={selEl.align ?? 'left'} onChange={(e) => patchEl(selEl.id, { align: e.target.value as El['align'] })}>
                    <option value="left">Left</option><option value="center">Center</option><option value="right">Right</option>
                  </select>
                </>)}
                {selEl && (
                  <label className="ed-tb-color" aria-label="Colour"><span style={{ background: selEl.color }} />
                    <input type="color" value={selEl.color.startsWith('#') ? selEl.color : '#232833'} onChange={(e) => patchEl(selEl.id, { color: e.target.value })} /></label>
                )}
                {selEl && (
                  <label className="ed-tb-op">Opacity<input type="range" min="0.1" max="1" step="0.05" value={selEl.opacity ?? 1} onChange={(e) => patchEl(selEl.id, { opacity: +e.target.value })} /></label>
                )}
                {selected === 'avatar' && <button type="button" className="st-btn st-btn-line sm" onClick={() => setParam('panel', 'scene')}>Change look</button>}
                {selEl && <button type="button" className="st-icon-btn" aria-label="Duplicate" onClick={() => addElement({ ...selEl, x: selEl.x + 3, y: selEl.y + 3 })}><Icon name="copy" size={16} /></button>}
                <button type="button" className="st-icon-btn" aria-label="Delete" onClick={removeSelected}><Icon name="trash" size={16} /></button>
              </div>
            )}
            <div className={`ed-stage-wrap r-${draft.ratio.replace(':', 'x')}`}>
              <div className="ed-stage">
                <Stage scene={scene} ratio={draft.ratio} captions={draft.captions} interactive selected={selected} onSelect={setSelected}
                  onChange={patchEl} onEditText={(id, text) => patchEl(id, { text })} />
              </div>
            </div>
          </div>

          <div className="ed-script">
            <div className="ed-script-head">
              <span className="ed-chip">Scene {sceneIndex + 1}</span>
              <button type="button" className="ed-chip voice" onClick={() => setParam('panel', 'scene')}><Icon name="mic" size={14} />{draft.voice}</button>
              <span className="ed-script-meta">{words(scene.script)} words · ~{fmtTime(sceneSeconds(scene, draft.speed))}</span>
            </div>
            <textarea aria-label={`Script for scene ${sceneIndex + 1}`} className="ed-script-input" placeholder="Type your script..." value={scene.script}
              onChange={(e) => updateScene({ script: e.target.value })} rows={3} />
          </div>

          <div className={`ed-timeline${timeline ? '' : ' hidden'}`}>
            <div className="ed-tl-bar">
              <button type="button" className="st-icon-btn dark" aria-label="Play preview" onClick={() => setPreview(true)}><Icon name="play" size={16} /></button>
              <span className="ed-time">{fmtTime(total)}</span>
              <span className="ed-tl-count">{draft.scenes.length} {draft.scenes.length === 1 ? 'scene' : 'scenes'}</span>
              <button type="button" className="ed-tl-toggle" onClick={() => setTimeline(!timeline)}>{timeline ? 'Hide timeline' : 'Show timeline'}<Icon name="chevronDown" size={14} className={timeline ? '' : 'flip'} /></button>
            </div>
            {timeline && (
              <ol className="ed-scenes">
                {draft.scenes.map((s, i) => (
                  <li key={s.id} className={`ed-scene${s.id === scene.id ? ' on' : ''}`}>
                    <button type="button" className="ed-scene-thumb" onClick={() => { setSceneId(s.id); setSelected(null); }} aria-label={`Scene ${i + 1}`}>
                      <span className="ed-scene-mini"><Stage scene={s} ratio={draft.ratio} /></span>
                    </button>
                    <span className="ed-scene-num">{i + 1}</span>
                    <span className="ed-scene-time">{fmtTime(sceneSeconds(s, draft.speed))}</span>
                    <span className="ed-scene-actions">
                      <button type="button" aria-label={`Duplicate scene ${i + 1}`} onClick={() => addScene(i, s)}><Icon name="copy" size={12} /></button>
                      <button type="button" aria-label={`Delete scene ${i + 1}`} onClick={() => deleteScene(s.id)}><Icon name="trash" size={12} /></button>
                    </span>
                  </li>
                ))}
                <li><button type="button" className="ed-add-scene" aria-label="Add scene" onClick={() => addScene(draft.scenes.length - 1)}><Icon name="plus" size={20} /></button></li>
              </ol>
            )}
          </div>
        </section>
      </div>

      <Modal open={preview} onClose={() => setPreview(false)} title="Preview" wide>
        <Player draft={draft} onClose={() => setPreview(false)} />
      </Modal>
      <Modal open={submit} onClose={() => setSubmit(false)} title="Submit video">
        <div className="ed-submit">
          <label className="pn-field">Video name<input value={draft.name} onChange={(e) => update((d) => ({ ...d, name: e.target.value }))} /></label>
          <div className="pn-field">Resolution
            <div className="pn-seg three">{(['720p', '1080p', '4K'] as const).map((r) => <button key={r} type="button" className={res === r ? 'on' : ''} onClick={() => setRes(r)}>{r}</button>)}</div>
          </div>
          <label className="pn-toggle-row">Captions
            <button type="button" role="switch" aria-checked={!!draft.captions} className="switch" onClick={() => update((d) => ({ ...d, captions: d.captions ? null : 'clean' }))}><span className="knob" /></button>
          </label>
          <p className="pn-hint">{draft.scenes.length} scenes · about {fmtTime(total)} · {draft.ratio}</p>
          <button type="button" className="st-btn st-btn-dark full big" onClick={doSubmit}>Submit</button>
          <button type="button" className="st-btn st-btn-line full" onClick={() => { setSubmit(false); navigate('/projects'); }}>Go to Projects</button>
        </div>
      </Modal>
      <HelpPanel />
    </div>
  );
}
