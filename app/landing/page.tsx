import Link from "next/link";

const GITHUB_URL = "https://github.com";

const FEATURES = [
  {
    title: "Legal Q&A",
    body: "Ask anything about Indian law and get answers with exact section citations from the IPC, CrPC, and the Constitution.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
      </svg>
    ),
  },
  {
    title: "Document Analysis",
    body: "Upload contracts, FIRs, agreements, and legal notices. Ask questions about your own documents and get grounded answers.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
        <path d="M14 2v6h6" />
        <path d="M9 13h6" />
        <path d="M9 17h6" />
      </svg>
    ),
  },
  {
    title: "Contradiction Detection",
    body: "Upload multiple related documents and surface conflicting clauses, inconsistencies, and legally significant contradictions.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
        <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      </svg>
    ),
  },
];

const STEPS = [
  {
    n: "01",
    title: "Upload your documents",
    body: "Drop in PDFs of contracts, FIRs, or notices. We chunk them by legal section and index the embeddings locally.",
  },
  {
    n: "02",
    title: "Ask in plain English",
    body: "No legalese needed. Ask the question the way you'd ask a lawyer, and the system retrieves the relevant sections.",
  },
  {
    n: "03",
    title: "Get cited legal answers",
    body: "Every answer cites the exact section and document it came from, so you can verify the source yourself.",
  },
];

export default function Landing() {
  return (
    <main className="min-h-screen bg-[#070B17] text-white selection:bg-blue-500/40">
      {/* Animated gradient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-blue-600/20 blur-[140px]" />
        <div className="absolute top-[40%] -right-40 h-[500px] w-[500px] rounded-full bg-indigo-600/15 blur-[120px]" />
        <div className="absolute bottom-0 -left-40 h-[400px] w-[600px] rounded-full bg-cyan-500/10 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-white/5 bg-[#070B17]/70 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/15 ring-1 ring-blue-500/40">
              <svg
                className="h-4 w-4 text-blue-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3v18" />
                <path d="M5 21h14" />
                <path d="M5 7h14" />
                <path d="M5 7l-3 7a4 4 0 008 0l-3-7" />
                <path d="M19 7l-3 7a4 4 0 008 0l-3-7" />
              </svg>
            </span>
            <span className="text-base font-semibold tracking-tight">LexAI</span>
          </Link>
          <Link
            href="/"
            className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white shadow-[0_0_20px_-5px_rgba(59,130,246,0.7)] transition hover:bg-blue-400"
          >
            Open App
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative px-6 pt-24 sm:pt-32">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-200 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.9)]" />
            Open Source · Free to Use
          </span>
          <h1 className="mt-6 bg-gradient-to-b from-white to-slate-300 bg-clip-text text-4xl font-bold leading-[1.1] tracking-tight text-transparent sm:text-6xl">
            The Harvey AI for Indian Law
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base text-slate-400 sm:text-lg">
            Upload legal documents, ask questions in plain English, and get
            cited answers from Indian law. Built on RAG over IPC, CrPC, and the
            Constitution.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="group inline-flex items-center gap-2 rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_30px_-5px_rgba(59,130,246,0.7)] transition hover:bg-blue-400 hover:shadow-[0_0_40px_-5px_rgba(59,130,246,0.85)]"
            >
              Start for Free
              <span className="transition-transform group-hover:translate-x-0.5">→</span>
            </Link>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-100 backdrop-blur transition hover:border-white/20 hover:bg-white/10"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2c-3.2.7-3.87-1.36-3.87-1.36-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.76 2.69 1.25 3.34.96.1-.74.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.18-3.1-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.18 1.18.92-.26 1.91-.39 2.89-.39s1.97.13 2.89.39c2.21-1.49 3.18-1.18 3.18-1.18.62 1.58.23 2.75.11 3.04.74.81 1.18 1.84 1.18 3.1 0 4.43-2.7 5.4-5.27 5.69.41.36.78 1.06.78 2.13v3.16c0 .31.21.68.79.56C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5z" />
              </svg>
              View on GitHub
            </a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative px-6 pt-32">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-5 md:grid-cols-3">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl transition duration-300 hover:border-blue-400/30 hover:bg-white/[0.05] hover:shadow-[0_0_40px_-10px_rgba(59,130,246,0.4)]"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/40 to-transparent opacity-60"
                />
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/25 to-blue-500/5 text-blue-300 ring-1 ring-blue-500/30">
                  <span className="block h-5 w-5">{f.icon}</span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-white">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {f.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="relative px-6 pt-32">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <h2 className="bg-gradient-to-b from-white to-slate-300 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
              How it works
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-slate-400">
              From PDF to cited legal answer in three steps.
            </p>
          </div>

          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {STEPS.map((s) => (
              <li
                key={s.n}
                className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-white/[0.01] p-6 backdrop-blur-xl"
              >
                <span className="text-xs font-semibold tracking-[0.2em] text-blue-400">
                  STEP {s.n}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-white">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {s.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="relative px-6 pt-32">
        <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-500/10 via-transparent to-indigo-500/10 p-10 text-center shadow-[0_0_60px_-20px_rgba(59,130,246,0.5)] backdrop-blur-xl">
          <h2 className="bg-gradient-to-b from-white to-slate-300 bg-clip-text text-2xl font-bold text-transparent sm:text-3xl">
            Ready to query Indian law?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-400">
            Bring your own Gemini key. Documents stay on your machine.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_30px_-5px_rgba(59,130,246,0.7)] transition hover:bg-blue-400"
          >
            Open the App
            <span>→</span>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative mt-32 border-t border-white/5 px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-xs text-slate-500 sm:flex-row">
          <p>Built with Claude API and Gemini</p>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition hover:text-blue-300"
          >
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2c-3.2.7-3.87-1.36-3.87-1.36-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.76 2.69 1.25 3.34.96.1-.74.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.18-3.1-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.18 1.18.92-.26 1.91-.39 2.89-.39s1.97.13 2.89.39c2.21-1.49 3.18-1.18 3.18-1.18.62 1.58.23 2.75.11 3.04.74.81 1.18 1.84 1.18 3.1 0 4.43-2.7 5.4-5.27 5.69.41.36.78 1.06.78 2.13v3.16c0 .31.21.68.79.56C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5z" />
            </svg>
            GitHub
          </a>
          <p>Open Source · MIT License</p>
        </div>
      </footer>
    </main>
  );
}
