# Reception AI

Verkoopdemo voor de AI Receptionist + Lead Agent. Backend: Supabase Edge Function + multi-tenant RLS-tabellen. Deze demo bewijst intake, deduplicatie, gesprek, follow-up en human handoff. Externe telefonie/WhatsApp worden bewust niet als verbonden voorgesteld.

## Hosting
Static files; deploy de map `ai-receptionist-host` naar een statische host.

## Website embed

Elke tenant heeft een eigen publieke `widget_token`. Plaats `widget.js` op de klantwebsite met `data-widget-token`; dezelfde frontend en backend worden voor alle bedrijven hergebruikt. Zie `docs/embed.md`.


## Multi-company and team management

The authenticated dashboard loads the user's active company context through the `team-management` Edge Function. Users with access to multiple companies can switch between them; owners and administrators can manage team members and invitations. Invitation links are email-bound, single-use, expire after seven days and are copied/shared manually: this workflow does not send email. The `user_org_context` and `team_invitations` tables are server-managed with RLS enabled and no direct `anon`/`authenticated` table grants. The production Edge Function requires JWT verification and validates the user again server-side.

The migration `20261121112000_multi_company_context_and_team_invites.sql` is retained here for source history. These tables already exist in the connected production database; this PR does not apply the migration or modify production data.
