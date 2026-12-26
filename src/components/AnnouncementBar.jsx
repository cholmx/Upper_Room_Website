import React, { useEffect, useMemo, useState } from 'react';
import useFetch from '../hooks/useFetch';
import { activeAlerts, alertKey } from '../lib/alerts';
import { safeUrl } from '../utils';
import SafeIcon from '../common/SafeIcon';
import { FiX, FiChevronDown } from 'react-icons/fi';
import RichText from './RichText';

const KEY = 'urf_alerts_dismissed';

function readDismissed() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}

// Bright yellow bars at the top of every page. Staff manage them in the admin (Site, Notification Bars).
export default function AnnouncementBar() {
  const { data } = useFetch('read/site_alerts_church?sort=sort_order_num:asc');
  const [dismissed, setDismissed] = useState([]);
  const [openId, setOpenId] = useState(null);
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
            <div className="max-w-[1312px] mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-2">
              <span aria-hidden="true" className={`shrink-0 ${a.details ? 'w-20' : 'w-10'}`} />
              <p className="flex-grow text-center font-display font-bold text-[1.05rem] md:text-[1.25rem] leading-snug">
                {a.message}
                {href && <> <a href={href} className="underline underline-offset-4 font-bold">{a.link_label || 'Learn more'}</a></>}
              </p>
              {a.details && (
                <button type="button" onClick={() => setOpenId(id => (id === a.id ? null : a.id))} aria-expanded={openId === a.id} aria-controls={`alert-details-${a.id}`} aria-label={openId === a.id ? 'Show less' : 'Show more'} className="inline-flex items-center justify-center w-10 h-10 rounded hover:bg-[#1C2A2B]/10">
                  <SafeIcon icon={FiChevronDown} className={`text-xl transition-transform ${openId === a.id ? 'rotate-180' : ''}`} />
                </button>
              )}
              <button type="button" onClick={() => close(a)} aria-label="Dismiss notification" className="inline-flex items-center justify-center w-10 h-10 -mr-2 rounded hover:bg-[#1C2A2B]/10">
                <SafeIcon icon={FiX} />
              </button>
            </div>
            {a.details && openId === a.id && (
              <div id={`alert-details-${a.id}`} className="max-w-3xl mx-auto px-6 pb-6 pt-1 text-left">
                <RichText value={a.details} className="text-[1.05rem]" />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
