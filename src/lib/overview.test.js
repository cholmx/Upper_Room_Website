import { describe, it, expect } from 'vitest';
import { messageChecks, photoProgress, plural } from './overview';

const now = new Date('2026-12-23T12:00:00Z');

describe('messageChecks', () => {
  it('finds the newest live message and what is missing', () => {
    const r = messageChecks([
      { id: 1, title: 'Old', date: '2026-12-01', description: 'x', key_points: '- a', video_url: 'v' },
      { id: 2, title: 'New', date: '2026-12-20', description: '', key_points: '', video_url: '' },
      { id: 3, title: 'Later', date: '2027-01-05', publish_date: '2027-01-05' },
      { id: 4, title: 'Hidden', date: '2026-12-22', published: 0 },
    ], now);
    expect(r.latest.id).toBe(2);
    expect(r.daysSince).toBe(3);
    expect(r.scheduled).toBe(1);
    expect(r.noSummary.map(m => m.id)).toEqual([2]);
    expect(r.noKeyPoints.map(m => m.id)).toEqual([2]);
    expect(r.noVideo.map(m => m.id)).toEqual([2]);
  });
  it('handles no messages', () => {
    expect(messageChecks([], now).latest).toBeNull();
  });
});

describe('photoProgress', () => {
  it('counts filled spots and skips banners', () => {
    const slots = [{ key: 'a' }, { key: 'b' }, { key: 'banner-x', kind: 'banner' }];
    const r = photoProgress([{ slot_key: 'a', image_url: 'https://x' }, { slot_key: 'b', image_url: ' ' }], slots);
    expect(r).toMatchObject({ total: 2, done: 1 });
    expect(r.missing.map(s => s.key)).toEqual(['b']);
  });
});

describe('plural', () => {
  it('picks the word', () => {
    expect(plural(1, 'message', 'messages')).toBe('1 message');
    expect(plural(3, 'message', 'messages')).toBe('3 messages');
  });
});
