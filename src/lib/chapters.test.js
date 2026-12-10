import { describe, it, expect } from 'vitest';
import { parseChapters, chaptersFromDescription, stripChapterLines, formatStamp, chapterClips } from './chapters';

const DESC = 'Sermon Summary:\nA message about trust.\n\n0:00 Welcome\n3:15 - The story\n(12:40) The turning point\n1:02:30 Closing prayer\n\nURF WEBSITE:';
describe('chapters', () => {
  it('reads times with or without hours and punctuation', () => {
    expect(parseChapters(DESC).map(c => [c.start, c.title])).toEqual([[0, 'Welcome'], [195, 'The story'], [760, 'The turning point'], [3750, 'Closing prayer']]);
  });
  it('needs three chapters starting at 0:00', () => {
    expect(chaptersFromDescription(DESC)).toBe('0:00 Welcome\n3:15 The story\n12:40 The turning point\n1:02:30 Closing prayer');
    expect(chaptersFromDescription('1:00 Late\n2:00 Two\n3:00 Three')).toBe('');
    expect(chaptersFromDescription('0:00 One\n1:00 Two')).toBe('');
  });
  it('removes chapter lines from the summary', () => {
    expect(stripChapterLines(DESC)).toBe('Sermon Summary:\nA message about trust.\n\nURF WEBSITE:');
  });
  it('builds clips that end where the next one starts', () => {
    const clips = chapterClips(parseChapters(DESC), 'https://www.youtube.com/watch?v=abc', 4000);
    expect(clips[0]).toMatchObject({ startOffset: 0, endOffset: 195, url: 'https://www.youtube.com/watch?v=abc&t=0s' });
    expect(clips[3].endOffset).toBe(4000);
  });
  it('formats times', () => { expect(formatStamp(3750)).toBe('1:02:30'); expect(formatStamp(65)).toBe('1:05'); });
});
