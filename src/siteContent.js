import { Capacitor, CapacitorHttp } from '@capacitor/core';

export const website = 'https://wipahs.co.tz';
export const sourcePaths = {
  appeals: '/appeals.html', news: '/events.html', impact: '/', programme: '/app.js', payment: '/how-to-donate.html',
};

const absolute = (value, path = '/') => {
  if (!value) return '';
  const url = new URL(value, website + path);
  return url.origin === website ? url.href : '';
};
const text = (node) => (node?.textContent || '').replace(/\s+/g, ' ').trim();
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const photo = (node, path) => ({
  image: absolute(node?.getAttribute('src'), path), imageAlt: node?.getAttribute('alt') || '',
});

function list(source, prefix, end) {
  const start = source.indexOf(prefix);
  if (start < 0) throw new Error('Missing website content');
  const first = start + prefix.length;
  const last = source.indexOf(end, first);
  if (last < 0) throw new Error('Incomplete website content');
  return source.slice(first, last);
}

function parseInertHtml(html) {
  const template = document.createElement('template');
  template.innerHTML = html;
  return template.content;
}

export function parseFeed(name, source, parse = parseInertHtml) {
  if (name === 'programme') {
    const projects = JSON.parse(list(source, 'const projects=', ';\nlet category'));
    const slugs = { water: 'water-wells', orphanage: 'orphans', goats: 'qurbani', general: 'general-sadaqah', feeding: 'feed-a-child', 'moral-development': 'sponsor-majlis' };
    const extras = [...list(source, 'const giftCauses=', '];').matchAll(/\{id:'([^']+)',title:'([^']+)'/g)]
      .map(([, id, title]) => ({ id, title }));
    const donationPages = [...projects, ...extras].map((item) => ({
      id: 'programme-' + item.id, title: item.title, category: item.cat || 'Other ways to give',
      summary: item.summary,
      ...(item.detail ? { detail: item.detail, sections: item.tabs, steps: item.steps, hint: item.hint } : {}), ...(item.img ? photo({ getAttribute: (key) =>
        key === 'src' ? '/assets/' + item.img : item.title }, '/') : {}),
      websiteUrl: item.img ? website + '/#project/' + item.id : '',
      donateUrl: website + '/donate/' + (slugs[item.id] || item.id) + '/',
    }));
    const gallery = [...list(source, 'const photos=', ';function gallery').matchAll(/\['([^']+)','([^']+)'\]/g)]
      .map(([, file, title]) => ({ id: file, title, category: 'Gallery', image: website + '/assets/' + file, imageAlt: title }));
    const wells = [...list(source, 'const waterWellOptions = [', '];').matchAll(
      /name: '([^']+)', depth: '([^']+)', description: '([^']+)', amount: (\d+)/g,
    )].map(([, title, depth, description, amount]) => ({ title, depth, description, amount }));
    if (wells.length) donationPages.find((item) => item.id === 'programme-water').options = wells;
    return [...donationPages, ...gallery];
  }

  const document = parse(source);
  const paths = sourcePaths[name];
  if (name === 'payment') {
    return [...document.querySelectorAll('.payment-region .bank-card')].map((card, index) => ({
      id: 'bank-' + index,
      region: text(card.closest('.payment-region')?.querySelector('h3')),
      title: text(card.querySelector('h4')),
      fields: [...card.querySelectorAll('.bank-fields dt')].flatMap((label) =>
        label.nextElementSibling?.tagName === 'DD' ? [[text(label), text(label.nextElementSibling)]] : []),
      contact: text(card.querySelector('.bank-contact')),
    })).filter((bank) => bank.title && bank.fields.length);
  }
  const images = (node) => [...node.querySelectorAll('img[src]')].map((image) => photo(image, paths)).filter((item) => item.image);
  if (name === 'appeals') {
    return [...document.querySelectorAll('main .appeal-card')].flatMap((card, index) => {
      const title = text(card.querySelector('h2'));
      const donateUrl = absolute(card.querySelector('a[href*="donate/"]')?.getAttribute('href'), paths);
      if (!title || !donateUrl) return [];
      const id = new URL(donateUrl).pathname.split('/').filter(Boolean).at(-1);
      const cardPhotos = images(card);
      const itemPhotos = id === 'cow-sadaqa'
        ? cardPhotos.filter(({ image }) => new URL(image).pathname.endsWith('/appeal-cow-sadaqa.webp')).slice(0, 1)
        : cardPhotos;
      const copy = card.querySelector('.hijab-appeal-copy') || card;
      const quote = copy.querySelector('blockquote');
      const translation = quote?.querySelector('p:not([lang="ar"])');
      const paragraphs = [...copy.querySelectorAll('p')].filter((paragraph) => !paragraph.closest('blockquote')).map(text).filter(Boolean);
      const [summary = '', ...body] = paragraphs;
      const verse = quote && {
        arabic: text(quote.querySelector('[lang="ar"]')),
        translation: translation ? text(translation).replace(text(translation.querySelector('cite')), '').trim() : '',
        reference: text(quote.querySelector('cite')),
      };
      return [{ id, title, summary, story: body.join('\n\n'), ...(verse ? { verse } : {}), donateUrl, category: 'Current appeals',
        ...itemPhotos[0], photos: itemPhotos, featured: index === 0 }];
    });
  }
  if (name === 'news') {
    return [...document.querySelectorAll('main .event-card')].flatMap((card) => {
      const title = text(card.querySelector('h2'));
      if (!title) return [];
      const date = card.querySelector('time')?.getAttribute('datetime');
      const itemPhotos = images(card);
      return [{ id: card.id || slug(title), title,
        summary: text(card.querySelector('h2 + p')), category: 'Events',
        ...(date ? { publishedAt: date } : {}), eventDate: text(card.querySelector('.event-date')),
        ...itemPhotos[0], photos: itemPhotos,
        body: [...card.querySelectorAll('details p, details li')].map(text).join('\n\n'),
        websiteUrl: website + paths + (card.id ? '#' + card.id : '') }];
    });
  }
  return [...document.querySelectorAll('#impact .impact-facts > div')].map((item) => {
    const label = text(item.querySelector('span'));
    return { id: slug(label), label, value: text(item.querySelector('strong')) };
  });
}

export async function fetchWebsitePage(path) {
  let source;
  if (Capacitor.isNativePlatform()) {
    const response = await CapacitorHttp.get({
      url: website + path, responseType: 'text', connectTimeout: 8000, readTimeout: 8000,
    });
    if (response.status !== 200) throw new Error('Website content is unavailable');
    source = response.data;
  } else {
    const response = await fetch(website + path, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('Website content is unavailable');
    source = await response.text();
  }
  return source;
}

export async function fetchWebsiteFeed(name) {
  const entries = parseFeed(name, await fetchWebsitePage(sourcePaths[name]));
  if (!entries.length) throw new Error('Website content format changed');
  return entries;
}
