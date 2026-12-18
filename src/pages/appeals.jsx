import { useEffect, useState } from 'react';
import { AppLauncher } from '@capacitor/app-launcher';

export default function Appeals() {
  const [appeals, setAppeals] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/appeals.json')
      .then((res) => res.json())
      .then(setAppeals)
      .catch(() => setError('Could not load appeals.'));
  }, []);

  return (
    <>
      <h1>Appeals</h1>
      {error && <p>{error}</p>}
      {appeals.map((a) => (
        <section className="card" key={a.id}>
          <h2>{a.title}</h2>
          <p>{a.summary}</p>
          <button onClick={() => AppLauncher.openUrl({ url: a.donateUrl })}>
            Donate
          </button>
        </section>
      ))}
    </>
  );
}