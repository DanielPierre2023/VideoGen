import { useRef, useState } from 'react';
import Icon from './Icon';
import { Frame, Modal } from './Shell';
import { uid, useStudio, type BrandSystem } from './store';

const FONTS = ['Figtree', 'Georgia', 'Arial', 'Verdana', 'Trebuchet MS', 'Times New Roman', 'Courier New', 'Tahoma'];
const PRESETS: { name: string; colors: string[] }[] = [
  { name: 'Ocean', colors: ['#00c4ff', '#005873', '#e6f9ff', '#232833', '#ffffff'] },
  { name: 'Sunset', colors: ['#ff791a', '#ff5993', '#ffd600', '#3f2b4e', '#fff8ea'] },
  { name: 'Forest', colors: ['#00bf8f', '#68b200', '#024a03', '#f2fae6', '#232833'] },
  { name: 'Violet', colors: ['#7559ff', '#c259ff', '#f3a6ff', '#14142d', '#f6f8ff'] },
  { name: 'Mono', colors: ['#19191a', '#4e5666', '#bcc1cc', '#f7f8fa', '#ffffff'] },
];

export default function BrandPage() {
  const { brands, setBrands, notify } = useStudio();
  const [activeId, setActiveId] = useState(brands[0]?.id);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const logoInput = useRef<HTMLInputElement>(null);
  const brand = brands.find((b) => b.id === activeId) ?? brands[0];
  const patch = (p: Partial<BrandSystem>) => setBrands((bs) => bs.map((b) => (b.id === brand.id ? { ...b, ...p } : b)));
  const setColor = (i: number, c: string) => patch({ colors: brand.colors.map((x, j) => (j === i ? c : x)) });

  const create = () => {
    const b: BrandSystem = { id: uid(), name: newName.trim() || 'My new brand system', colors: ['#00c4ff', '#232833', '#ffffff'], titleFont: 'Figtree', bodyFont: 'Figtree', logo: null };
    setBrands((bs) => [...bs, b]); setActiveId(b.id); setCreating(false); setNewName('');
    notify(`Brand system “${b.name}” created`);
  };
  const onLogo = (f?: File) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { patch({ logo: String(r.result) }); notify('Logo added'); };
    r.readAsDataURL(f);
  };

  return (
    <Frame title="Brand">
      <div className="br-layout">
        <aside className="br-list" aria-label="Brand Systems">
          <div className="br-list-head"><h3>Brand Systems</h3>
            <button type="button" className="st-icon-btn" aria-label="Create a new brand" onClick={() => setCreating(true)}><Icon name="plus" size={18} /></button></div>
          <ul>
            {brands.map((b) => (
              <li key={b.id}><button type="button" className={`br-item${b.id === brand.id ? ' on' : ''}`} onClick={() => setActiveId(b.id)}>
                <span className="br-item-sw">{b.colors.slice(0, 4).map((c) => <i key={c} style={{ background: c }} />)}</span>{b.name}
              </button></li>
            ))}
          </ul>
        </aside>

        <div className="br-main">
          <div className="br-card">
            <div className="br-name-row">
              <label className="br-name"><span className="sr-only">Brand System name</span><input value={brand.name} onChange={(e) => patch({ name: e.target.value })} /></label>
              <div className="br-name-actions">
                <button type="button" className="st-btn st-btn-line sm" onClick={() => { const b = { ...brand, id: uid(), name: `${brand.name} Copy` }; setBrands((bs) => [...bs, b]); setActiveId(b.id); }}><Icon name="copy" size={14} />Duplicate</button>
                <button type="button" className="st-btn st-btn-line sm danger" disabled={brands.length <= 1} onClick={() => { setBrands((bs) => bs.filter((b) => b.id !== brand.id)); setActiveId(brands.find((b) => b.id !== brand.id)?.id); }}><Icon name="trash" size={14} />Delete</button>
              </div>
            </div>
          </div>

          <section className="br-card">
            <div className="br-sec-head"><h3>Colors</h3><span className="br-hint">Click a colour to change it</span></div>
            <div className="br-colors">
              {brand.colors.map((c, i) => (
                <div key={i} className="br-color">
                  <label className="br-color-sw" style={{ background: c }} aria-label={`Change colour ${c}`}>
                    <input type="color" value={c} onChange={(e) => setColor(i, e.target.value)} />
                  </label>
                  <input className="br-hex" aria-label={`Colour ${i + 1} hex`} value={c} onChange={(e) => /^#[0-9a-fA-F]{0,6}$/.test(e.target.value) && setColor(i, e.target.value)} />
                  <button type="button" className="br-color-del" aria-label={`Delete color ${c}`} onClick={() => patch({ colors: brand.colors.filter((_, j) => j !== i) })}><Icon name="x" size={12} /></button>
                </div>
              ))}
              <button type="button" className="br-add-color" aria-label="Add a new color" onClick={() => patch({ colors: [...brand.colors, '#cccccc'] })}><Icon name="plus" size={20} /></button>
            </div>
            <div className="br-presets">
              <span className="br-hint">Start from a palette:</span>
              {PRESETS.map((p) => (
                <button key={p.name} type="button" className="br-preset" onClick={() => patch({ colors: p.colors })}>
                  <span className="br-item-sw">{p.colors.map((c) => <i key={c} style={{ background: c }} />)}</span>{p.name}
                </button>
              ))}
            </div>
          </section>

          <section className="br-card">
            <div className="br-sec-head"><h3>Fonts</h3></div>
            <div className="br-fonts">
              {(['titleFont', 'bodyFont'] as const).map((k) => (
                <label key={k} className="br-font">
                  <span className="br-font-prev" style={{ fontFamily: brand[k], fontWeight: k === 'titleFont' ? 800 : 500 }}>{k === 'titleFont' ? 'Title text' : 'Body text'}</span>
                  <span className="br-font-role">{k === 'titleFont' ? 'Title' : 'Body'}</span>
                  <select value={brand[k]} onChange={(e) => patch({ [k]: e.target.value } as Partial<BrandSystem>)}>{FONTS.map((f) => <option key={f}>{f}</option>)}</select>
                </label>
              ))}
            </div>
          </section>

          <section className="br-card">
            <div className="br-sec-head"><h3>Logos</h3></div>
            <div className="br-logos">
              {brand.logo && (
                <div className="br-logo"><img src={brand.logo} alt="Brand logo" />
                  <button type="button" className="br-color-del" aria-label="Delete logo" onClick={() => patch({ logo: null })}><Icon name="x" size={12} /></button></div>
              )}
              <button type="button" className="br-upload" onClick={() => logoInput.current?.click()}>
                <Icon name="upload" size={20} />{brand.logo ? 'Replace logo' : 'Add your logo'}
                <input ref={logoInput} type="file" accept="image/*" hidden onChange={(e) => onLogo(e.target.files?.[0])} />
              </button>
            </div>
          </section>
        </div>
      </div>

      <Modal open={creating} onClose={() => setCreating(false)} title="Create a new brand">
        <div className="ed-submit">
          <label className="pn-field">Brand System name<input autoFocus value={newName} placeholder="My new brand system" onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && create()} /></label>
          <button type="button" className="st-btn st-btn-dark full big" onClick={create}>Create</button>
        </div>
      </Modal>
    </Frame>
  );
}
