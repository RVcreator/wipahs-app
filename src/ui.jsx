import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import websiteImages from './websiteImages.json';
import { asset, checkoutUrl, formatDate, openExternal, t } from './content.js';

const paths = {
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  book: 'M12 6v15 M3 4c4-1 6 0 9 2 3-2 5-3 9-2v15c-4-1-6 0-9 2-3-2-5-3-9-2z',
  image: 'M3 4h18v16H3z M3 17l5-5 4 4 4-6 5 6 M8 8h.1',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.1-1.5 2.4 M12 17h.1',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z M12 11v6 M12 7h.1',
  pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z M15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  phone: 'M7 3H4c-1 0-1 1-1 2 0 8.8 7.2 16 16 16 1 0 2 0 2-1v-3l-5-2-2 2c-3-1.3-5-3.3-6-6l2-2Z',
  whatsapp: 'M5 18l-2 3 4-1a9 9 0 1 0-2-2Z M9 8 8 9c0 3 3 6 6 6l2-2-2-1-1 1c-1-1-2-2-2-3l1-1-1-2Z',
  facebook: 'M14 21v-8h3l.5-3H14V8c0-1 .5-1.5 1.5-1.5H18V3h-3c-3 0-5 1.6-5 5v2H7v3h3v8Z',
  instagram: 'M3 8a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5Z M16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0Z M17 7h.1',
  home: 'M3 10 12 3l9 7v10h-6v-6H9v6H3z',
  appeals: 'M4 4h16v16H4zM8 9h8M8 13h6M8 17h4',
  news: 'M5 4h14v16H5zM8 8h8M8 12h8M8 16h5',
  donate: 'M12 20S4 15 4 10a4 4 0 0 1 8-2 4 4 0 0 1 8 2c0 5-8 10-8 10Z',
  menu: 'M4 6h16M4 12h16M4 18h16',
  more: 'M5 12h1m5 0h1m5 0h1',
};

export function Icon({ name }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[name]} />
  </svg>;
}

export function Mark() {
  return <img className="mark" src={asset('images/wipahs-logo.webp')} alt="" />;
}

export function Photo({ image, alt = '', eager = false }) {
  const [failed, setFailed] = useState('');
  const remote = image?.startsWith('https://') ? image : '';
  const local = websiteImages[image] || (image?.startsWith('images/') ? image : '');
  const bundled = local ? asset(local) : '';
  const url = bundled && failed !== bundled && (!remote || failed !== remote) ? bundled : remote;
  if (!url || failed === url) return null;
  return <img className="photo" src={url} alt={alt} loading={eager ? 'eager' : 'lazy'}
    decoding="async" onError={() => setFailed(url)} />;
}

export function PhotoGallery({ item, posters = false }) {
  const photos = item.photos?.length ? item.photos : [item];
  return <div className={posters ? 'poster-gallery' : 'photo-gallery'}>
    {photos.map(({ image, imageAlt }) => <Photo key={image} image={image} alt={imageAlt} />)}
  </div>;
}

export function CardDetails({ item, feed }) {
  const meta = [item.category, item.eventDate || formatDate(item.publishedAt || item.updatedAt)].filter(Boolean).join(' · ');
  const programme = feed === 'programme';
  const appeal = feed === 'appeals';
  return (
      <div className="card-body stack">
        {meta && <p className="meta">{meta}</p>}
        {appeal && <AppealVerse verse={item.verse} />}
        {item.summary && <p>{item.summary}</p>}
        <Story text={item.story || item.detail || item.body} />
        {item.steps?.length > 0 && <ul>{item.steps.map((step) => <li key={step}>{step}</li>)}</ul>}
        {Object.entries(item.sections || {}).map(([heading, copy]) => (
          <section key={heading}><h4>{heading}</h4><p>{copy}</p></section>
        ))}
        {item.options?.length > 0 && <div className="stack">{item.options.map((option) => (
          <section key={option.title}><h4>{option.title}</h4><p>{option.depth} · USD {option.amount.toLocaleString('en-US')}</p><p>{option.description}</p></section>
        ))}</div>}
        {programme && item.hint && <p className="meta">{item.hint}</p>}
        {appeal && item.photos?.length > 0 && <PhotoGallery item={item} posters />}
        {Number.isFinite(item.progressPercent) && item.progressPercent >= 0 && item.progressPercent <= 100 &&
          <progress aria-label={t('progress')} value={item.progressPercent} max="100" />}
      </div>
  );
}

function TileImage({ item, appeal }) {
  return <div className="tile-media">
    {item.image ? <Photo image={item.image} alt={item.imageAlt} /> :
      <div className="tile-placeholder"><Icon name={appeal ? 'appeals' : 'home'} /></div>}
  </div>;
}

export function GiftLink({ item, className = 'button' }) {
  return checkoutUrl(item.donateUrl) && <Link className={className}
    to={'/donate/' + encodeURIComponent(item.id)}>{t('donate')}</Link>;
}

export function ListingCard({ item, feed, featured = false }) {
  const appeal = feed === 'appeals';
  const news = feed === 'news';
  const path = (appeal || feed === 'programme') && checkoutUrl(item.donateUrl) ? '/donate' : feed === 'programme' ? '/more/programmes' : '/' + feed;
  const title = <h3>{item.title}</h3>;
  const date = item.eventDate || formatDate(item.publishedAt || item.updatedAt);
  return <Link to={path + '/' + encodeURIComponent(item.id)}
    className={news ? 'news-row' : 'listing-card' + (appeal ? ' listing-poster' : '') + (featured ? ' listing-featured' : '')}>
    <TileImage item={item} appeal={appeal} />
    <div className="listing-copy">{title}{news && date && <p className="meta">{date}</p>}</div>
  </Link>;
}

export function FeedState({ feed, empty, children }) {
  if (feed.busy && !feed.items.length) {
    return <div className="stack" role="status" aria-label={t('loading')}>
      <div className="skeleton" /><div className="skeleton" />
    </div>;
  }

  if (feed.items.length) return children;
  return <p className="notice" role="status">{feed.error ? t('error') : empty}</p>;
}

export function RefreshArea({ feed, children }) {
  const start = useRef(null);
  const [ready, setReady] = useState(false);

  function reset() {
    start.current = null;
    setReady(false);
  }

  return <div
    onTouchStart={(event) => {
      start.current = window.scrollY <= 0 && event.touches.length === 1
        ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
    }}
    onTouchMove={(event) => {
      if (!start.current || event.touches.length !== 1) return;
      const point = event.touches[0];
      setReady(point.clientY - start.current.y >= 72 && Math.abs(point.clientX - start.current.x) < 50);
    }}
    onTouchCancel={reset}
    onTouchEnd={() => {
      if (ready && window.scrollY <= 0 && !feed.busy) feed.refresh();
      reset();
    }}>
    {ready && <div className="pull-status" role="status">{t('release')}</div>}
    {children}
  </div>;
}

export function ExternalButton({ url, children }) {
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function open() {
    setError(false);
    setBusy(true);
    try {
      await openExternal(url);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return <div className="external">
    <button className="button" onClick={open} disabled={!url || busy}>{children}</button>
    {error && <p className="notice" role="alert">{t('linkError')}</p>}
  </div>;
}

export function AppealVerse({ verse }) {
  if (!verse) return null;
  return <blockquote className="appeal-verse stack">
    {verse.arabic && <p lang="ar" dir="rtl">{verse.arabic}</p>}
    {verse.translation && <p>{verse.translation}</p>}
    {verse.reference && <cite>{verse.reference}</cite>}
  </blockquote>;
}

export function Story({ text }) {
  return typeof text === 'string' && text.split(/\n\s*\n/).filter(Boolean)
    .map((paragraph, index) => <p key={index}>{paragraph}</p>);
}
