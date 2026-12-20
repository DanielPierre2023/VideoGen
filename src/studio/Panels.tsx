import { useRef, useState, type ReactNode } from 'react';
import { navigate } from '../router';
import Icon from './Icon';
import { Presenter } from './Shell';
import {
  AVATARS, BACKGROUNDS, CAPTION_STYLES, MUSIC, VOICES, newScene, uid,
  type Draft, type El, type Scene, useStudio,
} from './store';

export type PanelApi = {
  draft: Draft; scene: Scene; sceneIndex: number;
  update: (fn: (d: Draft) => Draft) => void;
  updateScene: (patch: Partial<Scene> | ((s: Scene) => Scene)) => void;
  addElement: (el: Omit<El, 'id'>) => void;
  selected: string | null; setSelected: (id: string | null) => void;
  setPanel: (p: string) => void;
};

function Section({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="pn-sec">
      <div className="pn-sec-head"><h3>{title}</h3>{action}</div>
      {children}
    </section>
  );
}

/* ---------- Avatar / scene ---------- */
export function ScenePanel({ api }: { api: PanelApi }) {
  const { draft, scene, update, updateScene } = api;
  const [sub, setSub] = useState<'home' | 'looks' | 'voice'>('home');
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
  const hear = () => {
    if (!synth) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(scene.script || 'Hello! This is how I sound.');
    u.rate = draft.speed; u.pitch = draft.pitch;
    const vs = synth.getVoices(); const i = VOICES.indexOf(draft.voice);
    if (vs.length) u.voice = vs[i % vs.length];
    synth.speak(u);
  };
  if (sub === 'looks') {
    return (
      <>
        <button type="button" className="pn-back" onClick={() => setSub('home')}><Icon name="chevronLeft" size={16} />Looks</button>
        <div className="pn-grid2">
          {AVATARS.map((a) => (
            <button key={a.id} type="button" className={`pn-look${scene.look === a.id ? ' on' : ''}`} onClick={() => updateScene({ look: a.id, avatar: true })} style={{ background: a.bg }}>
              <Presenter look={a.id} className="pn-look-fig" />
              <span>{a.name}</span>
            </button>
          ))}
        </div>
        <button type="button" className="st-btn st-btn-line full" onClick={() => update((d) => ({ ...d, scenes: d.scenes.map((s) => ({ ...s, look: scene.look })) }))}>Add avatar to all scenes</button>
      </>
    );
  }
  if (sub === 'voice') {
    return (
      <>
        <button type="button" className="pn-back" onClick={() => setSub('home')}><Icon name="chevronLeft" size={16} />Edit Voice</button>
        <ul className="pn-list">
          {VOICES.map((v) => (
            <li key={v}><button type="button" className={`pn-row${draft.voice === v ? ' on' : ''}`} onClick={() => update((d) => ({ ...d, voice: v }))}>
              <span className="pn-voice-dot"><Icon name="mic" size={14} /></span>{v}{draft.voice === v && <Icon name="check" size={16} className="pn-check" />}
            </button></li>
          ))}
        </ul>
        <label className="pn-slider">Speed <b>{draft.speed.toFixed(1)}x</b>
          <input type="range" min="0.5" max="1.5" step="0.1" value={draft.speed} onChange={(e) => update((d) => ({ ...d, speed: +e.target.value }))} /></label>
        <label className="pn-slider">Pitch <b>{draft.pitch.toFixed(1)}</b>
          <input type="range" min="0.5" max="1.5" step="0.1" value={draft.pitch} onChange={(e) => update((d) => ({ ...d, pitch: +e.target.value }))} /></label>
        <button type="button" className="st-btn st-btn-dark full" onClick={hear}><Icon name="play" size={14} />Play voice</button>
      </>
    );
  }
  const a = AVATARS.find((x) => x.id === scene.look) ?? AVATARS[0];
  return (
    <div className="pn-stack">
      <Section title="Avatar">
        {scene.avatar ? (
          <div className="pn-avatar-card" style={{ background: a.bg }}>
            <Presenter look={a.id} className="pn-avatar-fig" />
            <div className="pn-avatar-info"><b>{a.name}</b><span>Studio look</span></div>
            <div className="pn-avatar-actions">
              <button type="button" className="st-btn st-btn-line sm" onClick={() => setSub('looks')}>Change look</button>
              <button type="button" className="st-btn st-btn-line sm" onClick={() => updateScene({ avatar: false })}>Remove</button>
            </div>
          </div>
        ) : (
          <button type="button" className="pn-add-avatar" onClick={() => { updateScene({ avatar: true }); setSub('looks'); }}><Icon name="plus" size={18} />Add avatar</button>
        )}
      </Section>
      <Section title="Voice" action={<button type="button" className="pn-link" onClick={() => setSub('voice')}>Edit Voice</button>}>
        <button type="button" className="pn-voice" onClick={() => setSub('voice')}>
          <span className="pn-voice-dot"><Icon name="mic" size={14} /></span><span>{draft.voice}</span><small>{draft.speed.toFixed(1)}x</small>
          <Icon name="chevronRight" size={16} />
        </button>
      </Section>
      <Section title="Motion Engine">
        <div className="pn-seg">
          {(['III', 'IV'] as const).map((e) => (
            <button key={e} type="button" className={draft.engine === e ? 'on' : ''} onClick={() => update((d) => ({ ...d, engine: e }))}>
              Avatar {e}<small>{e === 'IV' ? 'Moves realistically like you' : 'Classic lip sync'}</small>
            </button>
          ))}
        </div>
      </Section>
      <Section title="Layout">
        <div className="pn-seg three">
          {(['left', 'center', 'right'] as const).map((l) => (
            <button key={l} type="button" className={scene.layout === l ? 'on' : ''} onClick={() => updateScene({ layout: l })}>{l[0].toUpperCase() + l.slice(1)}</button>
          ))}
        </div>
      </Section>
      <Section title="Avatar Background" action={<button type="button" className="pn-link" onClick={() => update((d) => ({ ...d, scenes: d.scenes.map((s) => ({ ...s, bg: scene.bg })) }))}>Apply to all scenes</button>}>
        <div className="pn-bgs">
          {BACKGROUNDS.map((b) => (
            <button key={b} type="button" aria-label={`Background ${b}`} className={`pn-bg${scene.bg === b ? ' on' : ''}`} style={{ background: b }} onClick={() => updateScene({ bg: b })} />
          ))}
          <label className="pn-bg pn-bg-custom" aria-label="Custom background colour"><Icon name="plus" size={16} />
            <input type="color" value={scene.bg.startsWith('#') ? scene.bg : '#ffffff'} onChange={(e) => updateScene({ bg: e.target.value })} /></label>
        </div>
      </Section>
      <Section title="Transition">
        <div className="pn-seg three">
          {(['none', 'fade', 'slide'] as const).map((t) => (
            <button key={t} type="button" className={scene.transition === t ? 'on' : ''} onClick={() => updateScene({ transition: t })}>{t[0].toUpperCase() + t.slice(1)}</button>
          ))}
        </div>
      </Section>
    </div>
  );
}

/* ---------- Brand ---------- */
export function BrandPanel({ api }: { api: PanelApi }) {
  const { brands } = useStudio();
  const { draft, update, scene, updateScene, selected, addElement } = api;
  const brand = brands.find((b) => b.id === draft.brandId) ?? brands[0];
  const applyColor = (c: string) => {
    if (selected && selected !== 'avatar') updateScene((s) => ({ ...s, elements: s.elements.map((e) => (e.id === selected ? { ...e, color: c } : e)) }));
    else updateScene({ bg: c });
  };
  const applyBrand = (all: boolean) => update((d) => ({
    ...d, brandId: brand.id,
    scenes: d.scenes.map((s, i) => (!all && s.id !== scene.id ? s : {
      ...s,
      elements: s.elements.map((e) => (e.kind === 'text' ? { ...e, color: e.weight && e.weight >= 700 ? brand.colors[1] ?? e.color : e.color, font: e.weight && e.weight >= 700 ? brand.titleFont : brand.bodyFont } : e.kind === 'shape' ? { ...e, color: brand.colors[(i % Math.max(1, brand.colors.length - 1))] ?? e.color } : e)),
    })),
  }));
  return (
    <div className="pn-stack">
      <Section title="Brand System" action={<button type="button" className="pn-link" onClick={() => navigate('/brand')}>Manage</button>}>
        <select className="pn-select" value={brand.id} onChange={(e) => update((d) => ({ ...d, brandId: e.target.value }))}>
          {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
      </Section>
      <Section title="Colors">
        <p className="pn-hint">{selected && selected !== 'avatar' ? 'Click a colour to paint the selected element.' : 'Click a colour to use it as the scene background.'}</p>
        <div className="pn-palette">
          {brand.colors.map((c) => <button key={c} type="button" className="pn-swatch" style={{ background: c }} aria-label={`Use ${c}`} title={c} onClick={() => applyColor(c)} />)}
        </div>
      </Section>
      <Section title="Fonts">
        <div className="pn-fonts">
          <button type="button" className="pn-font" style={{ fontFamily: brand.titleFont }} onClick={() => addElement({ kind: 'text', x: 8, y: 10, w: 60, h: 14, text: 'Your headline', size: 6, weight: 800, color: brand.colors[1] ?? '#232833', font: brand.titleFont })}><b>Aa</b><span>Title · {brand.titleFont}</span></button>
          <button type="button" className="pn-font" style={{ fontFamily: brand.bodyFont }} onClick={() => addElement({ kind: 'text', x: 8, y: 28, w: 50, h: 10, text: 'Body text', size: 3, weight: 500, color: '#4e5666', font: brand.bodyFont })}><b>Aa</b><span>Body · {brand.bodyFont}</span></button>
        </div>
      </Section>
      <Section title="Logos">
        {brand.logo ? (
          <button type="button" className="pn-logo" onClick={() => addElement({ kind: 'image', x: 84, y: 5, w: 11, h: 12, color: 'transparent', image: brand.logo! })}>
            <img src={brand.logo} alt="Brand logo" /><span>Add logo to scene</span>
          </button>
        ) : <button type="button" className="pn-add-avatar" onClick={() => navigate('/brand')}><Icon name="upload" size={18} />Add your logo</button>}
      </Section>
      <div className="pn-two">
        <button type="button" className="st-btn st-btn-line" onClick={() => applyBrand(false)}>Apply to scene</button>
        <button type="button" className="st-btn st-btn-dark" onClick={() => applyBrand(true)}>Apply to all</button>
      </div>
    </div>
  );
}

/* ---------- AI tools (local sample generators) ---------- */
const SCRIPT_BITS = [
  (t: string) => `Hi there! Today we're talking about ${t}.`,
  (t: string) => `Here's the big idea behind ${t}, in plain words.`,
  (t: string) => `Let me show you three quick tips to get started with ${t}.`,
  (t: string) => `Thanks for watching. Try ${t} today and tell us what you think!`,
];
export function AiPanel({ api }: { api: PanelApi }) {
  const { notify } = useStudio();
  const [tool, setTool] = useState<'script' | 'image' | null>(null);
  const [prompt, setPrompt] = useState('');
  const writeScript = () => {
    const topic = prompt.trim() || 'our new product';
    api.update((d) => ({ ...d, scenes: SCRIPT_BITS.map((f, i) => ({ ...(d.scenes[i] ?? newScene(d.scenes[0]?.look)), script: f(topic) })) }));
    notify('Script written into 4 scenes');
    setTool(null);
  };
  const makeImage = () => {
    const hue = [...prompt].reduce((h, c) => (h + c.charCodeAt(0) * 7) % 360, 200);
    api.addElement({ kind: 'image', x: 55, y: 12, w: 38, h: 42, color: '#ccc', image: `linear-gradient(135deg,hsl(${hue} 80% 70%),hsl(${(hue + 60) % 360} 80% 55%))` });
    notify('Image added to the scene');
  };
  if (tool) {
    return (
      <div className="pn-stack">
        <button type="button" className="pn-back" onClick={() => setTool(null)}><Icon name="chevronLeft" size={16} />{tool === 'script' ? 'Script Writer' : 'Generate Image'}</button>
        <textarea className="pn-textarea" rows={5} value={prompt} onChange={(e) => setPrompt(e.target.value)}
          placeholder={tool === 'script' ? 'Describe your idea to generate your script instantly' : 'Describe the image you want'} />
        <button type="button" className="st-btn st-btn-dark full" onClick={tool === 'script' ? writeScript : makeImage}><Icon name="sparkle" size={16} />Generate</button>
        <p className="pn-hint">Sample generator: it builds a starter from your words, without an AI service.</p>
      </div>
    );
  }
  const tools = [
    { id: 'script' as const, name: 'Script Writer', desc: 'Describe your idea to generate your script instantly', icon: 'text' },
    { id: 'image' as const, name: 'Generate Image', desc: 'Generate images from text descriptions', icon: 'media' },
  ];
  return (
    <div className="pn-stack">
      {tools.map((t) => (
        <button key={t.id} type="button" className="pn-tool" onClick={() => setTool(t.id)}>
          <span className="pn-tool-icon"><Icon name={t.icon} size={20} /></span><span><b>{t.name}</b><small>{t.desc}</small></span>
        </button>
      ))}
    </div>
  );
}

/* ---------- Media ---------- */
const STOCK = ['#ffd6a5', '#caffbf', '#9bf6ff', '#bdb2ff', '#ffc6ff', '#fdffb6', 'linear-gradient(135deg,#667eea,#764ba2)', 'linear-gradient(135deg,#f093fb,#f5576c)',
  'linear-gradient(135deg,#4facfe,#00f2fe)', 'linear-gradient(135deg,#43e97b,#38f9d7)', 'linear-gradient(135deg,#fa709a,#fee140)', 'linear-gradient(135deg,#30cfd0,#330867)'];
export function MediaPanel({ api }: { api: PanelApi }) {
  const [tab, setTab] = useState('Stock Media');
  const [uploads, setUploads] = useState<string[]>([]);
  const file = useRef<HTMLInputElement>(null);
  const onFile = (f?: File) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setUploads((u) => [String(r.result), ...u]);
    r.readAsDataURL(f);
  };
  const items = tab === 'My Media' ? uploads : STOCK;
  return (
    <div className="pn-stack">
      <div className="pn-tabs">{['Stock Media', 'My Media'].map((t) => <button key={t} type="button" className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
      {tab === 'My Media' && (
        <button type="button" className="pn-upload" onClick={() => file.current?.click()}><Icon name="upload" size={18} />Upload image<input ref={file} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} /></button>
      )}
      <div className="pn-media">
        {items.map((m, i) => (
          <div key={i} className="pn-media-item">
            <button type="button" className="pn-media-thumb" style={m.startsWith('data:') ? undefined : { background: m }} aria-label="Add to scene"
              onClick={() => api.addElement({ kind: 'image', x: 50, y: 15, w: 40, h: 45, color: '#ccc', image: m })}>
              {m.startsWith('data:') && <img src={m} alt="" />}
            </button>
            <button type="button" className="pn-media-bg" onClick={() => api.updateScene({ bg: m.startsWith('data:') ? `center/cover url(${m})` : m })}>Set as background</button>
          </div>
        ))}
        {items.length === 0 && <p className="pn-hint">Nothing uploaded yet.</p>}
      </div>
    </div>
  );
}

/* ---------- Elements ---------- */
export function ElementsPanel({ api }: { api: PanelApi }) {
  const add = api.addElement;
  return (
    <div className="pn-stack">
      <Section title="Text">
        <div className="pn-textopts">
          <button type="button" className="pn-textopt t1" onClick={() => add({ kind: 'text', x: 8, y: 10, w: 60, h: 14, text: 'Add a title', size: 6, weight: 800, color: '#232833' })}>Title</button>
          <button type="button" className="pn-textopt t2" onClick={() => add({ kind: 'text', x: 8, y: 28, w: 55, h: 10, text: 'Add a subtitle', size: 4, weight: 700, color: '#232833' })}>Subtitle</button>
          <button type="button" className="pn-textopt t3" onClick={() => add({ kind: 'text', x: 8, y: 42, w: 50, h: 10, text: 'Add body text', size: 2.6, weight: 500, color: '#4e5666' })}>Body text</button>
        </div>
      </Section>
      <Section title="Shapes">
        <div className="pn-shapes">
          {([['rect', 'Rectangle'], ['circle', 'Circle'], ['triangle', 'Triangle'], ['line', 'Line']] as const).map(([s, n]) => (
            <button key={s} type="button" aria-label={n} title={n} className="pn-shape" onClick={() => add({ kind: 'shape', shape: s, x: 40, y: 35, w: s === 'line' ? 30 : 16, h: s === 'line' ? 4 : 28, color: '#00c4ff' })}>
              <svg viewBox="0 0 40 40">{s === 'rect' && <rect x="6" y="9" width="28" height="22" rx="3" />}{s === 'circle' && <circle cx="20" cy="20" r="13" />}
                {s === 'triangle' && <path d="M20 7l14 25H6z" />}{s === 'line' && <rect x="5" y="18" width="30" height="4" rx="2" />}</svg>
            </button>
          ))}
        </div>
      </Section>
    </div>
  );
}

/* ---------- Music ---------- */
let audioCtx: AudioContext | null = null;
function playChord(seed: number) {
  audioCtx ??= new AudioContext();
  const base = [196, 220, 246.9, 261.6, 293.7, 329.6][seed % 6];
  [1, 1.25, 1.5].forEach((m, i) => {
    const o = audioCtx!.createOscillator(); const g = audioCtx!.createGain();
    o.type = 'sine'; o.frequency.value = base * m;
    g.gain.setValueAtTime(0, audioCtx!.currentTime + i * 0.15);
    g.gain.linearRampToValueAtTime(0.08, audioCtx!.currentTime + i * 0.15 + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx!.currentTime + 1.6);
    o.connect(g).connect(audioCtx!.destination); o.start(); o.stop(audioCtx!.currentTime + 1.7);
  });
}
export function MusicPanel({ api }: { api: PanelApi }) {
  const { draft, update } = api;
  return (
    <div className="pn-stack">
      <ul className="pn-list">
        {MUSIC.map((m, i) => (
          <li key={m.id} className={`pn-track${draft.music === m.id ? ' on' : ''}`}>
            <button type="button" className="pn-track-play" aria-label={`Preview ${m.name}`} onClick={() => playChord(i)}><Icon name="play" size={14} /></button>
            <span className="pn-track-text"><b>{m.name}</b><small>{m.mood} · {m.length}</small></span>
            <button type="button" className="st-btn st-btn-line sm" onClick={() => update((d) => ({ ...d, music: d.music === m.id ? null : m.id }))}>{draft.music === m.id ? 'Remove' : 'Use'}</button>
          </li>
        ))}
      </ul>
      {draft.music && (
        <label className="pn-slider"><span><Icon name="volume" size={16} /> Volume</span> <b>{draft.musicVolume}%</b>
          <input type="range" min="0" max="100" value={draft.musicVolume} onChange={(e) => update((d) => ({ ...d, musicVolume: +e.target.value }))} /></label>
      )}
    </div>
  );
}

/* ---------- Captions ---------- */
export function CaptionsPanel({ api }: { api: PanelApi }) {
  const { draft, update } = api;
  return (
    <div className="pn-stack">
      <label className="pn-toggle-row">Show captions
        <button type="button" role="switch" aria-checked={!!draft.captions} className="switch" onClick={() => update((d) => ({ ...d, captions: d.captions ? null : 'clean' }))}><span className="knob" /></button>
      </label>
      <div className="pn-grid2">
        {CAPTION_STYLES.map((c) => (
          <button key={c.id} type="button" className={`pn-cap${draft.captions === c.id ? ' on' : ''}`} onClick={() => update((d) => ({ ...d, captions: c.id }))}>
            <span className="pn-cap-prev"><span style={{ color: c.color, background: c.box }}>Hello world</span></span>{c.name}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Interactivity ---------- */
export function InteractivityPanel({ api }: { api: PanelApi }) {
  const [label, setLabel] = useState('Learn more');
  const [link, setLink] = useState('https://example.com');
  return (
    <div className="pn-stack">
      <p className="pn-hint">Add a clickable button viewers can press while watching.</p>
      <label className="pn-field">Button text<input value={label} onChange={(e) => setLabel(e.target.value)} /></label>
      <label className="pn-field">Link<input value={link} onChange={(e) => setLink(e.target.value)} /></label>
      <button type="button" className="st-btn st-btn-dark full" onClick={() => api.addElement({ kind: 'text', x: 64, y: 78, w: 28, h: 10, text: label, size: 2.4, weight: 700, color: '#ffffff', bg: '#232833', align: 'center', link })}>
        <Icon name="pointer" size={16} />Add button
      </button>
    </div>
  );
}

/* ---------- Screen recorder ---------- */
export function ScreenPanel({ api }: { api: PanelApi }) {
  const { notify } = useStudio();
  const record = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const track = stream.getVideoTracks()[0];
      const cap = document.createElement('video'); cap.srcObject = stream; await cap.play();
      const c = document.createElement('canvas'); c.width = cap.videoWidth; c.height = cap.videoHeight; c.getContext('2d')!.drawImage(cap, 0, 0);
      track.stop();
      api.addElement({ kind: 'image', x: 30, y: 10, w: 60, h: 60, color: '#000', image: c.toDataURL('image/jpeg', 0.7) });
      notify('Screen capture added to the scene');
    } catch { notify('Screen recording was cancelled'); }
  };
  return (
    <div className="pn-stack">
      <p className="pn-hint">Capture your screen and place it in the scene.</p>
      <button type="button" className="st-btn st-btn-dark full" onClick={record}><Icon name="screen" size={16} />Capture screen</button>
    </div>
  );
}

/* ---------- Templates ---------- */
const TEMPLATES = [
  { name: 'Product Launch', bg: 'linear-gradient(135deg,#14142d,#202941)', title: 'Introducing Our New Product', color: '#ffffff', accent: '#00c4ff' },
  { name: 'Training', bg: '#e8fbff', title: 'Module 1: Getting Started', color: '#232833', accent: '#1f6aff' },
  { name: 'Sales Pitch', bg: 'linear-gradient(135deg,#fae6ba,#e8b852)', title: 'Grow Faster With Us', color: '#232833', accent: '#ff791a' },
  { name: 'News Update', bg: '#ffffff', title: 'This Week’s Highlights', color: '#e54945', accent: '#232833' },
  { name: 'Social Promo', bg: 'linear-gradient(135deg,#7a77ff,#f3a6ff)', title: 'Big Summer Sale', color: '#ffffff', accent: '#ffd600' },
  { name: 'Onboarding', bg: '#f2fae6', title: 'Welcome to the Team', color: '#232833', accent: '#68b200' },
];
export function TemplatesPanel({ api }: { api: PanelApi }) {
  const apply = (t: (typeof TEMPLATES)[number]) => api.updateScene((s) => ({
    ...s, bg: t.bg, layout: 'right',
    elements: [
      { id: uid(), kind: 'text', x: 6, y: 14, w: 52, h: 22, text: t.title, size: 5.4, weight: 800, color: t.color },
      { id: uid(), kind: 'shape', shape: 'line', x: 6, y: 40, w: 16, h: 2.4, color: t.accent },
      { id: uid(), kind: 'text', x: 6, y: 48, w: 46, h: 16, text: 'Add a short supporting sentence here.', size: 2.4, weight: 500, color: t.color },
    ],
  }));
  return (
    <div className="pn-grid2">
      {TEMPLATES.map((t) => (
        <button key={t.name} type="button" className="pn-tpl" onClick={() => apply(t)}>
          <span className="pn-tpl-prev" style={{ background: t.bg }}><span style={{ color: t.color }}>{t.title}</span><i style={{ background: t.accent }} /></span>{t.name}
        </button>
      ))}
    </div>
  );
}

/* ---------- Layers ---------- */
export function LayersPanel({ api }: { api: PanelApi }) {
  const { scene, updateScene, selected, setSelected } = api;
  const move = (i: number, d: number) => updateScene((s) => {
    const els = [...s.elements]; const j = i + d;
    if (j < 0 || j >= els.length) return s;
    [els[i], els[j]] = [els[j], els[i]];
    return { ...s, elements: els };
  });
  const list = [...scene.elements].map((e, i) => ({ e, i })).reverse();
  const label = (e: El) => (e.kind === 'text' ? e.text || 'Text' : e.kind === 'shape' ? `Shape · ${e.shape}` : 'Image');
  return (
    <ul className="pn-list">
      {list.map(({ e, i }) => (
        <li key={e.id} className={`pn-layer${selected === e.id ? ' on' : ''}`}>
          <button type="button" className="pn-layer-name" onClick={() => setSelected(e.id)}><Icon name={e.kind === 'text' ? 'text' : e.kind === 'shape' ? 'element' : 'media'} size={16} /><span>{label(e)}</span></button>
          <button type="button" className="st-icon-btn" aria-label="Bring forward" onClick={() => move(i, 1)}><Icon name="arrowUp" size={14} /></button>
          <button type="button" className="st-icon-btn" aria-label="Send backward" onClick={() => move(i, -1)}><Icon name="arrowDown" size={14} /></button>
          <button type="button" className="st-icon-btn" aria-label="Delete" onClick={() => updateScene((s) => ({ ...s, elements: s.elements.filter((x) => x.id !== e.id) }))}><Icon name="trash" size={14} /></button>
        </li>
      ))}
      {scene.avatar && (
        <li className={`pn-layer${selected === 'avatar' ? ' on' : ''}`}>
          <button type="button" className="pn-layer-name" onClick={() => setSelected('avatar')}><Icon name="avatar" size={16} /><span>Avatar</span></button>
        </li>
      )}
      <li className="pn-layer"><span className="pn-layer-name static"><Icon name="media" size={16} /><span>Background</span></span></li>
    </ul>
  );
}
