import { DEPARTMENTS } from './companies';
import { pick, rng } from '../lib/util';

export type ControlStatus = 'Compliant' | 'Partially Compliant' | 'Non-Compliant' | 'Not Started';

export interface Control {
  id: string; // e.g. 1.2.1
  title: string;
  category: string;
  subCategory: string;
  framework: string;
  status: ControlStatus;
  departments: string[];
  updatedAt: string;
  /** False when the control was marked out of scope. Missing means in scope. */
  inScope?: boolean;
}

export const CATEGORIES: [string, number][] = [
  ['Governance, Accountability & DPO', 5],
  ['Retention & Deletion', 5],
  ['Security Safeguards', 14],
  ['Breach Management', 6],
  ['Vendor & Third-Party Management', 6],
  ['Data Sharing & Disclosures', 5],
  ['Cross-Border Transfers', 2],
  ['DPIA / Risk Assessment', 5],
  ['Special / Sensitive Data', 8],
  ["Children's Data", 7],
  ['Policies & Procedures', 12],
  ['Cookies', 10],
  ['Behavioural & Online Tracking', 9],
  ['AI/ML & Automated Decision-Making', 11],
  ['Surveillance & Workplace Monitoring', 6],
  ['Data Subject Rights', 11],
];

export const SUB_CATEGORIES = ['Policy', 'Process', 'Technical', 'Documentation'] as const;
export const FRAMEWORKS = ['EU GDPR 2016', 'California CCPA 2018', 'India DPDP 2023', 'UK GDPR 2021'] as const;
export const CONTROL_STATUSES: ControlStatus[] = ['Compliant', 'Partially Compliant', 'Non-Compliant', 'Not Started'];

const VERBS = ['Maintain', 'Document', 'Review', 'Implement', 'Assess', 'Approve', 'Monitor', 'Define'];
const OBJECTS = ['a register of', 'a procedure for', 'controls over', 'periodic testing of', 'owner sign-off for', 'evidence of'];

const r = rng(7);
export const CONTROLS: Control[] = CATEGORIES.flatMap(([category, count], ci) =>
  Array.from({ length: count }, (_, i) => {
    const roll = r();
    const status: ControlStatus = roll < 0.16 ? 'Compliant' : roll < 0.28 ? 'Partially Compliant' : roll < 0.34 ? 'Non-Compliant' : 'Not Started';
    const sub = Math.floor(i / 3) + 1;
    return {
      id: `${ci + 1}.${sub}.${(i % 3) + 1}`,
      title: `${pick(r, VERBS)} ${pick(r, OBJECTS)} ${category.split(/[,&/]/)[0]!.trim().toLowerCase()} (${i + 1})`,
      category,
      subCategory: SUB_CATEGORIES[i % SUB_CATEGORIES.length]!,
      framework: FRAMEWORKS[(ci + i) % FRAMEWORKS.length]!,
      status,
      departments: r() < 0.4 ? [pick(r, DEPARTMENTS).id] : [],
      updatedAt: new Date(Date.UTC(2026, 10, 1 + Math.floor(r() * 37))).toISOString(),
    };
  }),
);

export const statusColor: Record<ControlStatus, string> = {
  Compliant: 'text-ok',
  'Partially Compliant': 'text-warn',
  'Non-Compliant': 'text-danger',
  'Not Started': 'text-muted',
};

export const statusBar: Record<ControlStatus, string> = {
  Compliant: 'bg-ok',
  'Partially Compliant': 'bg-warn',
  'Non-Compliant': 'bg-danger',
  'Not Started': 'bg-line',
};
