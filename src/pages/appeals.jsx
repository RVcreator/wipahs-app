import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { checkoutUrl, giftsFor, t } from '../content.js';
import { Card, FeedState, PhotoGallery, RefreshArea, Story } from '../ui.jsx';
import useFeed from '../useFeed.js';

export default function Appeals() {
  const feed = useFeed('appeals');
  const [category, setCategory] = useState('');
  const categories = ['', ...new Set(feed.items.map((item) => item.category).filter(Boolean))];
  const active = categories.includes(category) ? category : '';
  const visible = feed.items.filter((item) => !active || item.category === active);

  return <><h1>{t('appeals')}</h1><RefreshArea feed={feed}>
    <FeedState feed={feed} empty={t('emptyAppeals')}>
      <div className="filters" role="group" aria-label={t('appeals')}>
        {categories.map((value) => <button key={value} aria-pressed={value === active}
          onClick={() => setCategory(value)}>{value || t('all')}</button>)}
      </div>
      <div className="tile-grid">{visible.map((item) => <Card key={item.id} item={item} feed="appeals" />)}</div>
    </FeedState>
  </RefreshArea></>;
}

export function AppealDetail() {
  const { id } = useParams();
  const feed = useFeed('appeals');
  const item = feed.items.find((entry) => String(entry.id) === id);
  const progress = item?.progressPercent;
  const gifts = giftsFor(item);
  const donatePath = '/donate?appeal=' + encodeURIComponent(id);

  return <><Link className="tap back" to="/appeals">← {t('appeals')}</Link>
    <FeedState feed={feed} empty={t('missing')}>
      {item ? <article className="stack">
        <h1>{item.title}</h1>{(item.photos?.length > 0 || item.image) && <PhotoGallery item={item} posters />}
        <p className="intro">{item.summary}</p><Story text={item.story} />
        {Number.isFinite(progress) && progress >= 0 && progress <= 100 &&
          <section className="card card-body"><h2>{t('progress')}</h2>
            <progress aria-label={t('progress')} value={progress} max="100" /> <span>{progress}%</span>
          </section>}
        {gifts.length > 0 && <section className="card card-body"><h2>{t('suggested')}</h2>
          <div className="filters">{gifts.map((gift) => <Link className="tap" key={gift.url}
            to={donatePath + '&gift=' + encodeURIComponent(gift.url)}>{gift.label}</Link>)}</div>
        </section>}
        {checkoutUrl(item.donateUrl) && <div className="sticky"><Link className="button" to={donatePath}>{t('donate')}</Link></div>}
      </article> : <p className="notice">{t('missing')}</p>}
    </FeedState>
  </>;
}
