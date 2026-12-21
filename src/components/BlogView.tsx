import { ArrowLeft, ArrowRight } from 'lucide-react';
import { BLOG_ARTICLES } from '../data/blogArticles';
import type { BlogArticle } from '../types';

interface BlogIndexViewProps {
  onOpenArticle: (slug: string) => void;
  onOpenTool: () => void;
}

export function BlogIndexView({ onOpenArticle, onOpenTool }: BlogIndexViewProps) {
  return (
    <main className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
          Classroom Seating Guides
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-600">
          Practical, original articles for teachers on classroom layout design, inclusive
          front-row placement, and building conflict-free seating charts in less time.
        </p>
      </div>

      <div className="mt-14 space-y-14 border-t border-slate-200 pt-14">
        {BLOG_ARTICLES.map((article, idx) => (
          <article
            key={article.slug}
            className="grid grid-cols-1 items-stretch gap-8 border-b border-slate-200 pb-14 last:border-b-0 last:pb-0 md:grid-cols-12"
          >
            <div className="md:col-span-5">
              <button
                type="button"
                onClick={() => onOpenArticle(article.slug)}
                className="block h-full w-full cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
              >
                <img
                  src={article.image}
                  alt={article.imageAlt}
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                />
              </button>
            </div>

            <div className="flex flex-col justify-center md:col-span-7">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>0{idx + 1}. {article.category}</span>
                <span aria-hidden="true">·</span>
                <span>{article.publishedDate}</span>
                <span aria-hidden="true">·</span>
                <span>{article.readTime}</span>
              </div>

              <h2 className="font-display mt-3 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                <button
                  type="button"
                  onClick={() => onOpenArticle(article.slug)}
                  className="cursor-pointer text-left transition-colors hover:text-blue-800"
                >
                  {article.title}
                </button>
              </h2>

              <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600">
                {article.excerpt}
              </p>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onOpenArticle(article.slug)}
                  className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-blue-800 transition-colors hover:text-blue-950"
                >
                  Read full article
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-16 rounded-xl border border-slate-200 bg-white p-8 sm:flex sm:items-center sm:justify-between sm:gap-8">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Ready to map your classroom?
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Open the free seating chart generator and test rows or table groups with your own roster.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenTool}
          className="mt-5 cursor-pointer rounded-lg bg-blue-800 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-900 whitespace-nowrap shrink-0 sm:mt-0"
        >
          Open Seating Tool
        </button>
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
  const otherArticles = BLOG_ARTICLES.filter((a) => a.slug !== article.slug);

  return (
    <main className="mx-auto max-w-[920px] px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
      <button
        type="button"
        onClick={onBackToBlog}
        className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to all guides
      </button>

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
                  <p key={i}>{paragraph}</p>
                ))}
              </div>

              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-5 list-disc space-y-2.5 pl-6 text-base leading-relaxed text-slate-700">
                  {section.bullets.map((bullet, i) => (
                    <li key={i}>{bullet}</li>
                  ))}
                </ul>
              )}

              {section.callout && (
                <aside className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
                  <p className="font-display text-base font-semibold text-slate-900">
                    {section.callout.title}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {section.callout.body}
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
              <button
                type="button"
                onClick={onOpenTool}
                className="cursor-pointer rounded-lg bg-blue-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-900"
              >
                Try this in the Seating Chart Tool
              </button>
            </div>
          </section>
        </div>
      </article>

      {/* Related articles */}
      <section className="mt-20 border-t border-slate-200 pt-12">
        <h2 className="font-display text-2xl font-semibold text-slate-900">
          More classroom seating guides
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2">
          {otherArticles.map((related) => (
            <article key={related.slug}>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>{related.category}</span>
                <span aria-hidden="true">·</span>
                <span>{related.readTime}</span>
              </div>
              <h3 className="font-display mt-2 text-lg font-semibold leading-snug text-slate-900">
                <button
                  type="button"
                  onClick={() => onOpenArticle(related.slug)}
                  className="cursor-pointer text-left transition-colors hover:text-blue-800"
                >
                  {related.title}
                </button>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{related.excerpt}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
