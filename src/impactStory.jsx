import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Photo } from './ui.jsx';

export const impactCover = 'images/website/water-story-01-intact-bucket.webp.webp';

const chapters = [
  [impactCover, 'A bucket of water cost 300 shillings. In a drought, even more.'],
  ['images/website/water-story-04.webp.webp', 'My name is Hamisi. I live in Handeni, Tanga, with my six children.'],
  ['images/website/water-story-06.webp.webp', 'Our community asked for a well through the local government and water office.'],
  ['images/website/hamisi-clinic.webp.webp', 'A Medewell eye camp in Muheza led us to WIPAHS.'],
  ['images/website/water-story-11-watering-trough.webp.webp', 'WIPAHS built two wells. They help our home, a small kiosk and our animals.'],
  ['images/website/water-story-12-framed-wheel-well.webp.webp', ''],
];

export default function ImpactStory({ onClose }) {
  const dialog = useRef(null);
  const [active, setActive] = useState(0);
  const last = chapters.length - 1;
  const [image, copy] = chapters[active];

  useEffect(() => {
    const element = dialog.current;
    if (!element.open) element.showModal();
  }, []);

  function move(direction) {
    setActive((current) => Math.max(0, Math.min(last, current + direction)));
  }

  return (
    <dialog ref={dialog} className="impact-viewer" aria-label="Hamisi’s impact story" onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}>
      <Photo key={image} image={image} alt="" eager />
      <div className="impact-progress" role="progressbar" aria-label="Story progress" aria-valuemin={0}
        aria-valuemax={chapters.length} aria-valuenow={active + 1}>
        {chapters.map(([url], index) => <span key={url} className={index <= active ? 'seen' : undefined} />)}
      </div>
      <div className="impact-zones">
        <button type="button" aria-label="Previous slide" disabled={active === 0} onClick={() => move(-1)} />
        <button type="button" aria-label="Next slide" disabled={active === last} onClick={() => move(1)} />
      </div>
      <button type="button" className="impact-close" aria-label="Close story" autoFocus
        onClick={() => dialog.current.close()}>×</button>
      <div className="impact-copy" aria-live="polite">
        {copy ? <p>{copy}</p> :
          <Link className="button donate-action" to="/donate/programme-water" onClick={onClose}>Give to water wells</Link>}
      </div>
    </dialog>
  );
}
