import { useMemo, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Search, X } from 'lucide-react';
import { BLOG_ARTICLES } from '../data/blogArticles';
import type { BlogArticle } from '../types';

/**
 * Safely renders inline markdown-style internal links like [label](#/blog/slug) or [label](#/)
 * as real React anchors wired to client-side navigation without using raw HTML injection.
 */
function renderLinkedText(
  text: string,
  onOpenArticle: (slug: string) => void,
  onOpenTool: () => void
): ReactNode {
  const linkPattern = /\[([^\]]+)\]\((#\/[^)]*)\)/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = linkPattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const label = match[1];
    const href = match[2];

    if (href.startsWith('#/blog/')) {
      const slug = href.slice('#/blog/'.length);
      parts.push(
        <a
          key={`${slug}-${match.index}`}
          href={href.replace(/^#/, '')}
          onClick={(e) => {
            e.preventDefault();
            onOpenArticle(slug);
          }}
          className="font-medium text-blue-800 underline decoration-blue-200 underline-offset-4 transition-colors hover:text-blue-950 hover:decoration-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
        >
          {label}
        </a>
      );
    } else {
      parts.push(
        <a
          key={`tool-${match.index}`}
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onOpenTool();
          }}
          className="font-medium text-blue-800 underline decoration-blue-200 underline-offset-4 transition-colors hover:text-blue-950 hover:decoration-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
        >
          {label}
        </a>
      );
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : text;
}

interface BlogIndexViewProps {
  onOpenArticle: (slug: string) => void;
  onOpenTool: () => void;
}

export function BlogIndexView({ onOpenArticle, onOpenTool }: BlogIndexViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(BLOG_ARTICLES.map((article) => article.category)));
    return ['All', ...unique];
  }, []);

  const filteredArticles = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return BLOG_ARTICLES.filter((article) => {
      if (activeCategory !== 'All' && article.category !== activeCategory) {
        return false;
      }

      if (!normalizedQuery) return true;

      const searchableText = [
        article.title,
        article.excerpt,
        article.category,
        ...article.sections.map((section) =>
          [
            section.heading,
            ...section.paragraphs,
            ...(section.bullets ?? []),
            section.callout?.title ?? '',
            section.callout?.body ?? '',
          ].join(' ')
        ),
        ...article.takeaways,
      ]
        .join(' ')
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [searchQuery, activeCategory]);

  const hasFilters = searchQuery.trim() !== '' || activeCategory !== 'All';

  const handleClearFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
  };

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
          Classroom Seating Guides
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-600">
          Practical, original articles for teachers on classroom layout design, inclusive
          front-row placement, substitute plans, and building conflict-free seating charts in less
          time.
        </p>
      </div>

      {/* Working search & category filter controls */}
      <div className="mt-10 flex flex-col gap-4 border-t border-slate-200 pt-8 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filter articles by category"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          {categories.map((category) => {
            const selected = activeCategory === category;
            return (
              <a
                key={category}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveCategory(category)}
                className={`min-h-[38px] cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 sm:text-sm ${
                  selected
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {category}
              </a>
            );
          })}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <label htmlFor="blog-search-input" className="sr-only">
            Search seating guides
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="blog-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles..."
            className="block min-h-[42px] w-full rounded-lg border border-slate-300 bg-white pr-9 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
          />
          {searchQuery && (
            <a
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      {/* Live count metadata */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
        <span>
          Showing {filteredArticles.length} of {BLOG_ARTICLES.length}{' '}
          {BLOG_ARTICLES.length === 1 ? 'article' : 'articles'}
        </span>
        {hasFilters && (
          <a
            type="button"
            onClick={handleClearFilters}
            className="cursor-pointer font-medium text-blue-800 underline decoration-blue-200 underline-offset-4 hover:text-blue-950 hover:decoration-blue-800"
          >
            Clear filters
          </a>
        )}
      </div>

      {filteredArticles.length === 0 ? (
        <div className="mt-10 rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
          <p className="font-display text-xl font-semibold text-slate-900">
            No matching guides found
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Try another keyword or reset the category filter to browse all {BLOG_ARTICLES.length}{' '}
            articles.
          </p>
          <a
            type="button"
            onClick={handleClearFilters}
            className="mt-5 cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            Show all articles
          </a>
        </div>
      ) : (
        <div className="mt-10 space-y-14 border-t border-slate-200 pt-12">
          {filteredArticles.map((article) => {
            const globalIndex = BLOG_ARTICLES.findIndex((item) => item.slug === article.slug) + 1;
            const formattedIndex = String(globalIndex).padStart(2, '0');
            return (
              <article
                key={article.slug}
                className="grid grid-cols-1 items-stretch gap-8 border-b border-slate-200 pb-14 last:border-b-0 last:pb-0 md:grid-cols-12"
              >
                <div className="md:col-span-5">
                  <a
                    type="button"
                    href={`/blog/${article.slug}`} onClick={(e) => { e.preventDefault(); onOpenArticle(article.slug); }}
                    className="block h-full w-full cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
                  >
                    <img
                      src={article.image}
                      alt={article.imageAlt}
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                    />
                  </a>
                </div>

                <div className="flex flex-col justify-center md:col-span-7">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="tabular-nums">
                      {formattedIndex}. {article.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{article.publishedDate}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readTime}</span>
                  </div>

                  <h2 className="font-display mt-3 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                    <a
                      type="button"
                      href={`/blog/${article.slug}`} onClick={(e) => { e.preventDefault(); onOpenArticle(article.slug); }}
                      className="cursor-pointer text-left transition-colors hover:text-blue-800"
                    >
                      {article.title}
                    </a>
                  </h2>

                  <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600">
                    {article.excerpt}
                  </p>

                  <div className="mt-6">
                    <a
                      type="button"
                      href={`/blog/${article.slug}`} onClick={(e) => { e.preventDefault(); onOpenArticle(article.slug); }}
                      className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-blue-800 transition-colors hover:text-blue-950"
                    >
                      Read full article
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-16 rounded-xl border border-slate-200 bg-white p-8 sm:flex sm:items-center sm:justify-between sm:gap-8">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Ready to map your classroom?
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Open the free seating chart generator and test rows or table groups with your own roster.
          </p>
        </div>
        <a
          type="button"
          onClick={onOpenTool}
          className="mt-5 cursor-pointer rounded-lg bg-blue-800 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-900 whitespace-nowrap shrink-0 sm:mt-0"
        >
          Open Seating Tool
        </a>
      </div>
    </main>
  );
}

interface BlogArticleViewProps {
  article: BlogArticle;
  onBackToBlog: () => void;
  onOpenArticle: (slug: string) => void;
  onOpenTool: () => void;
}

export function BlogArticleView({
  article,
  onBackToBlog,
  onOpenArticle,
  onOpenTool,
}: BlogArticleViewProps) {
  const otherArticles = useMemo(() => {
    const remaining = BLOG_ARTICLES.filter((a) => a.slug !== article.slug);
    const sameCategory = remaining.filter((a) => a.category === article.category);
    const differentCategory = remaining.filter((a) => a.category !== article.category);
    return [...sameCategory, ...differentCategory].slice(0, 4);
  }, [article]);

  return (
    <main className="mx-auto max-w-[920px] px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
      <a
        type="button"
        onClick={onBackToBlog}
        className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to all guides
      </a>

      <article className="mt-8">
        <header>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{article.category}</span>
            <span aria-hidden="true">·</span>
            <span>{article.publishedDate}</span>
            <span aria-hidden="true">·</span>
            <span>{article.readTime}</span>
            <span aria-hidden="true">·</span>
            <span>{article.author}</span>
          </div>

          <h1 className="font-display mt-4 text-3xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl">
            {article.title}
          </h1>

          <p className="mt-5 text-lg leading-relaxed text-slate-600">
            {article.excerpt}
          </p>

          <figure className="mt-10 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            <img
              src={article.image}
              alt={article.imageAlt}
              referrerPolicy="no-referrer"
              className="aspect-[16/10] w-full object-cover"
            />
          </figure>
        </header>

        <div className="mx-auto mt-12 max-w-[68ch] space-y-10">
          {article.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
                {section.heading}
              </h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-700">
                {section.paragraphs.map((paragraph, i) => (
                  <p key={i}>{renderLinkedText(paragraph, onOpenArticle, onOpenTool)}</p>
                ))}
              </div>

              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-5 list-disc space-y-2.5 pl-6 text-base leading-relaxed text-slate-700">
                  {section.bullets.map((bullet, i) => (
                    <li key={i}>{renderLinkedText(bullet, onOpenArticle, onOpenTool)}</li>
                  ))}
                </ul>
              )}

              {section.callout && (
                <aside className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
                  <p className="font-display text-base font-semibold text-slate-900">
                    {section.callout.title}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {renderLinkedText(section.callout.body, onOpenArticle, onOpenTool)}
                  </p>
                </aside>
              )}
            </section>
          ))}

          <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Key takeaways
            </h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
              {article.takeaways.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>
            <div className="mt-6 border-t border-slate-100 pt-5">
              <a
                type="button"
                onClick={onOpenTool}
                className="cursor-pointer rounded-lg bg-blue-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-900"
              >
                Try this in the Seating Chart Tool
              </a>
            </div>
          </section>
        </div>
      </article>

      {/* Related articles */}
      <section className="mt-20 border-t border-slate-200 pt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            More classroom seating guides
          </h2>
          <a
            type="button"
            onClick={onBackToBlog}
            className="cursor-pointer text-sm font-medium text-blue-800 underline decoration-blue-200 underline-offset-4 hover:text-blue-950 hover:decoration-blue-800"
          >
            Browse all {BLOG_ARTICLES.length} articles
          </a>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2">
          {otherArticles.map((related) => (
            <article key={related.slug}>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>{related.category}</span>
                <span aria-hidden="true">·</span>
                <span>{related.readTime}</span>
              </div>
              <h3 className="font-display mt-2 text-lg font-semibold leading-snug text-slate-900">
                <a
                  type="button"
                  onClick={() => onOpenArticle(related.slug)}
                  className="cursor-pointer text-left transition-colors hover:text-blue-800"
                >
                  {related.title}
                </a>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{related.excerpt}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
