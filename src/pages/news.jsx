import { Link, useParams } from 'react-router-dom';
import { formatDate, t } from '../content.js';
import { ListingCard, FeedState, PhotoGallery, RefreshArea, Story } from '../ui.jsx';
import useFeed from '../useFeed.js';

export default function News() {
  const feed = useFeed('news');
  return <><h1>{t('news')}</h1><RefreshArea feed={feed}>
    <FeedState feed={feed} empty={t('emptyNews')}>
      <div className="news-list">{feed.items.map((item) => <ListingCard key={item.id} item={item} feed="news" />)}</div>
    </FeedState>
  </RefreshArea></>;
}

export function NewsDetail() {
  const { id } = useParams();
  const feed = useFeed('news');
  const item = feed.items.find((entry) => String(entry.id) === id);
  const date = item?.eventDate || formatDate(item?.publishedAt || item?.updatedAt);
  return <><Link className="button back" to="/news">← {t('news')}</Link>
    <FeedState feed={feed} empty={t('missing')}>
      {item ? <article className="stack"><h1>{item.title}</h1>
        {date && <p className="meta">{date}</p>}
        <PhotoGallery item={item} />
        <p className="intro">{item.summary}</p><Story text={item.story || item.detail || item.body} />
      </article> : <p className="notice">{t('missing')}</p>}
    </FeedState>
  </>;
}
