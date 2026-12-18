import { Link } from 'react-router-dom';
import { site, t } from '../content.js';
import { Card, FeedState, Photo, RefreshArea } from '../ui.jsx';
import useFeed from '../useFeed.js';

export default function Home() {
  const appeals = useFeed('appeals');
  const news = useFeed('news');
  const programme = useFeed('programme');
  const impact = useFeed('impact');
  const featured = appeals.items.find((item) => item.featured) || appeals.items[0];
  const feed = {
    busy: appeals.busy || news.busy || impact.busy || programme.busy,
    refresh: () => Promise.all([appeals.refresh(), news.refresh(), impact.refresh(), programme.refresh()]),
  };

  return <>
    <section className="hero">
      <Photo image="https://wipahs.co.tz/assets/hero-community.webp" eager />
      <div><h1>{t('tagline')}</h1><p>{t('giveBody')}</p>
        <Link className="button light" to="/donate">{t('donate')}</Link>
      </div>
    </section>
    <div className="quick-links" aria-label="Explore WIPAHS">
      <Link to="/appeals">Current appeals</Link><Link to="/donate">Ways to give</Link><Link to="/news">News &amp; events</Link>
    </div>
    <RefreshArea feed={feed}>
      <section className="section">
        <h2>{t('featured')}</h2>
        <FeedState feed={appeals} empty={t('emptyAppeals')}>
          {featured && <Card item={featured} feed="appeals" />}
        </FeedState>
      </section>
      <section className="section">
        <h2>{t('impact')}</h2>
        <FeedState feed={impact} empty={t('giveBody')}>
          <dl className="stats">{impact.items.map(({ id, label, value, period }) =>
            <div className="card card-body" key={id}><dt>{label}</dt>
              <dd><strong>{value}</strong>{period && <small>{period}</small>}</dd>
            </div>,
          )}</dl>
        </FeedState>
      </section>
      <section className="section">
        <div className="section-heading"><h2>Our programmes</h2><Link className="tap" to="/more#programmes">View all</Link></div>
        <FeedState feed={programme} empty={t('giveBody')}>
          <div className="media-grid">{programme.items.filter((item) => item.websiteUrl).slice(0, 4).map((item) => (
            <article className="card" key={item.id}>
              <Photo image={item.image} alt={item.imageAlt} />
              <div className="card-body"><a className="tap" href={item.websiteUrl} target="_blank" rel="noreferrer">{item.title}</a></div>
            </article>
          ))}</div>
        </FeedState>
      </section>
      <section className="section">
        <div className="section-heading"><h2>{t('latest')}</h2><Link className="tap" to="/news">{t('news')}</Link></div>
        <FeedState feed={news} empty={t('emptyNews')}>
          <div className="stack">{news.items.slice(0, 2).map((item) => <Card key={item.id} item={item} feed="news" />)}</div>
        </FeedState>
      </section>
    </RefreshArea>
    <section className="card card-body stack"><h2>{t('giftHelps')}</h2><p>{t('giveBody')}</p>
      <a className="tap" href={site + '/#projects'} target="_blank" rel="noreferrer">{t('programmes')}</a>
    </section>
  </>;
}
