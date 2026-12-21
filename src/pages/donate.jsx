import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { checkoutUrl, giftsFor, site, t } from '../content.js';
import { ExternalButton, FeedState, PhotoGallery } from '../ui.jsx';
import useFeed from '../useFeed.js';
import { fetchWebsiteFeed } from '../siteContent.js';

export default function Donate() {
  const causeMenu = useRef(null);
  const causeToggle = useRef(null);
  const [payment, setPayment] = useState({ status: 'idle', items: [] });

  async function showPayment() {
    setPayment({ status: 'loading', items: [] });
    try {
      setPayment({ status: 'ready', items: await fetchWebsiteFeed('payment') });
    } catch {
      setPayment({ status: 'unavailable', items: [] });
    }
  }
  const feed = useFeed('appeals');
  const programmes = useFeed('programme');
  const [params, setParams] = useSearchParams();
  const unique = new Map();
  for (const item of [...feed.items, ...programmes.items]) {
    const url = checkoutUrl(item.donateUrl);
    if (url && !unique.has(url)) unique.set(url, item);
  }
  const choices = [...unique.values()];
  const state = { items: choices, busy: feed.busy || programmes.busy,
    error: feed.error && programmes.error,
    refresh: () => Promise.all([feed.refresh(), programmes.refresh()]) };
  const requested = [...feed.items, ...programmes.items].find((item) => String(item.id) === params.get('appeal'));
  const selected = unique.get(checkoutUrl(requested?.donateUrl));
  const gifts = giftsFor(selected);
  const gift = gifts.find((option) => option.url === params.get('gift'));

  return <div className="stack"><h1>{t('donate')}</h1><p>{t('handoff')}</p>
    <FeedState feed={state} empty={t('emptyAppeals')}>
      {choices.length ? <>
        <details className="cause-dropdown" ref={causeMenu} onKeyDown={(event) => {
          if (event.key === 'Escape' && causeMenu.current?.open) {
            causeMenu.current.open = false;
            causeToggle.current?.focus();
          }
        }}>
          <summary ref={causeToggle} aria-label={selected ? 'Giving option: ' + selected.title : 'Select a cause'}>
            {selected?.title || 'Select a cause'}<span aria-hidden="true">▾</span>
          </summary>
          <div className="cause-options" aria-label="Giving options">
            {choices.map((item) => <button key={item.id} type="button"
              aria-pressed={item.id === selected?.id}
              onClick={() => {
                setParams({ appeal: String(item.id) }, { replace: true });
                causeMenu.current.open = false;
                causeToggle.current?.focus();
              }}>{item.title}</button>)}
          </div>
        </details>
        {selected && <section className="card card-body stack">
          {selected.id === 'cow-sadaqa' && <PhotoGallery item={selected} posters />}
          <p>{selected.summary}</p>
          {gifts.length ? <fieldset><legend>{t('suggested')}</legend>
            {[{ label: t('custom'), url: '' }, ...gifts].map((option) => <label key={option.url} className="choice">
              <input type="radio" name="gift" checked={(gift?.url || '') === option.url}
                onChange={() => setParams({
                  appeal: selected.id, ...(option.url ? { gift: option.url } : {}),
                }, { replace: true })} />{option.label}
            </label>)}
          </fieldset> : <p className="meta">{t('custom')}</p>}
        </section>}
        <ExternalButton url={gift?.url || checkoutUrl(selected?.donateUrl)}>{t('checkout')}</ExternalButton>
      </> : <p className="notice">{t('emptyAppeals')}</p>}
    </FeedState>
    <section className="card card-body stack">
      <h2>Payment details</h2>
      <p>View Tanzanian and international giving instructions below.</p>
      <button type="button" className="quiet" disabled={payment.status === 'loading'} onClick={showPayment}>
        {payment.status === 'loading' ? 'Loading payment details…' : 'Load current bank details'}
      </button>
      {payment.status === 'unavailable' && <p className="notice" role="status">Open the website below to view the current details.</p>}
      {payment.items.map((bank) => <details className="bank-details" key={bank.id}>
        <summary className="tap">{bank.title}{bank.region && ' · ' + bank.region}</summary>
        <dl>{bank.fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        {bank.contact && <p>{bank.contact}</p>}
      </details>)}
      {payment.status === 'unavailable' && <ExternalButton url={site + '/how-to-donate.html'}>Open official payment instructions</ExternalButton>}
    </section>
  </div>;
}
