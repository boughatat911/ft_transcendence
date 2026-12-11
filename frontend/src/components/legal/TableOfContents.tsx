"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { useTranslation } from "@/i18n/TranslationContext";

export interface TocItem {
  id: string;
  title: string;
}

export default function TableOfContents({ items }: { items: readonly TocItem[] }) {
  const { t } = useTranslation();
  const [active, setActive] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    const targets = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -65% 0px" },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  const closeMobile = (e: MouseEvent<HTMLAnchorElement>) => {
    e.currentTarget.closest("details")?.removeAttribute("open");
  };

  const list = (
    <ol className="space-y-0.5 text-sm">
      {items.map((item, index) => {
        const isActive = active === item.id;
        return (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              onClick={closeMobile}
              aria-current={isActive ? "location" : undefined}
              className={`flex gap-2 rounded-md px-2.5 py-1.5 transition-colors motion-reduce:transition-none ${
                isActive
                  ? "bg-indigo-50 font-medium text-indigo-700"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <span className="w-5 shrink-0 tabular-nums text-slate-400">{index + 1}.</span>
              <span>{item.title}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );

  return (
    <>
      <details className="rounded-xl border border-slate-200 bg-white shadow-sm lg:hidden print:hidden">
        <summary className="cursor-pointer select-none px-4 py-3 text-sm font-medium text-slate-900">
          {t('pub.onThisPage')}
        </summary>
        <nav aria-label={t("pub.tableOfContentsAria")} className="border-t border-slate-100 p-2">
          {list}
        </nav>
      </details>

      <nav
        aria-label={t("pub.tableOfContentsAria")}
        className="sticky top-24 hidden max-h-[calc(100vh-8rem)] self-start overflow-y-auto lg:block print:hidden"
      >
        <p className="mb-2 px-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">{t('pub.onThisPage')}</p>
        {list}
      </nav>
    </>
  );
}
