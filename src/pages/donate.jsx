import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { checkoutUrl, t } from '../content.js';
import { FeedState, PhotoGallery } from '../ui.jsx';
import useFeed from '../useFeed.js';
import { fetchWebsiteFeed } from '../siteContent.js';
import { fetchDonationPricing } from '../donationPricing.js';
import publishedPrices from '../donationPricing.json';

const currencies = ['TZS', 'USD', 'GBP', 'CAD'];

export default function Donate() {
  const causeMenu = useRef(null);
  const causeToggle = useRef(null);
  const [params, setParams] = useSearchParams();
  const [amount, setAmount] = useState('');
  const [selection, setSelection] = useState({ slug: '', index: 0 });
  const [quantity, setQuantity] = useState('1');
  const [livePricing, setLivePricing] = useState(null);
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
  const slug = selected ? new URL(checkoutUrl(selected.donateUrl)).pathname.split('/').filter(Boolean).at(-1) : '';
  const pricing = (livePricing?.slug === slug && livePricing.data) || publishedPrices[slug];
  const planIndex = selection.slug === slug ? selection.index : 0;
  const plan = planIndex === -1 ? null : pricing?.plans[planIndex] || pricing?.plans[0];
  const currencyOptions = Object.keys(pricing?.ranges || {});
  const giftCurrency = plan?.currency || (currencyOptions.length && !currencyOptions.includes(currency) ? currencyOptions[0] : currency);
  const range = pricing?.ranges[giftCurrency];

  useEffect(() => {
    if (!slug) return;
    let current = true;
    fetchDonationPricing(slug).then(
      (data) => { if (current) setLivePricing({ slug, data }); },
      () => { if (current) setLivePricing({ slug, data: null }); },
    );
    return () => { current = false; };
  }, [slug]);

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
    if (!pricing) {
      setError('Pricing is unavailable for this cause. Please contact WIPAHS.');
      return;
    }
    const count = plan?.maxQuantity ? Number(quantity) : 1;
    if (plan?.maxQuantity && (!Number.isSafeInteger(count) || count < 1 || count > plan.maxQuantity)) {
      setError('Enter a valid whole quantity.');
      return;
    }
    const value = plan ? String(plan.amount * count) : amount.trim().replace(',', '.');
    const pattern = giftCurrency === 'TZS' ? /^\d{1,12}$/ : /^\d{1,12}(\.\d{1,2})?$/;
    if (!pattern.test(value) || Number(value) <= 0) {
      setError(giftCurrency === 'TZS' ? 'Enter a positive whole amount in TZS.' : 'Enter a positive amount with up to two decimal places.');
      return;
    }
    if (range && (Number(value) < range.min || Number(value) > range.max)) {
      setError('Enter an amount within the published range.');
      return;
    }
    setError('');
    setGift({
      title: selected.title, amount: Number(value), currency: giftCurrency,
      plan: plan?.label === 'Fixed amount' ? '' : plan?.label,
      period: plan?.period, quantity: plan?.maxQuantity ? count : null,
      name: name.trim(), email: email.trim(),
    });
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
                setAmount('');
                setQuantity('1');
                setSelection({ slug: '', index: 0 });
              }}>{item.title}</button>)}
          </div>
        </details>
        {selected?.id === 'cow-sadaqa' && <PhotoGallery item={selected} posters />}
        {selected?.summary && <p>{selected.summary}</p>}
        {selected && !pricing && <p role="status">
          {livePricing?.slug === slug ? 'Pricing is unavailable. Contact WIPAHS for the current amount.' : 'Loading current pricing…'}
        </p>}
        {pricing?.plans.length > 0 && (pricing.plans.length > 1 || pricing.flexible) &&
          <label>Giving option
            <select aria-label="Giving option" value={plan ? pricing.plans.indexOf(plan) : -1} onChange={(event) => {
              setSelection({ slug, index: Number(event.target.value) });
              setError('');
            }}>
              {pricing.plans.map((option, index) => (
                <option key={index} value={index}>{option.label} · {option.currency} {option.amount.toLocaleString('en-TZ')}</option>
              ))}
              {pricing.flexible && <option value={-1}>Give any amount</option>}
            </select>
          </label>}
        {plan ? <div className="stack">
          {plan.maxQuantity && <label>Quantity
            <input type="number" min="1" max={plan.maxQuantity} step="1" required
              value={quantity} onChange={(event) => setQuantity(event.target.value)} />
          </label>}
          <p aria-live="polite"><strong>{plan.currency} {(plan.amount * (plan.maxQuantity ? Number(quantity) : 1)).toLocaleString('en-TZ')}</strong>{plan.period && ' ' + plan.period}</p>
        </div> : pricing && <>
          {range && <p>{giftCurrency} {range.min.toLocaleString('en-TZ')}–{range.max.toLocaleString('en-TZ')}</p>}
          <div className="checkout-amount">
            <label>Amount
              <input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal"
                placeholder="0" maxLength={15} required />
            </label>
            <label>Currency
              <select value={giftCurrency} onChange={(event) => {
                setCurrency(event.target.value);
                setAmount('');
                setError('');
              }}>
                {(currencyOptions.length ? currencyOptions : currencies).map((code) => <option key={code}>{code}</option>)}
              </select>
            </label>
          </div>
          {pricing.suggestions.length > 0 && <div className="filters" aria-label="Suggested amounts">
            {pricing.suggestions.map((suggestion) => <button key={suggestion} type="button"
              onClick={() => { setCurrency('USD'); setAmount(String(suggestion)); setError(''); }}>
              USD {suggestion.toLocaleString('en-TZ')}
            </button>)}
          </div>}
        </>}
        <label>Name (optional)<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={120} /></label>
        <label>Email (optional)<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} /></label>
        {error && <p role="alert">{error}</p>}
        <button type="submit" className="button" disabled={!selected || !pricing}>Review donation</button>
      </form>
    </FeedState>}

    {gift && step !== 'details' && <section className="card card-body stack">
      <h2>{step === 'review' ? 'Review your donation' : 'Donation summary'}</h2>
      <dl className="checkout-summary">
        <div><dt>Cause</dt><dd>{gift.title}</dd></div>
        <div><dt>Amount</dt><dd>{gift.currency} {gift.amount.toLocaleString('en-TZ', { maximumFractionDigits: 2 })}{gift.period && ' ' + gift.period}</dd></div>
        {gift.plan && <div><dt>Giving option</dt><dd>{gift.plan}</dd></div>}
        {gift.quantity !== null && <div><dt>Quantity</dt><dd>{gift.quantity}</dd></div>}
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
