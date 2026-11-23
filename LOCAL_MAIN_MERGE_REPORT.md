# Local main merge report

Date: 22 November 2026. Repository: `/Users/Apple/ft_transcendence`. Target branch: `boughatat`.

## What was fetched and merged

Fetched `origin/main` from GitHub. Its latest fetched commit was `00b974878b5f4ea3fb981d3dccda7e434c00cf3b` — “Merge pull request #7 from boughatat911/oufarah”. This is the latest state at the time of fetch, not a guarantee against later remote pushes.

The checkout already had an unfinished merge of older main `2d229d6`, with its conflicts marked resolved. I preserved that staged result and completed it locally as `cb35364` (“Merge previous main integration into boughatat”). I then merged the fetched `origin/main` into `boughatat`.

No push was performed. Local `main` was not checked out or moved. Remote-tracking `origin/main` was refreshed by fetch.

## Backup and local edits

- Backup branch: `backup/boughatat-before-main-20261122`, pointing to original HEAD `40d8c31`.
- Staged/unstaged patch backups and original refs/status: `/private/tmp/main-merge-backup-20261122/`.
- The unstaged guide-ignore entries and backend lockfile edit were saved in a named Git stash before merging. They are restored after the merge; the stash is retained as an additional backup.
- Six learning guides remain local files; they must remain ignored and were not added to the merge commit.
- Old generated frontend `.next` output was moved to `/private/tmp/main-merge-backup-20261122/frontend-next-before-merge` before rebuilding, because it still referenced routes that moved into `(protected)`.

## Seven conflicts resolved

| File | Resolution |
| --- | --- |
| `Makefile` | Kept local development, lint, database and seed commands. Incorporated main's Docker build, reset and re targets. Renamed the direct application build target to `build-local` to avoid two conflicting `build` recipes. `re` runs down/build/up in order. `reset` is defined but was not executed. |
| `backend/.gitignore` | Accepted main's deletion; the root ignore rules still cover dependencies, build output and secrets. |
| `backend/Dockerfile` | Combined main's Node 24 image choice with the existing migration-script copy and production build. Exposes port 5000 to match the merged server setup. |
| `backend/src/app.module.ts` | Kept Inventory, Product, Categories, StockMovement, Purchase, Caisse, Sales and Expenses; retained Users, Organization, Employee and Mail; added main's AiModule. Kept databaseConfig, auto-loaded feature entities and synchronize=false rather than restricting entities to User/Organization or enabling schema synchronization. Removed the obsolete Observe import/export because the merged package manifest no longer supplies that dependency. |
| `backend/src/main.ts` | Kept global validation, configurable credentialed CORS and cookie parsing once. Incorporated listening on 0.0.0.0. Port fallback remains 5000. |
| `docker-compose.yml` | Removed duplicate/conflicting service sections. Retained the migrate service and backend dependency on successful migration. Kept PostgreSQL 17 and the existing postgres_data volume definition instead of downgrading an existing 17 data directory to 16. Backend/proxy now use port 5000. Backend reads .env for auth/mail/AI settings. Database settings accept DB_* names with POSTGRES_* fallbacks. All services use the default shared Compose network. |
| Root `package-lock.json` | Preserved the current branch's lockfile rather than main's empty lockfile; it matches the local root package.json dependency definitions. Root package.json is not tracked in the fetched main tree. |

Additional integration edit: `frontend/next.config.ts` now defaults the API rewrite to `http://localhost:5000`, matching main's auth/AI browser URLs. Compose uses `BACKEND_URL=http://backend:5000`.

## What incoming main adds

The merge brings the updated landing page, AI frontend/backend module, dashboard charts, purchase/sales/settings/help changes, invitation/auth UI changes, dependencies and HOWTORUN.md. It also accepts main's removed legacy help-support/sales-orders routes and retired documentation. Use `git diff cb35364..HEAD --stat` after the merge commit to inspect the full incoming file list.

Inventory/Caisse component files, their page implementation and their API helpers were preserved. The compact green notification remains. No SKU or multiple-warehouse UI was reintroduced.

## Verification performed

| Check | Result |
| --- | --- |
| Git unresolved paths / conflict-marker scan | No unresolved merge paths or conflict markers remained. |
| Backend `npm ci` | Passed using the merged backend lockfile. |
| Frontend `npm ci` | Passed using the merged frontend lockfile, including chart/icon dependencies. |
| Backend `npm run build` | Passed. |
| Frontend `npm run build` | Passed on retry; first run compiled but stopped at the installed Next.js security advisory. The retry still reported the advisory and a multiple-lockfile workspace-root warning. No dependency upgrade was performed. |
| Frontend TypeScript check | Checked again after generating fresh route types. |
| Docker Compose configuration | Passed `config --quiet` with dummy database settings. No containers or volumes were created/removed. |
| Makefile dry run | Build, build-local and re targets parsed and expanded successfully; no targets were executed. |
| Backend unit tests | 1 passed, 2 failed. Incoming AI controller/service test modules instantiate AiService without ConfigService. These tests need configuration/provider mocks; no AI request was sent. |
| Backend lint | Failed: unawaited promise in `backend/src/organization/organization.service.ts:40`; also unused-variable warnings. |
| Frontend source lint | Failed: 9 errors and 23 warnings, including unescaped apostrophes in invitation/dashboard pages, effect-state rules in settings/AuthContext, and explicit any in AuthContext. |
| Integration/database/browser tests | Not run for this merge. No migration, seed, live database write or external message was performed. |

## Remaining integration issues — merge completion is not production readiness

1. The incoming Organization entity uses organization_name, phoneNumber, ownerUserId, createDat and updateDat. Existing SQL migrations still define the previous organization shape and do not create the new users/invitations schema. With synchronize=false, an explicit auth/schema migration is still required for a fresh or old baseline database. I did not turn on destructive automatic schema synchronization or invent owners for existing organizations.
2. Inventory/Caisse services still use CURRENT_ORGANIZATION_ID=1 rather than the authenticated organization; their controllers are not yet guarded by the new auth code. This was already present in the earlier integration.
3. Existing app integration-test fixtures still use the old Organization.name shape and require updating alongside the auth/schema integration.
4. AiService now participates in application startup and requires GROQ_API_KEY; auth requires JWT_SECRET and other auth/mail settings. The `.env` contents were not printed or replaced. A successful build does not prove those runtime settings are present.
5. Upstream lint/test failures and the reported Next.js advisory remain; the merge does not claim an all-green release.
6. Incoming frontend auth/AI code contains localhost:5000 URLs. The local port configuration matches them, but deployment on another host needs configurable URLs and an authentication/proxy review.

## What to do next

Review this local merge first. Then coordinate auth-schema migrations and organization scoping with the authentication owner, fix the listed tests/lint issues, and run isolated integration/browser checks. No push is needed to inspect or test the local result.

## Follow-up: environment/startup repair (23 November 2026)

The team settings from `.env_new` were merged into the project's `.env`; the project's original DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD and DB_NAME were preserved. POSTGRES_* aliases point to the same project database. Auth, SMTP and AI settings were added without printing credentials. Startup defaults now select `.env` again; `.env_new` remains ignored and is not the active configuration.

The failing container had PostgreSQL 16 attached to an existing PostgreSQL 17 data directory. It was recreated with 17, retaining the same volume. No reset/down -v was run. A private backup was taken before migration in `/private/tmp/project-env-before-team-merge-20261123/`.

Added migration `005-auth-schema-compatibility.sql` for users/invitations and compatible organization fields. It preserves old organization IDs and columns. Legacy organizations have no invented owner: ownerUserId remains null until explicitly assigned. The migration was tested on isolated PostgreSQL, including replay, before it was applied to the project database. The earlier missing auth-table/schema issue above is addressed for this legacy baseline; authenticated organization selection in Inventory/Caisse remains a separate unfinished integration.

The frontend Docker build now sets BACKEND_URL before Next.js compiles its rewrite manifest, so `/api` reaches the backend container rather than localhost inside the frontend container.

`make up` completed successfully. Frontend, backend and PostgreSQL are running. HTTP 200 checks passed for `/`, `/signin`, `/inventory`, `/caisse`, direct/proxied products, current warehouse, inventory statistics and active caisse session. Database counts before/after remain 21 products, 9 sales and 5 sessions. These are startup/read-path checks; no checkout, signup, external email, or AI request was made. The earlier unrelated lint/unit-test failures were not changed by this repair. No push performed.
