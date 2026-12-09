import { DEPARTMENTS } from './companies';
import { daysAgo, pick, rng } from '../lib/util';

/* ---------- Vendors ---------- */
export interface Vendor {
  id: string;
  name: string;
  department: string;
  website?: string;
  notes?: string;
  documents: string[];
  risk: 'Not Assessed' | 'Low' | 'Medium' | 'High';
  updatedAt: string;
}

export const VENDORS: Vendor[] = [
  { id: 'v1', name: 'Acorn Analytics', department: 'Marketing', documents: ['DPA', 'MSA'], risk: 'Not Assessed', updatedAt: '2026-11-30' },
  { id: 'v2', name: 'Brightpay Payroll', department: 'HR', documents: ['DPA'], risk: 'Medium', updatedAt: '2026-11-24' },
  { id: 'v3', name: 'Cloudnest Hosting', department: 'Engineering', documents: ['DPA', 'MSA'], risk: 'Low', updatedAt: '2026-11-18' },
  { id: 'v4', name: 'Docuvault Storage', department: 'Legal', documents: ['MSA'], risk: 'Not Assessed', updatedAt: '2026-11-12' },
  { id: 'v5', name: 'Ledgerline Accounting', department: 'Finance', documents: ['DPA', 'MSA'], risk: 'High', updatedAt: '2026-11-05' },
  { id: 'v6', name: 'Shieldpoint SOC', department: 'IT Security', documents: ['DPA'], risk: 'Low', updatedAt: '2026-10-29' },
  { id: 'v7', name: 'Talkwave Helpdesk', department: 'Customer Support', documents: [], risk: 'Not Assessed', updatedAt: '2026-10-21' },
];

/* ---------- Evidence ---------- */
export interface EvidenceFolder {
  id: string;
  name: string;
  owner: string;
  updatedAt: string;
  items: number;
}

export const EVIDENCE_FOLDERS: EvidenceFolder[] = DEPARTMENTS.map((d, i) => ({
  id: `ef-${d.id}`,
  name: d.name,
  owner: d.owner,
  updatedAt: daysAgo(i * 3 + 1),
  items: [4, 2, 6, 3, 1, 0, 2, 0, 1][i] ?? 0,
}));

export const EVIDENCE_KPIS = { total: 19, verified: 11, pending: 5, expiringSoon: 2, expired: 1 };

/* ---------- Gaps ---------- */
export type Severity = 'Critical' | 'High' | 'Medium' | 'Low';
export interface Gap {
  id: string;
  title: string;
  source: 'Business Process' | 'VPA' | 'Discovery' | 'Website';
  department: string;
  severity: Severity;
  status: 'Open' | 'In Progress' | 'Closed';
  owner: string;
}

export const GAPS: Gap[] = [
  { id: 'GAP-001', title: 'No documented retention period for candidate CVs', source: 'Business Process', department: 'HR', severity: 'Medium', status: 'Open', owner: 'Lena Lind' },
  { id: 'GAP-002', title: 'Analytics vendor processes data without a signed DPA', source: 'VPA', department: 'Marketing', severity: 'High', status: 'Open', owner: 'Felix Berg' },
  { id: 'GAP-003', title: 'Privacy notice link missing from signup form', source: 'Website', department: 'Engineering', severity: 'Low', status: 'Open', owner: 'Jonas Silva' },
];

export const severityColor: Record<Severity, string> = {
  Critical: 'text-danger',
  High: 'text-warn',
  Medium: 'text-primary',
  Low: 'text-muted',
};

export const gapStatusColor: Record<Gap['status'], string> = {
  Open: 'text-warn',
  'In Progress': 'text-primary',
  Closed: 'text-ok',
};

/* ---------- Risks (empty for Test Corp, as in the live app) ---------- */
export interface Risk {
  id: string;
  title: string;
  category: string;
  severity: Severity;
  remediation: string;
  status: 'Open' | 'In Remediation' | 'Closed';
  owner: string;
}
export const RISKS: Risk[] = [];
export const RISK_CATEGORIES = ['Legal', 'Operational', 'Security', 'Vendor', 'Reputational'];

/* ---------- Business processes ---------- */
export interface BusinessProcess {
  id: string;
  name: string;
  department: string;
  owner: string;
  status: 'Active' | 'Draft' | 'Under Review';
  risk: 'Low' | 'Medium' | 'High';
  revalidation: string;
  purpose?: string;
  legalBasis?: string;
  dataSubjects?: string;
  dataCategories?: string;
  retention?: string;
}

export const BUSINESS_PROCESSES: BusinessProcess[] = [
  { id: 'bp1', name: 'Employee onboarding', department: 'hr', owner: 'Lena Lind', status: 'Active', risk: 'Medium', revalidation: '2027-03-01' },
  { id: 'bp2', name: 'Recruitment & applicant tracking', department: 'hr', owner: 'Lena Lind', status: 'Draft', risk: 'High', revalidation: '2027-01-15' },
  { id: 'bp3', name: 'Payroll processing', department: 'finance', owner: 'Ines Novak', status: 'Active', risk: 'Medium', revalidation: '2027-02-10' },
  { id: 'bp4', name: 'Product telemetry', department: 'engineering', owner: 'Jonas Silva', status: 'Under Review', risk: 'Medium', revalidation: '2026-12-30' },
  { id: 'bp5', name: 'Access reviews', department: 'it-security', owner: 'Omar Haddad', status: 'Active', risk: 'Low', revalidation: '2027-04-01' },
  { id: 'bp6', name: 'Contract management', department: 'legal', owner: 'Clara Rossi', status: 'Draft', risk: 'Low', revalidation: '2027-05-20' },
  { id: 'bp7', name: 'Newsletter campaigns', department: 'marketing', owner: 'Felix Berg', status: 'Active', risk: 'Medium', revalidation: '2027-01-05' },
];

/* ---------- Discovery questionnaire ---------- */
export const QUESTION_BANK: Record<string, string[]> = {
  Collection: ['Do you collect data from children under 18?', 'Is any data collected offline (paper forms, phone calls)?', 'Do you buy or receive personal data from third parties?'],
  Retention: ['Who approves deleting records before the end of their retention period?', 'Are backups covered by the retention schedule?', 'How is deletion confirmed and logged?'],
  'Data subject rights': ['What is the average time to complete an access request?', 'How do you verify the identity of a requester?', 'Can people withdraw consent as easily as they gave it?'],
  Security: ['Is personal data encrypted at rest and in transit?', 'How often are user access rights reviewed?', 'Is there multi-factor authentication on systems holding personal data?'],
  Transfers: ['Which transfer mechanism covers each international transfer?', 'Has a transfer impact assessment been completed?'],
  'AI & automation': ['Is personal data used to train or fine-tune models?', 'Can a person request human review of an automated decision?'],
};

export const QUESTIONS = [
  'Describe the main activities this department performs that involve personal data.',
  'List every touchpoint where personal data is collected (forms, calls, uploads, integrations).',
  'Which categories of data subjects does the department deal with?',
  'How are data subject requests (access, deletion, correction) received and handled?',
  'What is the retention schedule for each data set, and how is deletion carried out?',
  'Describe the process for reporting and escalating a suspected personal data breach.',
  'Is any personal data transferred outside the country? To where and under which safeguard?',
  'Which vendors or tools receive personal data from this department?',
  'Is AI or automated decision-making used on personal data? Describe the use.',
  'Who has access to the data and how is that access reviewed?',
];

/* ---------- Compliance feed ---------- */
export type Stream = 'ACCESS' | 'RISK' | 'ASSESSMENT' | 'VENDOR' | 'EVIDENCE' | 'POLICY';
export type Significance = 'High' | 'Medium' | 'Low';
export interface FeedEntry {
  id: string;
  actor: string;
  actorRole: string;
  stream: Stream;
  significance: Significance;
  outcome: 'Success' | 'Rejected' | 'Pending';
  text: string;
  at: string;
}

const ACTORS: [string, string][] = [
  ['Maya Fischer', 'program owner'],
  ['Jonas Silva', 'dept owner'],
  ['Lena Lind', 'dept POC'],
  ['Sofia Moreau', 'consultant'],
  ['Ravi Tanaka', 'customer'],
  ['Dana Okafor', 'dpo'],
  ['Alex Morgan', 'super admin'],
];

const TEMPLATES: [Stream, Significance, (a: string) => string][] = [
  ['ACCESS', 'Medium', (a) => `${a} changed a teammate's role to consultant`],
  ['RISK', 'High', (a) => `${a} recorded a medium-severity compliance gap: "Retention schedule missing"`],
  ['ASSESSMENT', 'Low', (a) => `${a} answered 3 questions in the HR privacy questionnaire`],
  ['VENDOR', 'Medium', (a) => `${a} uploaded a DPA for Cloudnest Hosting`],
  ['EVIDENCE', 'Low', (a) => `${a} verified evidence "Access review Q3" in IT Security`],
  ['POLICY', 'Medium', (a) => `${a} moved "Data Storage Policy" to In Review`],
  ['ACCESS', 'Low', (a) => `${a} was assigned to Test Corp`],
  ['RISK', 'High', (a) => `${a} raised the severity of GAP-002 to High`],
];

const r = rng(99);
export const FEED: FeedEntry[] = Array.from({ length: 116 }, (_, i) => {
  const [stream, significance, fn] = pick(r, TEMPLATES);
  const [actor, actorRole] = pick(r, ACTORS);
  return {
    id: `f-${i}`,
    actor,
    actorRole,
    stream,
    significance,
    outcome: r() < 0.85 ? 'Success' : r() < 0.5 ? 'Rejected' : 'Pending',
    text: fn(actor),
    at: daysAgo(Math.floor(i / 6), (i * 5) % 23),
  };
});

export const significanceBorder: Record<Significance, string> = {
  High: 'border-l-danger',
  Medium: 'border-l-warn',
  Low: 'border-l-line',
};

/* ---------- Policies ---------- */
export interface Policy {
  id: string;
  name: string;
  type: string;
  status: 'Draft' | 'In Review' | 'Pending Approval' | 'Published' | 'Archived';
  version: string;
  audience: 'Internal' | 'External';
  owner: string | null;
  overdueDays?: number;
}

export const POLICIES: Policy[] = [
  { id: 'pol1', name: 'Data Storage Policy', type: 'Privacy Notice', status: 'Published', version: 'v0.1', audience: 'Internal', owner: null, overdueDays: 145 },
  { id: 'pol2', name: 'Privacy Notice', type: 'Privacy Notice', status: 'Draft', version: 'v0.1', audience: 'External', owner: null },
  { id: 'pol3', name: 'Employee Privacy Notice', type: 'Privacy Notice', status: 'Draft', version: 'v0.1', audience: 'Internal', owner: null, overdueDays: 12 },
  { id: 'pol4', name: 'Cookies Storing Policy', type: 'Cookie Policy', status: 'Draft', version: 'v0.1', audience: 'External', owner: null },
];

/* ---------- Minutes of meeting ---------- */
export const MINUTES: { id: string; title: string; date: string; attendees: number }[] = [];
