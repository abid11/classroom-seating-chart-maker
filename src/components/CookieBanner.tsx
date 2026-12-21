import type { CookieConsentValue, ViewRoute } from '../types';

interface CookieBannerProps {
  consent: CookieConsentValue;
  onAccept: () => void;
  onDecline: () => void;
  onNavigate: (view: ViewRoute) => void;
}

export function CookieBanner({ consent, onAccept, onDecline, onNavigate }: CookieBannerProps) {
  if (consent !== null) return null;

  return (
    <aside
      aria-label="Cookie consent"
      role="region"
      className="no-print fixed right-0 bottom-0 left-0 z-50 border-t border-slate-200 bg-white/98 px-4 py-3 shadow-lg backdrop-blur-sm sm:px-6"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
          We use local storage to save your chart and preferences, and cookies may be used for
          site preferences or future advertising disclosures.{' '}
          <button
            type="button"
            onClick={() => onNavigate('privacy')}
            className="cursor-pointer font-medium text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-blue-800"
          >
            Read Privacy Policy
          </button>
          .
        </p>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDecline}
            className="min-h-[38px] cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 whitespace-nowrap shrink-0 sm:text-sm"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={onAccept}
            className="min-h-[38px] cursor-pointer rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 whitespace-nowrap shrink-0 sm:text-sm"
          >
            Accept
          </button>
        </div>
      </div>
    </aside>
  );
}
