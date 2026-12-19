import { useEffect, useState } from 'react';
import { getHero } from './api.js';
import { useTheme } from './hooks.js';
import Backdrop from './components/Backdrop.jsx';
import Hero from './components/Hero.jsx';
import Nav from './components/Nav.jsx';
import ProjectDiary, { ProjectDiaryAdmin } from './components/ProjectDiary.jsx';

function Portfolio() {
  const [theme, setTheme] = useTheme();
  const [content, setContent] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getHero().then(setContent).catch(() => setFailed(true));
  }, []);

  if (!content) {
    return <p className="loading" role="status">{failed ? 'Could not load the page. Is the API running?' : 'Loading…'}</p>;
  }
  return (
    <>
      <main className="hero">
        <Backdrop theme={theme} />
        <div className="shell">
          <Nav initials={content.initials} theme={theme} onTheme={setTheme} />
          <Hero content={content} theme={theme} />
        </div>
      </main>
      <ProjectDiary theme={theme} />
    </>
  );
}

export default function App() {
  // Your private page lives at /admin. There is no link to it on the site.
  if (window.location.pathname.replace(/\/+$/, '') === '/admin') return <ProjectDiaryAdmin />;
  return <Portfolio />;
}
