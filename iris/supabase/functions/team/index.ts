// Hierarchical Team Management Edge Function for iCelestial
// Enforces Executive / Manager / Employee / Contractor (dormant) governance server-side
// and writes immutable audit records to public.admin_logs.
//
// Deployed 15 Dec 2026. Audit rows: admin_logs (actor_id, actor_name, action, row_id, summary, changes).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const clean = (v: unknown, max = 80) => String(v ?? "").trim().slice(0, max);

const VALID_TIERS = ["executive", "manager", "employee", "contractor"] as const;
type Tier = (typeof VALID_TIERS)[number];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) {
      return json({ error: "Server configuration missing." }, 500);
    }

    const admin = createClient(supabaseUrl, serviceKey);
    const token = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    const { data: u } = await admin.auth.getUser(token);
    const me = u?.user;
    if (!me) return json({ error: "Sign in again to manage the team." }, 401);

    const { data: caller } = await admin
      .from("staff")
      .select("user_id, role, tier, team_id, is_active")
      .eq("user_id", me.id)
      .maybeSingle();

    if (!caller || !caller.is_active) {
      return json({ error: "Only active iCelestial team members can access the directory." }, 403);
    }

    const isExec = caller.tier === "executive";
    const isMgr = caller.tier === "manager";
    const body = await req.json().catch(() => ({}));

    const { data: meProf } = await admin.from("profiles").select("first_name, last_name").eq("id", me.id).maybeSingle();
    const actorName = [meProf?.first_name, meProf?.last_name].filter(Boolean).join(" ") || me.email || "Staff";
    const audit = async (action: string, targetId: string | null, summary: string, changes: Record<string, unknown>) => {
      try {
        await admin.from("admin_logs").insert({ actor_id: me.id, actor_name: actorName, action: `team.${action}`, table_name: "staff", row_id: targetId, summary, changes });
      } catch (_) { /* audit must never block the change */ }
    };
    const setName = async (uid: string, full: unknown) => {
      const n = clean(full, 120); if (!n) return;
      const [first, ...rest] = n.split(/\s+/);
      await admin.from("profiles").update({ first_name: first, last_name: rest.join(" ") || null }).eq("id", uid);
    };
    const setAssignments = async (uid: string, list: unknown) => {
      if (!Array.isArray(list)) return;
      await admin.from("project_assignments").delete().eq("user_id", uid);
      const rows = list.filter((a: { project_id?: string }) => a && a.project_id).map((a: { project_id: string; access_level?: string }) => ({
        project_id: clean(a.project_id, 64), user_id: uid,
        access_level: ["full_edit", "edit", "comment", "view"].includes(String(a.access_level)) ? a.access_level : "edit",
        assigned_by: me.id }));
      if (rows.length) await admin.from("project_assignments").insert(rows);
    };

    // 1. LIST: Executives & Managers get full records; Employees get sanitized directory; Contractors denied
    if (body.action === "list") {
      if (caller.tier === "contractor") {
        return json({ error: "Contractors do not have access to the team directory." }, 403);
      }

      const [staffRes, teamsRes, permsRes, assignRes] = await Promise.all([
        admin.from("staff").select("user_id, role, tier, team_id, reports_to, is_active, created_at").order("created_at"),
        admin.from("teams").select("id, name, parent_team_id, lead_user_id").order("name"),
        admin.from("permission_sets").select("*").order("tier"),
        admin.from("project_assignments").select("project_id, user_id, access_level"),
      ]);

      if (staffRes.error) return json({ error: staffRes.error.message }, 500);
      const rows = staffRes.data || [];
      const ids = rows.map((r) => r.user_id);
      const { data: profs } = await admin.from("profiles").select("id, first_name, last_name").in("id", ids);

      const out = [];
      for (const r of rows) {
        if (!isExec && !isMgr && !r.is_active) continue;
        const { data: au } = await admin.auth.admin.getUserById(r.user_id);
        const p = (profs || []).find((x) => x.id === r.user_id);
        const memberAssignments = (assignRes.data || []).filter((a) => a.user_id === r.user_id);
        out.push({
          user_id: r.user_id,
          role: r.role,
          tier: r.tier,
          team_id: r.team_id,
          reports_to: r.reports_to,
          is_active: r.is_active,
          since: r.created_at,
          email: isExec || isMgr ? au?.user?.email || "" : "",
          last_sign_in_at: isExec || isMgr ? au?.user?.last_sign_in_at || null : null,
          invited: !au?.user?.last_sign_in_at,
          name: p ? [p.first_name, p.last_name].filter(Boolean).join(" ") : "",
          you: r.user_id === me.id,
          assignments: isExec || isMgr || r.user_id === me.id ? memberAssignments : [],
        });
      }

      return json({
        ok: true,
        caller_tier: caller.tier,
        members: out,
        teams: teamsRes.data || [],
        permission_sets: permsRes.data || [],
        audit: isExec ? ((await admin.from("admin_logs").select("at, actor_name, action, summary").like("action", "team.%").order("at", { ascending: false }).limit(40)).data || []) : [],
      });
    }

    // Mutations require Executive or Manager
    if (!isExec && !isMgr) {
      return json({ error: "Only Executives and Managers can modify team records." }, 403);
    }

    // 2. ADD / INVITE
    if (body.action === "add") {
      const email = clean(body.email, 200).toLowerCase();
      const role = clean(body.role) || "Team member";
      const reqTier = (clean(body.tier, 20).toLowerCase() || "employee") as Tier;
      if (!VALID_TIERS.includes(reqTier)) return json({ error: "Invalid tier." }, 400);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Enter a valid email address." }, 400);

      // Managers can only add Employees under themselves
      if (isMgr && reqTier !== "employee") {
        return json({ error: "Managers can only add Employee-tier team members." }, 403);
      }

      let target: string | null = null;
      for (let page = 1; page <= 10 && !target; page++) {
        const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
        if (error) return json({ error: error.message }, 500);
        const hit = data.users.find((x) => (x.email || "").toLowerCase() === email);
        if (hit) target = hit.id;
        if (data.users.length < 200) break;
      }

      let invited = false;
      const landing = reqTier === "executive" ? "/#/app/ceo" : reqTier === "manager" ? "/#/app/manage" : "/#/app/work";
      if (!target) {
        const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
          redirectTo: `https://icelestial.com${landing}`,
          data: { first_name: clean(body.first_name), last_name: clean(body.last_name), business: "iCelestial" },
        });
        if (error) return json({ error: error.message }, 400);
        target = data.user.id;
        invited = true;
      }

      if (!invited) {
        const { data: already } = await admin.from("staff").select("user_id").eq("user_id", target).maybeSingle();
        if (already) return json({ error: "That person is already on the team. Open their card to change their role." }, 400);
      }
      const teamId = isMgr ? caller.team_id : (clean(body.team_id, 64) || null);
      const reportsTo = isMgr ? me.id : (clean(body.reports_to, 64) || null);

      const { error } = await admin.from("staff").upsert(
        { user_id: target, role, tier: reqTier, team_id: teamId, reports_to: reportsTo, is_active: true, added_by: me.id },
        { onConflict: "user_id" },
      );
      if (error) return json({ error: error.message }, 500);

      if (body.name) await setName(target, body.name);
      else if (body.first_name || body.last_name) await admin.from("profiles").update({ first_name: clean(body.first_name) || null, last_name: clean(body.last_name) || null }).eq("id", target);
      await setAssignments(target, body.assignments);
      await audit("add", target, `Added ${clean(body.name, 120) || email} as ${reqTier} (${role})${invited ? ", invite sent" : ""}`, { email, role, tier: reqTier, team_id: teamId, reports_to: reportsTo, invited });
      return json({ ok: true, invited, user_id: target });
    }

    // 3. UPDATE MEMBER (role, tier, team, reports_to, active status, project assignments)
    if (body.action === "update" || body.action === "role") {
      const targetId = clean(body.user_id, 64);
      const { data: existing } = await admin.from("staff").select("*").eq("user_id", targetId).maybeSingle();
      if (!existing) return json({ error: "Team member not found." }, 404);

      if (isMgr && (existing.tier !== "employee" || existing.reports_to !== me.id)) {
        return json({ error: "Managers can only edit direct-report Employees." }, 403);
      }

      const nextTier = (body.tier ? clean(body.tier, 20).toLowerCase() : existing.tier) as Tier;
      if (!VALID_TIERS.includes(nextTier)) return json({ error: "Invalid tier." }, 400);
      if (isMgr && nextTier !== "employee") {
        return json({ error: "Managers cannot promote members above Employee tier." }, 403);
      }

      // Guard last active Executive
      if (existing.tier === "executive" && (nextTier !== "executive" || body.is_active === false)) {
        const { count } = await admin
          .from("staff")
          .select("user_id", { count: "exact", head: true })
          .eq("tier", "executive")
          .eq("is_active", true);
        if ((count || 0) <= 1) {
          return json({ error: "At least one active Executive must remain." }, 400);
        }
      }

      const patch: Record<string, unknown> = {
        role: clean(body.role) || existing.role,
        tier: nextTier,
        team_id: body.team_id !== undefined ? (clean(body.team_id, 64) || null) : existing.team_id,
        reports_to: body.reports_to !== undefined ? (clean(body.reports_to, 64) || null) : existing.reports_to,
        is_active: typeof body.is_active === "boolean" ? body.is_active : existing.is_active,
      };
      if (isMgr) {
        patch.team_id = caller.team_id;
        patch.reports_to = me.id;
      }

      const { error } = await admin.from("staff").update(patch).eq("user_id", targetId);
      if (error) return json({ error: error.message }, 500);

      await setAssignments(targetId, body.assignments);
      if (body.name) await setName(targetId, body.name);
      await audit("update", targetId, `Updated ${clean(body.name, 120) || targetId}: ${patch.tier}, ${patch.role}${patch.is_active === false ? ", suspended" : ""}`, { before: existing, after: patch });
      return json({ ok: true });
    }

    // 4. TOGGLE PERMISSION SET (Executive only — e.g. Manager project budgets toggle)
    if (body.action === "toggle_permission") {
      if (!isExec) return json({ error: "Only Executives can edit permission sets." }, 403);
      const tier = clean(body.tier, 20).toLowerCase() as Tier;
      const field = clean(body.field, 40);
      const allowedFields = ["can_view_project_budgets", "is_enabled"];
      if (!VALID_TIERS.includes(tier) || !allowedFields.includes(field) || typeof body.value !== "boolean") {
        return json({ error: "Invalid permission update." }, 400);
      }
      if (tier === "executive" && field === "is_enabled" && !body.value) {
        return json({ error: "Executive tier cannot be disabled." }, 400);
      }
      const { error } = await admin
        .from("permission_sets")
        .update({ [field]: body.value, updated_at: new Date().toISOString() })
        .eq("tier", tier);
      if (error) return json({ error: error.message }, 500);
      await audit("toggle_permission", null, `${tier}: ${field} ${body.value ? "on" : "off"}`, { tier, field, value: body.value });
      return json({ ok: true });
    }

    // 5. REMOVE (Executive only, or Manager removing direct-report Employee)
    if (body.action === "remove") {
      const targetId = clean(body.user_id, 64);
      if (targetId === me.id) return json({ error: "You cannot remove yourself from the team." }, 400);
      const { data: existing } = await admin.from("staff").select("*").eq("user_id", targetId).maybeSingle();
      if (!existing) return json({ error: "Team member not found." }, 404);
      if (isMgr && (existing.tier !== "employee" || existing.reports_to !== me.id)) {
        return json({ error: "Managers can only remove direct-report Employees." }, 403);
      }
      if (existing.tier === "executive") {
        const { count } = await admin
          .from("staff")
          .select("user_id", { count: "exact", head: true })
          .eq("tier", "executive")
          .eq("is_active", true);
        if ((count || 0) <= 1) return json({ error: "The team needs at least one active Executive." }, 400);
      }
      const { error } = await admin.from("staff").delete().eq("user_id", targetId);
      if (error) return json({ error: error.message }, 500);
      await audit("remove", targetId, `Removed ${clean(body.name, 120) || targetId} (${existing.tier})`, { removed: existing });
      return json({ ok: true });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (e) {
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
