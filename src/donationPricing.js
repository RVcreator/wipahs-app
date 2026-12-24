import { fetchWebsitePage } from './siteContent.js';

export function parseDonationPricing(source, parse = (html) => new DOMParser().parseFromString(html, 'text/html')) {
  const document = parse(source);
  const forms = [...document.querySelectorAll('form.programme-form')];
  if (!forms.length) throw new Error('Donation form is unavailable');
  const plans = [];
  const ranges = {};
  const suggestions = [];
  let flexible = false;

  for (const form of forms) {
    const currency = form.querySelector('input[name="currency"]')?.getAttribute('value');
    const quantity = form.querySelector('input[data-unit-price]');
    const perCurrency = [...form.querySelectorAll('select[name="currency"] option[data-price]')];
    if (quantity || form.querySelector('input[name="quantity"]')) {
      const quantityField = quantity || form.querySelector('input[name="quantity"]');
      const maxQuantity = Number(quantityField.getAttribute('max')) || 1;
      for (const option of perCurrency) {
        const amount = Number(option.getAttribute('data-price'));
        const currency = option.value;
        if (!(amount > 0 && currency)) throw new Error('Invalid published price');
        plans.push({ label: 'Fixed amount', amount, currency, period: '', maxQuantity });
      }
    }
    const frequency = [...form.querySelectorAll('option[data-unit-price]')];
    const wells = [...form.querySelectorAll('select[name="amount"] option')];
    const fixed = frequency.length ? frequency : quantity ? [quantity] : wells;
    for (const item of fixed) {
      const amount = Number(item.getAttribute('data-unit-price') || item.getAttribute('value'));
      const period = item.getAttribute('data-period') || form.querySelector('output[data-period]')?.getAttribute('data-period') || '';
      const label = item.textContent.trim().split(' · ')[0] || (period.includes('month') ? 'Monthly' : 'Fixed amount');
      if (!(amount > 0 && currency)) throw new Error('Invalid published price');
      plans.push({ label, amount, currency, period: period.trim(), ...(quantity && !wells.length ? { maxQuantity: Number(quantity.getAttribute('max')) || 1 } : {}) });
    }
    for (const option of form.querySelectorAll('option[data-min][data-max]')) {
      const min = Number(option.getAttribute('data-min'));
      const max = Number(option.getAttribute('data-max'));
      if (min > 0 && max >= min) ranges[option.getAttribute('value')] = { min, max };
    }
    if (form.querySelector('input[name="amount"]:not([type="hidden"])') && !fixed.length && !perCurrency.length) flexible = true;
    for (const preset of form.querySelectorAll('.programme-presets[data-usd]')) {
      suggestions.push(...preset.getAttribute('data-usd').split(/[ ,]+/).map(Number).filter((amount) => amount > 0));
    }
  }
  if (!plans.length && !flexible) throw new Error('Donation pricing is unavailable');
  return { plans, ranges, flexible, suggestions };
}

export async function fetchDonationPricing(slug) {
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error('Invalid donation cause');
  const load = async (cause) => parseDonationPricing(await fetchWebsitePage('/donate/' + cause + '/'));
  if (slug !== 'sponsor-child') return load(slug);

  // The sponsorship appeal links to Sponsor a Child, and Orphans publishes both terms.
  const [child, orphan] = await Promise.all([load(slug), load('orphans')]);
  const annual = orphan.plans.find((plan) => plan.period === 'per year');
  return annual ? { ...child, plans: [...child.plans, annual] } : child;
}
