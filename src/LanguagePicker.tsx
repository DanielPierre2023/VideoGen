import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { GROUP_NAMES, LANGS, LANG_NAMES, useI18n } from './i18n';
import { ChevronDown, ChevronLeft, ChevronRight, Globe } from './icons';

type Entry = { type: 'single'; code: string } | { type: 'group'; base: string };

// Languages that share a base (es-ES / es-MX) become one entry that opens a sub-list.
function buildEntries(codes: readonly string[]) {
  const groups: Record<string, string[]> = {};
  const singles: string[] = [];
  for (const code of codes) {
    const base = code.split('-')[0];
    const same = codes.filter((c) => c.split('-')[0] === base);
    if (same.length > 1) groups[base] ??= same;
    else singles.push(code);
  }
  const key = (e: Entry) => (e.type === 'single' ? e.code : e.base);
  const entries: Entry[] = [
    ...singles.map((code) => ({ type: 'single' as const, code })),
    ...Object.keys(groups).map((base) => ({ type: 'group' as const, base })),
  ].sort((a, b) => {
    const ka = key(a), kb = key(b);
    if (ka === 'en-US') return -1;
    if (kb === 'en-US') return 1;
    return ka.localeCompare(kb);
  });
  return { entries, groups };
}

export default function LanguagePicker() {
  const { lang, t, setLang } = useI18n();
  const [open, setOpen] = useState(false);
  const [group, setGroup] = useState<string | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const { entries, groups } = useMemo(() => buildEntries(LANGS), []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) { setOpen(false); setGroup(null); }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const buttons = list.current?.querySelectorAll('button');
    const target = list.current?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]') ?? buttons?.[0];
    target?.focus();
  }, [open, group]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && open) { setOpen(false); setGroup(null); trigger.current?.focus(); }
  };
  const choose = (code: string) => { setLang(code); setOpen(false); setGroup(null); trigger.current?.focus(); };
  const cls = (current: boolean) => `lang-item${current ? ' current' : ''}`;

  return (
    <div ref={wrap} className="lang" onKeyDown={onKey}>
      <button ref={trigger} type="button" className="lang-btn" aria-label={`${t.language}: ${LANG_NAMES[lang]}`} aria-expanded={open}
        onClick={() => setOpen((o) => { if (o) setGroup(null); return !o; })}>
        <Globe />
        <span lang={lang}>{LANG_NAMES[lang]}</span>
        <ChevronDown className={`chev${open ? ' open' : ''}`} />
      </button>
      {open && (
        <ul ref={list} className="lang-menu">
          {group === null
            ? entries.map((e) => {
                if (e.type === 'single') {
                  return (
                    <li key={e.code}>
                      <button type="button" lang={e.code} aria-pressed={e.code === lang} className={cls(e.code === lang)} onClick={() => choose(e.code)}>
                        {LANG_NAMES[e.code]}
                      </button>
                    </li>
                  );
                }
                const active = groups[e.base].includes(lang);
                return (
                  <li key={e.base}>
                    <button type="button" lang={e.base} className={`${cls(active)} group`} onClick={() => setGroup(e.base)}>
                      <span>{GROUP_NAMES[e.base]}</span>
                      <ChevronRight className="chev-r" />
                    </button>
                  </li>
                );
              })
            : (
              <>
                <li>
                  <button type="button" className="lang-item back" onClick={() => setGroup(null)}>
                    <ChevronLeft />
                    <span lang={group}>{GROUP_NAMES[group]}</span>
                  </button>
                </li>
                <li aria-hidden="true" className="lang-divider" />
                {groups[group].map((code) => (
                  <li key={code}>
                    <button type="button" lang={code} aria-pressed={code === lang} className={cls(code === lang)} onClick={() => choose(code)}>
                      {LANG_NAMES[code]}
                    </button>
                  </li>
                ))}
              </>
            )}
        </ul>
      )}
    </div>
  );
}
