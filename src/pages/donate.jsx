import { useSearchParams } from 'react-router-dom';
import { checkoutUrl, giftsFor, t } from '../content.js';
import { ExternalButton, FeedState } from '../ui.jsx';
import useFeed from '../useFeed.js';

export default function Donate() {
  const feed = useFeed('appeals');
  const [params, setParams] = useSearchParams();
  const choices = feed.items.filter((item) => checkoutUrl(item.donateUrl));
  const selected = choices.find((item) => String(item.id) === params.get('appeal'));
  const gifts = giftsFor(selected);
  const gift = gifts.find((option) => option.url === params.get('gift'));

  return <div className="stack"><h1>{t('donate')}</h1><p>{t('handoff')}</p>
    <FeedState feed={feed} empty={t('emptyAppeals')}>
      {choices.length ? <>
        <label className="field">{t('choose')}
          <select value={selected ? String(selected.id) : ''} onChange={(event) => {
            const id = event.target.value;
            setParams(id ? { appeal: id } : {}, { replace: true });
          }}>
            <option value="">{t('choose')}</option>
            {choices.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
        {selected && <section className="card card-body stack"><p>{selected.summary}</p>
          {gifts.length ? <fieldset><legend>{t('suggested')}</legend>
            {[{ label: t('custom'), url: '' }, ...gifts].map((option) => <label key={option.url} className="choice">
              <input type="radio" name="gift" checked={(gift?.url || '') === option.url}
                onChange={() => setParams({
                  appeal: selected.id, ...(option.url ? { gift: option.url } : {}),
                }, { replace: true })} />{option.label}
            </label>)}
          </fieldset> : <p className="meta">{t('custom')}</p>}
        </section>}
        <ExternalButton url={gift?.url || checkoutUrl(selected?.donateUrl)}>{t('checkout')}</ExternalButton>
      </> : <p className="notice">{t('emptyAppeals')}</p>}
    </FeedState>
  </div>;
}
