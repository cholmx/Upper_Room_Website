import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import usePageMeta from '../hooks/usePageMeta';
import useNoIndex from '../hooks/useNoIndex';
import useFetch from '../hooks/useFetch';
import { Section, PageHeader } from '../components/ui';
import { SEO, SEO_ROUTES } from '../content/seo';
import { VISIT_FAQ, DISCIPLESHIP_FAQ, SOZO_FAQ } from '../content/faqs';
import { searchSite } from '../lib/siteSearch';
import { isLive, messagePath, formatDate } from '../utils';
import { upcoming } from '../lib/events';

const field = 'w-full min-h-[48px] px-4 py-2 bg-white rounded-xl border border-[#1C2A2B]/25 focus:outline-none focus:ring-2 focus:ring-[#1C2A2B]';

export default function Search() {
  usePageMeta('Search', 'Search messages, events, pages and visitor questions at Upper Room Fellowship.');
  useNoIndex();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const sermons = useFetch('read/sermons?sort=date:desc');
  const events = useFetch('read/urf_events_church?sort=event_date:asc');
  const posts = useFetch('read/posts?sort=created_at:desc');
  const loading = sermons.loading || events.loading || posts.loading;

  const source = useMemo(() => ({
    messages: (sermons.data || []).filter(m => isLive(m)).map(m => ({ ...m, to: messagePath(m), date: m.date ? formatDate(m.date) : '' })),
    events: upcoming(events.data || []).map(({ ev, date }) => ({ ...ev, when: date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) })),
    posts: (posts.data || []).filter(p => isLive(p)).map(p => ({ ...p, to: `/blog/${p.id}` })),
    pages: Object.entries(SEO_ROUTES).filter(([key]) => SEO[key]).map(([key, to]) => ({ title: SEO[key][0].split('|')[0].trim(), description: SEO[key][1], to })),
    faqs: [...VISIT_FAQ, ...DISCIPLESHIP_FAQ, ...SOZO_FAQ],
  }), [sermons.data, events.data, posts.data]);
  const groups = useMemo(() => searchSite(q, source), [q, source]);

  return (
    <>
      <PageHeader kicker="Search" title="Search" intro="Look for a message, an event, a page or an answer to a visitor question." compact />
      <Section tone="white">
        <form role="search" aria-label="Search the site" onSubmit={(e) => e.preventDefault()} className="max-w-2xl">
          <label htmlFor="site-q" className="block text-sm font-semibold mb-1">What are you looking for?</label>
          <input id="site-q" type="search" autoFocus value={q} onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })} className={field} />
        </form>
        <div className="mt-8 max-w-3xl" aria-live="polite">
          {!q.trim() ? (
            <p className="text-black">Try a word such as baptism, kids, giving or a Bible book.</p>
          ) : loading ? (
            <p className="text-black">Searching.</p>
          ) : groups.length === 0 ? (
            <p className="text-black">Nothing matches "{q}". Try fewer words, or <Link to="/contact" className="underline underline-offset-4 font-semibold">ask us</Link>.</p>
          ) : groups.map(g => (
            <section key={g.label} className="mb-10" aria-labelledby={`g-${g.label.replace(/\W+/g, '-')}`}>
              <h2 id={`g-${g.label.replace(/\W+/g, '-')}`} className="text-2xl md:text-3xl mb-3">{g.label} <span className="text-base font-normal text-black">({g.total})</span></h2>
              <ul className="space-y-3">
                {g.items.map(it => (
                  <li key={`${it.to}-${it.title}`}>
                    <Link to={it.to} className="block fcard !p-4"><span className="block text-lg font-display font-bold">{it.title}</span>{it.note && <span className="block text-sm text-black">{it.note}</span>}</Link>
                  </li>
                ))}
              </ul>
              {g.total > g.items.length && g.label === 'Messages' && <p className="mt-3"><Link to={`/messages?q=${encodeURIComponent(q)}`} className="underline underline-offset-4 font-semibold">See all {g.total} matching messages</Link></p>}
            </section>
          ))}
        </div>
      </Section>
    </>
  );
}
