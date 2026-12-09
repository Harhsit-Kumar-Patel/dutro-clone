# Dutro frontend prototype: handoff

Everything a new project needs to build a frontend-only clone of the Dutro DPO web app (privacy-compliance platform). Nothing is coded yet. Read this file first, then the crawl notes in `crawl/`.

## 1. Goal
- Frontend-only, clickable prototype. No backend, no AI agents, no real data.
- Two demo logins with different permissions:
  - **DPO** (limited). Edits are blocked and show a "Forbidden" toast.
  - **Enterprise Admin** (full). Sees every page, plus the Administration section.
- Must include the **Forbidden toast**, because the planned access-request / approval feature builds on it (see `crawl/03-forbidden-banner.md`).
- It is a prototype that engineers will use as a UI reference. Engineers already have the real product, so each page needs to show one representative example of each pattern, not every flow.

## 2. Recommended stack
- Vite + React 18 + TypeScript
- react-router-dom (real URL routes; the original app keeps "/" and state)
- Tailwind CSS (tokens below) + lucide-react icons
- Zustand (or React context) for fake auth, active company and the permission map
- @xyflow/react (React Flow) for the Data Lineage canvas
- Mock data in `src/mock/*.ts`. No network calls.

## 3. Design tokens (from computed styles)
- Page bg `#FAF9F7`; card/input bg `#FFFFFF`; text `#1C1C1E`; headings `#232323`; muted `#6C6C6C`; border `#D9D9D9` (1.5px on inputs); hairline `#E2E2DC`.
- Primary blue `#367AFF` (buttons, links, active nav). Danger `#DC2626`. Amber and green for status text.
- Cookie Consent sub-app accent: orange (~`#F28C28`).
- Radius 4px on inputs, buttons, toasts. Inputs 36px high, 12px text. Buttons 12px / 600.
- Fonts: system sans for UI; Fraunces (serif) for the login tagline. Page titles bold ~20px with an uppercase 10-11px grey subtitle underneath.
- Sidebar 260px, white, section labels uppercase small grey with chevrons, active item blue text on light bg.
- Login split layout with a halftone dot grid on the right (generate with SVG pattern or canvas; dot size grows toward top and bottom edges).
- Dark mode toggle exists in the header (can be a stub).

## 4. Routes (suggested)
```
/login  /register  /forgot-password
/legal/:doc            (privacy-notice, cookie-policy, terms-of-service, disclaimer; placeholder text)
/companies             Assigned Companies (DPO landing)
/c/:companyId/profile  (tabs: overview | legal-entities | departments)
/c/:companyId/framework
/c/:companyId/dashboard
/c/:companyId/lineage
/c/:companyId/workspace
/c/:companyId/discovery/:deptId   (tabs: overview | controls | processes | lineage | dfd)
/c/:companyId/vendors
/c/:companyId/evidence
/c/:companyId/gaps
/c/:companyId/risks               (admin only; DPO sees "Soon")
/c/:companyId/reports
/c/:companyId/compliance-log
/c/:companyId/policies            (admin only; DPO sees "Soon")
/c/:companyId/regulatory
/c/:companyId/cookie/*            (own sidebar: dashboard, scans, inventory, testing, banner, policy, ledger, integrations, releases, domains)
/c/:companyId/consent             Universal Consent
/c/:companyId/settings            (tabs: profile | account | security | notifications)
/admin                            Admin Panel (tabs: companies | approvals | assignments)
/admin/projects  /admin/users  /admin/prompts (stub)  /admin/case-laws
```
Landing after login: DPO -> `/companies`; Enterprise Admin -> `/c/<last>/profile`.

## 5. Role and permission matrix
| Capability key | DPO | Enterprise Admin |
|---|---|---|
| nav.riskRegister | no ("SOON") | yes |
| nav.policyCentre | no ("SOON") | yes |
| nav.admin (Admin Panel, Projects, Users, Prompts, Case laws) | no | yes |
| company.edit | **no -> Forbidden toast** | yes |
| legalEntities.view | no (KPI shows 0) | yes |
| everything else on shared pages | yes (view); write actions allowed except where noted | yes |

Implement as `can(role, capability)` in one file, plus `guard(capability, message, onAllowed)` that shows the Forbidden toast when denied. Add more denied actions by adding capability keys (see section 7).

## 6. Page build order
1. Auth layout (login, register, forgot password, legal pages) + fake sign-in with two seeded users.
2. App shell: sidebar tree (collapsible groups, SOON pills, role-based items), header (title/subtitle, theme, notifications, user menu with Sign Out), Toast system.
3. Assigned Companies, Company Profile (3 tabs), Forbidden toast wiring.
4. Dashboard, Global Framework, Vendors, Evidence Bank, Gap Analysis, Reports, Compliance Log, Regulatory Intelligence.
5. Discovery (department tabs), Workspace (chat UI with local state), Data Lineage (React Flow with sample nodes).
6. Cookie Consent sub-app and Universal Consent (read-only mock data).
7. Admin-only: Risk Register, Policy Centre, Admin Panel (Companies, Approvals, Assignments), Projects, Users, Case laws.
8. Access-request prototype (section 7).

Exact page contents, tables, KPIs and empty states are in `crawl/02-dpo-role.md` and `crawl/04-enterprise-admin-role.md`.

## 7. Access-request / approval feature (to add on top)
Reuse the existing **Law unlocks** pattern in Admin Panel > Approvals (Pending / Approved / Declined, table with Requested by, Reason, Approve / Reject).
- Add a "Request access" link in the Forbidden toast. It opens a small form: resource/action (prefilled), reason (text), approver (default: Enterprise Admin). Submitting creates a mock request in a store.
- Admin Panel > Approvals gets a new sub-tab "Access requests (n)" next to User sign-ups, SSO onboarding and Law unlocks.
- Approve flips the capability for that user in the store (e.g. DPO can now `company.edit`), Reject keeps the toast. Show a confirmation toast to both sides.
- Keep the data model small: `{ id, userId, capability, reason, status, createdAt, decidedBy }`.

## 8. Mock data guidelines
- Use invented data only. Company "Test Corp" with departments: Engineering, Finance, HR, IT Security, Legal.
- 122 controls in 15 categories (the category names are in the crawl notes); generate titles generically.
- Roles for sample people: Enterprise Admin, Admin, DPO, Consultant, Customer, Program Owner, Dept Owner, Dept POC.
- Do not reuse real employees, emails, chat messages, vendor names, tokens or script keys from the live app. None of those were copied into these notes.

## 9. Out of scope
AI agents and AI-assisted features: "Ask Dutro", Generate with AI (Policy Centre), Translate with AI (Cookie Policy), Prompts admin page, the AI mapping jobs behind Gap Analysis and Control Mapping. Render disabled buttons or hide them. External jobs (website scan, cookie scan, CELLAR fetch) should be fake "Scanning..." states.

## 10. Avoid confusion with the real product
- Show a small "Prototype" tag in the header or footer.
- Use placeholder text for legal pages and a neutral wordmark file that is easy to swap (`src/brand.ts`).

## 11. Acceptance checklist
- [ ] Both logins work, routing and sidebar differ by role.
- [ ] DPO clicking Edit on Company Profile shows the Forbidden toast (red left border, 3 s, close button).
- [ ] Risk Register and Policy Centre show SOON for DPO, open for admin.
- [ ] User Panel / Administration appear only for admin.
- [ ] Sample of every page pattern: KPI strip, filter bar + table, accordion table, tabs, empty states, status pills.
- [ ] Access-request flow works end to end with mock state.
- [ ] No network calls; `npm run build` passes.

## 12. Known gaps
- Edit / Add modals were not recorded (by agreement). Use simple forms.
- Website scan (Company Profile) was triggered once during the crawl by an interrupted script; the live app showed "Scanning...". Nothing else was changed on the real system.
- Dark mode, notification panel contents, Appearance panel and the Workspace composer were not recorded.
