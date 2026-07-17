# Product Management Dashboard

Next.js App Router dashboard for browsing and managing a large product catalog (10k seeded items). Search, filters, and page live in the URL. Built with TypeScript, Tailwind, TanStack Query, React Hook Form, and Zod.

## Run

Node 18.18+ (20 recommended):

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

```bash
npm run build
npm run start
npm run lint
```

Use `?view=scroll` for the virtualized infinite-scroll list instead of the paginated table.

## Structure

```
app/                         # routes, layout, API handlers
  api/products/              # list/create, update/delete, SKU check
  page.tsx                   # server prefetch + hydrate React Query
  error.tsx                  # route error UI
src/
  features/products/         # UI, hooks, schemas, query keys, client API
  components/ui/             # shared Button, Modal, Pagination, etc.
  lib/                       # apiFetch, query client, debounce
  server/                    # in-memory store + seed data
```

Product stuff stays under `features/products`. Shared UI and helpers sit outside so other features can reuse them later. `src/server` is only pulled in from Route Handlers and the server page.

## Decisions that mattered

**API as Route Handlers** — keeps a real HTTP boundary and lets the page prefetch on the server instead of shipping a client-only mock.

**URL owns list state** — `search`, `status`, `category`, `page`, `view` so links are shareable and refresh doesn’t wipe filters.

**Large lists** — server paginates; the table never loads 10k rows. Infinite mode uses `@tanstack/react-virtual`. Search is debounced and aborted; the next page is prefetched after a successful fetch.

**Zod shared client/server** — same rules for the form and POST/PATCH. Electronics requires weight > 0; SKU uniqueness is checked async on submit via `/api/products/check-sku`.

The mock store adds a bit of latency and occasional mutation failures so loading/error/rollback paths are easy to see locally.

## Caching

Query keys are nested under `['products']`:

- `['products', 'list', filters]` — paginated table
- `['products', 'infinite', filters]` — infinite scroll

Mutations update those caches in place instead of invalidating the whole list:

- **Edit / delete** — cancel in-flight queries → snapshot → patch (or remove) that one item across matching list caches → rollback from the snapshot if the request fails → reconcile on success
- **Create** — wait for the server id, then insert; still no full-list refetch

Defaults: `staleTime: 30s`, `refetchOnWindowFocus: false`. The home page also prefetches the first page on the server and hydrates the client cache so the first paint already has data.

## If I had more time

- Swap the in-memory store for a real DB (same handler contracts)
- E2E around filters, optimistic rollback, and SKU validation
- Cursor pagination for infinite scroll if writes can race
- Bulk actions and better table a11y
