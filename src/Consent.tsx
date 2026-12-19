import { useEffect, useId, useRef, useState } from 'react';
import { useI18n } from './i18n';

export type Choice = { ads: boolean; analytics: boolean };
const KEY = 'cookie-consent';

export function loadChoice(): Choice | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Choice) : null;
  } catch {
    return null;
  }
}
export function storeChoice(c: Choice) {
  try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* storage may be blocked */ }
}

const PRIVACY_URL = '#privacy';

export function CookieCard({ onChoose, onOpenChoices }: { onChoose: (c: Choice) => void; onOpenChoices: () => void }) {
  const { t } = useI18n();
  return (
    <div role="region" aria-label={t.cookiesTitle} aria-live="polite" className="cookie-region">
      <div className="cookie-card">
        <h2>{t.cookiesTitle}</h2>
        <p>
          {t.cookiesText} <button type="button" onClick={onOpenChoices}>{t.choices}</button>.{' '}
          <a href={PRIVACY_URL} target="_blank" rel="noreferrer">{t.privacy}</a>
        </p>
        <div className="cookie-actions">
          <button type="button" className="btn-sm dark" onClick={() => onChoose({ ads: true, analytics: true })}>{t.accept}</button>
          <button type="button" className="btn-sm light" onClick={() => onChoose({ ads: false, analytics: false })}>{t.reject}</button>
        </div>
      </div>
    </div>
  );
}

function Switch({ checked, onChange, labelId, descId }: { checked: boolean; onChange: (v: boolean) => void; labelId: string; descId: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-labelledby={labelId} aria-describedby={descId} className="switch" onClick={() => onChange(!checked)}>
      <span className="knob" />
    </button>
  );
}

export function PrivacyDialog({ open, initial, onClose, onSave }: { open: boolean; initial: Choice; onClose: () => void; onSave: (c: Choice) => void }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const [ads, setAds] = useState(initial.ads);
  const [analytics, setAnalytics] = useState(initial.analytics);
  const id = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setAds(initial.ads);
      setAnalytics(initial.analytics);
      d.showModal();
    } else if (!open && d.open) d.close();
  }, [open, initial]);

  return (
    <dialog ref={ref} aria-labelledby={`${id}t`} className="privacy-dialog" onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="pd-body">
        <div className="pd-head">
          <h2 id={`${id}t`}>{t.choices}</h2>
          <button type="button" aria-label={t.close} className="pd-close" onClick={onClose}><span aria-hidden="true">✕</span></button>
        </div>
        <p className="pd-text">{t.pdText}</p>
        <div className="pd-rows">
          <div className="pd-row">
            <div className="pd-row-text">
              <span id={`${id}a`} className="pd-row-title">{t.adTitle}</span>
              <span id={`${id}ad`} className="pd-row-desc">{t.adText}</span>
            </div>
            <Switch checked={ads} onChange={setAds} labelId={`${id}a`} descId={`${id}ad`} />
          </div>
          <div className="pd-row">
            <div className="pd-row-text">
              <span id={`${id}b`} className="pd-row-title">{t.anTitle}</span>
              <span id={`${id}bd`} className="pd-row-desc">{t.anText}</span>
            </div>
            <Switch checked={analytics} onChange={setAnalytics} labelId={`${id}b`} descId={`${id}bd`} />
          </div>
        </div>
        <button type="button" className="btn-sm dark btn-lg" onClick={() => onSave({ ads, analytics })}>{t.save}</button>
      </div>
    </dialog>
  );
}
