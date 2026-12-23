import React, { useMemo } from 'react';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../auth';
import { upcoming } from '../../lib/events';
import { newSinceBuild, newestFirst } from '../../utils';
import { PHOTO_SLOTS } from '../../content/photos';
import { PHOTOS_TABLE } from '../../photos';
import { ACTIVITY_TABLE } from '../../lib/activity';
import { messageChecks, photoProgress, plural } from '../../lib/overview';

const card = 'bg-white rounded-2xl border border-[#1C2A2B]/10 p-5 md:p-6';
const link = 'font-bold underline underline-offset-4 text-[#1C2A2B] hover:text-[#C65D3B]';

// One row in the "Needs attention" list. Rows with no problem show a quiet check instead.
function Row({ ok, title, detail, go, to, goLabel }) {
  return (
    <li className="flex flex-wrap items-start justify-between gap-3 py-3 border-b border-[#1C2A2B]/10 last:border-0">
      <div className="min-w-0 flex-1">
        <p className="font-bold">
          <span aria-hidden="true" className={`inline-block w-2.5 h-2.5 rounded-full mr-2 ${ok ? 'bg-[#5B8B75]' : 'bg-[#F9AB55]'}`} />
          {title}<span className="sr-only">{ok ? ' (all good)' : ' (needs attention)'}</span>
        </p>
        {detail && <p className="mt-1 text-sm text-black pl-[1.15rem]">{detail}</p>}
      </div>
      {!ok && to && <button type="button" onClick={() => go(to)} className="px-3 py-1.5 rounded-lg border border-[#1C2A2B]/20 text-sm font-bold bg-white hover:bg-[#1C2A2B]/5">{goLabel}</button>}
    </li>
  );
}

function Stat({ label, value, note }) {
  return (
    <div className={card}>
      <p className="text-sm font-bold text-black">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
      {note && <p className="text-sm text-black mt-1">{note}</p>}
    </div>
  );
}

const names = (list, n = 3) => list.slice(0, n).map(m => m.title).filter(Boolean).join(', ') + (list.length > n ? `, and ${list.length - n} more` : '');

export default function Overview({ go }) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const forms = useFetch('read/form_submissions_church?sort=id:desc&limit=500', { admin: true });
  const sermons = useFetch('read/sermons?sort=date:desc');
  const events = useFetch('read/urf_events_church?sort=event_date:asc');
  const photos = useFetch(`read/${PHOTOS_TABLE}`);
  const welcome = useFetch('read/welcome_contacts_church?sort=id:desc', { admin: true });
  const weekly = useFetch(isAdmin ? 'read/weekly_settings_church?id=1' : '', { admin: true });
  const people = useFetch(isAdmin ? 'read/weekly_subscribers_church?sort=id:desc' : '', { admin: true });
  const issues = useFetch(isAdmin ? 'read/weekly_issues_church?sort=id:desc&limit=1' : '', { admin: true });
  const activity = useFetch(isAdmin ? `read/${ACTIVITY_TABLE}?sort=id:desc&limit=6` : '', { admin: true });

  const builtAt = typeof __BUILD_TIME__ === 'undefined' ? '' : __BUILD_TIME__;
  const fresh = useMemo(() => newestFirst(newSinceBuild(sermons.data, builtAt)), [sermons.data, builtAt]);
  const checks = useMemo(() => messageChecks(sermons.data), [sermons.data]);
  const coming = useMemo(() => upcoming(events.data), [events.data]);
  const photo = useMemo(() => photoProgress(photos.data, PHOTO_SLOTS), [photos.data]);
  const ogMissing = photo.missing.some(s => s.key === 'og-image');

  const unhandled = (forms.data || []).filter(r => r.handled !== 1);
  const subs = (people.data || []).filter(r => r.status === 'active').length;
  const welcomeActive = (welcome.data || []).filter(c => c.status === 'active').length;
  const cfg = (weekly.data || [])[0];
  const lastIssue = (issues.data || [])[0];
  const stale = checks.daysSince != null && checks.daysSince > 8;

  return (
    <div className="space-y-8">
      <section aria-labelledby="ov-attention" className={card}>
        <h2 id="ov-attention" className="text-xl font-bold mb-1">Needs attention</h2>
        <ul>
          <Row ok={!unhandled.length} title={unhandled.length ? `${plural(unhandled.length, 'form submission', 'form submissions')} not handled yet` : 'Every form submission is handled'} detail={unhandled.length ? 'Someone is waiting to hear back.' : ''} go={go} to="forms" goLabel="Open the inbox" />
          {isAdmin && <Row ok={!fresh.length} title={fresh.length ? `Publish the site so search engines see ${plural(fresh.length, 'new message', 'new messages')}` : 'Search engines have seen every message'} detail={fresh.length ? `${names(fresh)}. Press Publish in Bolt when you are done editing.` : ''} />}
          <Row ok={!stale} title={checks.latest ? (stale ? `The newest message is ${checks.daysSince} days old` : `Newest message: ${checks.latest.title}`) : 'No messages posted yet'} detail={stale ? 'This week\'s message is not up yet.' : (checks.scheduled ? `${plural(checks.scheduled, 'message is', 'messages are')} scheduled for later.` : '')} go={go} to="sermons" goLabel="Open messages" />
          <Row ok={!checks.noSummary.length} title={checks.noSummary.length ? `${plural(checks.noSummary.length, 'recent message has', 'recent messages have')} no summary` : 'Recent messages all have a summary'} detail={names(checks.noSummary)} go={go} to="sermons" goLabel="Open messages" />
          <Row ok={!checks.noKeyPoints.length} title={checks.noKeyPoints.length ? `${plural(checks.noKeyPoints.length, 'recent message has', 'recent messages have')} no key takeaways` : 'Recent messages all have key takeaways'} detail={names(checks.noKeyPoints)} go={go} to="sermons" goLabel="Open messages" />
          <Row ok={!checks.noVideo.length} title={checks.noVideo.length ? `${plural(checks.noVideo.length, 'recent message has', 'recent messages have')} no video` : 'Recent messages all have a video'} detail={names(checks.noVideo)} go={go} to="sermons" goLabel="Open messages" />
          <Row ok={coming.length > 0} title={coming.length ? `${plural(coming.length, 'event is', 'events are')} coming up` : 'No upcoming events on the calendar'} detail={coming.length ? '' : 'The Coming up section on the home page is hidden until an event is added.'} go={go} to="events" goLabel="Open events" />
          {isAdmin && <Row ok={!ogMissing} title={ogMissing ? 'No social sharing image yet' : 'Social sharing image is set'} detail={ogMissing ? 'Links shared on Facebook and by text use the default picture until you add one.' : ''} go={go} to="photos" goLabel="Open site photos" />}
          {isAdmin && cfg && <Row ok={cfg.enabled === 1} title={cfg.enabled === 1 ? 'Weekly email is on' : 'Weekly email is off'} detail={cfg.enabled === 1 ? '' : 'Nothing is sent to subscribers until you turn it on.'} go={go} to="weeklyEmail" goLabel="Open weekly email" />}
        </ul>
      </section>

      <section aria-labelledby="ov-where">
        <h2 id="ov-where" className="text-xl font-bold mb-3">Where we are</h2>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <Stat label="Messages" value={(sermons.data || []).length} note={checks.latest ? `Newest: ${checks.latest.title}` : ''} />
          <Stat label="Upcoming events" value={coming.length} note={coming[0] ? `Next: ${coming[0].ev.title}` : ''} />
          <Stat label="Welcome list" value={welcomeActive} note="getting the welcome emails" />
          {isAdmin && <Stat label="Weekly email" value={subs} note={lastIssue ? `subscribers. Last sent ${new Date(lastIssue.issue_date + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} to ${lastIssue.recipients}.` : 'subscribers. Nothing sent yet.'} />}
          <Stat label="Site photos" value={`${photo.done} of ${photo.total}`} note={photo.missing.length ? `${plural(photo.missing.length, 'spot', 'spots')} still use the placeholder` : 'every spot has a photo'} />
        </div>
      </section>

      {isAdmin && (activity.data || []).length > 0 && (
        <section aria-labelledby="ov-recent" className={card}>
          <div className="flex items-center justify-between mb-2">
            <h2 id="ov-recent" className="text-xl font-bold">Recent changes</h2>
            <button type="button" onClick={() => go('activity')} className={`${link} text-sm`}>See all</button>
          </div>
          <ul className="text-sm">
            {activity.data.map(row => (
              <li key={row.id} className="py-2 border-b border-[#1C2A2B]/10 last:border-0">
                <span className="font-bold">{row.actor}</span> {row.action} in {row.area}{row.item_label ? `: ${row.item_label}` : ''}
                <span className="block text-black/70">{row.created_at ? new Date(row.created_at).toLocaleString() : ''}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
