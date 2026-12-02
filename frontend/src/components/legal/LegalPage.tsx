import Link from "next/link";
import type { LegalBlock, LegalDocument } from "@/types/legal";
import { company, mail } from "@/data/legal/company";
import RichText from "@/components/legal/RichText";
import TableOfContents from "@/components/legal/TableOfContents";

interface LegalPageProps {
  doc: LegalDocument;
  related: { label: string; href: string };
}

function Block({ block }: { block: LegalBlock }) {
  switch (block.type) {
    case "p":
      return (
        <p className="mt-4 leading-7 text-slate-600">
          <RichText text={block.text} />
        </p>
      );
    case "h3":
      return <h3 className="mt-6 text-base font-semibold text-slate-900">{block.text}</h3>;
    case "ul":
      return (
        <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-slate-600 marker:text-slate-400">
          {block.items.map((item) => (
            <li key={item}>
              <RichText text={item} />
            </li>
          ))}
        </ul>
      );
    case "note":
      return (
        <aside className="mt-5 rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm leading-6 text-indigo-900">
          <RichText text={block.text} />
        </aside>
      );
    case "contact": {
      const email = block.kind === "privacy" ? company.privacyEmail : company.supportEmail;
      return (
        <address className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm not-italic leading-7 text-slate-600">
          <p className="font-semibold text-slate-900">
            <RichText text={company.legalName} />
          </p>
          <p>
            <RichText text={company.address} />
          </p>
          <p>
            <RichText text={company.registration} />
          </p>
          <p>
            <RichText text={mail(email)} />
          </p>
        </address>
      );
    }
  }
}

export default function LegalPage({ doc, related }: LegalPageProps) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur print:hidden">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-white stroke-[2.2]" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 17l6-6 4 4 8-8" />
                <path d="M14 7h7v7" />
              </svg>
            </span>
            {company.productName}
          </Link>
          <nav aria-label="Legal" className="flex items-center gap-1 text-sm">
            <Link href="/terms" className="rounded-md px-3 py-1.5 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
              Terms
            </Link>
            <Link href="/privacy" className="rounded-md px-3 py-1.5 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
              Privacy
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="mb-10 max-w-3xl">
          <p className="text-sm font-medium text-indigo-600">Legal</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{doc.title}</h1>
          <p className="mt-3 text-lg leading-8 text-slate-600">
            <RichText text={doc.intro} />
          </p>
          <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-1 text-sm">
            <div className="flex gap-2">
              <dt className="text-slate-500">Effective</dt>
              <dd className="font-medium">{doc.effectiveDate}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-slate-500">Last updated</dt>
              <dd className="font-medium">{doc.lastUpdated}</dd>
            </div>
          </dl>
        </div>

        <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10">
          <TableOfContents items={doc.sections.map(({ id, title }) => ({ id, title }))} />

          <div className="min-w-0">
            <section
              aria-label="Summary"
              className="mb-6 rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm"
            >
              <h2 className="text-sm font-semibold text-indigo-600">The short version</h2>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-700">
                {doc.highlights.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <svg viewBox="0 0 24 24" className="mt-1 h-4 w-4 shrink-0 fill-none stroke-emerald-600 stroke-[2.4]" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-slate-400">This summary is for convenience. The full text below is what applies.</p>
            </section>

            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 print:border-0 print:p-0 print:shadow-none">
              {doc.sections.map((section, index) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-24 border-t border-slate-100 pt-8 first:border-0 first:pt-0 [&:not(:first-child)]:mt-8"
                >
                  <h2 className="group text-xl font-semibold tracking-tight text-slate-900">
                    <span className="mr-2 tabular-nums text-slate-400">{index + 1}.</span>
                    {section.title}
                    <a
                      href={`#${section.id}`}
                      aria-label={`Link to section: ${section.title}`}
                      className="ml-2 text-slate-300 opacity-0 transition-opacity hover:text-indigo-600 focus:opacity-100 group-hover:opacity-100 print:hidden"
                    >
                      #
                    </a>
                  </h2>
                  {section.blocks.map((block, i) => (
                    <Block key={i} block={block} />
                  ))}
                </section>
              ))}
            </article>

            <nav aria-label="Related" className="mt-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
              <Link href="/" className="text-sm font-medium text-slate-500 transition-colors hover:text-slate-900">
                ← Back to {company.productName}
              </Link>
              <Link
                href={related.href}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-indigo-300 hover:text-indigo-600"
              >
                {related.label} →
              </Link>
            </nav>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-400 print:hidden">
        © {new Date().getFullYear()} <RichText text={company.legalName} />. All rights reserved.
      </footer>
    </div>
  );
}
