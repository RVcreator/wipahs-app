import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { checkoutUrl, t } from '../content.js';
import { CardDetails, FeedState, ListingCard, PhotoGallery, RefreshArea } from '../ui.jsx';
import useFeed from '../useFeed.js';

export default function Appeals() {
  const feed = useFeed('appeals');
  const [category, setCategory] = useState('');
  const categories = ['', ...new Set(feed.items.map((item) => item.category).filter(Boolean))];
  const active = categories.includes(category) ? category : '';
  const visible = feed.items.filter((item) => !active || item.category === active);

  return <><h1>{t('appeals')}</h1><RefreshArea feed={feed}>
    <FeedState feed={feed} empty={t('emptyAppeals')}>
      {new Set(feed.items.map((item) => item.category || '')).size > 1 && <div className="filters" role="group" aria-label={t('appeals')}>
        {categories.map((value) => <button key={value} aria-pressed={value === active}
          onClick={() => setCategory(value)}>{value || t('all')}</button>)}
      </div>}
      <div className="tile-grid">{visible.map((item) => <ListingCard key={item.id} item={item} feed="appeals" />)}</div>
    </FeedState>
  </RefreshArea></>;
}

export function AppealDetail() {
  const { id } = useParams();
  const feed = useFeed('appeals');
  const item = feed.items.find((entry) => String(entry.id) === id);
  const donatePath = '/donate?appeal=' + encodeURIComponent(id);

  return <><Link className="button back" to="/appeals">← {t('appeals')}</Link>
    <FeedState feed={feed} empty={t('missing')}>
      {item ? <article className="stack">
        <h1>{item.title}</h1>{!item.photos?.length && item.image && <PhotoGallery item={item} posters />}
        <CardDetails item={item} feed="appeals" />
        {checkoutUrl(item.donateUrl) && <div className="sticky"><Link className="button donate-action" to={donatePath}>{t('donate')}</Link></div>}
      </article> : <p className="notice">{t('missing')}</p>}
    </FeedState>
  </>;
}
