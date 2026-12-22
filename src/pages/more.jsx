import { Link, Navigate, NavLink, useLocation, useParams } from 'react-router-dom';
import { t, version } from '../content.js';
import { FeedState, DetailCards, Icon, Photo } from '../ui.jsx';
import { impactCover } from '../impactStory.jsx';
import useFeed from '../useFeed.js';
import about from '../about.json';

const sections = [
  ['About WIPAHS', [['about', 'About us'], ['our-story', 'Our story'], ['trustees', 'Trustees']]],
  ['Get involved', [['programmes', 'Programmes'], ['impact-story', 'Impact story'], ['volunteer', 'Volunteer and partner'], ['gallery', 'In pictures']]],
  ['Help and information', [['contact', 'Contact us'], ['social', 'Follow WIPAHS'], ['faq', 'Frequently asked questions'], ['privacy', 'Privacy policy'], ['terms', 'Terms and conditions'], ['app-info', 'App information']]],
];

const titles = Object.fromEntries(sections.flatMap(([, links]) => links));
const photos = {
  about: 'campus.png.webp',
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
        <h2 id="more-drawer-title">WIPAHS</h2>
        <button type="button" aria-label="Close menu" onClick={() => dialog.current.close()}>×</button>
      </header>
      <nav aria-label="More pages">
        {sections.map(([title, links]) => <section key={title}>
          <h3>{title}</h3>
          {links.map(([id, label]) => (
            <NavLink key={id} to={'/more/' + id} onClick={onClose}>
              {label}<span aria-hidden="true">›</span>
            </NavLink>
          ))}
        </section>)}
      </nav>
    </div>
  </dialog>;
}

function ProgrammeContent({ gallery, onOpenStory }) {
  const feed = useFeed('programme');
  const items = feed.items.filter((item) => gallery ? item.category === 'Gallery' : item.websiteUrl);
  return <FeedState feed={{ ...feed, items }} empty={t('giveBody')}>
    {gallery ? <div className="more-gallery">{items.map((item) => (
      <figure key={item.id} className="more-photo">
        <Photo image={item.image} alt={item.imageAlt} />
        <figcaption>{item.title}</figcaption>
      </figure>
    ))}</div> : <DetailCards items={items} feed="programme" onOpenStory={onOpenStory} />}
  </FeedState>;
}

export default function More({ onOpenStory, onOpenMenu }) {
  const { section } = useParams();
  const { hash } = useLocation();
  if (!section) {
    const previous = hash.slice(1);
    return <Navigate replace to={'/more/' + (Object.hasOwn(titles, previous) ? previous : 'about')} />;
  }
  if (!Object.hasOwn(titles, section)) return <Navigate replace to="/more/about" />;

  const item = about.find((entry) => entry.title === sectionContent[section]);
  const cover = section === 'impact-story' ? impactCover : photos[section] && 'images/website/' + photos[section];

  return <article className="more-page stack">
    <button type="button" className="quiet more-page-back" onClick={onOpenMenu}>← More</button>
    {cover ? <header className="more-page-hero">
      <Photo image={cover} alt="" eager />
      <div><h1>{titles[section]}</h1></div>
    </header> : <h1>{titles[section]}</h1>}

    {section === 'about' && <div className="more-prose stack">
      <p>{t('giveBody')}</p>
      <Link className="tap" to="/more/our-story">Read our story →</Link>
    </div>}
    {section === 'impact-story' && <button type="button" className="button more-story-button" onClick={onOpenStory}>Read his story →</button>}
    {item && <div className="more-prose stack">
      {section === 'trustees' ? <ul>{item.paragraphs.map((name) => <li key={name}>{name}</li>)}</ul> :
        item.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      {item.entries?.map((entry) => <section key={entry.title} className="stack">
        <h2>{entry.title}</h2>
        {entry.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      </section>)}
    </div>}
    {section === 'volunteer' && <Link className="tap" to="/more/contact">Contact us →</Link>}
    {section === 'contact' && <div className="more-prose">
      <p className="contact-item"><Icon name="pin" />Dar es Salaam, Tanzania</p>
      <a className="tap contact-item" href="mailto:info@wipahs.co.tz"><Icon name="mail" />info@wipahs.co.tz</a>
      <a className="tap contact-item" href="tel:+255683786313"><Icon name="phone" />+255 683 786 313</a>
      <a className="tap contact-item" href="https://wa.me/255683786313" target="_blank" rel="noreferrer"><Icon name="whatsapp" />WhatsApp WIPAHS</a>
    </div>}
    {section === 'social' && <div className="more-prose">
      <a className="tap contact-item" href="https://www.facebook.com/WipahsWec/" target="_blank" rel="noreferrer"><Icon name="facebook" />Facebook</a>
      <a className="tap contact-item" href="https://www.instagram.com/wipahs/" target="_blank" rel="noreferrer"><Icon name="instagram" />Instagram</a>
    </div>}
    {(section === 'programmes' || section === 'gallery') && <ProgrammeContent gallery={section === 'gallery'} onOpenStory={onOpenStory} />}
    {section === 'app-info' && <p>{t('version')} {version}</p>}
  </article>;
}
