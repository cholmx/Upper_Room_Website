import { describe, it, expect } from 'vitest';
import { activeAlerts, alertKey } from './alerts';

describe('activeAlerts', () => {
  const today = '2026-12-25';
  it('keeps bars that are on and inside their days, in order', () => {
    const rows = [
      { id: 3, message: 'C', published: 1, sort_order_num: 2 },
      { id: 1, message: 'A', published: 1, sort_order_num: 0 },
      { id: 2, message: 'B', published: 0 },
      { id: 4, message: 'D', published: 1, publish_date: '2026-12-30' },
      { id: 5, message: 'E', published: 1, end_date: '2026-12-24' },
      { id: 6, message: '  ', published: 1 },
      { id: 7, message: 'G', published: 1, publish_date: '2026-12-25', end_date: '2026-12-25' },
    ];
    expect(activeAlerts(rows, today).map(r => r.id)).toEqual([1, 7, 3]);
  });
  it('handles no rows', () => {
    expect(activeAlerts(null, today)).toEqual([]);
  });
  it('makes a key that changes with the words', () => {
    expect(alertKey({ id: 1, message: 'a' })).not.toBe(alertKey({ id: 1, message: 'b' }));
  });
});
