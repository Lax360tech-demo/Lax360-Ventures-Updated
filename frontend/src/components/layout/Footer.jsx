import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { COMPANY_INFO } from '../../data/company';
import { useCookieConsent } from '../../context/CookieConsentContext';

export default function Footer() {
  const { openPreferences } = useCookieConsent();
  return (
    <footer className="border-t border-[#E5E2DA] bg-white text-[#141413]">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-5">
            <BrandLogo />
            <p className="text-sm leading-relaxed text-[#57544F] max-w-sm">
              {COMPANY_INFO.description}
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E2DA] bg-[#FAF9F6] px-3.5 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1B4332]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#1B4332]">
                {COMPANY_INFO.tagline}
              </span>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A867E]">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-[#57544F] hover:text-[#141413] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/products" className="text-[#57544F] hover:text-[#141413] transition-colors">
                  Software Solutions
                </Link>
              </li>
              <li>
                <Link to="/services" className="text-[#57544F] hover:text-[#141413] transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-[#57544F] hover:text-[#141413] transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/request-demo" className="text-[#57544F] hover:text-[#141413] transition-colors">
                  Request Demo
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A867E]">
              Offices
            </h3>
            <div className="space-y-4">
              {COMPANY_INFO.offices.map((office) => (
                <div key={office.city} className="text-sm">
                  <div className="flex items-center gap-1.5 font-medium text-[#141413]">
                    <MapPin className="h-3.5 w-3.5 text-[#1B4332] shrink-0" />
                    <span>
                      {office.city}
                      {office.label && (
                        <>
                          {' '}
                          <span className="text-xs font-normal text-[#8A867E]">({office.label})</span>
                        </>
                      )}
                    </span>
                  </div>
                  <p className="mt-1 pl-5 text-xs leading-relaxed text-[#57544F]">
                    {office.address}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A867E]">
              Connect
            </h3>
            <div className="space-y-3 text-sm">
              <a
                href={`mailto:${COMPANY_INFO.email}`}
                className="flex items-center gap-2 text-[#57544F] hover:text-[#141413] transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-[#1B4332] shrink-0" />
                <span>{COMPANY_INFO.email}</span>
              </a>
              <a
                href="tel:+919566679928"
                className="flex items-center gap-2 text-[#57544F] hover:text-[#141413] transition-colors tabular-nums"
              >
                <Phone className="h-3.5 w-3.5 text-[#1B4332] shrink-0" />
                <span>+91 95666 79928</span>
              </a>
              <a
                href="tel:+919566605272"
                className="flex items-center gap-2 text-[#57544F] hover:text-[#141413] transition-colors tabular-nums"
              >
                <Phone className="h-3.5 w-3.5 text-[#1B4332] shrink-0" />
                <span>+91 95666 05272</span>
              </a>
              <a
                href={COMPANY_INFO.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 pt-1 text-xs font-medium text-[#1B4332] hover:underline"
              >
                <span>lax360.in</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-[#E5E2DA] pt-7 space-y-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#8A867E]">
              Legal &amp; Privacy:
            </span>
            <Link to="/privacy-policy" className="text-[#57544F] hover:text-[#1B4332] hover:underline underline-offset-4">
              Privacy Policy
            </Link>
            <Link to="/terms" className="text-[#57544F] hover:text-[#1B4332] hover:underline underline-offset-4">
              Terms &amp; Conditions
            </Link>
            <Link to="/cookie-policy" className="text-[#57544F] hover:text-[#1B4332] hover:underline underline-offset-4">
              Cookie Policy
            </Link>
            <button
              type="button"
              onClick={openPreferences}
              className="font-medium text-[#1B4332] hover:underline underline-offset-4"
            >
              Cookie Settings
            </button>
            <Link to="/privacy-settings" className="text-[#57544F] hover:text-[#1B4332] hover:underline underline-offset-4">
              Privacy Centre
            </Link>
            <Link to="/disclaimer" className="text-[#57544F] hover:text-[#1B4332] hover:underline underline-offset-4">
              Disclaimer
            </Link>
            <Link to="/grievance-redressal" className="text-[#57544F] hover:text-[#1B4332] hover:underline underline-offset-4">
              Grievance Redressal
            </Link>
            <Link to="/refund-policy" className="text-[#57544F] hover:text-[#1B4332] hover:underline underline-offset-4">
              Refund &amp; Cancellation Policy
            </Link>
          </div>

          <div className="flex flex-col items-start justify-between gap-4 border-t border-[#F2F0EA] pt-5 text-xs text-[#8A867E] sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} {COMPANY_INFO.legalName} — {COMPANY_INFO.name}. All
              rights reserved.
            </p>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em]">
              Salem · Bangalore · Mumbai
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
