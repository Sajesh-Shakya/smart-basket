-- Row Level Security lockdown for Supabase.
--
-- This app does not use Supabase's REST/PostgREST API for data access —
-- all reads/writes go through Next.js server actions using Prisma with a
-- privileged direct Postgres connection (DATABASE_URL / DIRECT_URL), which
-- is unaffected by RLS. The Supabase anon/publishable key is used
-- client-side ONLY for Realtime subscriptions (listening to postgres_changes
-- on ShoppingList and ClaimedSharedCategory).
--
-- Policy: enable RLS on every table, grant NO policies to anon/authenticated.
-- This blocks all direct REST access (select/insert/update/delete) via the
-- API while leaving Realtime change-event delivery working, since Realtime
-- change events are independent of RLS SELECT policies as long as the
-- publication includes the table (see supabase_realtime publication below).
-- If document/data confidentiality mattered for realtime payloads we'd need
-- RLS-aware Realtime policies too, but this app's data (shopping lists,
-- product prices) is not sensitive — the goal here is simply to prevent
-- unrestricted public read/write via the anon key, not to hide the payloads
-- broadcast over the channels the app itself subscribes to.

ALTER TABLE "Store" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ShoppingList" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SharedList" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ClaimedSharedCategory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "_CategoryToProduct" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "_CategoryToShoppingList" ENABLE ROW LEVEL SECURITY;

-- No CREATE POLICY statements: with RLS enabled and zero policies, every
-- role except the table owner (the Postgres user Prisma connects as) is
-- denied all access by default. anon/authenticated (used by the anon key)
-- get nothing. Prisma's DATABASE_URL/DIRECT_URL connect as the "postgres"
-- role (table owner), which always bypasses RLS regardless of policies.
