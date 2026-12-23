// Plain checks behind the admin Overview screen.
const DAY = 86400000;
const blank = (v) => !String(v ?? '').trim();

// Which recent messages are missing something, and how old the newest one is.
export function messageChecks(messages, now = new Date()) {
  const live = (messages || []).filter(m => m && m.published !== 0 && m.published !== false && m.published !== '0');
  const today = now.toISOString().slice(0, 10);
  const shown = live.filter(m => !m.publish_date || String(m.publish_date).slice(0, 10) <= today);
  const byDate = [...shown].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const latest = byDate[0] || null;
  const days = latest && latest.date ? Math.floor((now - new Date(`${String(latest.date).slice(0, 10)}T12:00:00`)) / DAY) : null;
  const recent = byDate.slice(0, 12);
  return {
    latest,
    daysSince: days,
    scheduled: live.length - shown.length,
    noSummary: recent.filter(m => blank(m.description)),
    noKeyPoints: recent.filter(m => blank(m.key_points)),
    noVideo: recent.filter(m => blank(m.video_url) && blank(m.yt)),
  };
}

// How many of the site's photo spots have a photo. Page banners are optional and left out.
export function photoProgress(rows, slots) {
  const have = new Set((rows || []).filter(r => !blank(r.image_url)).map(r => r.slot_key));
  const needed = (slots || []).filter(s => s.kind !== 'banner');
  const missing = needed.filter(s => !have.has(s.key));
  return { total: needed.length, done: needed.length - missing.length, missing };
}

export function plural(n, one, many) {
  return `${n} ${n === 1 ? one : many}`;
}
