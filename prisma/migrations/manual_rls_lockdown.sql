-- Row Level Security lockdown for Supabase.
--
-- This app does not use Supabase's REST/PostgREST API for data access —
-- all reads/writes go through Next.js server actions using Prisma with a
-- privileged direct Postgres connection (DATABASE_URL / DIRECT_URL), which
-- is unaffected by RLS. The Supabase anon/publishable key is used
-- client-side ONLY for Realtime subscriptions (listening to postgres_changes
-- on ShoppingList and ClaimedSharedCategory, in saved-lists/page.tsx and
-- shared-list/[id]/page.tsx respectively).
--
-- Policy: enable RLS on every table. Grant NO policies at all except a
-- SELECT-only policy on the two tables above, for the anon role.
--
-- That SELECT policy is required, not optional: Supabase Realtime's
-- postgres_changes checks RLS on the subscribing role before delivering an
-- event — confirmed empirically (a channel joins fine with zero policies,
-- but never receives a broadcast; adding SELECT-only anon policies made
-- events arrive immediately). REST reads and Realtime delivery are gated by
-- the same SELECT permission in Postgres; they can't be separated. Given
-- this app's data (shopping lists, product prices) isn't sensitive and
-- there's no real auth to scope by, opening SELECT with USING (true) on
-- just these two tables is an acceptable, minimal trade-off — every other
-- table keeps zero grants, and INSERT/UPDATE/DELETE stay blocked
-- everywhere, verified against the live REST API (42501 on write attempts).

ALTER TABLE "Store" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ShoppingList" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SharedList" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ClaimedSharedCategory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "_CategoryToProduct" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "_CategoryToShoppingList" ENABLE ROW LEVEL SECURITY;

-- With RLS enabled and no policy, every role except the table owner (the
-- Postgres user Prisma connects as) is denied all access by default.
-- Prisma's DATABASE_URL/DIRECT_URL connect as the "postgres" role (table
-- owner), which always bypasses RLS regardless of policies — the app's own
-- reads/writes are unaffected by anything below.

CREATE POLICY "realtime_select" ON "ShoppingList"
  FOR SELECT TO anon USING (true);

CREATE POLICY "realtime_select" ON "ClaimedSharedCategory"
  FOR SELECT TO anon USING (true);

-- Realtime publication: on a fresh Supabase project supabase_realtime starts
-- with NO tables attached. Without this, postgres_changes never fires
-- regardless of RLS — the publication controls what change events exist at
-- all; RLS then controls who receives them. Add exactly the tables the app
-- subscribes to, not every table, to keep the change-event surface minimal.
ALTER PUBLICATION supabase_realtime ADD TABLE "ShoppingList";
ALTER PUBLICATION supabase_realtime ADD TABLE "ClaimedSharedCategory";
