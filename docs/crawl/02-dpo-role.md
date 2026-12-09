# Dutro crawl notes: DPO role (test DPO account, crawled 2026-12-09)

Signed in as "DPO User", role chip DPO, company "Test Corp". The app is a single-page app. The URL path stays "/" and the company is held in a query param, so navigation is state-based. The clone should use real routes (react-router) instead.

## Shell (after login)
- Left sidebar 260px wide, white, scrollable, collapse button (chevron "<") at bottom. Settings pinned at the bottom.
- Sidebar top: wordmark "dutro", then ACTIVE COMPANY label + company name (click goes to dashboard).
- Section headers are small uppercase grey text with a collapse chevron: COMPANY LANDSCAPE, DEPARTMENT LANDSCAPE, RISK LANDSCAPE, TRUST LANDSCAPE, CONSENT LANDSCAPE, ADMINISTRATION.
- Active item: blue text (#367AFF) on light background. Icons are line icons (lucide style).
- Top header: page title (bold) + uppercase grey subtitle on the left. Right side: dark/light toggle (moon), Appearance (target icon), "Ask Dutro" icon button (AI entry, out of scope for the clone, render a disabled stub), notifications bell with red count badge, user chip (avatar initials "DU", name, role) with dropdown containing the name, role and "Sign Out".
- After login the user lands on "Assigned Companies" (title) / "SELECT A WORKSPACE CONTEXT": "Welcome back, DPO", search box, "1 of 1 company", table COMPANY / YOUR ROLE / ACTIONS with an "Open company ->" button. The sidebar is already shown but the active company is the last one used.

## Sidebar tree and page contents

### Company Landscape
1. **Company Profile** (subtitle JURISDICTIONAL CONFIGURATION). KPI strip: Legal Entities, Departments, Operating Jurisdiction, Industry, DPOs (name list), Program Owner. Tabs: Overview | Legal Entities | Departments. Overview = "Company Details" key/value list with an Edit button: Parent Entity, Employee Count, Business Model, Special Category Data, Industry, Operating Jurisdiction, Website URL with a "Scan Website" button.
2. **Global Framework** (title "Framework Library", CONTROL MAPPING & COMPLIANCE). KPI strip: Total Controls 122, Compliant, Partially Compliant, Non-Compliant, Not Started. Filters: search controls, Status, Category, Sub-Category, Department, Regulation, "N of 122", Actions menu. Accordion table # / CATEGORY / PROGRESS (segmented bar with "5 NS" label) / CONTROLS ("5 controls", expand chevron). 15+ categories, e.g. Governance Accountability & DPO, Retention & Deletion, Security Safeguards, Breach Management, Vendor & Third-Party Management, Data Sharing & Disclosures, Cross-Border Transfers, DPIA / Risk Assessment, Special / Sensitive Data, Children's Data, Policies & Procedures, Cookies, Behavioural & Online Tracking, AI/ML & Automated Decision-Making, Surveillance & Workplace Monitoring. Control IDs look like 1.2.1; frameworks include California CCPA 2018.
3. **Dashboard** (title "Governance Overview", STRATEGIC PRIVACY ANALYSIS). Sections in order:
   - 4 KPI tiles: PCF COMPLIANT (0%, "0 of 122 controls"), OPEN GAPS (3, red, "0 critical"), OPEN RISKS, PENDING APPROVALS.
   - MODULE COMPLETION: Company 89% (green bar), Department 8% (red bar), Risk and Trust "Coming soon".
   - COMPLIANCE FEED with "View all": rows with initials avatar, stream label (ACCESS / RISK / ASSESSMENT / VENDOR), relative time, sentence; coloured left border by significance (amber, red, grey).
   - DEPARTMENT LANDSCAPE table: Department, Processing Activities, Vendors, PIA/DPIA, Gaps, Risks, Evidence.
   - GAP ANALYSIS matrix: rows Business Process, VPA, Discovery, Website, Total; columns Critical, High, Medium, Low, Total.
   - EVIDENCE BANK & VENDOR RISK tiles.
   - Several "COMING SOON" overlay cards (Remediation Progress, Pending Actionables, Risk Register Status, Policy & Audit Readiness, Key Deliverables, Actions & Next Steps). They show mock figures behind a Coming soon badge.
4. **Data Lineage** (Company Data Lineage, APPROVED DATA JOURNEYS ACROSS THE COMPANY). Left control card: view buttons (Department network, Vendor map, Cross-border, Data journey, Risk heatmap), "Rebuild lineage", "Save my view", counters (Flows, Processes, Vendors, Review/Risk), Approved coverage "0/7 · 0%", collapsible Filters, amber empty state, impact buttons (Access, Correction, Deletion, Restriction, Portability, Objection, Consent withdrawal) + "Run impact". Right: React Flow canvas with Flow | Baskets toggle, Auto layout, zoom controls, minimap, legend with coloured circles (Collection, Processing, Storage, Internal, External).
5. **Workspace** (CHANNELS, THREADS & EVIDENCE). Slack-like. Channel list: GENERAL (# General), DEPARTMENTS (one channel per department with unread counts), CUSTOM (# Demo). Message pane: header "# General · 1 member online" with Live pill; date dividers; messages with avatar initials, name, @handle, time, @mentions as blue chips, file attachment card (name, size, type, "click to preview"). Composer: textarea "Send a note. Type @ to mention a teammate.", attach icon, Send button, hint "Markdown supported · Enter to send · Shift+Enter for new line".

### Department Landscape
6. **Discovery** (expandable group, children = departments; sample departments: Engineering, Finance, HR, IT Security, Legal department, plus a few test ones). Department page: "Discovery - <Dept>", sub "Department data inventory and privacy assessment". Tabs: Department Overview | Control Framework | Business Process | Element Lineage | Data Flow Diagrams.
   - Overview: "Privacy Questionnaire - <Dept>", "Department Type: X · 0 / 10 questions answered", Export Overview menu, Actions menu, progress bar 0%, 10 numbered questions each with textarea ("Enter your response..."), "+" and trash icons, info tooltip. Questions cover: activities performed, collection touchpoints, data subject requests, retention schedule, breach process, cross-border transfer, AI use, etc.
   - Control Framework: "N controls tagged to <Dept>", KPI strip, filters (Status, Regulation), empty state "No controls are tagged ... Tag controls via Edit Controls in the Framework Library."
   - Business Process: "N record in this department", Actions menu, KPIs (Total, Active, Draft, Under Review), filters (Status, Risk Level), table NAME / OWNER / STATUS / RISK / REVALIDATION.
   - Element Lineage and Data Flow Diagrams: department select ("All departments"), "0 processes · Updated <time>", blue info banner "Built from the business processes and their Personal Data Inventory. Details", empty state "No processes with data in this scope".
7. **Vendors** (THIRD-PARTY VENDOR MANAGEMENT). Toolbar: search, Department filter, Risk filter, Sort (Name A-Z), "+ Add Vendor" (blue). Table VENDOR (avatar initials + name) / DEPARTMENT / DOCUMENTS UPLOADED (green "DPA ✓", "MSA ✓") / RISK ("Not Assessed") / UPDATED (ISO date) / 3 icon actions (view doc, download, delete).
8. **Evidence Bank** (CONTROL EVIDENCE REPOSITORY). KPIs: Total Items, Verified (green), Pending Verification (amber), Expiring Soon, Expired. "Evidence Bank" heading with "Download All" and blue "Upload". Search + Status filter. Folder table NAME (folder icon, one per department) / OWNER / LAST UPDATED / STATUS ("N items").

### Risk Landscape
9. **Org-Wide Gap Assessment** is a section header (no page).
10. **Gap Analysis** (COMPLIANCE GAP IDENTIFICATION). Blue "+ Add Gap". KPIs: Total, Open (amber), In Progress (blue), Closed (green), Critical Severity (red). Filters: search by ID/title/owner, Source, Department, Severity, "3 of 3". Table GAP ID (GAP-001, mono font) / TITLE / SOURCE (Business Process, VPA...) / DEPARTMENT / SEVERITY (coloured text) / STATUS (coloured) / edit + delete icons.
11. **Risk Register**: disabled with a "SOON" pill. Click does nothing.
12. **Reports** (COMPLIANCE ANALYTICS & EXPORTS). Tabs: Controls Compliance | Business Processes | Vendors | Minutes of Meeting. First tab: "Controls Detail · 122 controls", search, Framework filter, Status filter, blue "Export CSV", table CONTROL ID / TITLE / FRAMEWORK / CATEGORY / STATUS / LAST UPDATED.

### Trust Landscape
13. **Compliance Log** (COMPANY COMPLIANCE ACTIVITY RECORD). Segmented toggle Activity | Audit trail. Intro line, filters (search, Stream, Significance, Outcome), "116 entries". Feed grouped by day (YESTERDAY, 1 DEC 2026, ...) with coloured left bars.
14. **Policy Centre**: disabled "SOON".
15. **Regulatory Intelligence** (LAW REPOSITORY & COMMENTARY). "Overview" with 4 cards (icon header on light blue): Knowledge base (legal text, article by article), Case Laws (GDPR judgments), Control Framework (mapped controls to obligations), Penalty Tracker (locked card with padlock, "Coming soon").

### Consent Landscape
16. **Cookie Consent** opens a sub-app: sidebar swaps to a "Cookie Consent / Consent management workspace" sidebar with a back arrow, Domain selector (3 domains), orange accent (#F28C28-ish) instead of blue. Groups and pages:
   - Overview: Dashboard (7D/30D/90D, Domains multiselect, 5 KPI tiles: Consent receipts, Active grants, Denied or withdrawn, Average grant rate, Reject all responses; "Consent responses" chart with legend: Initial Accept All, Initial preferences, GPC recorded, Consent updates, Initial Reject All, Later refusals, Withdrawals, Expiry events).
   - Discover and Govern: Scans (New scan button, KPI cards, scan history table), Inventory ("Cookies & providers"; tabs Cookies / Other Tracking Technologies / Providers / Categories; Add Cookie, Save Draft; table Name/Type/Provider/Category/Duration/Purpose/Review/Actions; filters), Consent testing ("Consent Validation"; New test; test runs).
   - Experience: Banner Design (draft card with Edit draft, Start from template, View releases), Cookie Policy (languages ar, de, en, es, fr, hi, it, ja, ko, nl, pt, zh; "Dutro policy" vs "My own policy"; editor with colours, headings, table labels; Translate with AI - skip).
   - Evidence: Consent Ledger (event type, decision, domain, date filters, CSV/JSON export, table).
   - Delivery: Integrations (install loader snippet card, Google Consent Mode v2, Google Tag Manager toggles), Releases (version, submit review, approve, publish form).
   - Administration: Domain Settings (table Domain / Verification / Environment / Banner / Last Updated / actions Verify + Open configuration; "Add Domain").
17. **Universal Consent** (IDENTITY-LINKED PERMISSIONS ACROSS EVERY CHANNEL). Programme selector + refresh + "New programme". Programme card with ACTIVE pill, 4 counters (Consent purposes, Notices, Collection points, Evidence events), 4-step onboarding strip (Select purpose and data, Create the notice, Connect a channel, Review and activate). Tabs: Purposes & data | Privacy notices | Collection points | Consent ledger. "+ Add purpose" button; purpose rows with PUBLISHED pill, history icon, Amend button.

### Administration
18. **User Panel**: clicking it as DPO returned to the "Assigned Companies" screen. Treat as NOT available to the DPO role (admin only, to be confirmed with the admin account).
19. **Settings** (MANAGE YOUR ACCOUNT). Tabs Profile | Account | Security | Notifications. Profile: big initials square avatar, name, email, role chip, Full Name (editable), Email (locked with lock icon), Phone, Save Profile. Account: Account Details, status Active, ROLE, "Your Assignments" list (role + company), Export Account Data (coming soon, Request Export). Security: Password with "Update Password". Notifications: preference matrix with columns NOTIFICATION / EMAIL, groups such as "Workspace & Evidence" (Mentions, Evidence activity, Evidence verification...), "Reset to Defaults".

## Roles seen in data (activity feed, for mock data)
Roles named in the feed: dpo, consultant, customer, program owner, dept owner, dept POC, super admin. The clone's mock users should cover these.

## DPO restrictions observed so far
- Risk Register and Policy Centre disabled for everyone (Soon).
- User Panel not reachable by DPO.
- Everything else was visible and had working buttons for DPO (not yet verified which actions, such as Add Vendor / Upload / Add Gap, succeed).
- Admin comparison pending.
