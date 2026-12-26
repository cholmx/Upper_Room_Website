// Notification bars at the top of the site. Every bar that is on, and inside its optional start and end days, is shown.
const off = (v) => v === false || v === 0 || v === '0' || v === 'false';
const day = (v) => (v ? String(v).slice(0, 10) : '');

export function activeAlerts(rows, today = new Date().toISOString().slice(0, 10)) {
  return (rows ?? [])
    .filter(r => r && String(r.message || '').trim() && !off(r.published))
    .filter(r => !day(r.publish_date) || day(r.publish_date) <= today)
    .filter(r => !day(r.end_date) || day(r.end_date) >= today)
    .sort((a, b) => (Number(a.sort_order_num) || 0) - (Number(b.sort_order_num) || 0) || (Number(a.id) || 0) - (Number(b.id) || 0));
}

// A visitor who closes a bar does not see it again unless its words change.
export const alertKey = (a) => `${a.id}:${a.message}`;
