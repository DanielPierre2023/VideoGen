import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, navigate, useLocation } from '../router';
import Icon from './Icon';
import { avatarById, useStudio } from './store';

/* ---------- the little four-petal mark ---------- */
const petal = 'M0 -3 C -8 -8 -11 -15 -8.5 -21 C -4.5 -25.5 4.5 -25.5 8.5 -21 C 11 -15 8 -8 0 -3 Z';
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-28 -28 56 56" aria-hidden="true">
      <defs>
        <linearGradient id="mk1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7ee38f" /><stop offset="1" stopColor="#16c6a6" /></linearGradient>
        <linearGradient id="mk2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c9b8ff" /><stop offset="1" stopColor="#7aa5ff" /></linearGradient>
        <linearGradient id="mk3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff9be0" /><stop offset="1" stopColor="#b98cff" /></linearGradient>
        <linearGradient id="mk4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4de3e0" /><stop offset="1" stopColor="#14b8ff" /></linearGradient>
      </defs>
      <path d={petal} fill="url(#mk1)" transform="rotate(-45)" /><path d={petal} fill="url(#mk2)" transform="rotate(45)" />
      <path d={petal} fill="url(#mk3)" transform="rotate(-135)" /><path d={petal} fill="url(#mk4)" transform="rotate(135)" />
    </svg>
  );
}

/* ---------- a presenter drawn with shapes ---------- */
export function Presenter({ look, className }: { look: string; className?: string }) {
  const a = avatarById(look);
  return (
    <svg className={className} viewBox="0 0 200 240" preserveAspectRatio="xMidYMax meet" aria-label={`Presenter ${a.name}`} role="img">
      <path d="M20 240c4-52 38-78 80-78s76 26 80 78z" fill={a.shirt} />
      <path d="M86 150h28v22a14 14 0 0 1-28 0z" fill={a.skin} />
      <ellipse cx="100" cy="104" rx="38" ry="46" fill={a.skin} />
      <path d="M60 100c0-34 18-54 42-54s40 18 40 50c-8-14-22-24-44-26-14 8-26 18-38 30z" fill={a.hair} />
      <circle cx="86" cy="106" r="3.6" fill="#232833" /><circle cx="114" cy="106" r="3.6" fill="#232833" />
      <path d="M90 128q10 8 20 0" stroke="#232833" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- floating left sidebar ---------- */
const NAV = [
  { to: '/home', label: 'Home', icon: 'home' },
  { to: '/avatar', label: 'Avatar', icon: 'avatar' },
  { to: '/brand', label: 'Brand', icon: 'brand' },
  { to: '/apps', label: 'Apps', icon: 'apps' },
];
export function Sidebar() {
  const { path } = useLocation();
  const item = (n: { to: string; label: string; icon: string }) => {
    const active = path === n.to;
    return (
      <li key={n.to}>
        <Link to={n.to} className={`st-nav-item${active ? ' active' : ''}${active && n.to !== '/home' ? ' tinted' : ''}`} aria-current={active ? 'page' : undefined}>
          <span className="st-nav-icon">{n.icon === 'home' ? <Mark size={28} /> : <Icon name={n.icon} size={24} />}</span>
          <span className="st-nav-label">{n.label}</span>
        </Link>
      </li>
    );
  };
  return (
    <nav className="st-sidebar" aria-label="Main">
      <ul className="st-nav">
        {NAV.map(item)}
        <li aria-hidden="true" className="st-nav-sep" />
        {item({ to: '/projects', label: 'Projects', icon: 'folder' })}
      </ul>
      <Link to="/settings" className={`st-account${path === '/settings' ? ' active' : ''}`} aria-label="Account and settings">
        <Icon name="user" size={18} />
      </Link>
    </nav>
  );
}

/* ---------- page frame with sidebar and scrolling main ---------- */
export function Frame({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  const { setHelpOpen } = useStudio();
  return (
    <div className="st-frame">
      <a href="#st-main" className="sr-only skip-link">Skip to main content</a>
      <Sidebar />
      <main id="st-main" className="st-main" tabIndex={-1}>
        <div className="st-bg" aria-hidden="true"><div className="st-orb" /></div>
        <div className="st-content">
          <div className="st-head">
            <h2 className="st-title">{title}</h2>
            <div className="st-head-actions">
              {actions}
              <button type="button" className="st-ask" onClick={() => setHelpOpen(true)}>
                <span className="st-ask-bot" aria-hidden="true"><span /><span /></span>Ask Assistant
                <span className="st-ask-badge" aria-hidden="true">1</span>
              </button>
              <button type="button" className="st-upgrade" onClick={() => navigate('/settings?tab=billing')}>
                <Icon name="gem" size={18} className="st-gem" /><span>Upgrade</span>
              </button>
            </div>
          </div>
          {children}
        </div>
      </main>
      <HelpPanel />
    </div>
  );
}

/* ---------- pop-up window ---------- */
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className={`st-modal${wide ? ' wide' : ''}`} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }} aria-label={title}>
      <div className="st-modal-head">
        <h2>{title}</h2>
        <button type="button" className="st-icon-btn" aria-label="Close" onClick={onClose}><Icon name="x" size={18} /></button>
      </div>
      <div className="st-modal-body">{open && children}</div>
    </dialog>
  );
}

/* ---------- "how do I..." helper ---------- */
const GUIDES: { q: string; steps: string[]; go?: string; goLabel?: string }[] = [
  { q: 'How do I make my first video?', steps: ['Click "Create new video" on Home.', 'Pick a presenter in the Avatar panel.', 'Type what they should say in the script box under the picture.', 'Press Play to preview, then Submit.'], go: '/create-v4/draft?panel=scene', goLabel: 'Open the editor' },
  { q: 'How do I add another scene?', steps: ['In the editor, click the + at the end of the scene strip at the bottom.', 'Each scene has its own script, background and elements.', 'Right-click or use the scene buttons to duplicate or delete it.'], go: '/create-v4/draft?panel=scene', goLabel: 'Open the editor' },
  { q: 'How do I change the background?', steps: ['Open the Avatar panel (the person icon in the editor).', 'Under "Avatar Background" choose a colour or gradient.', 'Use "Apply to all scenes" to use it everywhere.'], go: '/create-v4/draft?panel=scene', goLabel: 'Open the Avatar panel' },
  { q: 'How do I set my brand colours (palette)?', steps: ['Go to Brand in the sidebar.', 'Under Colors click + to add a colour, or click a colour to change it.', 'In the editor, the Brand panel applies your palette and fonts to a scene.'], go: '/brand', goLabel: 'Open Brand' },
  { q: 'How do I add text or shapes?', steps: ['Open Elements in the editor toolbar.', 'Click Title, Subtitle or a shape to add it.', 'Drag it on the picture to move it; drag the corner to resize; double-click text to edit.'], go: '/create-v4/draft?panel=element', goLabel: 'Open Elements' },
  { q: 'How do I add music or captions?', steps: ['Open Music and click a track to use it; set the volume with the slider.', 'Open Captions and pick a style; captions follow your script.'], go: '/create-v4/draft?panel=music', goLabel: 'Open Music' },
  { q: 'How do I change the voice or speed?', steps: ['Open the Avatar panel and click "Edit Voice".', 'Pick a voice and set speed and pitch; Play to hear it.'], go: '/create-v4/draft?panel=scene', goLabel: 'Open the editor' },
  { q: 'Where are my finished videos?', steps: ['Submitted videos appear under Projects and in "My videos" on Home.', 'They show "Processing" for a moment, then "Ready".'], go: '/projects', goLabel: 'Open Projects' },
  { q: 'How do I change my settings?', steps: ['Click the person button at the bottom of the sidebar.', 'Change your profile, video defaults, notifications or plan.'], go: '/settings', goLabel: 'Open Settings' },
];
export function HelpPanel() {
  const { helpOpen, setHelpOpen } = useStudio();
  const [open, setOpen] = useState<number | null>(0);
  const [q, setQ] = useState('');
  if (!helpOpen) return null;
  const list = GUIDES.map((g, i) => ({ ...g, i })).filter((g) => (g.q + g.steps.join(' ')).toLowerCase().includes(q.toLowerCase()));
  return (
    <aside className="st-help" aria-label="Assistant">
      <div className="st-help-head">
        <span className="st-ask-bot big" aria-hidden="true"><span /><span /></span>
        <div><b>Assistant</b><small>How can I help you today?</small></div>
        <button type="button" className="st-icon-btn" aria-label="Close assistant" onClick={() => setHelpOpen(false)}><Icon name="x" size={18} /></button>
      </div>
      <label className="st-search"><Icon name="search" size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search how-to guides" /></label>
      <ul className="st-help-list">
        {list.map((g) => (
          <li key={g.i} className={open === g.i ? 'open' : ''}>
            <button type="button" className="st-help-q" aria-expanded={open === g.i} onClick={() => setOpen(open === g.i ? null : g.i)}>
              <Icon name="help" size={16} /><span>{g.q}</span><Icon name="chevronDown" size={16} className="st-help-chev" />
            </button>
            {open === g.i && (
              <div className="st-help-a">
                <ol>{g.steps.map((s) => <li key={s}>{s}</li>)}</ol>
                {g.go && <button type="button" className="st-btn st-btn-dark sm" onClick={() => { setHelpOpen(false); navigate(g.go!); }}>{g.goLabel}</button>}
              </div>
            )}
          </li>
        ))}
        {list.length === 0 && <li className="st-empty">No guide matches “{q}”.</li>}
      </ul>
    </aside>
  );
}
