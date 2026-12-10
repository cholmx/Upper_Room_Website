import { describe, it, expect } from 'vitest';
import { nextInSeries, continueFromStorage } from './continueSeries';

const list = [
  { id: 3, series: 'Acts', title: 'C' },
  { id: 2, series: 'Acts', title: 'B' },
  { id: 1, series: 'Acts', title: 'A' },
  { id: 9, series: 'Other', title: 'Z' },
];
describe('nextInSeries', () => {
  it('returns the following message', () => { expect(nextInSeries(list, 'acts', '1').id).toBe(2); });
  it('is null at the end or when nothing is remembered', () => {
    expect(nextInSeries(list, 'acts', '3')).toBeNull();
    expect(nextInSeries(list, 'acts', null)).toBeNull();
    expect(nextInSeries(list, 'acts', '404')).toBeNull();
  });
  it('reads the remembered series from storage', () => {
    const store = { 'urf-last-series': 'acts', 'urf-series-acts': '2' };
    expect(continueFromStorage(list, { getItem: k => store[k] ?? null }).id).toBe(3);
    expect(continueFromStorage(list, { getItem: () => { throw new Error('off'); } })).toBeNull();
  });
});
