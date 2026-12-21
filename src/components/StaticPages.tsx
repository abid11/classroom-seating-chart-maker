import { useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { SITE_EMAIL, SITE_NAME } from '../data/seoContent';

interface AboutViewProps {
  onOpenTool: () => void;
  onOpenContact: () => void;
}

export function AboutView({ onOpenTool, onOpenContact }: AboutViewProps) {
  return (
    <main className="mx-auto max-w-[1000px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
          Built for calm mornings and fast planning periods
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-600">
          {SITE_NAME} is a free, browser-based classroom seating chart maker created so teachers
          can build, adjust, and print thoughtful room layouts without creating accounts, uploading
          rosters, or fighting cramped spreadsheets.
        </p>
      </div>

      <figure className="mt-12 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
        <img
          src="/src/assets/images/about_school_planning_1797880514676.jpg"
          alt="Calm contemporary faculty planning room with pale birch tables and natural window light."
          referrerPolicy="no-referrer"
          className="aspect-[16/9] w-full object-cover"
        />
      </figure>

      <div className="mt-14 grid grid-cols-1 gap-10 border-t border-slate-200 pt-12 md:grid-cols-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Privacy by architecture
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Student names are sensitive information. SeatPlan runs strictly inside your browser so
            rosters, front-row accommodations, and keep-apart notes never touch a remote database.
          </p>
        </div>

        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Rules that actually help
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Instead of endless manual swapping, mark front-row preferences and keep-apart pairs
            once, shuffle with our constraint-aware solver, and fine-tune by dragging any desk.
          </p>
        </div>

        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Made to print cleanly
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Every chart exports to a crisp landscape printout, high-resolution PNG image, or
            spreadsheet CSV—ready for substitute folders, binders, and morning routines.
          </p>
        </div>
      </div>

      <div className="mt-14 flex flex-wrap items-center gap-4 border-t border-slate-200 pt-10">
        <button
          type="button"
          onClick={onOpenTool}
          className="cursor-pointer rounded-lg bg-blue-800 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-900"
        >
          Open Seating Chart Maker
        </button>
        <button
          type="button"
          onClick={onOpenContact}
          className="cursor-pointer rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          Share Feedback
        </button>
      </div>
    </main>
  );
}

interface PrivacyViewProps {
  onResetCookiePreferences: () => void;
}

export function PrivacyView({ onResetCookiePreferences }: PrivacyViewProps) {
  return (
    <main className="mx-auto max-w-[760px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <h1 className="font-display text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
        Privacy Policy
      </h1>
      <p className="mt-3 text-sm text-slate-500">Last updated: December 2026</p>

      <div className="mt-10 space-y-10 text-base leading-relaxed text-slate-700">
        <section>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            1. Student rosters stay on your device
          </h2>
          <p className="mt-3">
            {SITE_NAME} is a client-side classroom seating chart maker. When you paste student
            names, configure rows or table groups, set front-row preferences, or add keep-apart
            pairs, all processing happens locally inside your web browser. We do not have user
            accounts, logins, or backend servers that collect, upload, or store student names.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            2. Local storage
          </h2>
          <p className="mt-3">
            To prevent accidental loss when you refresh the page, {SITE_NAME} saves your current
            seating chart draft and your cookie consent choice in your browser&apos;s{' '}
            <code className="font-mono text-sm text-slate-900">localStorage</code>. You can clear
            your roster at any time inside the tool using the Clear list button, or remove stored
            site data through your browser settings.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            3. Cookies &amp; third-party advertising (Google AdSense)
          </h2>
          <p className="mt-3">
            Cookies are small text files placed in your browser to remember preferences or support
            analytics and advertising services. While this tool does not require cookies to build
            or print seating charts, future versions of this website may display advertising served
            by third-party vendors, including Google AdSense.
          </p>
          <ul className="mt-4 list-disc space-y-2.5 pl-6">
            <li>
              Third-party vendors, including Google, use cookies to serve ads based on a
              user&apos;s prior visits to this website or other websites.
            </li>
            <li>
              Google&apos;s use of advertising cookies enables it and its partners to serve ads to
              visitors based on their visit to this site and/or other sites on the Internet.
            </li>
            <li>
              Users may opt out of personalized advertising by visiting{' '}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-blue-800 underline decoration-blue-200 underline-offset-4 hover:decoration-blue-800"
              >
                Google Ads Settings
              </a>
              .
            </li>
            <li>
              Alternatively, you may opt out of a third-party vendor&apos;s use of cookies for
              personalized advertising by visiting{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-blue-800 underline decoration-blue-200 underline-offset-4 hover:decoration-blue-800"
              >
                aboutads.info
              </a>
              .
            </li>
          </ul>
          <p className="mt-4">
            You can also update your cookie banner choice on this site at any time below:
          </p>
          <button
            type="button"
            onClick={onResetCookiePreferences}
            className="mt-3 cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            Update cookie preference
          </button>
        </section>

        <section>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            4. Children&apos;s privacy
          </h2>
          <p className="mt-3">
            {SITE_NAME} is designed for educators, administrators, and classroom facilitators. We do
            not knowingly collect personal information from children or students. Because rosters
            entered into the chart maker remain solely on the educator&apos;s local device, no
            student data is transmitted to us.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            5. Contact regarding privacy
          </h2>
          <p className="mt-3">
            If you have questions about this Privacy Policy, email us directly at{' '}
            <a
              href={`mailto:${SITE_EMAIL}`}
              className="font-medium text-blue-800 underline decoration-blue-200 underline-offset-4 hover:decoration-blue-800"
            >
              {SITE_EMAIL}
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  );
}

export function ContactView() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Feature request');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedHref, setSubmittedHref] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !message.trim()) {
      setError('Please include your name and a short message.');
      return;
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address or leave the email field blank.');
      return;
    }

    const subject = `[SeatPlan] ${topic} — ${name.trim()}`;
    const bodyLines = [
      `Name: ${name.trim()}`,
      email.trim() ? `Reply-To: ${email.trim()}` : '',
      `Topic: ${topic}`,
      '',
      message.trim(),
    ].filter(Boolean);

    const mailtoHref = `mailto:${SITE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
    setSubmittedHref(mailtoHref);
    window.location.href = mailtoHref;
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <main className="mx-auto max-w-[1000px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h1 className="font-display text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
            Contact Us
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Have a classroom layout idea, spotted a printing quirk, or want to suggest a guide
            topic? Send an email directly—every message goes straight to our inbox.
          </p>

          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Direct email</p>
            <a
              href={`mailto:${SITE_EMAIL}`}
              className="mt-1.5 flex items-center gap-2 text-base font-semibold text-slate-900 transition-colors hover:text-blue-800 break-all"
            >
              <Mail className="h-4 w-4 shrink-0 text-blue-800" aria-hidden="true" />
              {SITE_EMAIL}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
            >
              {copiedEmail ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  Email copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy email address
                </>
              )}
            </button>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
          >
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-slate-900">
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-slate-900">
                    Your email (optional)
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="teacher@school.edu"
                    className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-topic" className="block text-sm font-medium text-slate-900">
                  Topic
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
                >
                  <option value="Feature request">Feature request</option>
                  <option value="Printing or export question">Printing or export question</option>
                  <option value="Bug report">Bug report</option>
                  <option value="General feedback">General feedback</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-slate-900">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us how we can make SeatPlan more useful for your classroom..."
                  className="mt-2 block w-full resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm font-medium text-amber-800">
                  {error}
                </p>
              )}

              {submittedHref && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900">
                  <p className="font-medium">Opening your email app with this message ready to send.</p>
                  <p className="mt-1 text-emerald-800">
                    If your mail client didn&apos;t open automatically,{' '}
                    <a
                      href={submittedHref}
                      className="font-semibold underline underline-offset-2"
                    >
                      click here to open the draft
                    </a>{' '}
                    or email <span className="font-semibold">{SITE_EMAIL}</span> directly.
                  </p>
                </div>
              )}

              <button
                type="submit"
                className="w-full cursor-pointer rounded-lg bg-blue-800 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 sm:w-auto"
              >
                Open Email Draft
              </button>

              <p className="text-xs text-slate-500">
                This form opens your default email app via <code className="font-mono">mailto:</code> so no message data passes through any third-party backend.
              </p>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
