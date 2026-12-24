import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { ViewRoute } from '../types';
import { SITE_NAME } from '../data/seoContent';

interface HeaderProps {
  currentView: ViewRoute;
  onNavigate: (view: ViewRoute) => void;
  onLoadSampleAndScroll: () => void;
}

const NAV_ITEMS: { label: string; view: ViewRoute }[] = [
  { label: 'Home', view: 'home' },
  { label: 'Blog', view: 'blog' },
  { label: 'About', view: 'about' },
  { label: 'Privacy', view: 'privacy' },
  { label: 'Contact', view: 'contact' },
];

export function Header({ currentView, onNavigate, onLoadSampleAndScroll }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (view: ViewRoute) => {
    if (view === 'blog') return currentView === 'blog' || currentView === 'article';
    return currentView === view;
  };

  const handleNavClick = (view: ViewRoute) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element wordmark */}
        <a
          type="button"
          href="/" onClick={(e) => { e.preventDefault(); handleNavClick('home'); }}
          className="font-display cursor-pointer text-xl font-bold tracking-tight text-slate-900 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-800 whitespace-nowrap shrink-0"
        >
          {SITE_NAME}
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 md:flex lg:gap-8"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.view);
            return (
              <a
                key={item.view}
                type="button"
                href={item.view === 'home' ? '/' : `/${item.view}`} onClick={(e) => { e.preventDefault(); handleNavClick(item.view); }}
                aria-current={active ? 'page' : undefined}
                className={`cursor-pointer border-b-2 py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-800 ${
                  active
                    ? 'border-blue-800 text-slate-900'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onLoadSampleAndScroll();
            }}
            className="hidden cursor-pointer rounded-lg bg-blue-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 whitespace-nowrap shrink-0 sm:inline-flex"
          >
            Load Sample Class
          </a>

          <a
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </a>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-panel"
          className="border-t border-slate-200 bg-white px-4 py-4 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.view);
              return (
                <a
                  key={item.view}
                  type="button"
                  href={item.view === 'home' ? '/' : `/${item.view}`} onClick={(e) => { e.preventDefault(); handleNavClick(item.view); }}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[44px] w-full cursor-pointer items-center rounded-lg px-3 text-left text-base font-medium transition-colors ${
                    active
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onLoadSampleAndScroll();
              }}
              className="mt-3 flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg bg-blue-800 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-900"
            >
              Load Sample Class
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
