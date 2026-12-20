import { useState, type ReactNode } from 'react';
import { navigate, setParam, useLocation } from '../router';
import Icon from './Icon';
import { Frame, Modal } from './Shell';
import { useStudio, type Settings } from './store';

const TABS = [
  { id: 'account', label: 'Account', icon: 'user' },
  { id: 'preferences', label: 'Preferences', icon: 'globe' },
  { id: 'video', label: 'Video defaults', icon: 'video' },
  { id: 'notifications', label: 'Notifications', icon: 'bell' },
  { id: 'billing', label: 'Plan & billing', icon: 'card' },
  { id: 'security', label: 'Security', icon: 'shield' },
];

function Row({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div className="se-row">
      <div className="se-row-text"><b>{title}</b>{hint && <small>{hint}</small>}</div>
      <div className="se-row-ctrl">{children}</div>
    </div>
  );
}
function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-label={label} aria-checked={on} className="switch" onClick={() => onChange(!on)}><span className="knob" /></button>;
}

const PLANS = [
  { id: 'free', name: 'Free', price: '$0', note: '3 videos a month, 720p, watermark' },
  { id: 'creator', name: 'Creator', price: '$29', note: 'Unlimited videos, 1080p, no watermark' },
  { id: 'team', name: 'Team', price: '$89', note: '4K, brand systems, shared workspace' },
];

export default function SettingsPage() {
  const { search } = useLocation();
  const tab = search.get('tab') ?? 'account';
  const { settings, setSettings, notify, clearAll } = useStudio();
  const [plan, setPlan] = useState(() => localStorage.getItem('vg-plan') ?? 'free');
  const [confirm, setConfirm] = useState(false);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setSettings((s) => ({ ...s, [k]: v }));

  return (
    <Frame title="Settings">
      <div className="se-layout">
        <nav className="se-tabs" aria-label="Settings sections">
          {TABS.map((t) => (
            <button key={t.id} type="button" className={`se-tab${tab === t.id ? ' on' : ''}`} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setParam('tab', t.id)}>
              <Icon name={t.icon} size={18} />{t.label}
            </button>
          ))}
          <button type="button" className="se-tab" onClick={() => navigate('/')}><Icon name="arrowLeft" size={18} />Sign out</button>
        </nav>

        <div className="se-panel">
          {tab === 'account' && (<>
            <h3>Account</h3>
            <div className="se-profile"><span className="se-avatar">{settings.name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase()}</span>
              <div><b>{settings.name}</b><small>{settings.email}</small></div></div>
            <label className="pn-field">Display name<input value={settings.name} onChange={(e) => set('name', e.target.value)} /></label>
            <label className="pn-field">Email<input type="email" value={settings.email} onChange={(e) => set('email', e.target.value)} /></label>
            <button type="button" className="st-btn st-btn-dark" onClick={() => notify('Account saved')}>Save changes</button>
          </>)}

          {tab === 'preferences' && (<>
            <h3>Preferences</h3>
            <Row title="Language" hint="Language of menus and buttons">
              <select className="pn-select" value={settings.language} onChange={(e) => set('language', e.target.value)}>
                {['English', 'Deutsch', 'Español', 'Français', 'Italiano', 'Português', '日本語', '한국어', '中文'].map((l) => <option key={l}>{l}</option>)}
              </select>
            </Row>
            <Row title="Theme">
              <div className="pn-seg three">{(['light', 'dark', 'system'] as const).map((t) => <button key={t} type="button" className={settings.theme === t ? 'on' : ''} onClick={() => set('theme', t)}>{t[0].toUpperCase() + t.slice(1)}</button>)}</div>
            </Row>
            <Row title="Autosave drafts" hint="Keep editor changes as you work"><Toggle label="Autosave drafts" on={settings.autosave} onChange={(v) => set('autosave', v)} /></Row>
          </>)}

          {tab === 'video' && (<>
            <h3>Video defaults</h3>
            <Row title="Default size">
              <div className="pn-seg three">{(['16:9', '9:16', '1:1'] as const).map((r) => <button key={r} type="button" className={settings.defaultRatio === r ? 'on' : ''} onClick={() => set('defaultRatio', r)}>{r}</button>)}</div>
            </Row>
            <Row title="Default resolution">
              <div className="pn-seg three">{(['720p', '1080p', '4K'] as const).map((r) => <button key={r} type="button" className={settings.defaultResolution === r ? 'on' : ''} onClick={() => set('defaultResolution', r)}>{r}</button>)}</div>
            </Row>
            <Row title="Captions on new videos"><Toggle label="Captions on new videos" on={settings.captionsByDefault} onChange={(v) => set('captionsByDefault', v)} /></Row>
            <Row title="Watermark" hint="Show a small mark in the corner"><Toggle label="Watermark" on={settings.watermark} onChange={(v) => set('watermark', v)} /></Row>
          </>)}

          {tab === 'notifications' && (<>
            <h3>Notifications</h3>
            <Row title="Video is ready" hint="Email me when a video finishes"><Toggle label="Video is ready" on={settings.renderDone} onChange={(v) => set('renderDone', v)} /></Row>
            <Row title="Account updates"><Toggle label="Account updates" on={settings.emailUpdates} onChange={(v) => set('emailUpdates', v)} /></Row>
            <Row title="Product news and tips"><Toggle label="Product news and tips" on={settings.productNews} onChange={(v) => set('productNews', v)} /></Row>
          </>)}

          {tab === 'billing' && (<>
            <h3>Plan &amp; billing</h3>
            <div className="se-plans">
              {PLANS.map((p) => (
                <div key={p.id} className={`se-plan${plan === p.id ? ' on' : ''}`}>
                  <b>{p.name}</b><span className="se-price">{p.price}<small>/month</small></span><small>{p.note}</small>
                  <button type="button" className={`st-btn ${plan === p.id ? 'st-btn-line' : 'st-btn-dark'} sm`} disabled={plan === p.id}
                    onClick={() => { setPlan(p.id); localStorage.setItem('vg-plan', p.id); notify(`Switched to ${p.name} (demo, no payment)`); }}>
                    {plan === p.id ? 'Current plan' : 'Choose'}
                  </button>
                </div>
              ))}
            </div>
            <p className="pn-hint">Demo only: no payment is taken.</p>
          </>)}

          {tab === 'security' && (<>
            <h3>Security</h3>
            <Row title="Two-factor authentication" hint="Ask for a code from an authenticator app"><Toggle label="Two-factor authentication" on={false} onChange={() => notify('Two-factor setup is not connected in this copy')} /></Row>
            <Row title="Clear my data" hint="Delete the draft, videos, brand systems, settings and plan saved in this browser">
              <button type="button" className="st-btn st-btn-line sm danger" onClick={() => setConfirm(true)}><Icon name="trash" size={14} />Clear</button>
            </Row>
          </>)}
        </div>
      </div>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Clear my data?">
        <div className="ed-submit">
          <p className="pn-hint">Your draft, videos, brand systems, settings and plan choice saved in this browser will be removed. This can’t be undone.</p>
          <button type="button" className="st-btn st-btn-dark full big" onClick={() => { clearAll(); setPlan('free'); setConfirm(false); notify('Data cleared'); }}>Clear data</button>
        </div>
      </Modal>
    </Frame>
  );
}
