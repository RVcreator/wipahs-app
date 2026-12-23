import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { t } from './content.js';
import { Icon, Mark } from './ui.jsx';
import Home from './pages/home.jsx';
import Appeals, { AppealDetail } from './pages/appeals.jsx';
import News, { NewsDetail } from './pages/news.jsx';
import Donate from './pages/donate.jsx';
import More, { MoreDrawer, ProgrammeDetail } from './pages/more.jsx';
import ImpactStory from './impactStory.jsx';
import { refreshFeeds } from './useFeed.js';

const tabs = { home: '/', appeals: '/appeals', news: '/news', donate: '/donate' };
const welcomeKey = 'wipahs.welcomed.v1';

export default function App() {
  const [storyOpen, setStoryOpen] = useState(false);
  const openStory = () => setStoryOpen(true);
  const [stage, setStage] = useState('splash');
  const { pathname, hash } = useLocation();
  const menu = useRef(null);
  const openMenu = () => { if (!menu.current.open) menu.current.showModal(); };
  const closeMenu = () => { if (menu.current?.open) menu.current.close(); };
  const main = useRef(null);

  useEffect(() => {
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') refreshFeeds();
    };
    refreshFeeds();
    document.addEventListener('visibilitychange', refreshWhenVisible);
    window.addEventListener('online', refreshWhenVisible);
    return () => {
      document.removeEventListener('visibilitychange', refreshWhenVisible);
      window.removeEventListener('online', refreshWhenVisible);
    };
  }, []);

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
    if (menu.current?.open) menu.current.close();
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
        <button type="button" className="header-drawer-toggle" aria-label="Open menu"
          aria-haspopup="dialog" aria-controls="more-drawer" onClick={openMenu}><Icon name="menu" /></button>
        <Link to="/" className="brand">WIPAHS</Link>
        <Link to="/donate" className="button donate-action header-donate">{t('donate')}</Link>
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
        <Route path="/more/programmes/:id" element={<ProgrammeDetail onOpenStory={openStory} />} />
        <Route path="/more/:section?" element={<More onOpenStory={openStory} />} />
        <Route path="*" element={<h1>{t('missing')}</h1>} />
      </Routes>
    </main>
    <nav className="tabs" aria-label={t('navigation')}>
      <div>{Object.entries(tabs).map(([name, to]) => <NavLink key={name} to={to} end={to === '/'}>
        <Icon name={name} /><span>{t(name)}</span>
      </NavLink>)}</div>
    </nav>
    <MoreDrawer dialog={menu} onClose={closeMenu} />
    {storyOpen && <ImpactStory onClose={() => setStoryOpen(false)} />}
  </>;
}
