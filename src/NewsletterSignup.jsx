import { useEffect, useRef, useState } from 'react';
import { Capacitor, CapacitorHttp } from '@capacitor/core';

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
      const url = 'https://formspree.io/f/' + formId;
      const body = new URLSearchParams({ email, source: 'WIPAHS app' });
      const headers = { Accept: 'application/json' };
      let statusCode, result;
      if (Capacitor.isNativePlatform()) {
        const response = await CapacitorHttp.post({
          url, headers: { ...headers, 'Content-Type': 'application/x-www-form-urlencoded' },
          data: body.toString(), responseType: 'json', connectTimeout: 15000, readTimeout: 20000,
        });
        statusCode = response.status;
        result = typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
      } else {
        const response = await fetch(url, {
          method: 'POST', headers, body, signal: AbortSignal.timeout(20000),
        });
        statusCode = response.status;
        result = await response.json();
      }
      if (statusCode < 200 || statusCode >= 300 || !result || result.error || result.errors?.length || result.ok === false) {
        throw new Error('Signup failed');
      }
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
      <form className="stack newsletter-form" onSubmit={subscribe}>
        {status !== 'success' && <label>Email address
          <input name="email" type="email" autoComplete="email" maxLength={254} required disabled={status === 'sending'} />
        </label>}
        {status === 'error' && <p role="alert">Couldn’t subscribe. Check your connection and try again.</p>}
        {status === 'success' ? <div role="status">
          <button type="button" className="button newsletter-subscribed" disabled><span aria-hidden="true">✓</span> Subscribed</button>
        </div> : <button className="button" disabled={status === 'sending'}>
          {status === 'sending' ? 'Subscribing…' : 'Subscribe'}
        </button>}
      </form>
    </div>
  </dialog>;
}
