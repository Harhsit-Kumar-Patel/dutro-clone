# Forbidden toast (captured as DPO, 2026-12-09)

Trigger: DPO clicks **Edit** on Company Profile > Overview > Company Details.
Behaviour: no navigation, no dialog. A toast slides in at the top right, stays about 3.2 s, then is removed. It also has a close (x) button. The toast appears about 50 ms after the click.

## Content
- Icon: red circle with an x, left of the text
- Title: **Forbidden**
- Body: You do not have permission to edit company details.

## Visual spec (computed)
- position: fixed, top 16px, right 16px (box 360 x ~81 at 1084px viewport, x=708 y=16)
- background #FFFFFF
- border: 1px solid #E2E2DC; border-left: 3px solid #DC2626 (red-600)
- border-radius 4px
- padding 12px 14px
- title: 13px, weight 600, color #1A1A18
- body: ~12px, regular, muted dark grey
- close button: small x at top right of the card, grey
- Sits above the header (z-index above the topbar icons)

## Other observed silent denial
- DPO clicking **User Panel** shows no toast. The page content falls back to "Assigned Companies".

## Clone requirements (for the access-approval feature)
- Build one reusable `<Toast variant="forbidden">` plus a `useForbidden(action)` helper, so any gated button can call `showForbidden("You do not have permission to <action>.")`.
- Keep a permission map per role: `can(role, "company.edit")`. DPO = false for company.edit. Enterprise admin = true.
- The planned feedback / access-approval mechanism can hang off this: add a "Request access" link inside the toast later, which opens a request form (reason, resource, approver) and writes to a mock approvals list.

## Company Profile extras seen
- Departments tab: search, filters (Org Type, Priority, Owner), "9 of 9", outlined "+ Add Department" button, table DEPARTMENT / DEPARTMENT STRUCTURE (Centralised) / LEGAL ENTITIES (All Legal Entities) / OWNER / PRIORITY (bars icon + Medium) / ACTIONS (eye, edit, trash icons).
- Legal Entities tab: exists, content not recorded.
- Scan Website button on the Website URL row (result not observed).
