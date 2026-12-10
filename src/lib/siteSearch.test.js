import { describe, it, expect } from 'vitest';
import { searchSite } from './siteSearch';

const source = {
  messages: [{ title: 'Baptism and New Life', speaker: 'Chris', description: 'Going under the water.', to: '/messages/1-baptism' }, { title: 'Acts 2', description: 'The Spirit arrives.', to: '/messages/2-acts' }],
  events: [{ title: 'Childcare night', location: 'Room 4', when: 'Wednesday' }],
  pages: [{ title: 'New Here?', description: 'What to expect on a Sunday, kids check-in and baptism classes.', to: '/plan-your-visit' }],
  faqs: [['Do you offer baptism?', 'Yes, ask a pastor.']],
};
describe('searchSite', () => {
  it('finds items in several groups and ranks title matches first', () => {
    const out = searchSite('baptism', source);
    expect(out.map(g => g.label)).toEqual(['Messages', 'Pages', 'Visitor questions']);
    expect(out[0].items[0].to).toBe('/messages/1-baptism');
  });
  it('needs every word', () => {
    expect(searchSite('baptism kids', source).map(g => g.label)).toEqual(['Pages']);
    expect(searchSite('zzz', source)).toEqual([]);
  });
  it('is empty for an empty query', () => { expect(searchSite('  ', source)).toEqual([]); });
});
