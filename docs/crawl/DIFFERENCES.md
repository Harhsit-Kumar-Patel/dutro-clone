# Live product vs prototype — differences (Enterprise Admin crawl, 10 Dec 2026)

Source: `docs/crawl/live/Enterprise-Admin-3/` (260 captures). Each item is something the live product has that the prototype lacks or shows differently.

## 1. Company Profile
- Edit Company Details: full option lists (Business Model with B2B/B2C/B2G… + "Other / Custom…", Special Category Data list, Industry list), "Add another…" pickers, required stars, Website field, "Save Changes".
- Add Legal Entity form: Entity Type (Parent Entity / Subsidiary), Applicable Jurisdictions, Data Protection Regulations, Sectoral Data Protection Regulations, Applicable Standards, Entity Owner note.
- Legal entity "View" pop-up (jurisdictions, regulations, standards, "Edit this entity").
- Add Department form: Department Type list (HR, Engineering, Finance, IT & Security, Legal & Compliance, Marketing, Operations, Customer Support, Business Development, Data Analytics, Product, Other), Structure Centralised/Decentralised with Entity Mapping, Priority, Owner.
- Filters on Legal Entities (Applicable Jurisdictions) and Departments (Org Type, Priority, Owner); "N of N" counts.

## 2. Vendors
- List: Department / Risk filters, "Sort: Name (A-Z)" menu (incl. Oldest first), "Upload DPA / MSA" button.
- Add Vendor: Name + Department only ("Add a new vendor or system").
- Detail: "% completed", Back to vendors, "Next: Data Processing Details", DPO Information section; Edit form with logo upload, services, industry, geography, incorporation country, employee count, vendor role, description, notes, DPO yes/no with name/email/phone.

## 3. Evidence Bank
- Folder levels: department → "Business Process Records (ROPA)" / "Manually Uploaded Evidence" → items, with breadcrumb and per-folder search.
- Item row actions: View details / Download / Delete evidence.
- Item detail side panel: file information, verification, linked controls & records, version history, Download, Edit, Upload New Version.
- Upload panel: Upload File / Paste Link, Department, Name, File, Evidence Type (Auto-detect, Certificate, Policy, Assessment, Report, Log, Contract, Spreadsheet), Expiry date.
- Status filter: Changes Requested, Awaiting My Review, Unverified.

## 4. Gap Analysis
- Add Gap form: Gap Type, Source Detail, Owner Subtitle, Due Date, Applicable Law / Article.
- Gap detail: applicable controls, "after remediation", Open Thread, Close this gap, action progress, Suggest Action Items, Add Action.

## 5. Policy Centre
- Policy page: Export, Regenerate with AI, Send for Review, Archive; tabs Overview / Version History (+ New Version) / Approval Workflow / AI Draft (tone, context, Generate Draft) / Linked Controls.
- New Policy form: Name, Category, Type, Owner, Scope, Applicable Regulations, Next Review Due.

## 6. Discovery (departments)
- "Show examples" list in Question Bank; category headings in the bank; Add Selected (n).
- Collect Evidence opens an inline evidence panel ("No evidence added yet", "+ Add Evidence"); Thread opens the Workspace channel.
- Business Process tab: ROPA Gap Analysis, Actions menu (New Business Process, Export Excel/CSV (ROPA)), search.

## 7. Global Framework
- Actions menu: Export CSV, Import Controls, Import from Master DB, Add Control, Toggle Controls, Wipe Framework.
- Add Control form: Category (+ New category…), Business Requirement, Mapped Regulations.
- Category rows with C / PC / NC / NS counts.

## 8. Org-Wide Gap Assessment
- Title "Organization-Wide Gap Assessment", completion progress, autosave note, Q-numbered questions with option lists, Attached Evidence per question, AI Results, Re-Run Gap Analysis, View Guidance.

## 9. Workspace
- Channel tree per department with sub-threads (Questionnaire, Business processes, Vendors, Data flows, Controls, Gaps & remediation, Evidence requests, Manual uploads), Create channel, attach evidence file.

## 10. Compliance Log / Dashboard activity
- Activity stream filters (Stream, Significance, Outcome), search, per-page; Audit trail tab with outcome filter, CSV/JSON, entity type and request ID filters.

## 11. Reports, Projects, Regulatory Intelligence, Pending case laws, Universal Consent
- Reports: Generate MoM, department POC table.
- Projects: Edit project, Upload letterhead, Delete company, Final Review.
- Regulatory Intelligence: Knowledge base by jurisdiction, Playground.
- Universal Consent: "New consent programme" form (Programme name, People covered: Customers/Employees/Applicants/Prospects/Members).

## 12. Users / Admin Panel
- Users: All / Active / Pending / Suspended tabs, Reactivate, Delete.
- User access page: Reset to User, Suspend, tabs Assignments / Effective Permissions (with Narrow…) / Custom Grants (Allow/Deny an action) / Test Access; Add or Change a Role by level.

## 13. Settings
- Notification Preferences grouped (Privacy & Risk, Vendor & Policy, Reports & System, Account & Security) with in-app + email toggles per event.

## 14. Cookie Consent
- Banner editor: 9 steps (Layout, Style, Content, Buttons, Preference center, Behavior, Accessibility, Languages, Review) with preview.
- Cookie Policy editor, Releases with change summary, Consent Ledger filters/export, Integrations guide, Domain Settings with verification, Scans history, Inventory with Add Cookie / Add Provider / Categories.

## 15. Prompts
- Call structure, Jev and Gemini requests, field glossary, history with "Make live".
