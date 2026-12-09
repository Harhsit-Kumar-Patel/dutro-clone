# Dutro crawl notes: Enterprise Admin role (crawled 2026-12-09)

Signed in as "Harshit Patel", role chip "Enterprise Admin". Login lands directly on Company Profile of the last-used company (Test Corp), not on the Assigned Companies list the DPO sees. Notification bell shows 24 unread (DPO: 1).

## Differences from DPO

| Area | DPO | Enterprise Admin |
|---|---|---|
| Landing page after login | "Assigned Companies" list (1 company) | Company Profile of Test Corp |
| Company Profile > Edit | Forbidden toast | Allowed (not clicked) |
| Company Profile KPI "Legal Entities" | 0 | 7 |
| Legal Entities tab | not read | Table + "+ Add Entity", filter "Applicable Jurisdictions", row actions (view, edit, delete icons) |
| Risk Register | disabled, "SOON" pill | Enabled |
| Policy Centre | disabled, "SOON" pill | Enabled |
| Administration group | single item "User Panel" (silently falls back to Assigned Companies) | Admin Panel, Projects, Users, Prompts, Pending case laws |

Everything else in the sidebar is the same, with the same page layouts.

## Admin-only pages

### Risk Register (RISK IDENTIFICATION & TRACKING)
Blue "+ Add Risk". KPIs: Total, Critical (red), High (amber), In Remediation (blue), Closed (green). Filters: search ID/title/owner, Category, Severity, Status, "0 of 0". Table RISK ID / TITLE / CATEGORY / SEVERITY / REMEDIATION / STATUS. Empty state "No risks recorded yet."

### Policy Centre (POLICY MANAGEMENT & PUBLISHING)
Title "Policy Centre", sub "4 policies · AI-assisted drafting enabled". Buttons: "Export all" (outlined), "Generate with AI" (indigo, AI feature: stub in clone), "+ Add Policy" (blue). KPI cards: Published (green), In Review / Approval (blue), Draft, Review overdue (amber), Expiring this month (red). Filters: search, All Statuses (Draft, In Review, Pending Approval, Published, Archived), All Types (External, Internal). Policy cards in 2 columns: name, status pill (Published green / Draft grey), "<type> · v0.1", owner avatar "? Unassigned", Internal/External label, red banner "Overdue by N days".

### Admin Panel (header "WELCOME HOME, <NAME>")
Tabs: **Companies (16)** | **Approvals (1)** | **Assignments**.
- Companies: search, Project filter, "16 of 16 companies", blue info banner "Clicking a company switches the app to it and opens its Company Profile. Every page in the sidebar then shows that company's data." Table COMPANY (initials tile + name) / PROJECT / PEOPLE ASSIGNED (blue link "10 people" or amber "No one assigned") / ACTIONS ("Switch to company ->").
- Approvals has sub-tabs **User sign-ups** | **SSO onboarding** | **Law unlocks (n)**.
  - User sign-ups: empty state "No sign-ups waiting. New sign-ups appear here until you approve or reject them."
  - SSO onboarding: "Organization SSO onboarding", "0 requests need attention", "Onboard a new client" with "Onboard new client" button, list of onboarded orgs (org name, domain · OIDC, contact, Active pill).
  - Law unlocks: segmented control Pending | Approved | Declined; helper text "Approving opens the law in Regulatory Intelligence, view only, for the whole company. It does not add it to their control framework." Table LAW / COMPANY / REQUESTED BY (avatar, role, email) / REASON ("No reason given" italic) / REQUESTED (date) / ACTIONS (blue "Approve", outlined "Reject"). **This is the existing request -> approve/reject pattern. Reuse it for the access-approval feature.**
- Assignments: search, filters Project / Company / Role, "41 people", table PERSON (avatar, name, email) / ROLE chip (Consultant, DPO, Customer, Admin, ...) / ASSIGNED PROJECTS / ASSIGNED COMPANIES / ACTIONS ("View assignments").

### Projects (MANAGE COMPLIANCE PROJECTS)
"13 of 13 projects", "Create project" button, table PROJECT (initials tile + name) / STATUS (Active) / ASSIGNED COMPANIES / CREATED BY / LAST UPDATED / ACTIONS ("Open project").

### Users ("User Management", MANAGE ROLES, STATUS, SYSTEM ACCESS)
Tabs All (74) | Active (66) | Pending | Suspended (8). Search by name or email, "74 of 74 members". Table MEMBER (avatar, name, email) / STATUS (green "Active") / ASSIGNMENTS (blue link "1 assignment" or "—") / ACTIONS ("Edit access" outlined button + trash icon).

### Prompts (AI) - OUT OF SCOPE
Edits wording sent to AI agents for Control Mapping, Gap Analysis, Org-Wide Gap Assessment, Minutes of Meeting. Do not clone. Render a page shell with a "Not included in the prototype" empty state, or hide the nav item.

### Pending case laws (FETCH OFFICIAL HITS, THEN ACCEPT INTO CASE LAWS)
Tabs EU (CJEU) | UK | NL. Info line, grey note box about uncurated stubs, buttons "Fetch from CELLAR" (outlined, primary), "Accept selected", "Discard selected". Empty inbox box: "Inbox is empty. Click Fetch from CELLAR to look for new judgments (last 14 days)." The fetch is an external-data job: stub it.

## Roles seen across the product (for the mock user list)
Enterprise Admin, Admin, DPO, Consultant, Customer, Program Owner, Dept Owner, Dept POC, Super Admin.

## Not crawled (by agreement)
No create/edit/delete buttons were pressed as admin. Edit modals and Add forms are therefore not recorded; the clone should use sensible simple forms (fields named after the table columns).
