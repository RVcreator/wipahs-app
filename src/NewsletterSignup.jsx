import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const subscribedKey = 'wipahs.newsletter.subscribed.v1';
const formId = import.meta.env.VITE_NEWSLETTER_FORM_ID?.trim() || 'xeakdjbo';

export default function NewsletterSignup() {
  const dialog = useRef(null);
  const submitting = useRef(false);
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    if (!formId || !/^[a-zA-Z0-9]+$/.test(formId)) return;
    try {
      if (localStorage.getItem(subscribedKey) === 'yes') return;
    } catch { /* The app can still accept subscriptions without local storage. */ }
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  async function subscribe(event) {
    event.preventDefault();
    if (submitting.current) return;
    const email = String(new FormData(event.currentTarget).get('email')).trim();
    submitting.current = true;
    setStatus('sending');
    try {
      const response = await fetch('https://formspree.io/f/' + formId, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'WIPAHS app' }),
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok || (await response.json()).ok !== true) throw new Error('Signup failed');
      try { localStorage.setItem(subscribedKey, 'yes'); } catch { /* Signup succeeded. */ }
      setStatus('success');
    } catch {
      setStatus('error');
    } finally {
      submitting.current = false;
    }
  }

  return <dialog className="newsletter-dialog" ref={dialog} aria-labelledby="newsletter-title">
    <div className="newsletter-panel stack">
      <button className="quiet newsletter-close" type="button" aria-label="Close newsletter signup"
        onClick={() => dialog.current.close()}>×</button>
      <h2 id="newsletter-title">Subscribe to our newsletter</h2>
      {status === 'success' ? <p role="status">Thanks for subscribing to WIPAHS.</p> : <>
        <p>Get updates on WIPAHS programmes and appeals.</p>
        <form className="stack" onSubmit={subscribe}>
          <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
          {status === 'error' && <p role="alert">We couldn’t subscribe you. Please try again.</p>}
          <button className="button" disabled={status === 'sending'}>{status === 'sending' ? 'Subscribing…' : 'Subscribe'}</button>
        </form>
        <Link to="/more/privacy" className="tap" onClick={() => dialog.current.close()}>Privacy policy</Link>
      </>}
    </div>
  </dialog>;
}
