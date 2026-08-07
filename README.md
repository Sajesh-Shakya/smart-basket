## Smart Basket

**Live demo:** [https://smart-basket-phi.vercel.app](https://smart-basket-phi.vercel.app)

<!-- TODO: lead with the user problem and what our user interviews found —
     pull this from the original DRP write-up / project report, it isn't
     tracked anywhere in this repo so it can't be filled in automatically. -->

Smart Basket helps you build a shopping list, compares prices for it across
nearby supermarkets, and plans an efficient route between stores — so you
can shop for the best price without visiting every shop in town. You can
also split a list with others and shop as a group, each claiming different
items.

> **Note:** Product and pricing data (Aldi, Tesco, Waitrose) is currently a
> seeded demo dataset, not a live price feed — see [prisma/productData/](prisma/productData/).

### About the Project

This is DRP Group 24's project (2024-2025 cohort). The app uses:

- Next.js
- TypeScript
- Prisma ORM
- PostgreSQL (hosted on Supabase)
- Docker (local development)
- Prettier

## Getting Started

1. Ensure you have the following installed:

   - [Node.js](https://nodejs.org/en/download)
   - [Docker](https://www.docker.com/products/docker-desktop)
   - Conventional Commit extension for your IDE (for commit message formatting)

2. Clone the repository:

   ```shell
   git clone https://github.com/Sajesh-Shakya/smart-basket.git
   ```

3. Install the packages:

   ```shell
   npm install
   ```

4. Duplicate the `.env.template` file and rename it to `.env`, then fill in
   the required environment variables as directed. For local development
   against Docker Compose Postgres, only `DATABASE_URL`/`DIRECT_URL` matter;
   `NEXT_PUBLIC_SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_ANON_KEY` and
   `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` are needed for the realtime shared-list
   feature and the store map/travel times respectively.

5. Start the local PostgreSQL database using Docker:

   ```shell
   docker compose up -d
   ```

6. Generate the Prisma client and apply migrations:

   ```shell
   npx prisma migrate dev
   ```

7. Start the development server:
   ```shell
   npm run dev
   ```

## Useful Commands:

### Prisma

- Seed the database with example data:

  ```shell
  npx prisma db seed
  ```

- View the Prisma Studio:

  ```shell
  npx prisma studio
  ```

- Apply migrations to the database (run this after making changes to the Prisma schema):
  ```shell
  npx prisma migrate dev
  ```
- Reset the database:
  ```shell
  npx prisma migrate reset
  ```

### Prettier

- Format the codebase:
  ```shell
  npm run format
  ```

## Deployment notes

- **Frontend + server actions**: deployed to Vercel, connected to this
  GitHub repo. There's no separate backend service — all data access runs
  through Next.js Server Actions inside the same deployment.
- **Database**: Supabase-hosted Postgres. Row Level Security is enabled on
  every table with no policies granted to `anon`/`authenticated`, except a
  SELECT-only policy on `ShoppingList` and `ClaimedSharedCategory` — those
  two are read via Supabase Realtime for live shared-list updates, and
  Realtime's `postgres_changes` respects RLS on the subscribing role, so a
  SELECT policy is required for change events to be delivered (see
  `prisma/migrations/manual_rls_lockdown.sql` for the full policy and the
  reasoning). All writes go through Prisma's direct connection, which
  bypasses RLS as the table owner — the app itself is unaffected by the
  lockdown; only unauthenticated REST/API access is blocked.
- Migrations in `prisma/migrations/` apply cleanly with
  `npx prisma migrate deploy` in most environments. If you hit an advisory
  lock timeout against a pooled Supabase connection, apply each
  `migration.sql` directly with `npx prisma db execute --file <path> --schema prisma/schema.prisma`
  in order, then record them with `npx prisma migrate resolve --applied <name>`
  (or insert matching rows into `_prisma_migrations` — see git history on
  this file for the exact process used during initial setup).
