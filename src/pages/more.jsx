import { useRef } from 'react';
import { t, version } from '../content.js';
import { FeedState, DetailCards, Icon, Mark, Photo } from '../ui.jsx';
import useFeed from '../useFeed.js';
import about from '../about.json';

function ImpactStory({ entries }) {
  const chapters = useRef(null);

  function move(direction) {
    const list = chapters.current;
    if (!list) return;
    list.scrollBy({
      left: direction * list.clientWidth,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }

  return <>
    <div className="story-controls" aria-label="Impact story controls">
      <button type="button" className="quiet" aria-label="Previous chapter" onClick={() => move(-1)}>←</button>
      <button type="button" className="quiet" aria-label="Next chapter" onClick={() => move(1)}>→</button>
    </div>
    <div className="story-track" ref={chapters} role="region" aria-label="Impact story chapters" tabIndex={0}>
      {entries.map((entry) => <article className="card story-chapter" key={entry.title}>
        <Photo image={entry.image} alt={entry.imageAlt} />
        <div className="card-body stack"><h4>{entry.title}</h4>
          {entry.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </div>
      </article>)}
    </div>
  </>;
}

function Information({ item, id }) {
  return <details className="card info-card" id={id} tabIndex={id ? -1 : undefined}>
    <summary><h3>{item.title}</h3><span className="toggle-sign" aria-hidden="true" /></summary>
    <div className="card-body stack">
      {item.image && <Photo image={item.image} alt={item.imageAlt} />}
      {item.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      {item.title === 'Impact story' ? <ImpactStory entries={item.entries} /> :
        item.entries?.map((entry) => <Information key={entry.title} item={entry} />)}
    </div>
  </details>;
}

export default function More() {
  const feed = useFeed('programme');
  return <div className="stack">
    <h1>{t('more')}</h1>
    <section className="card card-body stack" id="about" tabIndex={-1}><Mark /><h2>{t('about')}</h2><p>{t('giveBody')}</p>
      {about.map((item) => <Information key={item.title} item={item} id={item.title === 'Volunteer and partner' ? 'volunteer' : undefined} />)}
    </section>
    <section className="card card-body stack" id="contact" tabIndex={-1}><h2>{t('contact')}</h2>
      <p className="contact-item"><Icon name="pin" />Dar es Salaam, Tanzania</p>
      <a className="tap contact-item" href="mailto:info@wipahs.co.tz"><Icon name="mail" />info@wipahs.co.tz</a>
      <a className="tap contact-item" href="tel:+255683786313"><Icon name="phone" />+255 683 786 313</a>
      <a className="tap contact-item" href="https://wa.me/255683786313" target="_blank" rel="noreferrer"><Icon name="whatsapp" />WhatsApp WIPAHS</a>
    </section>
    <section className="card card-body"><h2>{t('social')}</h2>
      <a className="tap contact-item" href="https://www.facebook.com/WipahsWec/" target="_blank" rel="noreferrer"><Icon name="facebook" />Facebook</a>
      <a className="tap contact-item" href="https://www.instagram.com/wipahs/" target="_blank" rel="noreferrer"><Icon name="instagram" />Instagram</a>
    </section>
    <section className="stack" id="programmes">
      <h2>{t('programmes')}</h2>
      <FeedState feed={feed} empty={t('giveBody')}>
        <DetailCards items={feed.items.filter((item) => item.websiteUrl)} feed="programme" />
        <h2>In pictures</h2>
        <div className="tile-grid">{feed.items.filter((item) => item.category === 'Gallery').map((item) => (
          <figure className="card" key={item.id}><Photo image={item.image} alt={item.imageAlt} /><figcaption className="card-body">{item.title}</figcaption></figure>
        ))}</div>
      </FeedState>
    </section>
    <p className="meta">{t('version')} {version}</p>
  </div>;
}
