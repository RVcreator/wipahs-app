import { Link, useParams } from 'react-router-dom';
import { formatDate, t } from '../content.js';
import { Card, FeedState, PhotoGallery, RefreshArea, Story } from '../ui.jsx';
import useFeed from '../useFeed.js';

export default function News() {
  const feed = useFeed('news');
  return <><h1>{t('news')}</h1><RefreshArea feed={feed}>
    <FeedState feed={feed} empty={t('emptyNews')}>
      <div className="stack">{feed.items.map((item) => <Card key={item.id} item={item} feed="news" />)}</div>
    </FeedState>
  </RefreshArea></>;
}

export function NewsDetail() {
  const { id } = useParams();
  const feed = useFeed('news');
  const item = feed.items.find((entry) => String(entry.id) === id);
  const date = item?.eventDate || formatDate(item?.publishedAt);
  return <><Link className="tap back" to="/news">← {t('news')}</Link>
    <FeedState feed={feed} empty={t('missing')}>
      {item ? <article className="stack"><h1>{item.title}</h1>
        {date && <p className="meta">{date}</p>}
        <PhotoGallery item={item} />
        <p className="intro">{item.summary}</p><Story text={item.body} />
        {item.websiteUrl && <a className="tap" href={item.websiteUrl} target="_blank" rel="noreferrer">View on the WIPAHS website ↗</a>}
      </article> : <p className="notice">{t('missing')}</p>}
    </FeedState>
  </>;
}
