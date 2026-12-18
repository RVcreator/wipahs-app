import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { t } from './content.js';
import { Icon, Mark } from './ui.jsx';
import Home from './pages/home.jsx';
import Appeals, { AppealDetail } from './pages/appeals.jsx';
import News, { NewsDetail } from './pages/news.jsx';
import Donate from './pages/donate.jsx';
import More from './pages/more.jsx';

const tabs = { home: '/', appeals: '/appeals', news: '/news', donate: '/donate', more: '/more' };
const welcomeKey = 'wipahs.welcomed.v1';

export default function App() {
  const [stage, setStage] = useState('splash');
  const { pathname, hash } = useLocation();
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
    if (hash === '#programmes') {
      document.getElementById('programmes')?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
    main.current?.focus({ preventScroll: true });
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
        <Link to="/donate" className="button header-donate">{t('donate')}</Link>
        <Link to="/" className="brand"><Mark />WIPAHS</Link>
      </div>
    </header>
    <main key={pathname} ref={main} tabIndex={-1} className="screen">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/appeals" element={<Appeals />} />
        <Route path="/appeals/:id" element={<AppealDetail />} />
        <Route path="/news" element={<News />} />
        <Route path="/news/:id" element={<NewsDetail />} />
        <Route path="/donate" element={<Donate />} />
        <Route path="/more" element={<More />} />
        <Route path="*" element={<h1>{t('missing')}</h1>} />
      </Routes>
    </main>
    <nav className="tabs" aria-label={t('navigation')}>
      <div>{Object.entries(tabs).map(([name, to]) => <NavLink key={name} to={to} end={to === '/'}>
        <Icon name={name} /><span>{t(name)}</span>
      </NavLink>)}</div>
    </nav>
  </>;
}
