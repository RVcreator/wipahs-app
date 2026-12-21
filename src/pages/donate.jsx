import { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { checkoutUrl, t } from '../content.js';
import { FeedState, PhotoGallery } from '../ui.jsx';
import useFeed from '../useFeed.js';
import { fetchWebsiteFeed } from '../siteContent.js';

const currencies = ['TZS', 'USD', 'GBP', 'CAD'];

export default function Donate() {
  const causeMenu = useRef(null);
  const causeToggle = useRef(null);
  const [params, setParams] = useSearchParams();
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('TZS');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [gift, setGift] = useState(null);
  const [step, setStep] = useState('details');
  const [payment, setPayment] = useState({ status: 'idle', items: [] });

  const feed = useFeed('appeals');
  const programmes = useFeed('programme');
  const available = [...feed.items, ...programmes.items];
  const byUrl = new Map();
  for (const item of available) {
    const url = checkoutUrl(item.donateUrl);
    if (url && !byUrl.has(url)) byUrl.set(url, item);
  }
  const choices = [...byUrl.values()];
  const requested = available.find((item) => String(item.id) === params.get('appeal'));
  const selected = byUrl.get(checkoutUrl(requested?.donateUrl));
  const state = {
    items: choices, busy: feed.busy || programmes.busy, error: feed.error && programmes.error,
    refresh: () => Promise.all([feed.refresh(), programmes.refresh()]),
  };

  function review(event) {
    event.preventDefault();
    if (!selected) {
      setError('Select a cause for your donation.');
      causeToggle.current?.focus();
      return;
    }
    const value = amount.trim().replace(',', '.');
    const pattern = currency === 'TZS' ? /^\d{1,12}$/ : /^\d{1,12}(\.\d{1,2})?$/;
    if (!pattern.test(value) || Number(value) <= 0) {
      setError(currency === 'TZS' ? 'Enter a positive whole amount in TZS.' : 'Enter a positive amount with up to two decimal places.');
      return;
    }
    setError('');
    setGift({ title: selected.title, amount: Number(value), currency, name: name.trim(), email: email.trim() });
    setStep('review');
  }

  async function showPayment() {
    setStep('payment');
    setPayment({ status: 'loading', items: [] });
    try {
      setPayment({ status: 'ready', items: await fetchWebsiteFeed('payment') });
    } catch {
      setPayment({ status: 'unavailable', items: [] });
    }
  }

  return <div className="donation-checkout stack">
    <h1>{t('donate')}</h1>
    <ol className="checkout-steps" aria-label="Checkout progress">
      {[['details', 'Gift details'], ['review', 'Review'], ['payment', 'Bank transfer']].map(([id, label]) => (
        <li key={id} aria-current={step === id ? 'step' : undefined}>{label}</li>
      ))}
    </ol>

    {step === 'details' && <FeedState feed={state} empty={t('emptyAppeals')}>
      <form className="card card-body stack" onSubmit={review}>
        <details className="cause-dropdown" ref={causeMenu} onKeyDown={(event) => {
          if (event.key === 'Escape' && causeMenu.current.open) {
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
                setError('');
              }}>{item.title}</button>)}
          </div>
        </details>
        {selected?.id === 'cow-sadaqa' && <PhotoGallery item={selected} posters />}
        {selected?.summary && <p>{selected.summary}</p>}
        <div className="checkout-amount">
          <label>Amount
            <input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal"
              placeholder="0" maxLength={15} required />
          </label>
          <label>Currency
            <select value={currency} onChange={(event) => setCurrency(event.target.value)}>
              {currencies.map((code) => <option key={code}>{code}</option>)}
            </select>
          </label>
        </div>
        <label>Name (optional)<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={120} /></label>
        <label>Email (optional)<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} /></label>
        {error && <p role="alert">{error}</p>}
        <button type="submit" className="button">Review donation</button>
      </form>
    </FeedState>}

    {gift && step !== 'details' && <section className="card card-body stack">
      <h2>{step === 'review' ? 'Review your donation' : 'Donation summary'}</h2>
      <dl className="checkout-summary">
        <div><dt>Cause</dt><dd>{gift.title}</dd></div>
        <div><dt>Amount</dt><dd>{gift.currency} {gift.amount.toLocaleString('en-TZ', { maximumFractionDigits: 2 })}</dd></div>
        {gift.name && <div><dt>Name</dt><dd>{gift.name}</dd></div>}
        {gift.email && <div><dt>Email</dt><dd>{gift.email}</dd></div>}
        <div><dt>Payment method</dt><dd>Bank transfer</dd></div>
      </dl>
      <button type="button" className="button" onClick={() => setStep('details')}>Edit gift details</button>
      {step === 'review' && <button type="button" className="button" onClick={showPayment}>Continue to bank transfer</button>}
    </section>}

    {step === 'payment' && <section className="card card-body stack">
      <h2>Bank transfer</h2>
      <p>Confirm the receiving account, currency and payment reference with WIPAHS before sending your transfer through your bank. Share your transaction reference with WIPAHS to request an acknowledgement.</p>
      {payment.status === 'loading' && <p role="status">Loading current bank details…</p>}
      {payment.status === 'unavailable' && <>
        <p role="status">Bank details are temporarily unavailable. Try again or contact WIPAHS for the current instructions.</p>
        <button type="button" className="button" onClick={showPayment}>Try again</button>
      </>}
      {payment.items.map((bank) => <details className="bank-details" key={bank.id}>
        <summary className="tap">{bank.title}{bank.region && ' · ' + bank.region}</summary>
        <dl>{bank.fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        {bank.contact && <p>{bank.contact}</p>}
      </details>)}
      <Link className="button" to="/more#contact">Contact WIPAHS</Link>
    </section>}
  </div>;
}
