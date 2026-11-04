# PROJECT_MAP

## [TECH_STACK]
- Runtime: Next.js 16.4.2 (App Router, React 19.3, TypeScript 5)
- Styling: Tailwind CSS 4, tw-animate-css, shadcn/ui, @base-ui/react
- Icons: lucide-react
- Motion: motion
- Validation: zod 4
- Package manager: bun (bun.lock) / npm
- Lint: eslint 9 + eslint-config-next
- Static reference: public/sellerflow.html (design source of truth)
- Date: 2026-10

## [SYSTEM_FLOW]
User -> TopBare (search, locale, notifications, avatar) -> route page -> feature components -> (future) API.
Pages in scope: help, sales, settings. Next (out of scope now): purchases.

## [ARCHITECTURE]
- Feature-based under src/components/<feature> and src/app/<feature>.
- Shared UI primitives in src/components/ui.
- Shared helpers in src/lib/utils.ts.
- Layout: src/app/layout.tsx wraps TopBare + page content.
- No API client yet; data fetched inline via TODOs.

## [ORPHANS & PENDING]
- purchases page (explicitly deferred).
- API integration (frontend currently uses static mock data).
- sidebar extended nav (only in-scope routes).