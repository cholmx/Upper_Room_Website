import { plainText } from './markdown';

const words = (q) => String(q || '').toLowerCase().split(/[^a-z0-9']+/).filter(w => w.length > 1 || /\d/.test(w));
const flat = (v) => plainText(String(v ?? '')).toLowerCase();

// Every word must appear somewhere in the item. A word in the title counts most.
function score(tokens, title, rest) {
  const t = flat(title);
  const r = flat(rest);
  let total = 0;
  for (const w of tokens) {
    if (t.includes(w)) total += 5;
    else if (r.includes(w)) total += 1;
    else return 0;
  }
  return total + (tokens.length > 1 && t.includes(tokens.join(' ')) ? 5 : 0);
}

// Searches messages, events, blog posts, the main pages and the visitor questions. `source` holds the lists to search.
export function searchSite(query, { messages = [], events = [], posts = [], pages = [], faqs = [] } = {}, perGroup = 8) {
  const tokens = words(query);
  if (!tokens.length) return [];
  const rank = (items, make) => items
    .map(item => ({ ...make(item), n: 0 }))
    .map(x => ({ ...x, n: score(tokens, x.title, x.text) }))
    .filter(x => x.n > 0)
    .sort((a, b) => b.n - a.n);

  const groups = [
    ['Messages', rank(messages, m => ({ title: m.title, text: [m.speaker, m.series, m.scripture, m.topic, m.description].join(' '), to: m.to, note: [m.speaker, m.date].filter(Boolean).join(' | ') }))],
    ['Events', rank(events, e => ({ title: e.title, text: [e.location, e.summary, e.details, e.description].join(' '), to: '/events', note: e.when || '' }))],
    ['Pages', rank(pages, p => ({ title: p.title, text: p.description, to: p.to, note: '' }))],
    ['Visitor questions', rank(faqs, ([q, a]) => ({ title: q, text: a, to: '/faq', note: '' }))],
    ['Blog posts', rank(posts, p => ({ title: p.title, text: p.body, to: p.to, note: '' }))],
  ];
  return groups.filter(([, items]) => items.length).map(([label, items]) => ({ label, total: items.length, items: items.slice(0, perGroup) }));
}
