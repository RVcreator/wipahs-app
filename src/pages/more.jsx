import { t, version } from '../content.js';
import { FeedState, DetailCards, Icon, Mark, Photo } from '../ui.jsx';
import useFeed from '../useFeed.js';
import about from '../about.json';

function Information({ item, id }) {
  return <details className="card info-card" id={id} tabIndex={id ? -1 : undefined}>
    <summary><h3>{item.title}</h3><span className="toggle-sign" aria-hidden="true" /></summary>
    <div className="card-body stack">
      {item.image && <Photo image={item.image} alt={item.imageAlt} />}
      {item.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      {item.entries?.map((entry) => <Information key={entry.title} item={entry} />)}
    </div>
  </details>;
}

export default function More({ onOpenStory }) {
  const feed = useFeed('programme');
  return <div className="stack">
    <h1>{t('more')}</h1>
    <section className="card card-body stack" id="about" tabIndex={-1}><Mark /><h2>{t('about')}</h2><p>{t('giveBody')}</p>
      {about.map((item) => item.title === 'Impact story' ?
        <button key={item.title} type="button" className="quiet" onClick={onOpenStory}>Impact story →</button> :
        <Information key={item.title} item={item} id={item.title === 'Volunteer and partner' ? 'volunteer' : undefined} />)}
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
        <DetailCards items={feed.items.filter((item) => item.websiteUrl)} feed="programme" onOpenStory={onOpenStory} />
        <h2>In pictures</h2>
        <div className="tile-grid">{feed.items.filter((item) => item.category === 'Gallery').map((item) => (
          <figure className="card" key={item.id}><Photo image={item.image} alt={item.imageAlt} /><figcaption className="card-body">{item.title}</figcaption></figure>
        ))}</div>
      </FeedState>
    </section>
    <p className="meta">{t('version')} {version}</p>
  </div>;
}
