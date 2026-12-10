// Video chapters: one per line as "0:00 Welcome" or "1:02:30 Closing prayer". They come from the YouTube description when a
// message is imported, can be edited on the message, and become links that jump the video to that moment.

// A line that starts with a time, such as "12:40 - The turning point", "(0:00) Welcome" or "- 1:02:30 Prayer".
const LINE = /^\s*(?:[-*\u2022]\s*)?\(?((?:\d{1,2}:)?\d{1,2}:\d{2})\)?\s*(?:[-:\u2013\u2014]\s*)?(.*\S)\s*$/;

export const toSeconds = (stamp) => String(stamp).split(':').reduce((sum, part) => sum * 60 + Number(part), 0);

export function formatStamp(seconds) {
  const s = Math.max(0, Math.floor(Number(seconds) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

// The chapters in a block of text, in time order. Lines that are not chapters are ignored.
export function parseChapters(text) {
  const out = [];
  for (const line of String(text || '').replace(/\r/g, '').split('\n')) {
    const m = LINE.exec(line);
    if (!m || !m[2]) continue;
    const start = toSeconds(m[1]);
    if (out.length && start <= out[out.length - 1].start) continue;
    out.push({ start, title: m[2].replace(/\s+/g, ' ').trim().slice(0, 90) });
  }
  return out;
}

// A YouTube description lists chapters only when the first one starts at 0:00 and there are at least three.
export function chaptersFromDescription(raw) {
  const list = parseChapters(raw);
  if (list.length < 3 || list[0].start !== 0) return '';
  return list.map(c => `${formatStamp(c.start)} ${c.title}`).join('\n');
}

// The description without its chapter lines, so the summary does not repeat them.
export function stripChapterLines(raw) {
  if (!chaptersFromDescription(raw)) return String(raw || '');
  return String(raw || '').replace(/\r/g, '').split('\n').filter(l => !LINE.test(l) || !LINE.exec(l)[2]).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

// Clips for the video's structured data. Each ends where the next begins, and the last ends at the video's length when known.
export function chapterClips(chapters, videoUrl, durationSeconds) {
  return chapters.map((c, i) => {
    const end = i < chapters.length - 1 ? chapters[i + 1].start : durationSeconds;
    return {
      '@type': 'Clip',
      name: c.title,
      startOffset: c.start,
      ...(end && end > c.start ? { endOffset: end } : {}),
      url: `${videoUrl}${videoUrl.includes('?') ? '&' : '?'}t=${c.start}s`,
    };
  });
}
