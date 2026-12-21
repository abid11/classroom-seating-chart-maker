import { useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { ARRANGEMENT_PATTERNS, HOME_FAQ, HOW_TO_STEPS } from '../data/seoContent';
import { BLOG_ARTICLES } from '../data/blogArticles';

interface HomeSeoSectionProps {
  onOpenArticle: (slug: string) => void;
  onOpenBlog: () => void;
}

export function HomeSeoSection({ onOpenArticle, onOpenBlog }: HomeSeoSectionProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="no-print">
      {/* How to make a seating chart */}
      <section
        aria-labelledby="how-to-heading"
        className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 sm:py-28 lg:px-8"
      >
        <div className="max-w-2xl">
          <h2
            id="how-to-heading"
            className="font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
          >
            How to make a seating chart in minutes
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            This classroom seating chart maker skips sign-up screens and clunky templates so you
            can go from a raw roster list to a printed floor plan during one planning period.
          </p>
        </div>

        <ol className="mt-14 grid grid-cols-1 gap-x-10 gap-y-12 border-t border-slate-200 pt-12 md:grid-cols-2 lg:grid-cols-4">
          {HOW_TO_STEPS.map((step) => (
            <li key={step.number} className="flex flex-col">
              <span className="font-mono text-sm font-medium text-blue-800 tabular-nums">
                {step.number}.
              </span>
              <h3 className="font-display mt-3 text-xl font-semibold tracking-tight text-slate-900">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Seating arrangements that work */}
      <section
        aria-labelledby="arrangements-heading"
        className="border-y border-slate-200 bg-white"
      >
        <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <h2
                id="arrangements-heading"
                className="font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
              >
                Seating arrangements that work in real classrooms
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Different lessons demand different desk geometry. Switch layouts in seconds and
                test how each structure affects walkways, sightlines, and student pairing before
                moving a single chair.
              </p>
              <button
                type="button"
                onClick={onOpenBlog}
                className="mt-8 inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-blue-800 transition-colors hover:text-blue-950"
              >
                Read classroom seating guides
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="divide-y divide-slate-200 lg:col-span-7">
              {ARRANGEMENT_PATTERNS.map((item) => (
                <article key={item.title} className="py-6 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {item.recommendedConfig}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-blue-800">{item.bestFor}</p>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured guides preview */}
      <section
        aria-labelledby="guides-preview-heading"
        className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="guides-preview-heading"
              className="font-display text-3xl font-semibold tracking-tight text-slate-900"
            >
              Practical guides for teachers
            </h2>
            <p className="mt-2 text-base text-slate-600">
              Original articles on desk layouts, front-row accommodations, and calm routines.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenBlog}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 transition-colors hover:decoration-blue-800 whitespace-nowrap"
          >
            View all articles
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
          {BLOG_ARTICLES.slice(0, 3).map((article) => (
            <article key={article.slug} className="group flex flex-col">
              <button
                type="button"
                onClick={() => onOpenArticle(article.slug)}
                className="cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-slate-100 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={article.image}
                    alt={article.imageAlt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
              </button>

              <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                <span>{article.category}</span>
                <span aria-hidden="true">·</span>
                <span>{article.readTime}</span>
              </div>

              <h3 className="font-display mt-2 text-lg font-semibold leading-snug text-slate-900">
                <button
                  type="button"
                  onClick={() => onOpenArticle(article.slug)}
                  className="cursor-pointer text-left transition-colors hover:text-blue-800"
                >
                  {article.title}
                </button>
              </h3>

              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
                {article.excerpt}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section
        aria-labelledby="faq-heading"
        className="border-t border-slate-200 bg-white"
      >
        <div className="mx-auto max-w-[900px] px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <h2
            id="faq-heading"
            className="font-display text-center text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
          >
            Frequently asked questions
          </h2>

          <div className="mt-12 divide-y divide-slate-200 border-y border-slate-200">
            {HOME_FAQ.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
                  >
                    <span className="font-display text-lg font-medium text-slate-900">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-slate-700' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-6 pr-8 text-sm leading-relaxed text-slate-600">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
