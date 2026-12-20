import { useEffect } from 'react';
import { useLocation } from './router';
import SignIn from './App';
import HomePage from './studio/HomePage';
import EditorPage from './studio/EditorPage';
import BrandPage from './studio/BrandPage';
import SettingsPage from './studio/SettingsPage';
import { AppsPage, AvatarPage, ProjectsPage } from './studio/SimplePages';
import { StudioProvider } from './studio/store';

const TITLES: Record<string, string> = {
  '/home': 'VideoGen - Home', '/create-v4/draft': 'VideoGen - AI Studio', '/brand': 'VideoGen - Brand',
  '/settings': 'VideoGen - Settings', '/apps': 'VideoGen - Apps', '/avatar': 'VideoGen - Avatars', '/projects': 'VideoGen - Projects',
};

export default function Root() {
  const { path } = useLocation();
  useEffect(() => { document.title = TITLES[path] ?? 'VideoGen - Login'; }, [path]);
  // The sign-in page keeps its own white page; the studio pages use the app frame.
  useEffect(() => { document.body.classList.toggle('studio-body', path !== '/'); }, [path]);

  if (path === '/' || path === '/login') return <SignIn />;
  return (
    <StudioProvider>
      {path === '/home' && <HomePage />}
      {path.startsWith('/create-v4') && <EditorPage />}
      {path === '/brand' && <BrandPage />}
      {path === '/settings' && <SettingsPage />}
      {path === '/apps' && <AppsPage />}
      {path === '/avatar' && <AvatarPage />}
      {path === '/projects' && <ProjectsPage />}
      {!['/home', '/brand', '/settings', '/apps', '/avatar', '/projects'].includes(path) && !path.startsWith('/create-v4') && <HomePage />}
    </StudioProvider>
  );
}
