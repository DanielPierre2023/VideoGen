# VideoGen

A static video-studio website built with React and Vite.

- **Sign in** (`/`): provider buttons, email (magic link), password, SSO and reset views, a 19-language menu, a cookie notice and a privacy-choices dialog. Any sign-in method enters the studio (demo, no account service).
- **Home** (`/home`): sidebar, getting-started steps, My videos and app shortcuts.
- **Editor** (`/create-v4/draft?panel=scene`): Avatar, Brand, AI Tools, Media, Elements, Music, Captions, Interactivity, Screen Recorder, Templates and Layers panels; drag-and-drop canvas, per-scene scripts, a scene strip, undo/redo, a spoken preview and submit.
- **Brand** (`/brand`): brand systems with colour palettes, fonts and logos.
- **Settings** (`/settings`), **Apps**, **Avatar** and **Projects** pages, plus an "Ask Assistant" panel of how-to guides.

Everything is saved in the browser (localStorage). The AI features are local sample generators.

## Build

```
npm install
npm run build
```

The site is written to `dist/` and can be served as plain static files. To serve it from a sub-folder, set `BASE`, e.g. `BASE=/VideoGen/ npm run build`.

Pushing to `main` publishes it to GitHub Pages (`.github/workflows/pages.yml`).

Font: [Figtree](https://github.com/erikdkennedy/figtree) (SIL Open Font License), bundled in `src/fonts/`.
