import { useSyncExternalStore } from 'react';
import { asset } from './content.js';
import { fetchWebsiteFeed } from './siteContent.js';

const customUrls = {
  appeals: import.meta.env.VITE_APPEALS_FEED_URL,
  news: import.meta.env.VITE_NEWS_FEED_URL,
};

async function readJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error('Feed request failed');
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error('Expected a feed array');
  return rows.filter((item) => item && item.id != null);
}

function createFeed(name) {
  let snapshot = { items: [], busy: true, error: false };
  let hasContent = false;
  let pending;
  const listeners = new Set();

  function update(fields) {
    snapshot = { ...snapshot, ...fields };
    for (const listener of listeners) listener();
  }

  async function runRefresh() {
    update({ busy: true, error: false });
    if (!hasContent) {
      try {
        const items = await readJson(asset(name + '.json'));
        hasContent = true;
        update({ items });
      } catch {
        // Try the live feed even if the bundled copy is unavailable.
      }
    }
    try {
      const custom = customUrls[name];
      const items = custom ? await readJson(custom, { signal: AbortSignal.timeout(8000) }) : await fetchWebsiteFeed(name);
      hasContent = true;
      update({ items, busy: false, error: false });
    } catch {
      update({ busy: false, error: !hasContent });
    }
  }

  function refresh() {
    pending ||= runRefresh().finally(() => { pending = undefined; });
    return pending;
  }

  return {
    refresh,
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

const feeds = Object.fromEntries(['appeals', 'news', 'impact', 'programme'].map((name) => [name, createFeed(name)]));

export function refreshFeeds() {
  return Promise.all(Object.values(feeds).map((feed) => feed.refresh()));
}

export default function useFeed(name) {
  const { subscribe, getSnapshot, refresh } = feeds[name];
  return { ...useSyncExternalStore(subscribe, getSnapshot), refresh };
}
