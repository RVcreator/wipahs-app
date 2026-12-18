import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import websiteImages from './websiteImages.json';
import { asset, checkoutUrl, formatDate, openExternal, t } from './content.js';

const paths = {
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

export function Card({ item, feed }) {
  const meta = [item.category, item.eventDate || formatDate(item.publishedAt || item.updatedAt)].filter(Boolean).join(' · ');
  const programme = feed === 'programme';
  const appeal = feed === 'appeals';
  const donateUrl = checkoutUrl(item.donateUrl);
  return (
    <details className={appeal ? 'card expand-card appeal-card' : 'card expand-card'}>
      <summary>
        <div className="tile-media">
          {item.image ? <Photo image={item.image} alt={item.imageAlt} /> :
            <div className="tile-placeholder"><Icon name={appeal ? 'appeals' : 'home'} /></div>}
        </div>
        <div className="tile-heading">
          <h3>{item.title}</h3>
          <span className="toggle-sign" aria-hidden="true" />
        </div>
      </summary>
      <div className="card-body stack">
        {meta && <p className="meta">{meta}</p>}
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
        {donateUrl && <Link className="button" to={'/donate?appeal=' + encodeURIComponent(item.id)}>{t('donate')}</Link>}
      </div>
    </details>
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
