import { site, t, version } from '../content.js';

export default function More() {
  return <div className="stack"><h1>{t('more')}</h1>
    <section className="card card-body stack"><h2>{t('about')}</h2>
      <p>{t('giveBody')}</p><a className="tap" href={site + '/#projects'} target="_blank" rel="noreferrer">{t('programmes')}</a>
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
    <p className="meta">{t('version')} {version}</p>
  </div>;
}
