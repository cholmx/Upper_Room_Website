import React, { useEffect, useMemo, useState } from 'react';
import useFetch from '../hooks/useFetch';
import { activeAlerts, alertKey } from '../lib/alerts';
import { safeUrl } from '../utils';
import SafeIcon from '../common/SafeIcon';
import { FiX } from 'react-icons/fi';

const KEY = 'urf_alerts_dismissed';

function readDismissed() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}

// Bright yellow bars at the top of every page. Staff manage them in the admin (Site, Notification Bars).
export default function AnnouncementBar() {
  const { data } = useFetch('read/site_alerts_church?sort=sort_order_num:asc');
  const [dismissed, setDismissed] = useState([]);
  useEffect(() => setDismissed(readDismissed()), []);
  const bars = useMemo(() => activeAlerts(data).filter(a => !dismissed.includes(alertKey(a))), [data, dismissed]);

  if (!bars.length) return null;

  const close = (a) => {
    const next = [...readDismissed(), alertKey(a)].slice(-30);
    setDismissed(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
  };

  return (
    <div role="region" aria-label="Notifications">
      {bars.map(a => {
        const href = a.link_url ? (/^\//.test(a.link_url) ? a.link_url : safeUrl(a.link_url)) : '';
        return (
          <div key={a.id} className="bg-[#F9AB55] text-[#1C2A2B]">
            <div className="max-w-[1312px] mx-auto px-9 md:px-14 py-2.5 flex items-center justify-between gap-4">
              <p className="flex-grow text-center sm:text-left font-display font-bold text-[0.9rem] leading-snug">
                {a.message}
                {href && <> <a href={href} className="underline underline-offset-4 font-bold">{a.link_label || 'Learn more'}</a></>}
              </p>
              <button type="button" onClick={() => close(a)} aria-label="Dismiss notification" className="inline-flex items-center justify-center w-10 h-10 -mr-2 rounded hover:bg-[#1C2A2B]/10">
                <SafeIcon icon={FiX} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
