import { slugify } from '../utils';

// The message after the one a visitor last watched in a series, or null when they finished it or nothing is remembered.
// `messages` is newest first. `lastId` is the id remembered for the series.
export function nextInSeries(messages, slug, lastId) {
  if (!slug || lastId === null || lastId === undefined || lastId === '') return null;
  const chrono = (messages || []).filter(m => m.series && slugify(m.series) === slug).reverse();
  const at = chrono.findIndex(m => String(m.id) === String(lastId));
  return at >= 0 && at < chrono.length - 1 ? chrono[at + 1] : null;
}

// Reads what the message page remembered: the series last watched and where the visitor was in it.
export function continueFromStorage(messages, storage) {
  try {
    const slug = storage.getItem('urf-last-series');
    if (!slug) return null;
    return nextInSeries(messages, slug, storage.getItem(`urf-series-${slug}`));
  } catch {
    return null;
  }
}
