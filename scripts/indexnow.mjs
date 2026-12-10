// Tells Bing and the other IndexNow search engines which pages are new or changed, so they look right away
// instead of waiting for their next crawl. Runs after a build. It never fails the build.
// Only pages in the sitemap dated within the last 3 days are sent. Turn it off with URF_INDEXNOW=0.
import { readFile } from 'node:fs/promises';
import { SITE_URL } from './lib.mjs';

const KEY = '19ec02b6e5a00ae0d7084242f1408377';
if (process.env.URF_INDEXNOW === '0' || /mock\.test/.test(process.env.VITE_SUPABASE_URL || '') || /localhost|127\.0\.0\.1/.test(SITE_URL)) {
  console.log('[indexnow] skipped');
  process.exit(0);
}
try {
  const xml = await readFile('dist/sitemap.xml', 'utf8');
  const cutoff = Date.now() - 3 * 86400000;
  const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)]
    .filter(m => !m[2] || Date.parse(m[2]) >= cutoff).map(m => m[1]).slice(0, 10000);
  if (!urlList.length) process.exit(0);
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITE_URL).host, key: KEY, keyLocation: `${SITE_URL}/${KEY}.txt`, urlList }),
    signal: AbortSignal.timeout(15000),
  });
  console.log(`[indexnow] sent ${urlList.length} urls, answer ${res.status}`);
} catch (e) {
  console.warn('[indexnow] not sent:', e.message);
}
