import React from 'react';
import { Link } from 'react-router-dom';
import { FOOTER_LINKS } from '../content/nav';
import { useSite } from '../settings';
import WeeklySignup from './WeeklySignup';




function FooterLink({ to, external, children }) {
  const className = 'block opacity-80 hover:opacity-100 hover:text-[#F9AB55] mb-3 text-[0.9rem]';
  const content = children;
  return external ? (
    <a href={to} {...(/^https?:/i.test(to) ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={className}>{content}</a>
  ) : (
    <Link to={to} className={className}>{content}</Link>
  );
}

const heading = 'text-[1.2rem] font-bold text-[#5B8B75] mb-5';

export default function Footer() {
  const SITE = useSite();
  return (
    <footer className="w-full max-w-[1312px] mx-auto px-3 md:px-4 pt-1.5 md:pt-2 pb-20 md:pb-4">
    <div className="bg-[#172B2C] text-[#ffffff] relative overflow-hidden rounded-[10px]">
      <WeeklySignup variant="footer" source="Footer" />
      <div className="px-6 md:px-10 py-12 md:py-16 flex flex-wrap gap-12 justify-between items-start relative z-10">
        <div className="max-w-[26ch]">
          <h2 className="text-[1.4rem] font-normal text-[#F9AB55] mb-4">
            {SITE.name}
          </h2>
          <p className="opacity-80 text-[0.95rem] leading-relaxed mb-6">Transforming lives that transform communities.</p>
          <ul className="flex flex-wrap gap-x-5" aria-label="Social media">
            {SITE.social.map(s => (
              <li key={s.label}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} (opens in a new tab)`} className="inline-flex items-center min-h-[44px] text-[0.9rem] opacity-80 hover:opacity-100 hover:text-[#F9AB55] underline-offset-4 hover:underline">{s.label}</a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className={heading}>Visit</h2>
          <address className="not-italic">
            <FooterLink external to={SITE.googleMapsUrl}>{SITE.address.street}, {SITE.address.city} {SITE.address.region} {SITE.address.postalCode} (directions)</FooterLink>
            <FooterLink external to={SITE.phoneHref}>{SITE.phone}</FooterLink>
            <FooterLink external to={`mailto:${SITE.email}`}>{SITE.email}</FooterLink>
            <p className="opacity-90 text-[0.9rem] font-bold mt-1">{SITE.serviceTime}</p>
          </address>
        </div>

        <nav aria-label="Footer">
          <h2 className={heading}>Explore</h2>
          {FOOTER_LINKS.map(l => <FooterLink key={l.to} to={l.to}>{l.label}</FooterLink>)}
          <FooterLink to="/give">Give</FooterLink>
        </nav>
      </div>

      <div className="text-center text-[0.8rem] py-6 border-t border-white/10 flex flex-col items-center gap-2 relative z-10 bg-[#1C2A2B]/20">
        <p className="opacity-70">&copy; {new Date().getFullYear()} {SITE.name}. Columbiana, Ohio.</p>
        <p className="flex gap-5 opacity-80"><Link to="/privacy" className="hover:text-[#F9AB55]">Privacy</Link><Link to="/accessibility" className="hover:text-[#F9AB55]">Accessibility</Link></p>
        <Link to="/admin" rel="nofollow" className="hover:text-[#F9AB55] transition-colors text-[0.7rem] font-normal opacity-70 hover:opacity-100 mt-1">Admin Login</Link>
      </div>
    </div>
    </footer>
  );
}
