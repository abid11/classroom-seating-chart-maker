import { useEffect, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import type { CookieConsentValue, LayoutMode, SeatingConfig, ViewRoute } from './types';
import { createInitialConfig, createSampleConfig } from './data/sampleClass';
import { BLOG_ARTICLES } from './data/blogArticles';
import { PAGE_META } from './data/seoContent';
import {
  getSeatCount,
  parseRosterNames,
  shuffleSeatingChart,
  syncAssignmentsWithRoster,
} from './utils/seatingEngine';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CookieBanner } from './components/CookieBanner';
import { SeatingTool } from './components/SeatingTool';
import { HomeSeoSection } from './components/HomeSeoSection';
import { BlogArticleView, BlogIndexView } from './components/BlogView';
import { AboutView, ContactView, PrivacyView } from './components/StaticPages';

const STORAGE_CHART_KEY = 'seatplan_chart_config_v1';
const STORAGE_COOKIE_KEY = 'seatplan_cookie_consent_v1';

function loadInitialChart(): SeatingConfig {
  try {
    const saved = window.localStorage.getItem(STORAGE_CHART_KEY);
    if (!saved) return createInitialConfig();
    const parsed = JSON.parse(saved) as Partial<SeatingConfig>;
    if (
      typeof parsed.rosterText === 'string' &&
      Array.isArray(parsed.seatAssignments) &&
      (parsed.layoutMode === 'rows' || parsed.layoutMode === 'groups')
    ) {
      return {
        roomTitle: typeof parsed.roomTitle === 'string' ? parsed.roomTitle : 'Classroom Seating Chart',
        layoutMode: parsed.layoutMode,
        rows: typeof parsed.rows === 'number' ? Math.min(8, Math.max(1, parsed.rows)) : 5,
        cols: typeof parsed.cols === 'number' ? Math.min(10, Math.max(2, parsed.cols)) : 6,
        groupCount:
          typeof parsed.groupCount === 'number'
            ? Math.min(12, Math.max(2, parsed.groupCount))
            : 6,
        seatsPerGroup:
          typeof parsed.seatsPerGroup === 'number'
            ? Math.min(8, Math.max(2, parsed.seatsPerGroup))
            : 4,
        rosterText: parsed.rosterText,
        seatAssignments: parsed.seatAssignments,
        frontRowStudents: Array.isArray(parsed.frontRowStudents) ? parsed.frontRowStudents : [],
        keepApartPairs: Array.isArray(parsed.keepApartPairs) ? parsed.keepApartPairs : [],
      };
    }
  } catch {
    // Ignore storage read errors and fall back to sample data
  }
  return createInitialConfig();
}

function loadInitialConsent(): CookieConsentValue {
  try {
    const val = window.localStorage.getItem(STORAGE_COOKIE_KEY);
    if (val === 'accepted' || val === 'declined') return val;
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function parseHashRoute(): { view: ViewRoute; slug: string | null } {
  const raw = (window.location.pathname.replace(/^\//, '').replace(/\/$/, '') || window.location.hash.replace(/^#\/?/, '')).trim();
  if (!raw || raw === 'home') return { view: 'home', slug: null };
  if (raw === 'blog') return { view: 'blog', slug: null };
  if (raw.startsWith('blog/')) {
    const slug = raw.slice('blog/'.length);
    if (BLOG_ARTICLES.some((a) => a.slug === slug)) {
      return { view: 'article', slug };
    }
    return { view: 'blog', slug: null };
  }
  if (raw === 'about') return { view: 'about', slug: null };
  if (raw === 'privacy') return { view: 'privacy', slug: null };
  if (raw === 'contact') return { view: 'contact', slug: null };
  return { view: 'home', slug: null };
}

function updateDocumentMeta(title: string, description: string): void {
  document.title = title;

  const setMeta = (selector: string, attr: string, value: string) => {
    let el = document.querySelector(selector);
    if (!el) {
      el = document.createElement('meta');
      if (selector.includes('property=')) {
        el.setAttribute('property', attr);
      } else {
        el.setAttribute('name', attr);
      }
      document.head.appendChild(el);
    }
    el.setAttribute('content', value);
  };

  setMeta('meta[name="description"]', 'description', description);
  setMeta('meta[property="og:title"]', 'og:title', title);
  setMeta('meta[property="og:description"]', 'og:description', description);
  setMeta('meta[name="twitter:title"]', 'twitter:title', title);
  setMeta('meta[name="twitter:description"]', 'twitter:description', description); const canonicalUrl = window.location.origin + window.location.pathname; let canonical = document.querySelector('link[rel="canonical"]'); if (!canonical) { canonical = document.createElement('link'); canonical.setAttribute('rel', 'canonical'); document.head.appendChild(canonical); } canonical.setAttribute('href', canonicalUrl); setMeta('meta[property="og:url"]', 'og:url', canonicalUrl);
}

export function App() {
  const [route, setRoute] = useState<{ view: ViewRoute; slug: string | null }>(() =>
    parseHashRoute()
  );
  const [config, setConfig] = useState<SeatingConfig>(() => loadInitialChart());
  const [cookieConsent, setCookieConsent] = useState<CookieConsentValue>(() =>
    loadInitialConsent()
  );

  // Sync hash changes (browser back/forward)
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    if (/^#\/?(blog(\/.*)?|about|contact|privacy|home)$/.test(window.location.hash)) { const p = window.location.hash.replace(/^#\/?/, ''); window.history.replaceState(null, '', p === 'home' ? '/' : '/' + p); } window.addEventListener('popstate', onHashChange); window.addEventListener('hashchange', onHashChange); const handleClick = (event: MouseEvent) => { const link = (event.target as HTMLElement).closest('a'); const href = link?.getAttribute('href'); if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !href || !/^\/(blog(\/.*)?|about|contact|privacy)?$/.test(href)) return; event.preventDefault(); if (window.location.pathname !== href) window.history.pushState(null, '', href); setRoute(parseHashRoute()); window.scrollTo({ top: 0, behavior: 'smooth' }); }; document.addEventListener('click', handleClick);
    return () => { window.removeEventListener('hashchange', onHashChange); window.removeEventListener('popstate', onHashChange); document.removeEventListener('click', handleClick); };
  }, []);

  // Persist chart config locally
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CHART_KEY, JSON.stringify(config));
    } catch {
      // Ignore quota errors
    }
  }, [config]);

  // Dynamic unique document title & meta description per view/article
  useEffect(() => {
    if (route.view === 'article' && route.slug) {
      const article = BLOG_ARTICLES.find((a) => a.slug === route.slug);
      if (article) {
        updateDocumentMeta(article.metaTitle, article.metaDescription);
        return;
      }
    }
    const key = route.view === 'article' ? 'blog' : route.view;
    const meta = PAGE_META[key];
    updateDocumentMeta(meta.title, meta.description);
  }, [route]);

  const navigate = (view: ViewRoute, slug: string | null = null) => {
    const nextHash =
      view === 'home'
        ? '/'
        : view === 'article' && slug
          ? `/blog/${slug}`
          : `/${view}`;
    if (window.location.pathname + window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash); setRoute(parseHashRoute()); window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setRoute({ view, slug });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToTool = () => {
    window.setTimeout(() => {
      const el = document.getElementById('tool-workspace');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleOpenTool = () => {
    if (route.view !== 'home') {
      navigate('home');
    }
    scrollToTool();
  };

  const handleLoadSample = () => {
    setConfig(createSampleConfig());
  };

  const handleLoadSampleAndScroll = () => {
    setConfig(createSampleConfig());
    if (route.view !== 'home') {
      navigate('home');
    }
    scrollToTool();
  };

  const handleAcceptCookies = () => {
    setCookieConsent('accepted');
    try {
      window.localStorage.setItem(STORAGE_COOKIE_KEY, 'accepted');
    } catch {
      // Ignore
    }
  };

  const handleDeclineCookies = () => {
    setCookieConsent('declined');
    try {
      window.localStorage.setItem(STORAGE_COOKIE_KEY, 'declined');
    } catch {
      // Ignore
    }
  };

  const handleResetCookiePreferences = () => {
    setCookieConsent(null);
    try {
      window.localStorage.removeItem(STORAGE_COOKIE_KEY);
    } catch {
      // Ignore
    }
  };

  // Seating chart state mutations
  const handleUpdateRoster = (rosterText: string) => {
    setConfig((prev) => {
      const roster = parseRosterNames(rosterText);
      const seatCount = getSeatCount(
        prev.layoutMode,
        prev.rows,
        prev.cols,
        prev.groupCount,
        prev.seatsPerGroup
      );
      const rosterSet = new Set(roster);
      return {
        ...prev,
        rosterText,
        seatAssignments: syncAssignmentsWithRoster(prev.seatAssignments, roster, seatCount),
        frontRowStudents: prev.frontRowStudents.filter((name) => rosterSet.has(name)),
        keepApartPairs: prev.keepApartPairs.filter(
          (p) => rosterSet.has(p.studentA) && rosterSet.has(p.studentB)
        ),
      };
    });
  };

  const handleUpdateRoomTitle = (roomTitle: string) => {
    setConfig((prev) => ({ ...prev, roomTitle }));
  };

  const handleChangeLayoutMode = (layoutMode: LayoutMode) => {
    setConfig((prev) => {
      const roster = parseRosterNames(prev.rosterText);
      const seatCount = getSeatCount(
        layoutMode,
        prev.rows,
        prev.cols,
        prev.groupCount,
        prev.seatsPerGroup
      );
      return {
        ...prev,
        layoutMode,
        seatAssignments: syncAssignmentsWithRoster(prev.seatAssignments, roster, seatCount),
      };
    });
  };

  const handleResizeGrid = (updates: {
    rows?: number;
    cols?: number;
    groupCount?: number;
    seatsPerGroup?: number;
  }) => {
    setConfig((prev) => {
      const rows = updates.rows ?? prev.rows;
      const cols = updates.cols ?? prev.cols;
      const groupCount = updates.groupCount ?? prev.groupCount;
      const seatsPerGroup = updates.seatsPerGroup ?? prev.seatsPerGroup;
      const roster = parseRosterNames(prev.rosterText);
      const seatCount = getSeatCount(prev.layoutMode, rows, cols, groupCount, seatsPerGroup);
      return {
        ...prev,
        rows,
        cols,
        groupCount,
        seatsPerGroup,
        seatAssignments: syncAssignmentsWithRoster(prev.seatAssignments, roster, seatCount),
      };
    });
  };

  const handleSwapSeats = (indexA: number, indexB: number) => {
    setConfig((prev) => {
      const next = [...prev.seatAssignments];
      const temp = next[indexA] ?? null;
      next[indexA] = next[indexB] ?? null;
      next[indexB] = temp;
      return { ...prev, seatAssignments: next };
    });
  };

  const handleShuffle = () => {
    setConfig((prev) => ({
      ...prev,
      seatAssignments: shuffleSeatingChart(prev),
    }));
  };

  const handleResetLayout = () => {
    setConfig((prev) => {
      const roster = parseRosterNames(prev.rosterText);
      const seatCount = getSeatCount(
        prev.layoutMode,
        prev.rows,
        prev.cols,
        prev.groupCount,
        prev.seatsPerGroup
      );
      const ordered: (string | null)[] = Array(seatCount).fill(null);
      for (let i = 0; i < Math.min(roster.length, seatCount); i++) {
        ordered[i] = roster[i];
      }
      return { ...prev, seatAssignments: ordered };
    });
  };

  const handleClearRoster = () => {
    setConfig((prev) => {
      const seatCount = getSeatCount(
        prev.layoutMode,
        prev.rows,
        prev.cols,
        prev.groupCount,
        prev.seatsPerGroup
      );
      return {
        ...prev,
        rosterText: '',
        seatAssignments: Array(seatCount).fill(null),
        frontRowStudents: [],
        keepApartPairs: [],
      };
    });
  };

  const handleToggleFrontRow = (studentName: string) => {
    setConfig((prev) => {
      const exists = prev.frontRowStudents.includes(studentName);
      return {
        ...prev,
        frontRowStudents: exists
          ? prev.frontRowStudents.filter((n) => n !== studentName)
          : [...prev.frontRowStudents, studentName],
      };
    });
  };

  const handleAddKeepApartPair = (studentA: string, studentB: string) => {
    const id = `pair-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setConfig((prev) => ({
      ...prev,
      keepApartPairs: [...prev.keepApartPairs, { id, studentA, studentB }],
    }));
  };

  const handleRemoveKeepApartPair = (pairId: string) => {
    setConfig((prev) => ({
      ...prev,
      keepApartPairs: prev.keepApartPairs.filter((p) => p.id !== pairId),
    }));
  };

  const handleQuickExpandSeats = () => {
    setConfig((prev) => {
      const roster = parseRosterNames(prev.rosterText);
      if (prev.layoutMode === 'rows') {
        const rows = Math.min(8, prev.rows + 1);
        const seatCount = rows * prev.cols;
        return {
          ...prev,
          rows,
          seatAssignments: syncAssignmentsWithRoster(prev.seatAssignments, roster, seatCount),
        };
      }
      const groupCount = Math.min(12, prev.groupCount + 1);
      const seatCount = groupCount * prev.seatsPerGroup;
      return {
        ...prev,
        groupCount,
        seatAssignments: syncAssignmentsWithRoster(prev.seatAssignments, roster, seatCount),
      };
    });
  };

  const activeArticle =
    route.view === 'article' && route.slug
      ? BLOG_ARTICLES.find((a) => a.slug === route.slug) ?? null
      : null;

  return (
    <div className={`min-h-screen bg-slate-50 text-slate-900 ${cookieConsent === null ? 'pb-20 sm:pb-16' : ''}`}>
      <Header
        currentView={route.view}
        onNavigate={(view) => navigate(view)}
        onLoadSampleAndScroll={handleLoadSampleAndScroll}
      />

      {route.view === 'home' && (
        <main className="animate-subtle-rise">
          {/* Spacious Hero Header */}
          <section className="no-print mx-auto max-w-[1040px] px-4 pt-14 pb-12 text-center sm:px-6 sm:pt-20 sm:pb-16 lg:px-8">
            <h1 className="font-display mx-auto max-w-4xl text-4xl font-semibold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Classroom seating charts, ready to print in seconds.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              A free classroom seating chart maker for teachers. Paste your roster, choose rows
              or table groups, keep pairs apart, mark front-row preferences, drag to swap seats,
              and export clean printable sheets right in your browser.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={scrollToTool}
                className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-lg bg-blue-800 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
              >
                Start Building Your Chart
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              Free forever · No sign-up · Student names stay on your device
            </p>
          </section>

          {/* Interactive Seating Tool */}
          <div className="pb-12 sm:pb-20">
            <SeatingTool
              config={config}
              onUpdateRoster={handleUpdateRoster}
              onUpdateRoomTitle={handleUpdateRoomTitle}
              onChangeLayoutMode={handleChangeLayoutMode}
              onResizeGrid={handleResizeGrid}
              onSwapSeats={handleSwapSeats}
              onShuffle={handleShuffle}
              onResetLayout={handleResetLayout}
              onLoadSample={handleLoadSample}
              onClearRoster={handleClearRoster}
              onToggleFrontRow={handleToggleFrontRow}
              onAddKeepApartPair={handleAddKeepApartPair}
              onRemoveKeepApartPair={handleRemoveKeepApartPair}
              onQuickExpandSeats={handleQuickExpandSeats}
            />
          </div>

          {/* Editorial SEO Content & FAQ */}
          <HomeSeoSection
            onOpenArticle={(slug) => navigate('article', slug)}
            onOpenBlog={() => navigate('blog')}
          />
        </main>
      )}

      {route.view === 'blog' && (
        <div className="animate-subtle-rise">
          <BlogIndexView
            onOpenArticle={(slug) => navigate('article', slug)}
            onOpenTool={handleOpenTool}
          />
        </div>
      )}

      {route.view === 'article' && activeArticle && (
        <div className="animate-subtle-rise">
          <BlogArticleView
            article={activeArticle}
            onBackToBlog={() => navigate('blog')}
            onOpenArticle={(slug) => navigate('article', slug)}
            onOpenTool={handleOpenTool}
          />
        </div>
      )}

      {route.view === 'about' && (
        <div className="animate-subtle-rise">
          <AboutView
            onOpenTool={handleOpenTool}
            onOpenContact={() => navigate('contact')}
          />
        </div>
      )}

      {route.view === 'privacy' && (
        <div className="animate-subtle-rise">
          <PrivacyView onResetCookiePreferences={handleResetCookiePreferences} />
        </div>
      )}

      {route.view === 'contact' && (
        <div className="animate-subtle-rise">
          <ContactView />
        </div>
      )}

      <Footer
        onNavigate={(view) => navigate(view)}
        onResetCookiePreferences={handleResetCookiePreferences}
      />

      <CookieBanner
        consent={cookieConsent}
        onAccept={handleAcceptCookies}
        onDecline={handleDeclineCookies}
        onNavigate={(view) => navigate(view)}
      />
    </div>
  );
}

export default App;
