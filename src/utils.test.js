import { describe, it, expect } from 'vitest';
import { ytId, ytEmbed, slugify, isLive, expandEvents, buildIcs, imgUrl, formatDate, newSinceBuild } from './utils';

describe('youtube helpers', () => {
  it('extracts ids from watch, short, and embed links', () => {
    expect(ytId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10')).toBe('dQw4w9WgXcQ');
    expect(ytId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(ytId('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });
  it('returns null for junk', () => {
    expect(ytId('')).toBeNull();
    expect(ytId('https://example.com')).toBeNull();
    expect(ytEmbed('nope')).toBeNull();
  });
  it('builds an embed url', () => {
    expect(ytEmbed('https://youtu.be/dQw4w9WgXcQ')).toBe('https://www.youtube.com/embed/dQw4w9WgXcQ');
  });
});

describe('slugify', () => {
  it('lowercases and hyphenates', () => {
    expect(slugify('  Our Beliefs & Values! ')).toBe('our-beliefs-values');
  });
  it('falls back to "page"', () => {
    expect(slugify('')).toBe('page');
  });
});

describe('formatDate', () => {
  it('formats ISO dates in uppercase', () => {
    expect(formatDate('2025-03-09')).toMatch(/MAR 9, 2025/);
  });
});

describe('isLive', () => {
  const today = '2025-06-01';
  it('treats rows without publish fields as live', () => {
    expect(isLive({ title: 'old row' }, today)).toBe(true);
  });
  it('hides drafts in every stored shape', () => {
    for (const v of [false, 0, '0', 'false']) expect(isLive({ published: v }, today)).toBe(false);
  });
  it('hides future-dated items and shows past or same-day items', () => {
    expect(isLive({ published: 1, publish_date: '2025-06-02' }, today)).toBe(false);
    expect(isLive({ published: 1, publish_date: '2025-06-01' }, today)).toBe(true);
    expect(isLive({ published: 1, publish_date: '2025-05-01' }, today)).toBe(true);
  });
  it('rejects missing items', () => {
    expect(isLive(null, today)).toBe(false);
  });
});

describe('expandEvents', () => {
  const from = '2025-06-01';
  it('drops past one-off events and keeps upcoming ones', () => {
    const out = expandEvents([
      { id: 1, date: '2025-05-01', recurrence: 'none' },
      { id: 2, date: '2025-06-10' },
    ], from, 60);
    expect(out.map(e => e.id)).toEqual([2]);
  });
  it('expands weekly events inside the horizon', () => {
    const out = expandEvents([{ id: 1, date: '2025-05-25', recurrence: 'weekly' }], from, 20);
    expect(out.map(e => e.occurrence_date)).toEqual(['2025-06-01', '2025-06-08', '2025-06-15']);
  });
  it('expands biweekly and monthly events', () => {
    expect(expandEvents([{ id: 1, date: '2025-06-01', recurrence: 'biweekly' }], from, 30).map(e => e.occurrence_date))
      .toEqual(['2025-06-01', '2025-06-15', '2025-06-29']);
    expect(expandEvents([{ id: 1, date: '2025-05-15', recurrence: 'monthly' }], from, 60).map(e => e.occurrence_date))
      .toEqual(['2025-06-15', '2025-07-15']);
  });
  it('sorts across events and skips events without a date', () => {
    const out = expandEvents([{ id: 1, date: '2025-06-20' }, { id: 2, date: '2025-06-05' }, { id: 3 }], from, 60);
    expect(out.map(e => e.id)).toEqual([2, 1]);
  });
});

describe('buildIcs', () => {
  it('creates an all-day event and escapes text', () => {
    const ics = buildIcs({ id: 5, title: 'Pot Luck, Games; Fun', occurrence_date: '2025-06-08', location: 'Fellowship Hall', time: '6 PM' });
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('DTSTART;VALUE=DATE:20250608');
    expect(ics).toContain('DTEND;VALUE=DATE:20250609');
    expect(ics).toContain('SUMMARY:Pot Luck\\, Games\\; Fun');
    expect(ics).not.toContain('RRULE');
  });
  it('adds a recurrence rule', () => {
    expect(buildIcs({ id: 1, title: 'x', date: '2025-06-08', recurrence: 'biweekly' })).toContain('RRULE:FREQ=WEEKLY;INTERVAL=2');
  });
  it('returns nothing without a date', () => {
    expect(buildIcs({ title: 'x' })).toBe('');
  });
});

describe('imgUrl', () => {
  it('resizes unsplash images to webp', () => {
    const out = imgUrl('https://images.unsplash.com/photo-1?auto=format&w=2000', 800);
    expect(out).toContain('w=800');
    expect(out).toContain('fm=webp');
  });
  it('leaves other hosts alone', () => {
    expect(imgUrl('https://example.com/a.jpg', 800)).toBe('https://example.com/a.jpg');
  });
});

import { mergeSectionOrder, HOME_SECTION_DEFAULTS } from './utils';

describe('mergeSectionOrder', () => {
  it('uses the default order when nothing is saved', () => {
    expect(mergeSectionOrder([])).toEqual(HOME_SECTION_DEFAULTS);
  });
  it('keeps a saved order exactly when it is complete', () => {
    const saved = [...HOME_SECTION_DEFAULTS].reverse();
    expect(mergeSectionOrder(saved)).toEqual(saved);
  });
  it('slots a section added later at its default position', () => {
    const saved = HOME_SECTION_DEFAULTS.filter(k => k !== 'nextsteps');
    const out = mergeSectionOrder(saved);
    expect(out.indexOf('nextsteps')).toBe(out.indexOf('latestposts') - 1);
    expect(out).toHaveLength(HOME_SECTION_DEFAULTS.length);
  });
  it('ignores retired or unknown keys and never duplicates', () => {
    const out = mergeSectionOrder(['quicklinks', 'story', 'story', 'campaign']);
    expect(out).not.toContain('quicklinks');
    expect(new Set(out).size).toBe(out.length);
    expect(out.indexOf('story')).toBeLessThan(out.indexOf('campaign'));
  });
  it('puts a new section last when every later default is missing too', () => {
    expect(mergeSectionOrder(['story']).at(0)).toBe('campaign');
  });
});

import { messagePath, parseMessageId, seriesPath, scriptureBook, groupSeries, dateRangeLabel, newestFirst, isRecent } from './utils';

describe('message urls', () => {
  it('builds and parses readable message paths', () => {
    expect(messagePath({ id: 12, title: 'The Upper Room!' })).toBe('/messages/12-the-upper-room');
    expect(parseMessageId('12-the-upper-room')).toBe('12');
    expect(parseMessageId('abc')).toBeNull();
    expect(seriesPath('Hope & Home')).toBe('/messages/series/hope-home');
  });
});

describe('scriptureBook', () => {
  it('finds the book name', () => {
    expect(scriptureBook('John 3:16-21')).toBe('John');
    expect(scriptureBook('1 John 2:1-6')).toBe('1 John');
    expect(scriptureBook('Song of Solomon 2:1')).toBe('Song of Solomon');
    expect(scriptureBook('Psalm 23')).toBe('Psalm');
    expect(scriptureBook('')).toBe('');
  });
});

describe('groupSeries', () => {
  const rows = [
    { series: 'Hope', date: '2025-02-02', title: 'a' },
    { series: 'Hope', date: '2025-03-02', title: 'b', series_image_url: 'https://img.example.org/h.jpg' },
    { series: 'Home', date: '2025-05-04', title: 'c' },
    { title: 'no series' },
  ];
  it('counts messages, keeps the date range, and finds a cover', () => {
    const out = groupSeries(rows);
    expect(out.map(s => s.name)).toEqual(['Home', 'Hope']);
    const hope = out.find(s => s.name === 'Hope');
    expect(hope).toMatchObject({ count: 2, first: '2025-02-02', last: '2025-03-02', image: 'https://img.example.org/h.jpg', slug: 'hope' });
  });
  it('formats ranges', () => {
    expect(dateRangeLabel('2025-02-02', '2025-03-02')).toBe('Feb 2025 to Mar 2025');
    expect(dateRangeLabel('2025-02-02', '2025-02-20')).toBe('Feb 2025');
    expect(dateRangeLabel(null)).toBe('');
  });
});

describe('newestFirst', () => {
  it('orders by date, newest first, with undated messages last', () => {
    const out = newestFirst([
      { id: 1, date: '2026-01-04' },
      { id: 2, date: null },
      { id: 3, date: '2026-03-01' },
      { id: 4, date: '2025-12-28' },
    ]);
    expect(out.map(m => m.id)).toEqual([3, 1, 4, 2]);
  });
  it('puts the newest upload first when dates match', () => {
    const out = newestFirst([
      { id: 1, date: '2026-03-01', created_at: '2026-03-02T10:00:00Z' },
      { id: 2, date: '2026-03-01', created_at: '2026-03-03T10:00:00Z' },
    ]);
    expect(out.map(m => m.id)).toEqual([2, 1]);
  });
  it('handles no data', () => {
    expect(newestFirst(null)).toEqual([]);
  });
});

describe('isRecent', () => {
  const now = new Date('2026-11-08T15:00:00');
  it('marks the last week as recent', () => {
    expect(isRecent('2026-11-08', 7, now)).toBe(true);
    expect(isRecent('2026-11-02', 7, now)).toBe(true);
  });
  it('does not mark older or missing dates', () => {
    expect(isRecent('2026-10-20', 7, now)).toBe(false);
    expect(isRecent('', 7, now)).toBe(false);
  });
});

describe('uploadDateTime', () => {
  it('gives the day a time and the Ohio offset, which changes with daylight time', async () => {
    const { uploadDateTime } = await import('./utils');
    expect(uploadDateTime({ date: '2026-11-22' })).toBe('2026-11-22T10:30:00-05:00');
    expect(uploadDateTime({ date: '2026-07-12' })).toBe('2026-07-12T10:30:00-04:00');
  });
  it('falls back to when the message was created, and to nothing', async () => {
    const { uploadDateTime } = await import('./utils');
    expect(uploadDateTime({ date: '', created_at: '2026-11-20T15:00:00+00:00' })).toBe('2026-11-20T15:00:00.000Z');
    expect(uploadDateTime({ date: '2026-02-31' })).toBeUndefined();
    expect(uploadDateTime({})).toBeUndefined();
    expect(uploadDateTime(null)).toBeUndefined();
  });
});

describe('pagePath', () => {
  it('puts the slash the host adds on page addresses, and leaves the home page and files alone', async () => {
    const { pagePath } = await import('./utils');
    expect(pagePath('/messages')).toBe('/messages/');
    expect(pagePath('/messages/150-sharing-the-good-news')).toBe('/messages/150-sharing-the-good-news/');
    expect(pagePath('/')).toBe('/');
    expect(pagePath('/messages/')).toBe('/messages/');
    expect(pagePath('/sitemap.xml')).toBe('/sitemap.xml');
    expect(pagePath('/og-default.png')).toBe('/og-default.png');
    expect(pagePath('/faq#what-should-i-wear')).toBe('/faq#what-should-i-wear');
  });
});

describe('newSinceBuild', () => {
  const built = '2026-12-09T12:00:00Z';
  it('lists live messages added after the build', () => {
    const list = [{ id: 1, created_at: '2026-12-09T10:00:00Z', published: 1 }, { id: 2, created_at: '2026-12-10T10:00:00Z', published: 1 }, { id: 3, created_at: '2026-12-10T10:00:00Z', published: 0 }];
    expect(newSinceBuild(list, built).map(m => m.id)).toEqual([2]);
  });
  it('is empty without a build time', () => {
    expect(newSinceBuild([{ id: 1, created_at: '2026-12-10T10:00:00Z' }], '')).toEqual([]);
  });
});
