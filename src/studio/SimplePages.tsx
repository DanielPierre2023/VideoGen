import { useEffect, useState } from 'react';
import { navigate, useLocation } from '../router';
import Icon from './Icon';
import { Frame, Modal, Presenter } from './Shell';
import { AVATARS, fmtTime, newScene, uid, useStudio } from './store';

/* ---------- Apps ---------- */
const ALL_APPS = [
  { id: 'prompt', icon: 'wand', name: 'Prompt to video', desc: 'Describe it, and AI builds the video', tag: 'Create' },
  { id: 'ppt', icon: 'slides', name: 'PPT/PDF to video', desc: 'Turn slides into an avatar video', tag: 'Create' },
  { id: 'translate', icon: 'translate', name: 'Translate a video', desc: 'Translate into 175+ languages', tag: 'Edit' },
  { id: 'batch', icon: 'layers', name: 'Batch mode', desc: 'Make many videos from one template', tag: 'Create' },
  { id: 'broll', icon: 'media', name: 'Generate B-roll', desc: 'Add cut-away footage to your story', tag: 'Edit' },
  { id: 'images', icon: 'sparkle', name: 'Generate images', desc: 'Create pictures from a description', tag: 'Create' },
  { id: 'highlights', icon: 'video', name: 'Instant highlights', desc: 'Find the best moments of a long video', tag: 'Edit' },
  { id: 'cleanup', icon: 'mic', name: 'Speech cleanup', desc: 'Remove filler words and pauses', tag: 'Audio' },
  { id: 'upscale', icon: 'ratio', name: 'Upscale video', desc: 'Sharpen a video to a higher resolution', tag: 'Edit' },
  { id: 'podcast', icon: 'music', name: 'Video podcast', desc: 'Two presenters talk through a topic', tag: 'Create' },
  { id: 'card', icon: 'card', name: 'Business card', desc: 'A short personal intro video', tag: 'Create' },
  { id: 'interactive', icon: 'pointer', name: 'Interactive video', desc: 'Add buttons and choices for viewers', tag: 'Edit' },
];

function PromptApp({ onDone }: { onDone: () => void }) {
  const { setDraft, settings, notify } = useStudio();
  const [idea, setIdea] = useState('');
  const go = () => {
    const t = idea.trim() || 'our new product';
    const lines = [`Hi! Let's talk about ${t}.`, `Here is why ${t} matters to you.`, `Three quick ideas to get started with ${t}.`, `Thanks for watching — give ${t} a try today!`];
    setDraft((d) => ({ ...d, name: t.slice(0, 40), ratio: settings.defaultRatio, captions: settings.captionsByDefault ? 'clean' : null, scenes: lines.map((l) => newScene(d.scenes[0]?.look ?? 'avery', l)) }));
    notify('Draft created from your idea');
    onDone();
    navigate('/create-v4/draft?panel=scene');
  };
  return (
    <div className="ed-submit">
      <label className="pn-field">What should the video be about?<textarea className="pn-textarea" rows={4} value={idea} onChange={(e) => setIdea(e.target.value)} placeholder="e.g. how to set up your new account" /></label>
      <button type="button" className="st-btn st-btn-dark full big" onClick={go}><Icon name="sparkle" size={16} />Create draft</button>
      <p className="pn-hint">Sample generator: it builds a 4-scene starter from your words.</p>
    </div>
  );
}

export function AppsPage() {
  const { search } = useLocation();
  const [open, setOpen] = useState<string | null>(search.get('open'));
  const [filter, setFilter] = useState('All');
  const { notify } = useStudio();
  useEffect(() => { setOpen(search.get('open')); }, [search]);
  const app = ALL_APPS.find((a) => a.id === open);
  const list = ALL_APPS.filter((a) => filter === 'All' || a.tag === filter);
  return (
    <Frame title="Apps">
      <div className="ap-filters">{['All', 'Create', 'Edit', 'Audio'].map((f) => <button key={f} type="button" className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>{f}</button>)}</div>
      <div className="ap-grid">
        {list.map((a) => (
          <button key={a.id} type="button" className="hm-app ap-card" onClick={() => setOpen(a.id)}>
            <span className="hm-app-icon"><Icon name={a.icon} size={24} /></span>
            <span className="hm-app-text"><span className="hm-app-name">{a.name}</span><span className="hm-app-desc show">{a.desc}</span></span>
          </button>
        ))}
      </div>
      <Modal open={!!app} onClose={() => setOpen(null)} title={app?.name ?? ''}>
        {app?.id === 'prompt' ? <PromptApp onDone={() => setOpen(null)} /> : (
          <div className="ed-submit">
            <p className="pn-hint">{app?.desc}</p>
            <button type="button" className="pn-upload" onClick={() => notify(`${app?.name} needs the AI service, which this copy doesn't connect to.`)}><Icon name="upload" size={18} />Choose a file</button>
            <button type="button" className="st-btn st-btn-dark full" onClick={() => { setOpen(null); navigate('/create-v4/draft?panel=scene'); }}>Open the editor instead</button>
          </div>
        )}
      </Modal>
    </Frame>
  );
}

/* ---------- Avatars ---------- */
export function AvatarPage() {
  const { setDraft, notify, resetDraft } = useStudio();
  const [tab, setTab] = useState<'public' | 'mine'>('public');
  const use = (id: string) => {
    resetDraft();
    setDraft((d) => ({ ...d, scenes: d.scenes.map((s) => ({ ...s, look: id })) }));
    notify(`${AVATARS.find((a) => a.id === id)?.name} is your presenter`);
    navigate('/create-v4/draft?panel=scene');
  };
  return (
    <Frame title="Avatars">
      <div className="ap-filters">
        <button type="button" className={tab === 'public' ? 'on' : ''} onClick={() => setTab('public')}>Public avatars</button>
        <button type="button" className={tab === 'mine' ? 'on' : ''} onClick={() => setTab('mine')}>My avatars</button>
      </div>
      {tab === 'public' ? (
        <div className="av-grid">
          {AVATARS.map((a) => (
            <div key={a.id} className="av-card">
              <div className="av-fig" style={{ background: a.bg }}><Presenter look={a.id} /></div>
              <div className="av-foot"><b>{a.name}</b><button type="button" className="st-btn st-btn-dark sm" onClick={() => use(a.id)}>Create video</button></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="av-empty">
          <div className="av-empty-ring"><Icon name="avatar" size={40} /></div>
          <b>Create your free Avatar</b>
          <p className="pn-hint">Recording your own avatar needs a camera and the AI service, which this copy doesn’t connect to. Pick a public avatar to start.</p>
          <button type="button" className="st-btn st-btn-dark" onClick={() => setTab('public')}>Browse public avatars</button>
        </div>
      )}
    </Frame>
  );
}

/* ---------- Projects ---------- */
export function ProjectsPage() {
  const { videos, setVideos, resetDraft, notify } = useStudio();
  const [q, setQ] = useState('');
  const list = videos.filter((v) => v.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <Frame title="Projects" actions={<button type="button" className="st-btn st-btn-dark" onClick={() => { resetDraft(); navigate('/create-v4/draft?panel=scene'); }}><Icon name="plus" size={16} />Create video</button>}>
      <label className="st-search wide"><Icon name="search" size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search videos" /></label>
      {list.length === 0 ? (
        <div className="av-empty">
          <div className="av-empty-ring"><Icon name="folder" size={40} /></div>
          <b>{videos.length ? 'No video matches your search' : 'No videos yet'}</b>
          <p className="pn-hint">Videos you submit from the editor appear here.</p>
          <button type="button" className="st-btn st-btn-dark" onClick={() => { resetDraft(); navigate('/create-v4/draft?panel=scene'); }}>Create new video</button>
        </div>
      ) : (
        <div className="pj-grid">
          {list.map((v) => (
            <div key={v.id} className="pj-card">
              <div className="pj-thumb" style={{ background: v.color }}>
                <span className="hm-video-badge">{v.status === 'ready' ? fmtTime(v.duration) : 'Processing…'}</span>
              </div>
              <div className="pj-foot">
                <input aria-label="Video name" value={v.name} onChange={(e) => setVideos((vs) => vs.map((x) => (x.id === v.id ? { ...x, name: e.target.value } : x)))} />
                <small>{new Date(v.created).toLocaleDateString()} · {v.scenes} scenes</small>
                <div className="pj-actions">
                  <button type="button" className="st-icon-btn" aria-label="Duplicate" onClick={() => setVideos((vs) => [{ ...v, id: uid(), name: `${v.name} Copy`, created: Date.now() }, ...vs])}><Icon name="copy" size={16} /></button>
                  <button type="button" className="st-icon-btn" aria-label="Delete" onClick={() => { setVideos((vs) => vs.filter((x) => x.id !== v.id)); notify('Video deleted'); }}><Icon name="trash" size={16} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Frame>
  );
}
