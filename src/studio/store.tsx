import { createContext, useContext, useEffect, useState, type ReactNode, type Dispatch, type SetStateAction } from 'react';

export type ElKind = 'text' | 'shape' | 'image';
export type ShapeKind = 'rect' | 'circle' | 'triangle' | 'line';
export type El = {
  id: string; kind: ElKind; x: number; y: number; w: number; h: number; // percent of the stage
  text?: string; size?: number; weight?: number; align?: 'left' | 'center' | 'right';
  shape?: ShapeKind; color: string; image?: string; opacity?: number; bg?: string; link?: string; font?: string;
};
export type Scene = { id: string; script: string; bg: string; avatar: boolean; look: string; layout: 'center' | 'left' | 'right'; elements: El[]; transition: 'none' | 'fade' | 'slide' };
export type Draft = {
  name: string; ratio: '16:9' | '9:16' | '1:1'; voice: string; speed: number; pitch: number; engine: 'III' | 'IV';
  music: string | null; musicVolume: number; captions: string | null; brandId: string | null; scenes: Scene[];
};
export type BrandSystem = { id: string; name: string; colors: string[]; titleFont: string; bodyFont: string; logo: string | null };
export type Video = { id: string; name: string; created: number; scenes: number; color: string; duration: number; status: 'processing' | 'ready' };
export type Settings = {
  name: string; email: string; language: string; theme: 'light' | 'dark' | 'system'; emailUpdates: boolean; productNews: boolean;
  renderDone: boolean; defaultRatio: '16:9' | '9:16' | '1:1'; defaultResolution: '720p' | '1080p' | '4K'; captionsByDefault: boolean; watermark: boolean; autosave: boolean;
};

export const uid = () => Math.random().toString(36).slice(2, 9);

/** Sample presenters drawn in CSS (no photos). */
export const AVATARS = [
  { id: 'avery', name: 'Avery', skin: '#f1c7a5', hair: '#3b2a20', shirt: '#2f6fed', bg: 'linear-gradient(135deg,#dfe9ff,#f6f8ff)' },
  { id: 'jordan', name: 'Jordan', skin: '#8d5a3b', hair: '#1d1410', shirt: '#14b8a6', bg: 'linear-gradient(135deg,#d9fbf3,#f3fffb)' },
  { id: 'mia', name: 'Mia', skin: '#f6d2b8', hair: '#a0522d', shirt: '#e85d9e', bg: 'linear-gradient(135deg,#ffe3f1,#fff6fb)' },
  { id: 'leo', name: 'Leo', skin: '#c98e63', hair: '#2b1d14', shirt: '#232833', bg: 'linear-gradient(135deg,#e7e9ef,#f9fafb)' },
  { id: 'sam', name: 'Sam', skin: '#e9b48f', hair: '#d4a24c', shirt: '#7559ff', bg: 'linear-gradient(135deg,#ece6ff,#f9f7ff)' },
  { id: 'noah', name: 'Noah', skin: '#5b3a29', hair: '#0f0a08', shirt: '#ff791a', bg: 'linear-gradient(135deg,#fff0e3,#fffaf5)' },
];
export const avatarById = (id: string) => AVATARS.find((a) => a.id === id) ?? AVATARS[0];

export const VOICES = ['Warm Narrator', 'Bright Presenter', 'Calm Teacher', 'Energetic Host', 'Deep Storyteller', 'Friendly Guide'];
export const MUSIC = [
  { id: 'uplift', name: 'Uplifting Morning', mood: 'Happy', length: '2:14' },
  { id: 'corporate', name: 'Clean Corporate', mood: 'Business', length: '2:40' },
  { id: 'lofi', name: 'Lo-fi Focus', mood: 'Calm', length: '3:05' },
  { id: 'cinema', name: 'Cinematic Rise', mood: 'Epic', length: '1:58' },
  { id: 'tech', name: 'Tech Pulse', mood: 'Energetic', length: '2:22' },
  { id: 'acoustic', name: 'Acoustic Sunrise', mood: 'Warm', length: '2:31' },
];
export const CAPTION_STYLES = [
  { id: 'clean', name: 'Clean', color: '#ffffff', box: 'rgba(0,0,0,.55)' },
  { id: 'bold', name: 'Bold', color: '#ffd600', box: 'transparent' },
  { id: 'neon', name: 'Neon', color: '#00c4ff', box: 'rgba(0,0,0,.7)' },
  { id: 'editorial', name: 'Editorial', color: '#232833', box: 'rgba(255,255,255,.85)' },
  { id: 'playful', name: 'Playful', color: '#ff5993', box: 'rgba(255,255,255,.9)' },
  { id: 'news', name: 'News', color: '#ffffff', box: '#e54945' },
];
export const BACKGROUNDS = ['#ffffff', '#f7f8fa', '#e8fbff', '#232833', '#1f6aff', '#00bf8f', '#ffaa00', '#e54945',
  'linear-gradient(135deg,#00c3ff,#35c838)', 'linear-gradient(135deg,#7a77ff,#f3a6ff)', 'linear-gradient(135deg,#14142d,#202941)', 'linear-gradient(135deg,#fae6ba,#e8b852)'];

export const newScene = (look = 'avery', script = ''): Scene => ({ id: uid(), script, bg: '#f7f8fa', avatar: true, look, layout: 'center', elements: [], transition: 'fade' });

const defaultDraft = (): Draft => ({
  name: 'Untitled Video', ratio: '16:9', voice: VOICES[0], speed: 1, pitch: 1, engine: 'IV', music: null, musicVolume: 40, captions: null, brandId: null,
  scenes: [
    { ...newScene('avery', 'Hi there! Welcome to our product tour. In the next minute I will show you the three features our customers love most.'),
      elements: [{ id: uid(), kind: 'text', x: 6, y: 8, w: 40, h: 12, text: 'Product Tour', size: 6, weight: 800, color: '#232833', align: 'left' }] },
    newScene('avery', 'First, everything you create is saved automatically, so you can pick up right where you left off.'),
  ],
});

const defaultBrands = (): BrandSystem[] => [
  { id: 'default', name: 'My Brand', colors: ['#00c4ff', '#232833', '#ffffff', '#35c838', '#f3a6ff'], titleFont: 'Figtree', bodyFont: 'Figtree', logo: null },
];
const defaultSettings = (): Settings => ({
  name: 'Alex Morgan', email: 'alex@example.com', language: 'English', theme: 'light', emailUpdates: true, productNews: false, renderDone: true,
  defaultRatio: '16:9', defaultResolution: '1080p', captionsByDefault: false, watermark: false, autosave: true,
});

function useStored<T>(key: string, init: () => T): [T, Dispatch<SetStateAction<T>>] {
  const [v, setV] = useState<T>(() => {
    try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : init(); } catch { return init(); }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage full or blocked */ } }, [key, v]);
  return [v, setV];
}

type Ctx = {
  draft: Draft; setDraft: Dispatch<SetStateAction<Draft>>; resetDraft: () => void; clearAll: () => void;
  brands: BrandSystem[]; setBrands: Dispatch<SetStateAction<BrandSystem[]>>;
  videos: Video[]; setVideos: Dispatch<SetStateAction<Video[]>>;
  settings: Settings; setSettings: Dispatch<SetStateAction<Settings>>;
  toast: string | null; notify: (m: string) => void;
  helpOpen: boolean; setHelpOpen: (v: boolean) => void;
};
const StudioCtx = createContext<Ctx | null>(null);

export function StudioProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useStored('vg-draft', defaultDraft);
  const [brands, setBrands] = useStored('vg-brands', defaultBrands);
  const [videos, setVideos] = useStored<Video[]>('vg-videos', () => []);
  const [settings, setSettings] = useStored('vg-settings', defaultSettings);
  const [toast, setToast] = useState<string | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);
  // Videos "render" for a few seconds after submitting, then become ready.
  useEffect(() => {
    if (!videos.some((v) => v.status === 'processing')) return;
    const t = setTimeout(() => setVideos((vs) => vs.map((v) => (v.status === 'processing' && Date.now() - v.created > 6000 ? { ...v, status: 'ready' } : v))), 2000);
    return () => clearTimeout(t);
  }, [videos, setVideos]);
  const value: Ctx = {
    draft, setDraft, resetDraft: () => setDraft({ ...defaultDraft(), ratio: settings.defaultRatio, scenes: [newScene()] }),
    // Everything the studio keeps in this browser: draft, videos, brand systems, settings and plan.
    clearAll: () => {
      setDraft(defaultDraft()); setVideos([]); setBrands(defaultBrands()); setSettings(defaultSettings());
      try { localStorage.removeItem('vg-plan'); } catch { /* storage blocked */ }
    },
    brands, setBrands, videos, setVideos, settings, setSettings, toast, notify: setToast, helpOpen, setHelpOpen,
  };
  return (
    <StudioCtx.Provider value={value}>
      {children}
      {toast && <div role="status" className="st-toast">{toast}</div>}
    </StudioCtx.Provider>
  );
}

export function useStudio() {
  const c = useContext(StudioCtx);
  if (!c) throw new Error('useStudio outside StudioProvider');
  return c;
}

export const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);
export const sceneSeconds = (s: Scene, speed = 1) => Math.max(2, Math.round((words(s.script) / 2.5) / speed));
export const fmtTime = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`;
