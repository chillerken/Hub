import { resolveActiveMembership } from "./resolve-active-membership.ts";

function mockClient(context: any, memberships: any[]) {
  const writes: any[] = [];
  return {
    writes,
    from(table: string) {
      const filters: Array<[string, unknown]> = [];
      const builder: any = {
        select() { return builder; },
        eq(column: string, value: unknown) { filters.push([column, value]); return builder; },
        async maybeSingle() {
          if (table === "user_org_context") return { data: context, error: null };
          const rows = memberships.filter(row => filters.every(([key, value]) => row[key] === value));
          if (rows.length > 1) return { data: null, error: { code: "PGRST116" } };
          return { data: rows[0] ?? null, error: null };
        },
        async upsert(value: unknown) { writes.push(value); return { error: null }; }
      };
      return builder;
    }
  };
}

Deno.test("uses the explicitly selected active organization", async () => {
  const admin = mockClient({ organization_id: "org-b" }, []);
  const user = mockClient(null, [
    { organization_id: "org-a", role: "owner", user_id: "user-1", active: true },
    { organization_id: "org-b", role: "admin", user_id: "user-1", active: true }
  ]);
  const result = await resolveActiveMembership(admin, user, "user-1");
  if (result.membership?.organization_id !== "org-b" || result.status !== 200) throw new Error("Selected organization was not resolved");
  if (admin.writes.length) throw new Error("Existing context should not be overwritten");
});

Deno.test("persists context automatically for a single-company account", async () => {
  const admin = mockClient(null, []);
  const user = mockClient(null, [
    { organization_id: "org-a", role: "owner", user_id: "user-1", active: true }
  ]);
  const result = await resolveActiveMembership(admin, user, "user-1");
  if (result.membership?.organization_id !== "org-a" || result.status !== 200) throw new Error("Single organization was not resolved");
  if (admin.writes.length !== 1) throw new Error("Single-company context was not persisted");
});

Deno.test("requires explicit selection when multiple memberships have no context", async () => {
  const admin = mockClient(null, []);
  const user = mockClient(null, [
    { organization_id: "org-a", role: "owner", user_id: "user-1", active: true },
    { organization_id: "org-b", role: "admin", user_id: "user-1", active: true }
  ]);
  const result = await resolveActiveMembership(admin, user, "user-1");
  if (result.status !== 409 || result.error !== "organization_selection_required") throw new Error("Ambiguous memberships were not rejected");
  if (admin.writes.length) throw new Error("Ambiguous context must not be persisted");
});

Deno.test("rejects a stale context that no longer has an active membership", async () => {
  const admin = mockClient({ organization_id: "org-deactivated" }, []);
  const user = mockClient(null, [
    { organization_id: "org-a", role: "owner", user_id: "user-1", active: true }
  ]);
  const result = await resolveActiveMembership(admin, user, "user-1");
  if (result.status !== 403 || result.error !== "membership_not_found") throw new Error("Stale context was accepted");
});
