import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { t } from './content.js';
import { Icon, Mark } from './ui.jsx';
import Home from './pages/home.jsx';
import Appeals, { AppealDetail } from './pages/appeals.jsx';
import News, { NewsDetail } from './pages/news.jsx';
import Donate from './pages/donate.jsx';
import More from './pages/more.jsx';
import ImpactStory from './impactStory.jsx';

const tabs = { home: '/', appeals: '/appeals', news: '/news', donate: '/donate', more: '/more' };
const welcomeKey = 'wipahs.welcomed.v1';

export default function App() {
  const [storyOpen, setStoryOpen] = useState(false);
  const openStory = () => setStoryOpen(true);
  const [stage, setStage] = useState('splash');
  const { pathname, hash } = useLocation();
  const menu = useRef(null);
  const menuToggle = useRef(null);
  const main = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      let seen = false;
      try { seen = localStorage.getItem(welcomeKey) === 'yes'; } catch { /* Storage can be disabled. */ }
      setStage(seen ? 'app' : 'welcome');
    }, 550);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (stage !== 'app') return;
    if (menu.current) menu.current.open = false;
    const target = hash && document.getElementById(hash.slice(1));
    if (target instanceof HTMLDetailsElement) target.open = true;
    if (target) {
      target.scrollIntoView();
      target.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    }
  }, [stage, pathname, hash]);

  function start() {
    try { localStorage.setItem(welcomeKey, 'yes'); } catch { /* Continue without storage. */ }
    setStage('app');
  }

  if (stage === 'splash') return <div className="launch" role="status"><Mark /><strong>WIPAHS</strong></div>;
  if (stage === 'welcome') return <main className="launch">
    <Mark /><h1>{t('welcome')}</h1><p>{t('welcomeText')}</p>
    <button className="button" onClick={start}>{t('start')}</button>
  </main>;

  return <>
    <header className="topbar">
      <div className="header-inner">
        <details className="header-menu" ref={menu} onKeyDown={(event) => {
          if (event.key === 'Escape' && menu.current.open) {
            menu.current.open = false;
            menuToggle.current.focus();
          }
        }}>
          <summary ref={menuToggle} aria-label="Menu"><Icon name="menu" /></summary>
          <nav aria-label="About and contact">
            <Link to="/more#contact" onClick={() => { menu.current.open = false; }}>Contact us</Link>
            <Link to="/more#about" onClick={() => { menu.current.open = false; }}>About us</Link>
            <Link to="/more#volunteer" onClick={() => { menu.current.open = false; }}>Volunteer</Link>
          </nav>
        </details>
        <Link to="/" className="brand">WIPAHS</Link>
        <Link to="/donate" className="button header-donate donate-action">{t('donate')}</Link>
      </div>
    </header>
    <main key={pathname} ref={main} tabIndex={-1} className={(pathname === '/donate' || pathname.startsWith('/donate/')) ? 'screen donation-screen' : 'screen'}>
      <Routes>
        <Route path="/" element={<Home onOpenStory={openStory} />} />
        <Route path="/appeals" element={<Appeals />} />
        <Route path="/appeals/:id" element={<AppealDetail />} />
        <Route path="/news" element={<News />} />
        <Route path="/news/:id" element={<NewsDetail />} />
        <Route path="/donate/:causeId?" element={<Donate onOpenStory={openStory} />} />
        <Route path="/more" element={<More onOpenStory={openStory} />} />
        <Route path="*" element={<h1>{t('missing')}</h1>} />
      </Routes>
    </main>
    <nav className="tabs" aria-label={t('navigation')}>
      <div>{Object.entries(tabs).map(([name, to]) => <NavLink key={name} to={to} end={to === '/'}>
        <Icon name={name} /><span>{t(name)}</span>
      </NavLink>)}</div>
    </nav>
    {storyOpen && <ImpactStory onClose={() => setStoryOpen(false)} />}
  </>;
}
