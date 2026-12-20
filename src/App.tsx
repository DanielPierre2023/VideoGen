import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { I18n, LANGS, stringsFor, useI18n } from './i18n';
import Logo from './Logo';
import LanguagePicker from './LanguagePicker';
import { CookieCard, PrivacyDialog, loadChoice, storeChoice, type Choice } from './Consent';
import { AngleMark, ArrowLeft, Close, Eye, EyeOff, FruitMark, Lock, Mail, RingMark } from './icons';
import { navigate } from './router';

type View = 'main' | 'email' | 'password' | 'sso' | 'reset' | 'sent' | 'resetSent';
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

function initialLang() {
  try {
    const saved = localStorage.getItem('lang');
    if (saved && (LANGS as readonly string[]).includes(saved)) return saved;
  } catch { /* ignore */ }
  return 'en-US';
}

/* ---------- small building blocks ---------- */

function BackButton({ label, onClick, selfStart }: { label: string; onClick: () => void; selfStart?: boolean }) {
  return (
    <span role="presentation" className={`back-anchor${selfStart ? ' self-start' : ''}`}>
      <button type="button" aria-label={label} className="back-btn" onClick={onClick}><ArrowLeft /></button>
      <span aria-hidden="true" className="tip">{label}</span>
    </span>
  );
}

function EmailField({ value, onChange, placeholder, enterKeyHint, onEnter, inputRef }: {
  value: string; onChange: (v: string) => void; placeholder: string; enterKeyHint: 'send' | 'next';
  onEnter: () => void; inputRef?: React.Ref<HTMLInputElement>;
}) {
  return (
    <div className="field mb-3">
      <span className="f-icon"><Mail /></span>
      <input ref={inputRef} aria-label={placeholder} aria-required="true" inputMode="email" autoCapitalize="off" autoCorrect="off" spellCheck={false}
        enterKeyHint={enterKeyHint} placeholder={placeholder} autoComplete="email" type="email" value={value}
        onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') onEnter(); }} />
      {value && (
        <button type="button" aria-label="Clear" className="f-action" onClick={() => onChange('')}><Close /></button>
      )}
    </div>
  );
}

function ProviderButton({ dark, icon, label, onClick }: { dark?: boolean; icon: ReactNode; label: string; onClick: () => void }) {
  return (
    <div style={{ position: 'relative' }}>
      <button type="button" className={`btn-pill btn-provider ${dark ? 'dark' : 'light'}`} onClick={onClick}>
        <span className="icon">{icon}</span>
        <span className="label">{label}</span>
        <span className="spacer" />
      </button>
    </div>
  );
}

function Pane({ active, children, label }: { active: boolean; children: ReactNode; label?: string }) {
  return (
    <div role={label ? 'group' : undefined} aria-label={label} aria-hidden={!active} {...(!active ? { inert: '' } : {})}
      className={`view${active ? ' active' : ''}`}>
      {children}
    </div>
  );
}

/* ---------- the sign-in panel ---------- */

function SignIn({ onNotice, onOpenChoices }: { onNotice: (m: string) => void; onOpenChoices: () => void }) {
  const { t } = useI18n();
  const [view, setView] = useState<View>('main');
  const [email, setEmail] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const refs = {
    email: useRef<HTMLInputElement>(null),
    password: useRef<HTMLInputElement>(null),
    sso: useRef<HTMLInputElement>(null),
    reset: useRef<HTMLInputElement>(null),
  };

  // Move focus into the view that just appeared, like a real form would.
  useEffect(() => {
    const target =
      view === 'email' ? refs.email : view === 'password' ? (email ? refs.password : null) : view === 'sso' ? refs.sso : view === 'reset' ? refs.reset : null;
    if (target?.current) setTimeout(() => target.current?.focus(), 50);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  // Demo sign-in: any method enters the studio (no account service is connected).
  const notConnected = () => { void onNotice; navigate('/home'); };
  const sendLink = () => { if (isEmail(email)) setView('sent'); };
  const submitSso = () => { if (isEmail(workEmail)) notConnected(); };
  const logIn = () => {
    if (!isEmail(email) || !password) return;
    setBusy(true);
    setTimeout(() => { setBusy(false); notConnected(); }, 600);
  };
  const sendReset = () => { if (isEmail(email)) setView('resetSent'); };

  const fill = (tpl: string) => {
    const [a, b] = tpl.split('{email}');
    return <>{a}<b>{email}</b>{b}</>;
  };

  return (
    <div className="panel-body">
      <div className="hero">
        <div className="logo-wrap"><Logo className="logo" /></div>
        <div className="views">
          {/* Start: provider buttons */}
          <Pane active={view === 'main'} label={t.options}>
            <div className="view-stack options" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <ProviderButton dark icon={<RingMark />} label={t.google} onClick={notConnected} />
              <ProviderButton icon={<FruitMark />} label={t.apple} onClick={notConnected} />
              <ProviderButton icon={<AngleMark />} label={t.claude} onClick={notConnected} />
              <div className="alt-links">
                <button type="button" className="text-btn" onClick={() => setView('email')}>{t.useEmail}</button>
                <span aria-hidden="true" className="dot">·</span>
                <button type="button" className="text-btn" onClick={() => setView('sso')}>{t.useSso}</button>
              </div>
            </div>
          </Pane>

          {/* Email: magic link */}
          <Pane active={view === 'email'}>
            <EmailField inputRef={refs.email} value={email} onChange={setEmail} placeholder={t.enterEmail} enterKeyHint="send" onEnter={sendLink} />
            <button type="button" disabled={!isEmail(email)} aria-label="Send a secure magic link" className="btn-pill btn-dark mb-3" onClick={sendLink}>
              <span>{t.sendLinkA}<strong style={{ fontWeight: 600 }}>{t.sendLinkB}</strong></span>
            </button>
            <div className="row-back">
              <BackButton label={t.back} onClick={() => setView('main')} />
              <button type="button" className="text-btn" onClick={() => setView('password')}>{t.usePassword}</button>
            </div>
          </Pane>

          {/* Email + password */}
          <Pane active={view === 'password'}>
            <EmailField value={email} onChange={setEmail} placeholder={t.enterEmail} enterKeyHint="next" onEnter={() => refs.password.current?.focus()} />
            <div className="field mb-3">
              <span className="f-icon"><Lock /></span>
              <input ref={refs.password} aria-label={t.enterPassword} type={showPw ? 'text' : 'password'} placeholder={t.enterPassword} autoComplete="current-password"
                value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') logIn(); }} />
              <button type="button" aria-label={showPw ? 'Hide password' : 'Show password'} className="f-action" onClick={() => setShowPw((s) => !s)}>
                {showPw ? <Eye /> : <EyeOff />}
              </button>
            </div>
            <button type="button" disabled={!isEmail(email) || !password || busy} className="btn-pill btn-dark mb-3" onClick={logIn}>
              <span>{t.logIn}</span>
            </button>
            <div className="row-back">
              <BackButton label={t.back} onClick={() => setView('email')} />
              <button type="button" className="text-btn" onClick={() => setView('reset')}>{t.forgot}</button>
              <span aria-hidden="true" className="dot" style={{ color: 'var(--textSupport)' }}>·</span>
              <button type="button" className="text-btn" onClick={() => setView('email')}>{t.useEmailLink}</button>
            </div>
          </Pane>

          {/* SSO */}
          <Pane active={view === 'sso'}>
            <EmailField inputRef={refs.sso} value={workEmail} onChange={setWorkEmail} placeholder={t.enterWorkEmail} enterKeyHint="next" onEnter={submitSso} />
            <button type="button" disabled={!isEmail(workEmail)} className="btn-pill btn-dark mb-3" onClick={submitSso}>
              <span>{t.signInSso}</span>
            </button>
            <BackButton label={t.back} onClick={() => setView('main')} selfStart />
          </Pane>

          {/* Forgot password */}
          <Pane active={view === 'reset'}>
            <h3 className="view-title">{t.resetTitle}</h3>
            <p className="view-text">{t.resetText}</p>
            <EmailField inputRef={refs.reset} value={email} onChange={setEmail} placeholder={t.enterEmail} enterKeyHint="send" onEnter={sendReset} />
            <button type="button" disabled={!isEmail(email)} className="btn-pill btn-dark mb-3" onClick={sendReset}>
              <span>{t.sendReset}</span>
            </button>
            <BackButton label={t.back} onClick={() => setView('password')} selfStart />
          </Pane>

          {/* Confirmation screens */}
          <Pane active={view === 'sent'}>
            <h3 className="view-title">{t.sentTitle}</h3>
            <p className="view-text">{fill(t.sentText)}</p>
            <div className="row-back">
              <button type="button" className="text-btn" onClick={() => { setEmail(''); setView('email'); }}>{t.differentEmail}</button>
            </div>
          </Pane>
          <Pane active={view === 'resetSent'}>
            <h3 className="view-title">{t.resetSentTitle}</h3>
            <p className="view-text">{fill(t.resetSentText)}</p>
            <div className="row-back">
              <BackButton label={t.back} onClick={() => setView('password')} />
              <button type="button" className="text-btn" onClick={() => setView('password')}>{t.logIn}</button>
            </div>
          </Pane>
        </div>
      </div>

      <div className="footer">
        <ul role="list" className="legal">
          <li className="nowrap"><a href="#terms" target="_blank" rel="noreferrer" className="legal-link">{t.terms}</a><span aria-hidden="true" className="sep">·</span></li>
          <li className="nowrap"><a href="#privacy" target="_blank" rel="noreferrer" className="legal-link">{t.privacy}</a><span aria-hidden="true" className="sep">·</span></li>
          <li><button type="button" className="legal-link" onClick={onOpenChoices}>{t.choices}</button></li>
        </ul>
      </div>
    </div>
  );
}

/* ---------- page ---------- */

export default function App() {
  const [lang, setLangState] = useState(initialLang);
  const t = useMemo(() => stringsFor(lang), [lang]);
  const setLang = useCallback((l: string) => {
    setLangState(l);
    try { localStorage.setItem('lang', l); } catch { /* ignore */ }
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const [choice, setChoice] = useState<Choice | null>(loadChoice);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const timer = useRef<number>();
  const showNotice = useCallback((m: string) => {
    setNotice(m);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(null), 3200);
  }, []);

  const decide = (c: Choice) => { storeChoice(c); setChoice(c); setDialogOpen(false); };
  const ctx = useMemo(() => ({ lang, t, setLang }), [lang, t, setLang]);

  return (
    <I18n.Provider value={ctx}>
      <div className="frame">
        <a href="#auth-main" className="sr-only skip-link">{t.skip}</a>
        <header className="top-bar"><LanguagePicker /></header>
        <div className="stage">
          <main id="auth-main" tabIndex={-1} className={`panel${choice ? '' : ' has-banner'}`}>
            <SignIn onNotice={showNotice} onOpenChoices={() => setDialogOpen(true)} />
          </main>
        </div>
      </div>
      {!choice && <CookieCard onChoose={decide} onOpenChoices={() => setDialogOpen(true)} />}
      <PrivacyDialog open={dialogOpen} initial={choice ?? { ads: false, analytics: false }} onClose={() => setDialogOpen(false)} onSave={decide} />
      {notice && <div role="status" className="toast">{notice}</div>}
    </I18n.Provider>
  );
}
