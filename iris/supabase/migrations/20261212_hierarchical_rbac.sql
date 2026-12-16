-- iCelestial Corporate Hierarchy RBAC & Row Level Security Migration
-- Inspired by ClickUp (item-level sharing & guest isolation),
-- QuickBooks Online (financial segregation of duties & immutable audit logs),
-- and HubSpot (hierarchical teams, 3-scope visibility, and reusable permission sets).
--
-- Applied to production 15 Dec 2026 (with live-site fixes: is_staff/staff_tier for the app, request assignment, checklist access, policies scoped to authenticated).


-- ============================================================================
-- 1. HIERARCHICAL TEAMS (HubSpot parent/child team inheritance)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  parent_team_id uuid REFERENCES public.teams(id) ON DELETE SET NULL,
  lead_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;

INSERT INTO public.teams (name) VALUES
  ('Executive'),
  ('Technology'),
  ('Operations'),
  ('Sales & Marketing'),
  ('Finance')
ON CONFLICT (name) DO NOTHING;

-- ============================================================================
-- 2. REUSABLE PERMISSION SETS (HubSpot + QuickBooks SoD)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.permission_sets (
  tier text PRIMARY KEY CHECK (tier IN ('executive', 'manager', 'employee', 'contractor')),
  label text NOT NULL,
  record_scope text NOT NULL CHECK (record_scope IN ('everything', 'team_only', 'owned_only', 'project_only')),
  can_view_company_cash boolean NOT NULL DEFAULT false,
  can_edit_business_plan boolean NOT NULL DEFAULT false,
  can_view_project_budgets boolean NOT NULL DEFAULT false,
  can_manage_team_scope text NOT NULL CHECK (can_manage_team_scope IN ('all', 'direct_reports', 'none')),
  can_delete_records boolean NOT NULL DEFAULT false,
  is_enabled boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.permission_sets ENABLE ROW LEVEL SECURITY;

INSERT INTO public.permission_sets (
  tier, label, record_scope,
  can_view_company_cash, can_edit_business_plan, can_view_project_budgets,
  can_manage_team_scope, can_delete_records, is_enabled
) VALUES
  ('executive',  'Executive',  'everything',   true,  true,  true,  'all',            true,  true),
  ('manager',    'Manager',    'team_only',    false, false, true,  'direct_reports', false, true),
  ('employee',   'Employee',   'owned_only',   false, false, false, 'none',           false, true),
  ('contractor', 'Contractor', 'project_only', false, false, false, 'none',           false, false)
ON CONFLICT (tier) DO UPDATE SET
  label = EXCLUDED.label,
  record_scope = EXCLUDED.record_scope,
  can_view_company_cash = EXCLUDED.can_view_company_cash,
  can_edit_business_plan = EXCLUDED.can_edit_business_plan,
  can_view_project_budgets = EXCLUDED.can_view_project_budgets,
  can_manage_team_scope = EXCLUDED.can_manage_team_scope,
  can_delete_records = EXCLUDED.can_delete_records,
  is_enabled = EXCLUDED.is_enabled,
  updated_at = now();

-- ============================================================================
-- 3. UPGRADE public.staff WITH CORPORATE HIERARCHY COLUMNS
-- ============================================================================
ALTER TABLE public.staff
  ADD COLUMN IF NOT EXISTS tier text NOT NULL DEFAULT 'employee'
    CHECK (tier IN ('executive', 'manager', 'employee', 'contractor')),
  ADD COLUMN IF NOT EXISTS team_id uuid REFERENCES public.teams(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS reports_to uuid REFERENCES public.staff(user_id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;

-- Backfill existing founding staff to Executive so nobody loses access
UPDATE public.staff
SET tier = 'executive',
    team_id = COALESCE(team_id, (SELECT id FROM public.teams WHERE name = 'Executive' LIMIT 1)),
    is_active = true
WHERE tier = 'employee';

-- Revoke direct writes from client roles; all mutations pass through audited Edge Function
REVOKE INSERT, UPDATE, DELETE ON public.staff FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.teams FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.permission_sets FROM anon, authenticated;

-- ============================================================================
-- 4. CLICKUP-STYLE ITEM-LEVEL PROJECT ASSIGNMENTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.project_assignments (
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.staff(user_id) ON DELETE CASCADE,
  access_level text NOT NULL DEFAULT 'edit'
    CHECK (access_level IN ('full_edit', 'edit', 'comment', 'view')),
  assigned_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  assigned_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (project_id, user_id)
);

ALTER TABLE public.project_assignments ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 5. TASK DELEGATION & WORK-LOG ATTRIBUTION
-- ============================================================================
ALTER TABLE public.crm_tasks
  ADD COLUMN IF NOT EXISTS assigned_to uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS assigned_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS project_id uuid REFERENCES public.projects(id) ON DELETE SET NULL;

ALTER TABLE public.ceo_work_log
  ADD COLUMN IF NOT EXISTS author_id uuid REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid(),
  ADD COLUMN IF NOT EXISTS project_id uuid REFERENCES public.projects(id) ON DELETE SET NULL;

-- ============================================================================
-- 6. TIERED SECURITY DEFINER HELPERS (Zero RLS recursion)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.staff_tier()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT s.tier
  FROM public.staff s
  JOIN public.permission_sets ps ON ps.tier = s.tier
  WHERE s.user_id = auth.uid()
    AND s.is_active = true
    AND ps.is_enabled = true
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_executive()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.staff_tier() = 'executive', false);
$$;

CREATE OR REPLACE FUNCTION public.is_manager_or_above()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.staff_tier() IN ('executive', 'manager'), false);
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.staff_tier() IS NOT NULL;
$$;

-- Tighten legacy is_admin() to Executive only so no legacy policy over-grants
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_executive();
$$;

CREATE OR REPLACE FUNCTION public.can_view_project_budgets()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((
    SELECT ps.can_view_project_budgets
    FROM public.staff s
    JOIN public.permission_sets ps ON ps.tier = s.tier
    WHERE s.user_id = auth.uid()
      AND s.is_active = true
      AND ps.is_enabled = true
    LIMIT 1
  ), false);
$$;

-- HubSpot downward team tree + direct reports check
CREATE OR REPLACE FUNCTION public.is_in_my_team_tree(target_uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH RECURSIVE my_teams AS (
    SELECT s.team_id AS id
    FROM public.staff s
    WHERE s.user_id = auth.uid() AND s.is_active = true AND s.team_id IS NOT NULL
    UNION
    SELECT t.id
    FROM public.teams t
    JOIN my_teams mt ON t.parent_team_id = mt.id
  )
  SELECT EXISTS (
    SELECT 1
    FROM public.staff target
    WHERE target.user_id = target_uid
      AND (
        target.user_id = auth.uid()
        OR target.reports_to = auth.uid()
        OR target.team_id IN (SELECT id FROM my_teams)
      )
  );
$$;

-- ClickUp-style project access check
CREATE OR REPLACE FUNCTION public.has_project_access(p_id uuid, require_write boolean DEFAULT false)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.is_executive()
    OR public.is_manager_or_above()
    OR EXISTS (
      SELECT 1
      FROM public.project_assignments pa
      WHERE pa.project_id = p_id
        AND pa.user_id = auth.uid()
        AND (
          NOT require_write
          OR pa.access_level IN ('full_edit', 'edit')
        )
    );
$$;

-- ============================================================================
-- 7. TIGHTENED ROW LEVEL SECURITY POLICIES
-- ============================================================================

-- A. Company Treasury & Strategy (Executive ONLY — QuickBooks SoD)
DROP POLICY IF EXISTS "staff only" ON public.ceo_cash;
CREATE POLICY "executive only" ON public.ceo_cash
  FOR ALL TO authenticated USING ((SELECT public.is_executive()))
  WITH CHECK ((SELECT public.is_executive()));

DROP POLICY IF EXISTS "staff only" ON public.ceo_plan;
CREATE POLICY "executive only" ON public.ceo_plan
  FOR ALL TO authenticated USING ((SELECT public.is_executive()))
  WITH CHECK ((SELECT public.is_executive()));

DROP POLICY IF EXISTS "staff_all" ON public.finance_lines;
CREATE POLICY "executive only" ON public.finance_lines
  FOR ALL TO authenticated USING ((SELECT public.is_executive()))
  WITH CHECK ((SELECT public.is_executive()));

-- B. Sales Pipeline & Quotes (Executive full; Manager read/update when can_view_project_budgets)
DROP POLICY IF EXISTS "staff only" ON public.ceo_pipeline;
CREATE POLICY "pipeline read" ON public.ceo_pipeline
  FOR SELECT TO authenticated USING ((SELECT public.is_executive()) OR ((SELECT public.is_manager_or_above()) AND (SELECT public.can_view_project_budgets())));
CREATE POLICY "pipeline write" ON public.ceo_pipeline
  FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_executive()) OR ((SELECT public.is_manager_or_above()) AND (SELECT public.can_view_project_budgets())));
CREATE POLICY "pipeline update" ON public.ceo_pipeline
  FOR UPDATE TO authenticated USING ((SELECT public.is_executive()) OR ((SELECT public.is_manager_or_above()) AND (SELECT public.can_view_project_budgets())))
  WITH CHECK ((SELECT public.is_executive()) OR ((SELECT public.is_manager_or_above()) AND (SELECT public.can_view_project_budgets())));
CREATE POLICY "pipeline delete" ON public.ceo_pipeline
  FOR DELETE TO authenticated USING ((SELECT public.is_executive()));

-- C. Client Payments & Documents (Client own; Executive full; Manager read-only if permitted)
DROP POLICY IF EXISTS "owner or admin reads payments" ON public.payments;
CREATE POLICY "payments read" ON public.payments
  FOR SELECT TO authenticated USING (
    owner_id = (SELECT auth.uid())
    OR (SELECT public.is_executive())
    OR ((SELECT public.is_manager_or_above()) AND (SELECT public.can_view_project_budgets()))
  );

DROP POLICY IF EXISTS "documents_read" ON public.documents;
CREATE POLICY "documents read" ON public.documents
  FOR SELECT TO authenticated USING (
    (SELECT public.is_executive())
    OR ((SELECT public.is_manager_or_above()) AND (SELECT public.can_view_project_budgets()))
    OR (owner_id = (SELECT auth.uid()) AND status <> ALL (ARRAY['draft'::text, 'void'::text]))
  );

-- D. Projects, Checklists, Requests, Uploads (Scoped by project_assignments for Employees/Contractors)
DROP POLICY IF EXISTS "owner or admin reads projects" ON public.projects;
CREATE POLICY "projects read" ON public.projects
  FOR SELECT TO authenticated USING (owner_id = (SELECT auth.uid()) OR (SELECT public.has_project_access(id, false)));

DROP POLICY IF EXISTS "projects_update" ON public.projects;
CREATE POLICY "projects update" ON public.projects
  FOR UPDATE TO authenticated USING ((SELECT public.is_manager_or_above()))
  WITH CHECK ((SELECT public.is_manager_or_above()));

DROP POLICY IF EXISTS "own project requests read" ON public.project_requests;
CREATE POLICY "project requests read" ON public.project_requests
  FOR SELECT TO authenticated USING (
    owner_id = (SELECT auth.uid())
    OR (SELECT public.is_manager_or_above())
    OR (project_id IS NOT NULL AND (SELECT public.has_project_access(project_id, false)))
  );

DROP POLICY IF EXISTS "admin updates project requests" ON public.project_requests;
CREATE POLICY "project requests update" ON public.project_requests
  FOR UPDATE TO authenticated USING (
    (SELECT public.is_manager_or_above())
    OR (project_id IS NOT NULL AND (SELECT public.has_project_access(project_id, true)))
  )
  WITH CHECK (
    (SELECT public.is_manager_or_above())
    OR (project_id IS NOT NULL AND (SELECT public.has_project_access(project_id, true)))
  );

DROP POLICY IF EXISTS "own uploads read" ON public.uploads;
CREATE POLICY "uploads read" ON public.uploads
  FOR SELECT TO authenticated USING (
    owner_id = (SELECT auth.uid())
    OR (SELECT public.is_manager_or_above())
    OR (project_id IS NOT NULL AND (SELECT public.has_project_access(project_id, false)))
  );

-- E. Work Log (Executive full; Manager team tree; Employee/Contractor own rows only)
DROP POLICY IF EXISTS "staff only" ON public.ceo_work_log;
CREATE POLICY "work log read" ON public.ceo_work_log
  FOR SELECT TO authenticated USING (
    (SELECT public.is_executive())
    OR ((SELECT public.is_manager_or_above()) AND (author_id IS NULL OR (SELECT public.is_in_my_team_tree(author_id))))
    OR (author_id = (SELECT auth.uid()))
  );
CREATE POLICY "work log insert" ON public.ceo_work_log
  FOR INSERT TO authenticated WITH CHECK (
    (SELECT public.is_staff())
    AND COALESCE(author_id, (SELECT auth.uid())) = (SELECT auth.uid())
  );
CREATE POLICY "work log update" ON public.ceo_work_log
  FOR UPDATE TO authenticated USING (
    (SELECT public.is_executive())
    OR author_id = (SELECT auth.uid())
    OR ((SELECT public.is_manager_or_above()) AND author_id IS NOT NULL AND (SELECT public.is_in_my_team_tree(author_id)))
  )
  WITH CHECK (
    (SELECT public.is_executive())
    OR author_id = (SELECT auth.uid())
    OR ((SELECT public.is_manager_or_above()) AND author_id IS NOT NULL AND (SELECT public.is_in_my_team_tree(author_id)))
  );
CREATE POLICY "work log delete" ON public.ceo_work_log
  FOR DELETE TO authenticated USING ((SELECT public.is_executive()));

-- F. Tasks (Delegation + Team Tree)
DROP POLICY IF EXISTS "own rows read" ON public.crm_tasks;
CREATE POLICY "tasks read" ON public.crm_tasks
  FOR SELECT TO authenticated USING (
    owner_id = (SELECT auth.uid())
    OR assigned_to = (SELECT auth.uid())
    OR (SELECT public.is_executive())
    OR ((SELECT public.is_manager_or_above()) AND ((SELECT public.is_in_my_team_tree(owner_id)) OR (assigned_to IS NOT NULL AND (SELECT public.is_in_my_team_tree(assigned_to)))))
  );

DROP POLICY IF EXISTS "own rows update" ON public.crm_tasks;
CREATE POLICY "tasks update" ON public.crm_tasks
  FOR UPDATE TO authenticated USING (
    owner_id = (SELECT auth.uid())
    OR assigned_to = (SELECT auth.uid())
    OR (SELECT public.is_executive())
    OR ((SELECT public.is_manager_or_above()) AND assigned_to IS NOT NULL AND (SELECT public.is_in_my_team_tree(assigned_to)))
  )
  WITH CHECK (
    owner_id = (SELECT auth.uid())
    OR assigned_to = (SELECT auth.uid())
    OR (SELECT public.is_executive())
    OR ((SELECT public.is_manager_or_above()) AND assigned_to IS NOT NULL AND (SELECT public.is_in_my_team_tree(assigned_to)))
  );

-- G. Directory, Teams, Permission Sets, Project Assignments
DROP POLICY IF EXISTS "staff can see staff" ON public.staff;
CREATE POLICY "staff directory read" ON public.staff
  FOR SELECT TO authenticated USING (
    user_id = (SELECT auth.uid())
    OR (SELECT public.staff_tier()) IN ('executive', 'manager', 'employee')
  );

CREATE POLICY "teams read" ON public.teams
  FOR SELECT TO authenticated USING ((SELECT public.staff_tier()) IN ('executive', 'manager', 'employee'));

CREATE POLICY "permission sets read" ON public.permission_sets
  FOR SELECT TO authenticated USING ((SELECT public.is_staff()));

CREATE POLICY "project assignments read" ON public.project_assignments
  FOR SELECT TO authenticated USING (
    user_id = (SELECT auth.uid())
    OR (SELECT public.is_manager_or_above())
  );
CREATE POLICY "project assignments write" ON public.project_assignments
  FOR ALL TO authenticated USING ((SELECT public.is_manager_or_above()))
  WITH CHECK ((SELECT public.is_manager_or_above()));



-- ============================================================================
-- 8. LIVE-SITE ADDITIONS
-- ============================================================================
-- Requests can be assigned to a team member (Manager dashboard)
ALTER TABLE public.project_requests ADD COLUMN IF NOT EXISTS assigned_to uuid REFERENCES auth.users(id) ON DELETE SET NULL;

-- Staff assigned to a project with edit access can tick its checklist (Employee dashboard)
CREATE POLICY "assigned staff update checklist" ON public.checklist_items
  FOR UPDATE TO authenticated
  USING ((SELECT public.has_project_access(project_id, true)))
  WITH CHECK ((SELECT public.has_project_access(project_id, true)));
CREATE POLICY "assigned staff read checklist" ON public.checklist_items
  FOR SELECT TO authenticated
  USING ((SELECT public.has_project_access(project_id, false)));

-- Helpers the site calls to tell staff from customers and pick the right dashboard
REVOKE EXECUTE ON FUNCTION public.staff_tier(), public.is_staff(), public.is_executive(), public.is_manager_or_above(),
  public.can_view_project_budgets(), public.is_in_my_team_tree(uuid), public.has_project_access(uuid, boolean) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.staff_tier(), public.is_staff(), public.is_executive(), public.is_manager_or_above(),
  public.can_view_project_budgets(), public.is_in_my_team_tree(uuid), public.has_project_access(uuid, boolean) TO authenticated;
