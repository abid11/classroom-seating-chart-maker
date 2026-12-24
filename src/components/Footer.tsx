import type { ViewRoute } from '../types';
import { SITE_EMAIL, SITE_NAME } from '../data/seoContent';

interface FooterProps {
  onNavigate: (view: ViewRoute) => void;
  onResetCookiePreferences: () => void;
}

export function Footer({ onNavigate, onResetCookiePreferences }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <a
              type="button"
              href="/" onClick={(e) => { e.preventDefault(); onNavigate('home'); }}
              className="font-display cursor-pointer text-xl font-bold tracking-tight text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-800"
            >
              {SITE_NAME}
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600">
              Free printable classroom seating chart maker that runs entirely in your browser.
              No login required, and student names never leave your device.
            </p>
            <p className="mt-4 text-sm text-slate-600">
              Contact:{' '}
              <a
                href={`mailto:${SITE_EMAIL}`}
                className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-4 transition-colors hover:decoration-blue-800"
              >
                {SITE_EMAIL}
              </a>
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-slate-900">Pages</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <a
                  type="button"
                  href="/" onClick={(e) => { e.preventDefault(); onNavigate('home'); }}
                  className="cursor-pointer transition-colors hover:text-slate-900"
                >
                  Seating Chart Tool
                </a>
              </li>
              <li>
                <a
                  type="button"
                  href="/blog" onClick={(e) => { e.preventDefault(); onNavigate('blog'); }}
                  className="cursor-pointer transition-colors hover:text-slate-900"
                >
                  Teacher Guides & Blog
                </a>
              </li>
              <li>
                <a
                  type="button"
                  href="/about" onClick={(e) => { e.preventDefault(); onNavigate('about'); }}
                  className="cursor-pointer transition-colors hover:text-slate-900"
                >
                  About Us
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-slate-900">Legal & Support</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <a
                  type="button"
                  href="/privacy" onClick={(e) => { e.preventDefault(); onNavigate('privacy'); }}
                  className="cursor-pointer transition-colors hover:text-slate-900"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  type="button"
                  onClick={onResetCookiePreferences}
                  className="cursor-pointer transition-colors hover:text-slate-900"
                >
                  Cookie Preferences
                </a>
              </li>
              <li>
                <a
                  type="button"
                  href="/contact" onClick={(e) => { e.preventDefault(); onNavigate('contact'); }}
                  className="cursor-pointer transition-colors hover:text-slate-900"
                >
                  Contact Us
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {year} {SITE_NAME}. All rights reserved.</p>
          <p>Client-side tool · Zero account required · Print-ready layouts</p>
        </div>
      </div>
    </footer>
  );
}
