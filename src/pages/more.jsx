import { site, t, version } from '../content.js';
import { FeedState, Mark, Photo } from '../ui.jsx';
import useFeed from '../useFeed.js';

export default function More() {
  const feed = useFeed('programme');
  return <div className="stack"><h1>{t('more')}</h1>
    <section className="card card-body stack"><Mark /><h2>{t('about')}</h2>
      <p>{t('giveBody')}</p>
      <div className="quick-links">{[
        ['Our story', '/#story'], ['Impact story', '/#impact-story'], ['Trustees', '/#team'],
        ['Volunteer', '/#connect'], ['FAQs', '/#faqs'], ['Terms and conditions', '/terms-and-conditions.html'],
      ].map(([label, path]) => <a key={path} href={site + path} target="_blank" rel="noreferrer">{label} ↗</a>)}</div>
    </section>
    <section className="card card-body"><h2>{t('contact')}</h2>
      <a className="tap" href="mailto:info@wipahs.co.tz">info@wipahs.co.tz</a>
      <a className="tap" href={site} target="_blank" rel="noreferrer">{t('website')}</a>
      <a className="tap" href={site + '/privacy-policy.html'} target="_blank" rel="noreferrer">{t('privacy')}</a>
    </section>
    <section className="card card-body"><h2>{t('social')}</h2>
      <a className="tap" href="https://www.facebook.com/WipahsWec/" target="_blank" rel="noreferrer">Facebook</a>
      <a className="tap" href="https://www.instagram.com/wipahs/" target="_blank" rel="noreferrer">Instagram</a>
    </section>
    <section className="stack" id="programmes">
      <h2>{t('programmes')}</h2>
      <FeedState feed={feed} empty={t('giveBody')}>
        <div className="media-grid">{feed.items.filter((item) => item.websiteUrl).map((item) => (
          <article className="card" key={item.id}><Photo image={item.image} alt={item.imageAlt} />
            <div className="card-body"><a className="tap" href={item.websiteUrl} target="_blank" rel="noreferrer">{item.title}</a><p>{item.summary}</p></div>
          </article>
        ))}</div>
        <h2>In pictures</h2>
        <div className="media-grid">{feed.items.filter((item) => item.category === 'Gallery').map((item) => (
          <figure className="card" key={item.id}><Photo image={item.image} alt={item.imageAlt} /><figcaption className="card-body">{item.title}</figcaption></figure>
        ))}</div>
      </FeedState>
    </section>
    <p className="meta">{t('version')} {version}</p>
  </div>;
}
