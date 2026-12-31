import { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';

export default function PushTest() {
  const [token, setToken] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  if (Capacitor.getPlatform() !== 'android') return null;

  async function enable() {
    setBusy(true);
    setToken('');
    setMessage('Registering this device…');
    const listeners = [];
    let timer;
    try {
      let permission = await PushNotifications.checkPermissions();
      if (permission.receive !== 'granted') permission = await PushNotifications.requestPermissions();
      if (permission.receive !== 'granted') {
        setMessage('Allow notifications in Android Settings → Apps → WIPAHS.');
        return;
      }

      let resolveToken, rejectToken;
      const registration = new Promise((resolve, reject) => {
        resolveToken = resolve;
        rejectToken = reject;
      });
      listeners.push(await PushNotifications.addListener('registration', ({ value }) => resolveToken(value)));
      listeners.push(await PushNotifications.addListener('registrationError', ({ error }) => rejectToken(new Error(String(error)))));
      timer = setTimeout(() => rejectToken(new Error('Registration timed out. Check the Firebase config and internet connection.')), 30000);
      const [value] = await Promise.all([registration, PushNotifications.register()]);
      setToken(value);
      setMessage('Registered. Copy this token into Firebase Console.');
    } catch (error) {
      setMessage(error.message || 'Notification registration failed.');
    } finally {
      clearTimeout(timer);
      await Promise.allSettled(listeners.map((listener) => listener.remove()));
      setBusy(false);
    }
  }

  return <section className="section stack">
    <button className="button" type="button" onClick={enable} disabled={busy}>Enable test notifications</button>
    {message && <p role="status">{message}</p>}
    {token && <textarea aria-label="FCM test token" readOnly value={token} rows={4} />}
  </section>;
}
