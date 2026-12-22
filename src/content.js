import { Capacitor } from '@capacitor/core';
import { AppLauncher } from '@capacitor/app-launcher';
import { fetchWebsiteFeed } from './siteContent.js';

export const site = 'https://wipahs.co.tz';
export const asset = (path) => import.meta.env.BASE_URL + path;
export const version = import.meta.env.VITE_APP_VERSION || '0.0.0';

const en = {
  home: 'Home', appeals: 'Appeals', news: 'News', donate: 'Donate', more: 'More',
  tagline: 'Water, schooling and healthcare for families in Tanzania', welcome: 'Welcome to WIPAHS',
  welcomeText: 'Find a cause close to your heart and see what your giving makes possible.',
  start: 'Get started', loading: 'Loading content', refresh: 'Refresh',
  refreshing: 'Refreshing…', release: 'Release to refresh', retry: 'Try again',
  offline: 'Showing previously loaded content. We couldn’t connect.',
  error: 'We couldn’t load this content.', linkError: 'We couldn’t open the link. Please try again.',
  emptyAppeals: 'There are no appeals to show yet.', emptyNews: 'There are no news stories to show yet.',
  featured: 'Featured appeal', latest: 'Latest news', impact: 'Our impact', all: 'All',
  giftHelps: 'How your gift helps', giveBody: 'Support education, healthcare, clean water and livelihoods in Tanzania.',
  programmes: 'Explore programmes', missing: 'This page is unavailable.',
  progress: 'Fundraising progress', suggested: 'Suggested gifts', custom: 'Choose an amount at checkout',
  choose: 'Choose an appeal', checkout: 'Continue to website checkout',
  handoff: 'Complete your donation on the WIPAHS website.', about: 'About WIPAHS',
  contact: 'Contact and policies', privacy: 'Privacy policy', website: 'WIPAHS website',
  social: 'Follow WIPAHS', version: 'App version', navigation: 'Main navigation',
};
export const t = (key) => en[key] ?? key;

const endpoints = {
  appeals: import.meta.env.VITE_APPEALS_FEED_URL || asset('appeals.json'),
  news: import.meta.env.VITE_NEWS_FEED_URL || asset('news.json'),
  impact: asset('impact.json'),
  programme: asset('programme.json'),
};
const cache = new Map();
const pending = new Map();

export function cachedFeed(name) {
  return cache.get(name);
}

export function loadFeed(name) {
  if (pending.has(name)) return pending.get(name);
  const request = (async () => {
    const custom = name === 'appeals' ? import.meta.env.VITE_APPEALS_FEED_URL :
      name === 'news' ? import.meta.env.VITE_NEWS_FEED_URL : '';
    if (!custom) {
      try {
        const entries = await fetchWebsiteFeed(name);
        cache.set(name, entries);
        return entries;
      } catch (error) {
        if (cache.has(name)) throw error;
      }
    }
    const response = await fetch(endpoints[name], {
      cache: 'no-cache',
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error('Feed request failed');
    const items = await response.json();
    if (!Array.isArray(items)) throw new Error('Expected a feed array');
    const entries = items.filter((item) => item && item.id != null);
    cache.set(name, entries);
    return entries;
  })().finally(() => pending.delete(name));
  pending.set(name, request);
  return request;
}

export function checkoutUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value, site);
    return url.protocol === 'https:' && !url.port && !url.username && !url.password &&
      /^(www\.)?wipahs\.(co\.tz|org)$/.test(url.hostname) ? url.href : '';
  } catch {
    return '';
  }
}

export function giftsFor(item) {
  return Array.isArray(item?.suggestedGifts)
    ? item.suggestedGifts.flatMap((gift) => {
        const url = checkoutUrl(gift?.checkoutUrl);
        return url && gift.label ? [{ label: gift.label, url }] : [];
      })
    : [];
}

export async function openExternal(url) {
  if (Capacitor.isNativePlatform()) {
    const { completed } = await AppLauncher.openUrl({ url });
    if (!completed) throw new Error('The device could not open the link');
  } else {
    window.location.assign(url);
  }
}

export function entryPath(feed, item) {
  return '/' + feed + '/' + encodeURIComponent(item.id);
}

export function formatDate(value) {
  const date = value && new Date(value);
  return date && Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat('en-TZ', { dateStyle: 'medium', timeZone: 'UTC' }).format(date)
    : '';
}
