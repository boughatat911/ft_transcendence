import Link from "next/link";

/**
 * Tiny inline renderer for legal copy (no dangerouslySetInnerHTML).
 *   **bold**            -> <strong>
 *   [label](href)       -> link (internal, anchor, mailto, or external)
 *   [placeholder text]  -> amber highlight so unfinished values stand out
 */
const TOKEN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|\[[^\]]+\])/g;
const LINK = /^\[([^\]]+)\]\(([^)]+)\)$/;
const linkClass =
  "font-medium text-indigo-600 underline decoration-indigo-200 underline-offset-2 transition-colors hover:text-indigo-700 hover:decoration-indigo-400";

export default function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(TOKEN).map((part, i) => {
        if (!part) return null;

        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={i} className="font-semibold text-slate-900">{part.slice(2, -2)}</strong>;
        }

        const link = LINK.exec(part);
        if (link && link[1] && link[2]) {
          const label = link[1];
          const href = link[2];
          if (href.startsWith("/") && !href.startsWith("//")) {
            return <Link key={i} href={href} className={linkClass}>{label}</Link>;
          }
          const external = href.startsWith("http");
          return (
            <a
              key={i}
              href={href}
              className={linkClass}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {label}
            </a>
          );
        }

        if (part.startsWith("[") && part.endsWith("]")) {
          return (
            <mark key={i} className="rounded bg-amber-100 px-1 text-amber-900">
              {part}
            </mark>
          );
        }

        return part;
      })}
    </>
  );
}
