import React from 'react';
import useFetch from '../../hooks/useFetch';
import { newSinceBuild, newestFirst } from '../../utils';

// Shown to admins when a message went live after the site was last published.
export default function PublishReminder() {
  const { data } = useFetch('read/sermons?sort=date:desc');
  const builtAt = typeof __BUILD_TIME__ === 'undefined' ? '' : __BUILD_TIME__;
  const fresh = newestFirst(newSinceBuild(data, builtAt));
  if (!fresh.length) return null;
  const names = fresh.slice(0, 3).map(m => m.title).filter(Boolean).join(', ');
  return (
    <div role="status" className="mb-6 rounded-xl bg-[#F9AB55]/25 text-[#1C2A2B] px-5 py-4">
      <p className="font-bold">Publish the site so search engines see {fresh.length === 1 ? 'your new message' : `your ${fresh.length} new messages`}</p>
      <p className="mt-1 text-sm">
        {names ? `${names} ` : 'A message '}
        {fresh.length === 1 ? 'is' : 'are'} live for visitors. Google, Bing and AI assistants only see the full page after the next publish, so press Publish in Bolt when you are done editing.
      </p>
    </div>
  );
}
