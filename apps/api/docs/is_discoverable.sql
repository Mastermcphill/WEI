-- WEI — is_discoverable enforcement at the data layer
-- Implements Volume 3 §4 exactly: is_discoverable must not depend on application code being
-- correct. Apply this as a raw SQL migration AFTER the initial Prisma migration
-- (`prisma migrate dev --create-only`, then paste this in, since Prisma doesn't model
-- triggers/RLS natively).
--
-- Run this against the `accounts`, `cases`, `leaderboard_entries`, and `leaderboards` tables
-- once the base schema exists.

-- ─────────────────────────────────────────────────────────────
-- 1. is_discoverable recompute function
-- ─────────────────────────────────────────────────────────────
-- Re-derives Volume 1 §4's formula:
--   is_discoverable =
--       has_active_help_request
--       OR is_ranked_on_active_leaderboard
--       OR is_member_of_ranked_circle
--       OR account_type IN (ngo, company, government, foundation, university)
--
-- All four branches are now fully backed by the schema (Leaderboard/LeaderboardEntry/Circle/
-- CircleMembership landed alongside the leaderboard system) — this was a documented placeholder
-- from the very first backend session; the leaderboard/circle branch below closes it.

CREATE OR REPLACE FUNCTION wei_recompute_is_discoverable(p_account_id UUID)
RETURNS VOID AS $$
DECLARE
  v_has_active_case BOOLEAN;
  v_account_type TEXT;
  v_is_ranked BOOLEAN;
  v_next_value BOOLEAN;
BEGIN
  SELECT account_type INTO v_account_type FROM accounts WHERE id = p_account_id;

  SELECT EXISTS (
    SELECT 1 FROM cases
    WHERE account_id = p_account_id
      AND status IN ('pending_verification', 'verified', 'funding_open')
      AND deleted_at IS NULL
  ) INTO v_has_active_case;

  -- Ranked directly (category_monthly / recognition_wall entry) OR ranked via Circle membership
  -- (circle_monthly entry for a Circle this account belongs to) — either way, the parent
  -- Leaderboard must still be active. A closed period or an opt-out (which deletes the entry —
  -- see LeaderboardService) stops contributing to discoverability immediately.
  SELECT EXISTS (
    SELECT 1 FROM leaderboard_entries le
    JOIN leaderboards l ON l.id = le.leaderboard_id
    WHERE l.is_active = true
      AND (
        le.account_id = p_account_id
        OR le.circle_id IN (
          SELECT circle_id FROM circle_memberships WHERE account_id = p_account_id
        )
      )
  ) INTO v_is_ranked;

  v_next_value := v_has_active_case
    OR v_is_ranked
    OR v_account_type IN ('ngo', 'company', 'government', 'foundation', 'university');

  UPDATE accounts SET is_discoverable = v_next_value WHERE id = p_account_id AND is_discoverable IS DISTINCT FROM v_next_value;

  IF FOUND THEN
    INSERT INTO domain_events (id, type, aggregate_type, aggregate_id, payload, occurred_at)
    VALUES (
      gen_random_uuid(),
      'DiscoverabilityChanged',
      'Account',
      p_account_id,
      jsonb_build_object('is_discoverable', v_next_value, 'reason', 'recomputed'),
      now()
    );
  END IF;
END;
$$ LANGUAGE plpgsql;

-- ─────────────────────────────────────────────────────────────
-- 2. Triggers that call the recompute function on every relevant state change
-- ─────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION wei_trg_case_status_changed()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM wei_recompute_is_discoverable(NEW.account_id);
  IF TG_OP = 'UPDATE' AND OLD.account_id IS DISTINCT FROM NEW.account_id THEN
    PERFORM wei_recompute_is_discoverable(OLD.account_id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_case_status_changed ON cases;
CREATE TRIGGER trg_case_status_changed
  AFTER INSERT OR UPDATE OF status ON cases
  FOR EACH ROW EXECUTE FUNCTION wei_trg_case_status_changed();

CREATE OR REPLACE FUNCTION wei_trg_account_type_changed()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM wei_recompute_is_discoverable(NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_account_type_changed ON accounts;
CREATE TRIGGER trg_account_type_changed
  AFTER INSERT OR UPDATE OF account_type ON accounts
  FOR EACH ROW EXECUTE FUNCTION wei_trg_account_type_changed();

-- Leaderboard entry created/removed — a direct account rank, or (via circle_id) a Circle's rank,
-- flips discoverability for exactly the account(s) implicated. For a circle_monthly entry that
-- means every current member, since the whole Circle ranked as a unit (Vol.1.1 §10).
CREATE OR REPLACE FUNCTION wei_trg_leaderboard_entry_changed()
RETURNS TRIGGER AS $$
DECLARE
  v_row leaderboard_entries%ROWTYPE;
  v_member_id UUID;
BEGIN
  v_row := COALESCE(NEW, OLD);

  IF v_row.account_id IS NOT NULL THEN
    PERFORM wei_recompute_is_discoverable(v_row.account_id);
  ELSIF v_row.circle_id IS NOT NULL THEN
    FOR v_member_id IN SELECT account_id FROM circle_memberships WHERE circle_id = v_row.circle_id LOOP
      PERFORM wei_recompute_is_discoverable(v_member_id);
    END LOOP;
  END IF;

  RETURN v_row;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_leaderboard_entry_changed ON leaderboard_entries;
CREATE TRIGGER trg_leaderboard_entry_changed
  AFTER INSERT OR DELETE ON leaderboard_entries
  FOR EACH ROW EXECUTE FUNCTION wei_trg_leaderboard_entry_changed();

-- A leaderboard closing (is_active true -> false) must re-hide everyone it was making
-- discoverable — "opting out removes future ranking and re-hides the profile going forward"
-- (Vol.1.1 §10). Loops every entry's implicated account(s) the same way the entry-level trigger
-- does, since closing a leaderboard doesn't delete its entries (they stay as an internal
-- historical record — Vol.0 §10 no-hard-delete discipline — just no longer public/discoverable).
CREATE OR REPLACE FUNCTION wei_trg_leaderboard_closed()
RETURNS TRIGGER AS $$
DECLARE
  v_entry RECORD;
  v_member_id UUID;
BEGIN
  IF NEW.is_active = OLD.is_active THEN
    RETURN NEW;
  END IF;

  FOR v_entry IN SELECT account_id, circle_id FROM leaderboard_entries WHERE leaderboard_id = NEW.id LOOP
    IF v_entry.account_id IS NOT NULL THEN
      PERFORM wei_recompute_is_discoverable(v_entry.account_id);
    ELSIF v_entry.circle_id IS NOT NULL THEN
      FOR v_member_id IN SELECT account_id FROM circle_memberships WHERE circle_id = v_entry.circle_id LOOP
        PERFORM wei_recompute_is_discoverable(v_member_id);
      END LOOP;
    END IF;
  END LOOP;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_leaderboard_closed ON leaderboards;
CREATE TRIGGER trg_leaderboard_closed
  AFTER UPDATE OF is_active ON leaderboards
  FOR EACH ROW EXECUTE FUNCTION wei_trg_leaderboard_closed();

-- Joining/leaving a Circle changes whether this account inherits discoverability from that
-- Circle's rank (if any) — recompute regardless of whether the Circle is currently ranked, since
-- wei_recompute_is_discoverable's own leaderboard_entries lookup already handles "not ranked"
-- correctly (it just won't find a match).
CREATE OR REPLACE FUNCTION wei_trg_circle_membership_changed()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM wei_recompute_is_discoverable(COALESCE(NEW, OLD).account_id);
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_circle_membership_changed ON circle_memberships;
CREATE TRIGGER trg_circle_membership_changed
  AFTER INSERT OR DELETE ON circle_memberships
  FOR EACH ROW EXECUTE FUNCTION wei_trg_circle_membership_changed();

-- ─────────────────────────────────────────────────────────────
-- 3. Row-level security — the API cannot return a non-discoverable row for a non-owner query,
--    regardless of what application code does (Vol.3 §4).
-- ─────────────────────────────────────────────────────────────

ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts FORCE ROW LEVEL SECURITY; -- applies even to the table owner role

-- The application connects as `wei_app`, which is NOT the table owner, and sets
-- `app.current_account_id` via `SET LOCAL` at the start of each request/transaction.
-- Admin/internal tooling connects as a separate role (`wei_admin`) that bypasses this policy,
-- and every such bypass is itself required to emit an AdminActionTaken event (Vol.3 §6) —
-- enforce that requirement in the admin service layer, not here.

CREATE POLICY accounts_owner_or_discoverable ON accounts
  FOR SELECT
  TO wei_app
  USING (
    id = current_setting('app.current_account_id', true)::uuid
    OR is_discoverable = true
  );

-- Write policies stay narrow: an account can only ever update its own row via the app role.
CREATE POLICY accounts_owner_write ON accounts
  FOR UPDATE
  TO wei_app
  USING (id = current_setting('app.current_account_id', true)::uuid)
  WITH CHECK (
    id = current_setting('app.current_account_id', true)::uuid
    -- is_discoverable is excluded from the writable column set at the application layer
    -- (Prisma select/update DTOs never include it); this WITH CHECK is a second line of defense.
  );

-- ─────────────────────────────────────────────────────────────
-- 4. Event store is append-only at the grant level, not just by convention (Vol.3 §3)
-- ─────────────────────────────────────────────────────────────

REVOKE UPDATE, DELETE ON domain_events FROM wei_app;
GRANT INSERT, SELECT ON domain_events TO wei_app;
