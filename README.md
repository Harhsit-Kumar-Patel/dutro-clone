# Dutro prototype

A frontend-only, clickable prototype of the Dutro DPO web app, built as a UI reference for engineers. It uses invented mock data and makes no network calls. AI features are disabled stubs. The spec it follows is in [docs/HANDOFF.md](docs/HANDOFF.md) and [docs/crawl/](docs/crawl/).

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build
npm test           # unit tests for can() and guard() (Vitest)
```

## Demo logins (any password)

| Role | Email | Lands on |
|---|---|---|
| DPO (limited) | `dpo@demo.test` | Assigned Companies |
| Enterprise Admin (full) | `admin@demo.test` | Company Profile |

The login page also has one-click buttons for both accounts. Once signed in, **Role (demo)** in the user menu switches to the other demo account (DPO ↔ Enterprise Admin) without going through the login page. It changes the person as well as the role, so requests raised as the DPO show up as incoming for the admin. State (session, approvals, grants, theme) is kept in `localStorage`. To clear it, use **Reset demo data** in the user menu.

## Permissions and the Forbidden toast

- `src/auth/permissions.ts` holds `Role` (`dpo` | `enterprise_admin`), the capability keys, `MATRIX` and `can(role, cap)`. Anything not listed there is allowed for every role.
- `src/auth/useAuth.ts` is the Zustand store for the signed-in user, their `role` and `grantedOverrides` (capabilities granted at runtime). `can()` returns true for an override too. `useCan(cap)` is the reactive hook for components.
- `src/auth/guard.ts` holds `guard(cap, actionLabel, onAllowed)`. It runs `onAllowed` when allowed. Otherwise it shows "You do not have permission to <actionLabel>." and does nothing else.
- `src/toast/` has `<ToastProvider>` (wraps the app), `useToast()` and `showForbidden(actionLabel)`. A toast closes after 3.2 s or with its × button, and pauses while hovered. A repeated identical message replaces the one on screen instead of stacking.
- To gate a new action: add a key to `CAPABILITIES` and `CAPABILITY_LABELS`, then wrap the button: `guard('x.y', 'do the thing', open)`.

## Where permissions apply

| Control | Capability | DPO sees |
|---|---|---|
| Company Profile → Edit | `company.edit` | toast: edit company details |
| Departments → + Add Department | `department.add` | toast: add department |
| Department row → pencil | `department.edit` | toast: edit department |
| Legal Entities → + Add Entity | `legalEntity.add` | toast: add legal entity |
| Global Framework → Actions → Add Control | `control.add` | toast: add control |
| Global Framework → Actions → Import from Master DB | `control.importMaster` | toast: import from master db |
| Gap Analysis → + Add Gap | `gap.add` | toast: add gap |
| Gap row → pencil | `gap.edit` | toast: edit gap |
| Legal Entities list | `legalEntity.view` | a red "Forbidden" row, "0 of 0", KPI 0, no toast |
| Risk Register, Policy Centre | `nav.riskRegister`, `nav.policyCentre` | grey SOON pill, not clickable |
| Administration group | `nav.admin` | hidden; "User Panel" quietly opens Assigned Companies |

For the admin each guarded control opens its form. These stay open to the DPO: Add Vendor, Discovery's Add Custom Question / Add from Question Bank / New Business Process (opens a Draft record page), Universal Consent's New programme / Add purpose / Amend, Cookie Consent's Add Cookie / Edit draft (stepper) / Add Domain (inline), Settings → Security → Update Password, the department eye drawer and the website scan.

## Access-request flow

- **From a Forbidden toast:** the **Request access** link opens a form already filled in with the action, landscape and screen (for example *Edit Company Details · Company Landscape · Company Profile*). Only Reason and Approver are left to fill. The mapping lives in `CAPABILITY_CONTEXT` in `src/auth/permissions.ts`. While a request is pending, the link reads **Request already sent** and the form can't be submitted again.
- **Approver:** every request goes to the Enterprise Admin; the field is fixed for now, until a fuller hierarchy is added. When the admin signs in or switches in with requests waiting, they get a "New access request" toast with a **Review requests** link, a bell item, and an **Incoming access requests** list with Approve / Reject in Settings → Profile.
- **From Settings → Profile → Access requests:** this lists your requests (pending ones show **Request already sent**). **New access request** opens the same form, but you pick the landscape and type or pick the screen. Approving one of these only notifies the requester, because it isn't tied to a capability.

1. As the DPO, click **Edit** on Company Profile. The Forbidden toast appears with a **Request access** link.
2. The link opens a form with the action prefilled, a reason and an approver. Submitting stores `{ id, userId, capability, reason, status, createdAt, decidedBy }`.
3. As the admin, go to **Admin Panel → Approvals → Access requests**. **Approve** grants the capability to that user; **Reject** keeps the toast. Both sides get a confirmation toast. The requester sees theirs on their next page load.

The Legal Entities tab (hidden from the DPO) has the same Request access button.

## Layout

```
src/
  brand.ts              swappable wordmark / tagline / "Prototype" label
  auth/                 permissions.ts (Role, MATRIX, can), useAuth.ts (role + overrides), guard.ts
  toast/                toast.ts (store, useToast, showForbidden), ToastProvider.tsx
  store/app.ts          company, per-user grants, access requests, law unlocks (zustand, persisted)
  store/ui.ts           page title, access-request draft
  components/ui.tsx     Button, KpiStrip, KpiCards, Tabs, Table, Pill, EmptyState, Modal, FormModal, Menu...
  components/AccessRequestModal.tsx  form opened from the toast's Request access link
  layouts/              AuthLayout (halftone), AppShell (header), Sidebar (+ Cookie Consent sidebar)
  mock/                 all mock data (invented)
  pages/auth|company|cookie|admin
```

## Acceptance checklist (HANDOFF section 11)

- [x] Both logins work; routing and sidebar differ by role.
- [x] DPO clicking Edit on Company Profile shows the Forbidden toast (red left border, ~3 s, close button).
- [x] Risk Register and Policy Centre show SOON for the DPO and open for the admin.
- [x] User Panel (DPO, falls back to Assigned Companies) and the full Administration group (admin only).
- [x] One example of every page pattern: KPI strip, filter bar + table, accordion table, tabs, empty states, status pills.
- [x] The access-request flow works end to end with mock state.
- [x] All 8 guarded controls show their exact message for the DPO and open a form for the admin.
- [x] Inline Forbidden row on Legal Entities for the DPO only.
- [x] `npm test` passes (24 tests for `can()` and `guard()`).
- [x] No network calls; `npm run build` passes.

## Out of scope / stubs

Ask Dutro, Generate with AI, Translate with AI, AI control mapping and the Prompts page are disabled. Website scan, cookie scans, consent tests and the CELLAR fetch are fake timed "Scanning..." states. Most Edit and Add forms are simple field-per-column forms, because the real modals were not recorded. Everything you add lives in page state (business processes live in the persisted app store) and is gone on reload.
