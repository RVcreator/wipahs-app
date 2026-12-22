import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Photo } from './ui.jsx';
import about from './about.json';

export const impactCover = 'images/website/water-story-01-intact-bucket.webp.webp';
const chapters = about.find((section) => section.title === 'Impact story').entries;

export default function ImpactStory({ onClose }) {
  const dialog = useRef(null);
  const textPanel = useRef(null);
  const [active, setActive] = useState(0);
  const last = chapters.length - 1;
  const chapter = chapters[active];

  useEffect(() => {
    const element = dialog.current;
    if (!element.open) element.showModal();
  }, []);

  useEffect(() => {
    if (textPanel.current) textPanel.current.scrollTop = 0;
  }, [active]);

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
      <div className="impact-layout">
        <div className="impact-image-stage">
          <Photo key={chapter.image} image={chapter.image} alt={chapter.imageAlt} eager />
          <div className="impact-progress" role="progressbar" aria-label="Story progress" aria-valuemin={1}
            aria-valuemax={chapters.length} aria-valuenow={active + 1}>
            {chapters.map((item, index) => <span key={item.image} className={index <= active ? 'seen' : undefined} />)}
          </div>
          <div className="impact-zones">
            <button type="button" aria-label="Previous slide" disabled={active === 0} onClick={() => move(-1)} />
            <button type="button" aria-label="Next slide" disabled={active === last} onClick={() => move(1)} />
          </div>
          <button type="button" className="impact-close" aria-label="Close story" autoFocus
            onClick={() => dialog.current.close()}>×</button>
        </div>
        <div ref={textPanel} className="impact-copy" aria-live="polite" tabIndex={0}>
          <h2>{chapter.title}</h2>
          {chapter.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <div className="impact-reading-actions">
            <button type="button" className="quiet" disabled={active === 0} onClick={() => move(-1)}>← Previous</button>
            {active < last ? <button type="button" className="quiet" onClick={() => move(1)}>Next →</button> :
              <Link className="button donate-action" to="/donate/programme-water" onClick={onClose}>Give to water wells</Link>}
          </div>
        </div>
      </div>
    </dialog>
  );
}
