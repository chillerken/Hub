export async function resolveActiveMembership(admin: any, userClient: any, userId: string) {
  const { data: context, error: contextError } = await admin
    .from("user_org_context")
    .select("organization_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (contextError) {
    return { membership: null, error: "organization_context_unavailable", status: 500 };
  }

  let membershipQuery = userClient
    .from("memberships")
    .select("organization_id,role")
    .eq("user_id", userId)
    .eq("active", true);

  if (context?.organization_id) {
    membershipQuery = membershipQuery.eq("organization_id", context.organization_id);
  }

  const { data: membership, error: membershipError } = await membershipQuery.maybeSingle();
  if (membershipError) {
    return { membership: null, error: "organization_selection_required", status: 409 };
  }
  if (!membership) {
    return { membership: null, error: "membership_not_found", status: 403 };
  }

  if (!context?.organization_id) {
    const { error: contextWriteError } = await admin
      .from("user_org_context")
      .upsert(
        { user_id: userId, organization_id: membership.organization_id },
        { onConflict: "user_id" }
      );
    if (contextWriteError) {
      return { membership: null, error: "organization_context_unavailable", status: 500 };
    }
  }

  return { membership, error: null, status: 200 };
}
