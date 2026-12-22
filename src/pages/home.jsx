import { useState } from 'react';
import { Link } from 'react-router-dom';
import { t } from '../content.js';
import { FeedState, DetailCards, Photo, RefreshArea } from '../ui.jsx';
import useFeed from '../useFeed.js';
import { impactCover } from '../impactStory.jsx';

export default function Home({ onOpenStory }) {
  const appeals = useFeed('appeals');
  const news = useFeed('news');
  const programme = useFeed('programme');
  const impact = useFeed('impact');
  const [showAllProgrammes, setShowAllProgrammes] = useState(false);
  const programmes = programme.items.filter((item) => item.websiteUrl);
  const visibleProgrammes = showAllProgrammes ? programmes : programmes.slice(0, 2);
  const featured = appeals.items.find((item) => item.featured) || appeals.items[0];
  const cowSadaqa = appeals.items.find((item) => item.id === 'cow-sadaqa');
  const featuredAppeals = [...new Set([featured, cowSadaqa].filter(Boolean))];
  const feed = {
    busy: appeals.busy || news.busy || impact.busy || programme.busy,
    refresh: () => Promise.all([appeals.refresh(), news.refresh(), impact.refresh(), programme.refresh()]),
  };

  return <>
    <section className="hero">
      <Photo image="https://wipahs.co.tz/assets/hero-community.webp" eager />
      <div><h1>{t('tagline')}</h1><p>{t('giveBody')}</p>
        <Link className="button donate-action" to="/donate">{t('donate')}</Link>
      </div>
    </section>
    <button type="button" className="impact-feature" onClick={onOpenStory}>
      <Photo image={impactCover} alt="" />
      <span><strong>Hamisi paid 300 shillings for a bucket of water</strong><span>Read his story →</span></span>
    </button>
    <figure className="giving-verse">
      <blockquote>
        <p lang="ar" dir="rtl">الَّذِينَ يُنفِقُونَ أَمْوَالَهُم بِاللَّيْلِ وَالنَّهَارِ سِرًّا وَعَلَانِيَةً فَلَهُمْ أَجْرُهُمْ عِندَ رَبِّهِمْ وَلَا خَوْفٌ عَلَيْهِمْ وَلَا هُمْ يَحْزَنُونَ</p>
        <p>Those who give from their wealth by night and by day, privately and openly, will have their reward with their Lord. They will have no fear, nor will they grieve.</p>
      </blockquote>
      <figcaption>Qur’an · Al-Baqarah 2:274</figcaption>
    </figure>
    <RefreshArea feed={feed}>
      <section className="section" id="programmes">
        <h2>Our programmes</h2>
        <FeedState feed={programme} empty={t('giveBody')}>
          <DetailCards id="home-programme-cards" items={visibleProgrammes} detailItems={programmes} feed="programme" onOpenStory={onOpenStory} />
          {programmes.length > 2 && (
            <button type="button" className="quiet programme-toggle" aria-controls="home-programme-cards"
              aria-expanded={showAllProgrammes} onClick={() => setShowAllProgrammes(!showAllProgrammes)}>
              <span aria-hidden="true">{showAllProgrammes ? '−' : '+'}</span>
              {showAllProgrammes ? 'Show fewer programmes' : 'View more programmes'}
            </button>
          )}
        </FeedState>
      </section>
      <section className="section">
        <h2>{t('featured')}</h2>
        <FeedState feed={appeals} empty={t('emptyAppeals')}>
          <DetailCards items={featuredAppeals} detailItems={appeals.items} feed="appeals" />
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
        <div className="section-heading"><h2>{t('latest')}</h2><Link className="tap" to="/news">{t('news')}</Link></div>
        <FeedState feed={news} empty={t('emptyNews')}>
          <DetailCards items={news.items.slice(0, 2)} detailItems={news.items} feed="news" />
        </FeedState>
      </section>
    </RefreshArea>
  </>;
}
