import { describe, it, expect } from 'vitest';
import { cleanSummary, stripSummaryLabel, isPassage, messageHeadline, messageDescription, aboutMessage } from './messageSeo';

describe('summary labels', () => {
  it('removes the label an import leaves in front of a summary', () => {
    expect(stripSummaryLabel('Sermon Summary: Most of us know')).toBe('Most of us know');
    expect(stripSummaryLabel('Sermon Summary:This week, we began')).toBe('This week, we began');
    expect(cleanSummary('Summary\nA plain one.')).toBe('A plain one.');
    expect(cleanSummary('We are in week nine.')).toBe('We are in week nine.');
  });
});

describe('passages', () => {
  it('tells a Bible passage from a series label', () => {
    for (const p of ['Acts 2', 'Colossians 2:6-10', '1 Corinthians 13', 'Song of Solomon 2']) expect(isPassage(p)).toBe(true);
    for (const p of ['The Whole Story #9', '', 'Rooted', 'Christmas']) expect(isPassage(p)).toBe(false);
  });
});

describe('message title tags', () => {
  it('adds the passage or the series to a short title', () => {
    expect(messageHeadline({ title: 'What Are Tongues For?', scripture: 'Acts 2', series: 'Acts' })).toBe('What Are Tongues For? (Acts 2)');
    expect(messageHeadline({ title: 'Absorbed', scripture: 'The Whole Story #9', series: 'The Whole Story' })).toBe('Absorbed (The Whole Story)');
  });
  it('leaves a long title, or one that already says it, alone', () => {
    expect(messageHeadline({ title: 'Unstuck #4 - Fearless Moral Inventory', series: 'Unstuck' })).toBe('Unstuck #4 - Fearless Moral Inventory');
    expect(messageHeadline({ title: 'Rooted #1 - Identity', series: 'Rooted' })).toBe('Rooted #1 - Identity');
    expect(messageHeadline({ title: 'Easter' })).toBe('Easter');
  });
});

describe('message descriptions', () => {
  it('leads with the summary and stays short enough for search results', () => {
    const d = messageDescription({ title: 'T', speaker: 'Chris Holm', description: 'Sermon Summary: ' + 'Most of us know the feeling of being handed something big before we feel ready. '.repeat(4) }, 'Upper Room Fellowship');
    expect(d.startsWith('Most of us know')).toBe(true);
    expect(d.length).toBeLessThanOrEqual(160);
    expect(d).not.toMatch(/Sermon Summary/);
  });
  it('says who gave a message that has no summary', () => {
    expect(messageDescription({ title: 'Joy', speaker: 'Kate Holm', series: 'Acts' }, 'Upper Room Fellowship')).toBe('Joy, a message by Kate Holm in the Acts series at Upper Room Fellowship.');
  });
});

describe('the sentence about a message', () => {
  it('names the speaker, passage, series, date and topics', () => {
    const s = aboutMessage({ title: 'What Are Tongues For?', speaker: 'Chris Holm', scripture: 'Acts 2', series: 'Acts', date: '2026-09-27' }, { siteName: 'Upper Room Fellowship', categories: ['Spiritual Gifts', 'Holy Spirit', 'Prayer'] });
    expect(s).toBe('What Are Tongues For? is a message by Chris Holm on Acts 2, from the Acts series, given on September 27, 2026 at Upper Room Fellowship in Columbiana, Ohio. It touches on Spiritual Gifts, Holy Spirit and Prayer.');
  });
  it('does not say "the The" and keeps real quote marks', () => {
    expect(aboutMessage({ title: 'A', series: 'The Whole Story' }, { siteName: 'S' })).toContain('from The Whole Story series');
    expect(cleanSummary('We began the "ROOTED" series.')).toBe('We began the "ROOTED" series.');
  });
  it('copes with missing details', () => {
    expect(aboutMessage({ title: 'Joy' }, { siteName: 'Upper Room Fellowship' })).toBe('Joy is a message at Upper Room Fellowship in Columbiana, Ohio.');
  });
});

import { aboutSeries as _aboutSeries } from './messageSeo';
describe('aboutSeries', () => {
  it('describes count, dates, speakers and titles', () => {
    const t = _aboutSeries('Pursuit', [{ title: 'A', date: '2026-01-04', speaker: 'Chris' }, { title: 'B', date: '2026-02-01', speaker: 'Chris' }], { siteName: 'URF' });
    expect(t).toBe('The Pursuit series at URF in Columbiana, Ohio has 2 messages, given from January 2026 to February 2026, taught by Chris. The messages are A and B.');
  });
});

import { keyPointList } from './messageSeo';
describe('keyPointList', () => {
  it('reads dash and bullet lines', () => {
    expect(keyPointList('- One thing\n\n* Two things\n3. Three')).toEqual(['One thing', 'Two things', 'Three']);
    expect(keyPointList('')).toEqual([]);
  });
});
