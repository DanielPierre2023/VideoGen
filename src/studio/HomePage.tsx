import { Link, navigate } from '../router';
import Icon from './Icon';
import { Frame } from './Shell';
import { useStudio, fmtTime } from './store';

export const APPS = [
  { id: 'prompt', icon: 'wand', name: 'Prompt to video', desc: 'Describe it, and AI builds the video' },
  { id: 'ppt', icon: 'slides', name: 'PPT/PDF to video', desc: 'Turn slides into an avatar video' },
  { id: 'translate', icon: 'translate', name: 'Translate a video', desc: 'Translate into 175+ languages' },
];

function Hero() {
  const open = () => navigate('/avatar');
  return (
    <article className="hm-hero" onClick={open}>
      <svg className="hm-hero-ring" viewBox="0 0 96 96" aria-hidden="true">
        <circle cx="48" cy="48" r="48" fill="#00c4ff" />
        <circle cx="48" cy="48" r="38" fill="none" stroke="#5edaff" strokeWidth="4" />
        <circle cx="48" cy="42" r="11" fill="none" stroke="#e6f9ff" strokeWidth="4" />
        <path d="M28 70a20 20 0 0 1 40 0" fill="none" stroke="#e6f9ff" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <div className="hm-hero-text">
        <p className="hm-step">Step 1</p>
        <h2 className="hm-hero-title">Create your free Avatar</h2>
        <div className="hm-chips"><span className="hm-chip"><span className="hm-chip-dot" />Takes 2 minutes</span></div>
      </div>
      <div className="hm-petals" aria-hidden="true">
        <span className="p1" /><span className="p2" /><span className="p3" /><span className="p4" />
      </div>
      <div className="hm-hero-actions">
        <button type="button" className="hm-continue" onClick={(e) => { e.stopPropagation(); open(); }}>Continue</button>
      </div>
    </article>
  );
}

function StepCard({ step, label, icon, onClick }: { step: string; label: string; icon: string; onClick: () => void }) {
  return (
    <button type="button" className="hm-stepcard" onClick={onClick}>
      <span className="hm-stepcard-icon" aria-hidden="true"><Icon name={icon} size={80} stroke={1.4} /></span>
      <span className="hm-stepcard-step">{step}</span>
      <span className="hm-stepcard-btn">{label}<Icon name="lock" size={14} /></span>
    </button>
  );
}

export default function HomePage() {
  const { videos, resetDraft } = useStudio();
  const create = () => { resetDraft(); navigate('/create-v4/draft?panel=scene'); };
  const recent = videos.slice(0, 3);
  return (
    <Frame title="Welcome to VideoGen">
      <section className="hm-mission">
        <Hero />
        <StepCard step="Step 2" label="Tune Avatar" icon="avatar" onClick={() => navigate('/avatar')} />
        <StepCard step="Step 3" label="Create Video" icon="video" onClick={create} />
      </section>

      <section className="hm-section hm-videos">
        <div className="hm-section-head">
          <h2><Icon name="video" size={18} />My videos</h2>
          <Link to="/projects" className="hm-seeall">See all</Link>
        </div>
        <div className="hm-video-row">
          <button type="button" className="hm-create" onClick={create}>
            <Icon name="plusCircle" size={40} stroke={2} />
            <span className="hm-create-btn"><Icon name="lock" size={16} />Create new video</span>
          </button>
          {[0, 1, 2].map((i) => {
            const v = recent[i];
            return v ? (
              <Link key={v.id} to="/projects" className="hm-video has" style={{ background: v.color }}>
                <span className="hm-video-badge">{v.status === 'ready' ? fmtTime(v.duration) : 'Processing…'}</span>
                <span className="hm-video-name">{v.name}</span>
              </Link>
            ) : (
              <div key={i} className="hm-video" aria-hidden="true"><Icon name="video" size={24} /></div>
            );
          })}
        </div>
      </section>

      <section className="hm-section hm-apps">
        <div className="hm-section-head"><h2><Icon name="templates" size={18} />Apps</h2></div>
        <div className="hm-app-row">
          {APPS.map((a) => (
            <button key={a.id} type="button" className="hm-app" title={a.desc} onClick={() => navigate(`/apps?open=${a.id}`)}>
              <span className="hm-app-icon"><Icon name={a.icon} size={24} /></span>
              <span className="hm-app-text"><span className="hm-app-name">{a.name}</span><span className="hm-app-desc">{a.desc}</span></span>
            </button>
          ))}
        </div>
        <button type="button" className="hm-seeapps" onClick={() => navigate('/apps')}>See all apps</button>
      </section>
    </Frame>
  );
}
