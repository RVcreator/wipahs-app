import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { t } from '../content.js';
import { FeedState, ListingCard, Photo, RefreshArea } from '../ui.jsx';
import useFeed from '../useFeed.js';
import { impactCover } from '../impactStory.jsx';
import dailyVerses from '../dailyVerses.json';

function dailyVerseIndex() {
  const dayInTanzania = Math.floor((Date.now() + 3 * 60 * 60 * 1000) / 86400000);
  return (dayInTanzania % dailyVerses.length + dailyVerses.length) % dailyVerses.length;
}

function DailyVerse() {
  const [index, setIndex] = useState(dailyVerseIndex);
  useEffect(() => {
    const update = () => setIndex(dailyVerseIndex());
    const timer = window.setInterval(update, 30000);
    document.addEventListener('visibilitychange', update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  const verse = dailyVerses[index];
  return <figure className="giving-verse daily-verse" aria-label="Qur’an verse of the day">
    <blockquote lang="en"><p><q>{verse.text}</q></p></blockquote>
    <figcaption>Qur’an · {verse.surah} {verse.reference}</figcaption>
  </figure>;
}

export default function Home({ onOpenStory }) {
  const appeals = useFeed('appeals');
  const news = useFeed('news');
  const programme = useFeed('programme');
  const impact = useFeed('impact');
  const programmes = programme.items.filter((item) => item.websiteUrl);
  const featured = appeals.items.find((item) => item.featured) || appeals.items[0];
  const feed = {
    busy: appeals.busy || news.busy || impact.busy || programme.busy,
    refresh: () => Promise.all([appeals.refresh(), news.refresh(), impact.refresh(), programme.refresh()]),
  };

  return <RefreshArea feed={feed}>
    <DailyVerse />
    <section className="hero">
      <Photo image="https://wipahs.co.tz/assets/hero-community.webp" eager />
      <div><h1>Water, schooling and healthcare</h1>
        <Link className="button donate-action" to="/donate">{t('donate')}</Link>
      </div>
    </section>
    <section className="section">
      <h2>{t('featured')}</h2>
      <FeedState feed={appeals} empty={t('emptyAppeals')}>
        {featured && <ListingCard item={featured} feed="appeals" featured />}
      </FeedState>
    </section>
    <section className="section" id="programmes">
      <h2>Our programmes</h2>
      <FeedState feed={programme} empty={t('giveBody')}>
        <div className="programme-carousel" role="region" aria-label="Our programmes" tabIndex={0}>
          {programmes.map((item) => <ListingCard key={item.id} item={item} feed="programme" />)}
        </div>
        <Link className="button" to="/more/programmes">View more programmes →</Link>
      </FeedState>
    </section>
    <section className="section">
      <h2>{t('impact')}</h2>
      <FeedState feed={impact} empty={t('giveBody')}>
        <dl className="impact-list">{impact.items.map(({ id, label, value, period }) =>
          <div key={id}><dt>{label}</dt>
            <dd><strong>{value}</strong>{period && <small>{period}</small>}</dd>
          </div>,
        )}</dl>
      </FeedState>
    </section>
    <section className="section">
      <button type="button" className="impact-feature" onClick={onOpenStory}>
        <Photo image={impactCover} alt="" />
        <span><strong>Hamisi paid 300 shillings for a bucket of water</strong><span>Read his story →</span></span>
      </button>
    </section>
    <section className="section">
      <div className="section-heading"><h2>{t('latest')}</h2><Link className="button" to="/news">{t('news')}</Link></div>
      <FeedState feed={news} empty={t('emptyNews')}>
        <div className="news-list">{news.items.slice(0, 2).map((item) => <ListingCard key={item.id} item={item} feed="news" />)}</div>
      </FeedState>
    </section>
  </RefreshArea>;
}
