import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { asset, entryPath, formatDate, openExternal, t } from './content.js';

const paths = {
  home: 'M3 10 12 3l9 7v10h-6v-6H9v6H3z',
  appeals: 'M4 4h16v16H4zM8 9h8M8 13h6M8 17h4',
  news: 'M5 4h14v16H5zM8 8h8M8 12h8M8 16h5',
  donate: 'M12 20S4 15 4 10a4 4 0 0 1 8-2 4 4 0 0 1 8 2c0 5-8 10-8 10Z',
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
  const url = image?.startsWith('images/') ? asset(image) :
    image?.startsWith('https://') ? image : '';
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

export function Card({ item, feed }) {
  const meta = [item.category, item.eventDate || formatDate(item.publishedAt || item.updatedAt)].filter(Boolean).join(' · ');
  return (
    <article className={feed === 'appeals' ? 'card appeal-card' : 'card'}>
      <Photo image={item.image} alt={item.imageAlt} />
      <div className="card-body">
        {meta && <p className="meta">{meta}</p>}
        <h3><Link className="tap" to={entryPath(feed, item)}>{item.title}</Link></h3>
        <p>{item.summary}</p>
      </div>
    </article>
  );
}

export function FeedState({ feed, empty, children }) {
  if (feed.busy && !feed.items.length) {
    return <div className="stack" role="status" aria-label={t('loading')}>
      <div className="skeleton" /><div className="skeleton" />
    </div>;
  }

  return <>
    {feed.error && <div className="notice" role="status">
      {t(feed.items.length ? 'offline' : 'error')}
      <button className="quiet" onClick={feed.refresh}>{t('retry')}</button>
    </div>}
    {feed.items.length ? children : !feed.error && <p className="notice">{empty}</p>}
  </>;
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
    <div className="refresh"><span role="status">{ready ? t('release') : ''}</span>
      <button className="quiet" disabled={feed.busy} onClick={feed.refresh}>
        {t(feed.busy ? 'refreshing' : 'refresh')}
      </button>
    </div>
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

export function Story({ text }) {
  return typeof text === 'string' && text.split(/\n\s*\n/).filter(Boolean)
    .map((paragraph, index) => <p key={index}>{paragraph}</p>);
}
