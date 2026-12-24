import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { checkoutUrl, t } from '../content.js';
import { AppealVerse, FeedState, ListingCard, Photo, Story } from '../ui.jsx';
import useFeed from '../useFeed.js';
import { fetchWebsiteFeed } from '../siteContent.js';
import { fetchDonationPricing } from '../donationPricing.js';
import publishedPrices from '../donationPricing.json';

const currencies = ['TZS', 'USD', 'GBP'];
const quickAmounts = { TZS: [25000, 50000, 100000], USD: [25, 50, 100], GBP: [25, 50, 100] };
const sponsorshipSlugs = new Set(['orphans', 'sponsor-child']);

export function QuickGive() {
  const dialog = useRef(null);
  return <>
    <button type="button" className="quick-give-trigger" aria-haspopup="dialog" aria-controls="quick-give"
      onClick={() => dialog.current.showModal()}>Quick Give</button>
    <dialog id="quick-give" className="quick-give-dialog" ref={dialog} aria-labelledby="quick-give-title"
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current.close(); }}>
      <div className="quick-give-content stack">
        <header>
          <h2 id="quick-give-title">Quick Give</h2>
          <form method="dialog"><button className="quiet" aria-label="Close Quick Give">×</button></form>
        </header>
        <p className="meta">Choose an amount for General Sadaqa.</p>
        {currencies.map((currency) => <section key={currency} aria-label={currency}>
          <h3>{currency}</h3>
          <div className="quick-give-amounts">
            {quickAmounts[currency].map((amount) => <Link key={amount} className="button"
              aria-label={currency + ' ' + amount.toLocaleString('en-TZ')}
              to={'/donate/general-sadaqah?' + new URLSearchParams({ currency, amount: String(amount) })}
              onClick={() => dialog.current.close()}>{amount.toLocaleString('en-TZ')}</Link>)}
          </div>
        </section>)}
      </div>
    </dialog>
  </>;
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
  const featuredAppeals = feed.items.slice(0, 3);
  const featuredProgrammes = programmes.items.filter((item) => item.websiteUrl).slice(0, 3);
  const available = [...feed.items, ...programmes.items];
  const byUrl = new Map();
  for (const item of available) {
    const url = checkoutUrl(item.donateUrl);
    if (url && !byUrl.has(url)) byUrl.set(url, item);
  }
  const choices = [...byUrl.values()];
  const quickCause = choices.find((item) => checkoutUrl(item.donateUrl)?.endsWith('/general-sadaqah/'));
  const chosenId = causeId || params.get('fund');
  const requested = available.find((item) => String(item.id) === chosenId);
  const canonical = byUrl.get(checkoutUrl(requested?.donateUrl));
  const selected = canonical && (causeId ? requested : canonical);
  const navigate = useNavigate();
  const state = {
    items: choices, busy: feed.busy || programmes.busy, error: feed.error && programmes.error,
  };
  const currency = selected && canonical === quickCause && currencies.includes(params.get('currency')) ? params.get('currency') : 'TZS';
  const value = selected && canonical === quickCause ? (params.get('amount') || '').slice(0, 15) : '';
  const fund = <div className="fund-field">
    <span id="donation-fund-label">Fund</span>
    <details className="fund-dropdown">
      <summary aria-labelledby="donation-fund-label donation-fund-value">
        <span id="donation-fund-value">{selected?.title || 'Select a fund'}</span>
        <span className="fund-chevron" aria-hidden="true" />
      </summary>
      <ul>
        {[{ id: '', title: 'Select a fund' }, ...choices].map((item) => (
          <li key={item.id}>
            <button type="button" aria-pressed={(canonical?.id || '') === item.id} onClick={(event) => {
              const dropdown = event.currentTarget.closest('details');
              dropdown.open = false;
              dropdown.querySelector('summary').focus();
              navigate(item.id ? '/donate?' + new URLSearchParams({ fund: item.id }) : '/donate');
            }}>{item.title}</button>
          </li>
        ))}
      </ul>
    </details>
  </div>;

  if (!causeId && legacyId) return <Navigate replace to={'/donate/' + encodeURIComponent(legacyId)} />;
  return <section className="donation-checkout stack">
    {!causeId && <h1 className="donation-title">{t('donate')}</h1>}
    <FeedState feed={state} empty={t('emptyAppeals')}>
      {selected ? <CauseCheckout key={JSON.stringify([selected.id, value, currency])}
        selected={selected} initialAmount={value} initialCurrency={currency} fund={fund}
        showCover={Boolean(causeId)} onOpenStory={onOpenStory} /> : <>
        {chosenId && <p role="status">Cause unavailable</p>}
        {fund}
        {featuredProgrammes.length > 0 && <section className="section" aria-labelledby="donate-programmes">
          <h2 id="donate-programmes">{t('programmes')}</h2>
          <div className="programme-carousel" role="region" aria-labelledby="donate-programmes" tabIndex={0}>
            {featuredProgrammes.map((item) => <ListingCard key={item.id} item={item} feed="programme" />)}
          </div>
          <Link className="button" to="/more/programmes">View all programmes →</Link>
        </section>}
        {featuredAppeals.length > 0 && <section className="section" aria-labelledby="donate-appeals">
          <h2 id="donate-appeals">Explore appeals</h2>
          <div className="programme-carousel" role="region" aria-labelledby="donate-appeals" tabIndex={0}>
            {featuredAppeals.map((item) => <ListingCard key={item.id} item={item} feed="appeals" />)}
          </div>
          <Link className="button" to="/appeals">View all appeals →</Link>
        </section>}
        <div className="donate-bar"><button className="button donate-action" disabled>{t('donate')}</button></div>
      </>}
    </FeedState>
  </section>;
}

function CauseCheckout({ selected, initialAmount, initialCurrency, fund, showCover, onOpenStory }) {
  const [amount, setAmount] = useState(initialAmount);
  const [custom, setCustom] = useState(Boolean(initialAmount) && !quickAmounts[initialCurrency].includes(Number(initialAmount)));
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
  const fixedCurrencies = pricing?.plans.filter((option) => option.label === 'Fixed amount').map((option) => option.currency) || [];
  const pricedByCurrency = !pricing?.flexible && fixedCurrencies.length > 1 && fixedCurrencies.length === pricing.plans.length &&
    new Set(fixedCurrencies).size === fixedCurrencies.length;
  const plan = pricedByCurrency ? pricing.plans.find((option) => option.currency === currency) || pricing.plans[0] :
    planIndex === -1 ? null : pricing?.plans[planIndex] || pricing?.plans[0];
  const currencyOptions = Object.keys(pricing?.ranges || {});
  const giftCurrency = plan?.currency || (currencyOptions.length && !currencyOptions.includes(currency) ? currencyOptions[0] : currency);
  const range = pricing?.ranges[giftCurrency];

  const count = plan?.maxQuantity ? Number(quantity) : 1;
  const quantityValid = !plan?.maxQuantity || (Number.isSafeInteger(count) && count >= 1 && count <= plan.maxQuantity);
  const value = plan ? String(plan.amount * count) : amount.trim().replace(',', '.');
  const numericAmount = Number(value);
  const pattern = giftCurrency === 'TZS' ? /^\d{1,12}$/ : /^\d{1,12}(\.\d{1,2})?$/;
  const valid = Boolean(pricing && quantityValid && pattern.test(value) && numericAmount > 0 &&
    (!range || (numericAmount >= range.min && numericAmount <= range.max)));
  const visibleCurrencies = pricedByCurrency ? fixedCurrencies : plan ? [plan.currency] : currencyOptions.length ? currencyOptions : currencies;
  const suggestions = slug === 'general-sadaqah' ? quickAmounts[giftCurrency] :
    giftCurrency === 'USD' ? pricing?.suggestions || [] : [];
  const formatted = giftCurrency + ' ' + numericAmount.toLocaleString('en-TZ', { maximumFractionDigits: 2 });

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
    if (!valid) {
      setError('Choose a valid donation amount.');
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
    {showCover && <header className={'donation-cover' + (['cow-sadaqa', 'hijab-sets'].includes(slug) ? ' donation-cover-poster' : '')}>
      <Link className="button back" to="/donate">← All causes</Link>
      <Photo image={causeImage(selected)} alt={sponsorshipSlugs.has(slug) ? 'Children sitting together in checked shirts' : slug === 'qurbani' ? 'Goat' : selected.imageAlt || ''} eager />
      <h1>{selected.title}</h1>
      <AppealVerse verse={selected.verse} />
      {selected.summary && <p>{selected.summary}</p>}
      <Story text={selected.story} />
    </header>}
    <div className="donation-form stack">
    {step === 'details' && (
      <form className="stack" onSubmit={review}>
        {fund}
        {!pricing && <p role="status">
          {livePricing?.slug === slug ? 'Pricing is unavailable. Contact WIPAHS for the current amount.' : 'Loading current pricing…'}
        </p>}
        {pricing && <fieldset className="donation-choice">
          <legend>Currency</legend>
          <div className="donation-choice-row">{visibleCurrencies.map((code) => <label key={code}>
            <input type="radio" name="gift-currency" checked={giftCurrency === code} onChange={() => {
              setCurrency(code); setAmount(''); setError('');
            }} />
            <span>{code}</span>
          </label>)}</div>
        </fieldset>}
        {!pricedByCurrency && pricing?.plans.length > 0 && <fieldset className="giving-options">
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
          {pricedByCurrency && <p>{giftCurrency} {plan.amount.toLocaleString('en-TZ')} per set</p>}
          {plan.maxQuantity && <label>{slug === 'hijab-sets' ? 'Number of sets' : 'Quantity'}
            <input type="number" min="1" max={plan.maxQuantity} step="1" required
              value={quantity} onChange={(event) => setQuantity(event.target.value)} />
          </label>}
          <p aria-live="polite"><strong>{plan.currency} {(plan.amount * (plan.maxQuantity ? Number(quantity) : 1)).toLocaleString('en-TZ')}</strong>{plan.period && ' ' + plan.period}</p>
        </div> : pricing && <>
          {range && <p>{giftCurrency} {range.min.toLocaleString('en-TZ')}–{range.max.toLocaleString('en-TZ')}</p>}
          <fieldset className="donation-choice">
            <legend>Amount</legend>
            <div className="donation-choice-row">
              {suggestions.map((suggestion) => <label key={suggestion}>
                <input type="radio" name="gift-amount" checked={!custom && Number(amount) === suggestion}
                  onChange={() => { setCustom(false); setAmount(String(suggestion)); setError(''); }} />
                <span>{suggestion.toLocaleString('en-TZ')}</span>
              </label>)}
              <label>
                <input type="radio" name="gift-amount" checked={custom || !suggestions.length}
                  onChange={() => { setCustom(true); setAmount(''); setError(''); }} />
                <span>Other amount</span>
              </label>
            </div>
          </fieldset>
          {(custom || !suggestions.length) && <label>Enter amount ({giftCurrency})
            <input value={amount} onChange={(event) => setAmount(event.target.value)}
              inputMode="decimal" maxLength={15} required />
          </label>}
        </>}
        {slug === 'water-wells' && <button type="button" className="quiet" onClick={onOpenStory}>Read his story →</button>}
        <label>Name (optional)<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={120} /></label>
        <label>Email (optional)<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} /></label>
        {error && <p role="alert">{error}</p>}
        <div className="donate-bar">
          <button type="submit" className="button donate-action" disabled={!valid}>
            {valid ? 'Donate ' + formatted : t('donate')}
          </button>
        </div>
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
      {step === 'review' && <button type="button" className="button donate-action" onClick={showPayment}>Continue to bank transfer</button>}
    </section>}

    {step === 'payment' && <section className="card card-body stack">
      <h2>Bank transfer</h2>
      <p>Confirm the receiving account, currency and payment reference with WIPAHS before sending your transfer through your bank. Share your transaction reference with WIPAHS to request an acknowledgement.</p>
      {payment.status === 'loading' && <p role="status">Loading current bank details…</p>}
      {payment.status === 'unavailable' && <>
        <p role="status">Bank details are temporarily unavailable. Try again or contact WIPAHS for the current instructions.</p>
        <button type="button" className="button donate-action" onClick={showPayment}>Try again</button>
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
