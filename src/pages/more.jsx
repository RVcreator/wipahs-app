import { useState } from 'react';
import { Link, Navigate, NavLink, useLocation, useParams } from 'react-router-dom';
import { openExternal, t, version } from '../content.js';
import { CardDetails, FeedState, GiftLink, Icon, ListingCard, Mark, Photo } from '../ui.jsx';
import { impactCover } from '../impactStory.jsx';
import useFeed from '../useFeed.js';
import about from '../about.json';

const drawerGroups = [
  [['about', 'About us', 'home'], ['programmes', 'Programmes', 'grid'],
    ['impact-story', 'Impact story', 'book'], ['gallery', 'In pictures', 'image'],
    ['volunteer', 'Volunteer and partner', 'donate']],
  [['contact', 'Contact us', 'mail'], ['faq', 'FAQs', 'help'], ['app-info', 'App information', 'info']],
];

const titles = {
  ...Object.fromEntries(drawerGroups.flat()),
  'our-story': 'Our story',
  trustees: 'Trustees',
  faq: 'Frequently asked questions',
  privacy: 'Privacy policy',
  terms: 'Terms and conditions',
};
const photos = {
  about: 'story-today.webp',
  'our-story': 'campus.png.webp',
  programmes: 'project-education.webp.webp',
  volunteer: 'economic-development-sewing.webp.webp',
  gallery: 'hero-community.webp.webp',
};
const sectionContent = {
  'our-story': 'Our story',
  trustees: 'Trustees',
  volunteer: 'Volunteer and partner',
  faq: 'Frequently asked questions',
  privacy: 'Privacy policy',
  terms: 'Terms and conditions',
};

export function MoreDrawer({ dialog, onClose }) {
  return <dialog className="more-drawer" id="more-drawer" aria-labelledby="more-drawer-title" ref={dialog}
    onClick={(event) => { if (event.target === event.currentTarget) dialog.current.close(); }}>
    <div className="more-drawer-inner">
      <header>
        <h2 id="more-drawer-title"><Mark />WIPAHS</h2>
        <button type="button" aria-label="Close menu" onClick={() => dialog.current.close()}>×</button>
      </header>
      <nav aria-label="More pages">
        {drawerGroups.map((links) => <ul key={links[0][0]}>
          {links.map(([id, label, icon]) => (
            <li key={id}><NavLink to={'/more/' + id} onClick={onClose}>
              <span className="more-drawer-icon"><Icon name={icon} /></span>{label}
            </NavLink></li>
          ))}
        </ul>)}
      </nav>
    </div>
  </dialog>;
}

function ProgrammeContent({ gallery }) {
  const feed = useFeed('programme');
  const items = feed.items.filter((item) => gallery ? item.category === 'Gallery' : item.websiteUrl);
  return <FeedState feed={{ ...feed, items }} empty={t('giveBody')}>
    {gallery ? <div className="more-gallery">{items.map((item) => (
      <figure key={item.id} className="more-photo">
        <Photo image={item.image} alt={item.imageAlt} />
        <figcaption>{item.title}</figcaption>
      </figure>
    ))}</div> : <div className="tile-grid">{items.map((item) => <ListingCard key={item.id} item={item} feed="programme" />)}</div>}
  </FeedState>;
}

function AboutContent() {
  const impact = useFeed('impact');
  const story = about.find((item) => item.title === 'Our story');
  const trustees = about.find((item) => item.title === 'Trustees');

  return <div className="more-prose stack">
    <p>{t('giveBody')}</p>
    <section className="stack">
      <h2>Our story</h2>
      {story.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </section>
    <section className="stack">
      <h2>{t('impact')}</h2>
      <FeedState feed={impact} empty={t('giveBody')}>
        <dl className="impact-list">{impact.items.map(({ id, label, value, period }) => (
          <div key={id}><dt>{label}</dt><dd><strong>{value}</strong>{period && <small>{period}</small>}</dd></div>
        ))}</dl>
      </FeedState>
    </section>
    <section className="stack">
      <h2>Trustees</h2>
      <ul>{trustees.paragraphs.map((name) => <li key={name}>{name}</li>)}</ul>
    </section>
  </div>;
}

const contacts = [
  { name: 'Kibaha campus', address: 'Wali ul Asr Education Centre, Mpakani, Kibaha', query: 'Wali ul Asr Education Centre, Kibaha, Tanzania' },
  { name: 'Head office', address: 'Mtendeni Street, behind Shrijee Supermarket, Dar es Salaam', query: 'WIPAHS Head Office, Mtendeni Street, Dar es Salaam, Tanzania' },
];

function ContactContent() {
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get('name')).trim();
    const message = String(fields.get('message')).trim();
    if (!name || !message) {
      setError('Please enter your name and message.');
      return;
    }
    setError('');
    try {
      await openExternal('https://wa.me/255683786313?text=' + encodeURIComponent(
        'Hello WIPAHS,\n\n' + message + '\n\nFrom ' + name,
      ));
    } catch {
      setError('Could not open WhatsApp. You can call or email WIPAHS below.');
    }
  }

  return <div className="contact-page stack">
    <form className="stack contact-form" onSubmit={submit}>
      <label>Name<input name="name" autoComplete="name" maxLength={100} required /></label>
      <label>Message<textarea name="message" rows={4} maxLength={1000} required /></label>
      <button className="button contact-item" type="submit"><Icon name="whatsapp" />Open in WhatsApp</button>
      <p className="meta">Review your message in WhatsApp and tap Send.</p>
      {error && <p role="alert">{error}</p>}
    </form>
    <div className="contact-actions">
      <a className="button contact-item" href="mailto:info@wipahs.co.tz"><Icon name="mail" />info@wipahs.co.tz</a>
      <a className="button contact-item" href="tel:+255683786313"><Icon name="phone" />+255 683 786 313</a>
    </div>
    <section className="stack">
      <h2>Follow WIPAHS</h2>
      <div className="contact-actions">
        <a className="button contact-item" href="https://www.youtube.com/channel/UCJNhqvN54La2r1Hy67grzeQ" target="_blank" rel="noreferrer">YouTube</a>
        <a className="button contact-item" href="https://www.instagram.com/wipahs/" target="_blank" rel="noreferrer">Instagram</a>
        <a className="button contact-item" href="https://www.facebook.com/WipahsWec/" target="_blank" rel="noreferrer">Facebook</a>
      </div>
    </section>
    <section className="stack">
      <h2>Find us</h2>
      <div className="contact-locations">
        {contacts.map(({ name, address, query }) => <div key={name} className="stack">
          <h3>{name}</h3>
          <address>{address}</address>
          <iframe title={name + ' map'} src={'https://maps.google.com/maps?q=' + encodeURIComponent(query) + '&output=embed'} loading="lazy" />
          <a className="button contact-item" href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query)} target="_blank" rel="noreferrer">
            <Icon name="pin" />Open in Maps
          </a>
        </div>)}
      </div>
    </section>
  </div>;
}

export default function More({ onOpenStory }) {
  const { section } = useParams();
  const { hash } = useLocation();
  if (!section) {
    const previous = hash.slice(1);
    return <Navigate replace to={'/more/' + (Object.hasOwn(titles, previous) ? previous : 'about')} />;
  }
  if (section === 'social') return <Navigate replace to="/more/contact" />;
  if (!Object.hasOwn(titles, section)) return <Navigate replace to="/more/about" />;

  const item = about.find((entry) => entry.title === sectionContent[section]);
  const cover = section === 'impact-story' ? impactCover : photos[section] && 'images/website/' + photos[section];

  return <article className="more-page stack">
    {cover ? <header className="more-page-hero">
      <Photo image={cover} alt={section === 'about' ? 'Aerial view of the WIPAHS campus in Kibaha' : ''} eager />
      <h1>{titles[section]}</h1>
    </header> : <h1>{titles[section]}</h1>}

    {section === 'about' && <AboutContent />}
    {section === 'impact-story' && <button type="button" className="button more-story-button" onClick={onOpenStory}>Read his story →</button>}
    {item && <div className="more-prose stack">
      {section === 'trustees' ? <ul>{item.paragraphs.map((name) => <li key={name}>{name}</li>)}</ul> :
        item.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      {item.entries?.map((entry) => <section key={entry.title} className="stack">
        <h2>{entry.title}</h2>
        {entry.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      </section>)}
    </div>}
    {section === 'volunteer' && <Link className="button" to="/more/contact">Contact us →</Link>}
    {section === 'contact' && <ContactContent />}
    {(section === 'programmes' || section === 'gallery') && <ProgrammeContent gallery={section === 'gallery'} />}
    {section === 'app-info' && <div className="more-prose">
      <p>{t('version')} {version}</p>
      <Link className="button contact-item" to="/more/privacy">Privacy policy →</Link>
      <Link className="button contact-item" to="/more/terms">Terms and conditions →</Link>
    </div>}
  </article>;
}


export function ProgrammeDetail({ onOpenStory }) {
  const { id } = useParams();
  const feed = useFeed('programme');
  const item = feed.items.find((entry) => String(entry.id) === id);

  return <>
    <Link className="button back" to="/more/programmes">← Programmes</Link>
    <FeedState feed={feed} empty={t('missing')}>
      {item ? <article className="stack programme-detail">
        <h1>{item.title}</h1>
        <Photo image={item.image} alt={item.imageAlt} eager />
        <CardDetails item={item} feed="programme" />
        {item.id === 'programme-water' && <button type="button" className="quiet" onClick={onOpenStory}>Read his story →</button>}
        <div className="sticky"><GiftLink item={item} className="button donate-action" /></div>
      </article> : <p className="notice">{t('missing')}</p>}
    </FeedState>
  </>;
}
