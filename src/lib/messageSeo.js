// The words search engines read for a message: its title tag, description and a plain sentence about it.
import { plainText } from './markdown';

// An imported summary often begins with the label "Sermon Summary:". The label is not part of the summary.
export const stripSummaryLabel = (text) => String(text || '').replace(/^\s*(?:sermon\s+)?summary\s*:?\s*/i, '');
// Markdown turns quote marks into entities such as &quot;. Search engines get the real characters.
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
export const cleanSummary = (text) => decode(plainText(stripSummaryLabel(text))).replace(/\s+/g, ' ').trim();

// "Acts 2" or "Colossians 2:6-10", as opposed to a series label such as "The Whole Story #9".
const PASSAGE = /^(?:[1-3]\s?)?(?:[A-Za-z]+\s){0,2}[A-Za-z]+\.?\s+\d+(?::\d+(?:[-\u2013]\d+)?)?(?:\s*[-\u2013]\s*\d+)?$/;
export const isPassage = (text) => PASSAGE.test(String(text || '').trim());

// The title with the passage or the series after it when that fits ("What Are Tongues For? (Acts 2)"), because a short title
// such as "Absorbed" says little on its own. The site name is added after it, and the whole title stays under 60 characters.
export function messageHeadline(message, room = 36) {
  const title = String(message.title || '').replace(/\s+/g, ' ').trim();
  const extra = isPassage(message.scripture) ? String(message.scripture).trim() : String(message.series || '').trim();
  if (!extra || title.toLowerCase().includes(extra.toLowerCase())) return title;
  const out = `${title} (${extra})`;
  return out.length <= room ? out : title;
}

// "the Acts series", but "The Whole Story series" without a second "the".
const theSeries = (name) => (/^the\s/i.test(name) ? name : `the ${name}`);

const cut = (text, max) => {
  if (text.length <= max) return text;
  const at = text.lastIndexOf(' ', max - 3);
  return `${text.slice(0, at > 60 ? at : max - 3).replace(/[\s,;:.]+$/, '')}...`;
};

// Leads with what the message is about. Without a summary it says who gave it and where.
export function messageDescription(message, siteName) {
  const summary = cleanSummary(message.description);
  const who = message.speaker ? ` by ${message.speaker}` : '';
  if (summary.length >= 60) return cut(summary, 158);
  const plain = `${message.title}, a message${who}${message.series ? ` in ${theSeries(message.series)} series` : ''} at ${siteName}.${summary ? ` ${summary}` : ''}`;
  return cut(plain, 158);
}

// A plain sentence or two that sits on the page, so the page itself says what it is.
export function aboutMessage(message, { siteName, place = 'Columbiana, Ohio', categories = [] } = {}) {
  const d = message.date ? new Date(`${String(message.date).slice(0, 10)}T12:00:00`) : null;
  const when = d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '';
  const title = String(message.title || '').replace(/\s+/g, ' ').trim();
  const parts = [`${title} is a message${message.speaker ? ` by ${message.speaker}` : ''}`];
  if (message.scripture && isPassage(message.scripture)) parts.push(` on ${message.scripture}`);
  if (message.series) parts.push(`, from ${theSeries(message.series)} series`);
  if (when) parts.push(`, given on ${when}`);
  parts.push(` at ${siteName} in ${place}.`);
  let text = parts.join('');
  const list = categories.slice(0, 4);
  if (list.length) text += ` It touches on ${list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}` : list[0]}.`;
  return text;
}

const joinList = (list) => (list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}` : list[0] || '');
const monthYear = (d) => (d ? new Date(`${String(d).slice(0, 10)}T12:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '');

// A plain paragraph for a series page: how many messages, when, who spoke and what the titles are.
export function aboutSeries(name, items, { siteName, place = 'Columbiana, Ohio' } = {}) {
  const list = (items || []).filter(Boolean);
  const dates = list.map(m => String(m.date || '').slice(0, 10)).filter(Boolean).sort();
  const first = monthYear(dates[0]);
  const last = monthYear(dates[dates.length - 1]);
  const speakers = [...new Set(list.map(m => String(m.speaker || '').trim()).filter(Boolean))].slice(0, 3);
  const label = theSeries(name).replace(/^the/, 'The');
  const count = `${list.length} ${list.length === 1 ? 'message' : 'messages'}`;
  let text = `${label} series at ${siteName} in ${place} has ${count}`;
  if (first) text += first === last ? `, given in ${first}` : `, given from ${first} to ${last}`;
  if (speakers.length) text += `, taught by ${joinList(speakers)}`;
  text += '.';
  const titles = list.slice(0, 5).map(m => String(m.title || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  if (titles.length) text += ` ${list.length > titles.length ? 'Messages include' : 'The messages are'} ${joinList(titles)}.`;
  return text;
}

export const seriesDescription = (name, items, siteName) => cut(aboutSeries(name, items, { siteName }), 158);

// The takeaway lines of a message: each line that starts with a dash or bullet.
export const keyPointList = (text) => String(text || '').replace(/\r/g, '').split('\n')
  .map(l => l.replace(/^\s*(?:[-*\u2022]|\d+[.)])\s+/, '').trim()).filter(Boolean);
