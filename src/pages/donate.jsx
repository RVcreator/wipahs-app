import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { checkoutUrl, t } from '../content.js';
import { FeedState, Photo } from '../ui.jsx';
import useFeed from '../useFeed.js';
import { fetchWebsiteFeed } from '../siteContent.js';
import { fetchDonationPricing } from '../donationPricing.js';
import publishedPrices from '../donationPricing.json';

const currencies = ['TZS', 'USD', 'GBP'];
const quickAmounts = { TZS: [25000, 50000, 100000], USD: [25, 50, 100], GBP: [25, 50, 100] };
const sponsorshipSlugs = new Set(['orphans', 'sponsor-child']);

function QuickGiving({ cause }) {
  const [currency, setCurrency] = useState('TZS');
  const [custom, setCustom] = useState(false);
  const [amount, setAmount] = useState('');
  const navigate = useNavigate();
  const to = '/donate/' + encodeURIComponent(cause.id);

  function destination(value) {
    return to + '?' + new URLSearchParams({ currency, amount: value });
  }

  return <section className="quick-giving card card-body stack" aria-label="Quick Giving">
    <h2>Quick Giving</h2>
    <label>Currency
      <select value={currency} onChange={(event) => { setCurrency(event.target.value); setAmount(''); }}>
        {currencies.map((code) => <option key={code}>{code}</option>)}
      </select>
    </label>
    <div className="quick-giving-amounts">
      {quickAmounts[currency].map((value) => <Link key={value} className="button" to={destination(value)}>
        {currency} {value.toLocaleString('en-TZ')}
      </Link>)}
      <button type="button" className="quiet" aria-expanded={custom} onClick={() => setCustom(!custom)}>Other amount</button>
    </div>
    {custom && <form className="stack" onSubmit={(event) => {
      event.preventDefault();
      navigate(destination(amount));
    }}>
      <label>Amount
        <input type="number" min={currency === 'TZS' ? 1 : .01} step={currency === 'TZS' ? 1 : .01}
          max={999999999999} required inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} />
      </label>
      <button type="submit" className="button">Continue</button>
    </form>}
  </section>;
}

function causeImage(item) {
  const slug = new URL(checkoutUrl(item.donateUrl)).pathname.split('/').filter(Boolean).at(-1);
  if (sponsorshipSlugs.has(slug)) return 'images/sponsor-an-orphan.webp';
  if (slug === 'qurbani') return 'images/website/goat.jpg.webp';
  if (item.image) return item.image;
  const fallback = {
    'sponsor-majlis': 'faith.png.webp',
    zakat: 'general-sadaqah.png.webp',
  };
  return 'images/website/' + (fallback[slug] || 'hero-community.webp.webp');
}

export default function Donate({ onOpenStory }) {
  const { causeId } = useParams();
  const [params] = useSearchParams();
  const legacyId = params.get('appeal');
  const feed = useFeed('appeals');
  const programmes = useFeed('programme');
  const available = [...feed.items, ...programmes.items];
  const byUrl = new Map();
  for (const item of available) {
    const url = checkoutUrl(item.donateUrl);
    if (url && !byUrl.has(url)) byUrl.set(url, item);
  }
  const choices = [...byUrl.values()];
  const quickCause = choices.find((item) => checkoutUrl(item.donateUrl)?.endsWith('/general-sadaqah/'));
  const requested = available.find((item) => String(item.id) === causeId);
  const selected = byUrl.get(checkoutUrl(requested?.donateUrl));
  const state = {
    items: choices, busy: feed.busy || programmes.busy, error: feed.error && programmes.error,
    refresh: () => Promise.all([feed.refresh(), programmes.refresh()]),
  };

  if (!causeId && legacyId) return <Navigate replace to={'/donate/' + encodeURIComponent(legacyId)} />;
  if (selected) {
    const quick = selected === quickCause;
    const currency = quick && currencies.includes(params.get('currency')) ? params.get('currency') : 'TZS';
    const value = quick ? (params.get('amount') || '').slice(0, 15) : '';
    return <CauseCheckout key={JSON.stringify([selected.id, value, currency])} selected={selected}
      initialAmount={value} initialCurrency={currency} onOpenStory={onOpenStory} />;
  }

  return <section className="donation-checkout stack">
    <h1>{causeId && !state.busy ? 'Cause unavailable' : t('donate')}</h1>
    {causeId ? <Link className="button" to="/donate">← All causes</Link> :
      <FeedState feed={state} empty={t('emptyAppeals')}>
        {quickCause && <QuickGiving cause={quickCause} />}
        <div className="tile-grid donation-causes">{choices.map((item) => (
          <Link key={item.id} to={'/donate/' + encodeURIComponent(item.id)} className={'cause-card photo-tile' + (item.photos?.length && causeImage(item) !== 'images/sponsor-an-orphan.webp' ? ' cause-card-poster' : '')}>
            <Photo image={causeImage(item)} alt="" />
            <span className="photo-tile-copy">{item.title}<span aria-hidden="true">→</span></span>
          </Link>
        ))}</div>
      </FeedState>}
  </section>;
}

function CauseCheckout({ selected, initialAmount, initialCurrency, onOpenStory }) {
  const [amount, setAmount] = useState(initialAmount);
  const [selection, setSelection] = useState({ slug: '', index: 0 });
  const [quantity, setQuantity] = useState('1');
  const [livePricing, setLivePricing] = useState(null);
  const [currency, setCurrency] = useState(initialCurrency);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [gift, setGift] = useState(null);
  const [step, setStep] = useState('details');
  const [payment, setPayment] = useState({ status: 'idle', items: [] });

  const slug = new URL(checkoutUrl(selected.donateUrl)).pathname.split('/').filter(Boolean).at(-1);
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

  function review(event) {
    event.preventDefault();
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

  return <div className="donation-checkout cause-checkout">
    <header className={'cause-hero' + (slug === 'cow-sadaqa' ? ' cause-hero-poster' : sponsorshipSlugs.has(slug) ? ' sponsorship-hero' : '')}>
      <Link className="cause-back" to="/donate"><span aria-hidden="true">←</span> All causes</Link>
      <Photo image={causeImage(selected)} alt={sponsorshipSlugs.has(slug) ? 'Children sitting together in checked shirts' : slug === 'qurbani' ? 'Goat' : selected.imageAlt || ''} eager />
      <div className="cause-heading">
        <h1>{selected.title}</h1>
        {selected.summary && <p>{selected.summary}</p>}
      </div>
    </header>
    <div className="cause-sheet stack">
    {slug === 'water-wells' && <button type="button" className="quiet" onClick={onOpenStory}>Read his story →</button>}
    {step === 'details' && (
      <form className="stack" onSubmit={review}>
        <h2>Donation options</h2>
        {selected && !pricing && <p role="status">
          {livePricing?.slug === slug ? 'Pricing is unavailable. Contact WIPAHS for the current amount.' : 'Loading current pricing…'}
        </p>}
        {pricing?.plans.length > 0 && <fieldset className="giving-options">
          <legend>Giving option</legend>
          {pricing.plans.map((option, index) => {
            const details = selected.options?.find((item) => item.title === option.label);
            return <label key={option.label} className="giving-option">
              <input type="radio" name="giving-option" checked={plan === option}
                onChange={() => { setSelection({ slug, index }); setError(''); }} />
              <span><strong>{option.label}</strong>
                <span>{option.currency} {option.amount.toLocaleString('en-TZ')}{option.period && ' ' + option.period}</span>
                {details?.description && <small>{details.description}</small>}
              </span>
            </label>;
          })}
          {pricing.flexible && <label className="giving-option">
            <input type="radio" name="giving-option" checked={!plan}
              onChange={() => { setSelection({ slug, index: -1 }); setError(''); }} />
            <strong>Give any amount</strong>
          </label>}
        </fieldset>}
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
    )}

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
      <Link className="button" to="/more/contact">Contact WIPAHS</Link>
    </section>}
    </div>
  </div>;
}
