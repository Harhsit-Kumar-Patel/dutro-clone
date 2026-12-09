import { daysAgo } from '../lib/util';

export interface LawUnlock {
  id: string;
  law: string;
  company: string;
  requestedBy: { name: string; role: string; email: string };
  reason: string | null;
  requestedAt: string;
  status: 'Pending' | 'Approved' | 'Declined';
}

export const LAW_UNLOCKS: LawUnlock[] = [
  { id: 'lu1', law: 'EU EDPB Guidelines (WP29) 2018', company: 'Demo Finance Ltd', requestedBy: { name: 'Sofia Moreau', role: 'Consultant', email: 'consultant@demo.test' }, reason: null, requestedAt: daysAgo(2), status: 'Pending' },
  { id: 'lu2', law: 'UK Data Protection Act 2018', company: 'Test Corp', requestedBy: { name: 'Ravi Tanaka', role: 'Customer', email: 'customer@demo.test' }, reason: 'UK subsidiary launch', requestedAt: daysAgo(20), status: 'Approved' },
  { id: 'lu3', law: 'Brazil LGPD 2018', company: 'Copperline Retail', requestedBy: { name: 'Sofia Moreau', role: 'Consultant', email: 'consultant@demo.test' }, reason: 'Exploratory', requestedAt: daysAgo(31), status: 'Declined' },
];

export const SSO_ORGS = [
  { id: 'sso1', org: 'Bluebird Clinics', domain: 'bluebird.example', protocol: 'OIDC', contact: 'it-admin@bluebird.example', status: 'Active' },
  { id: 'sso2', org: 'Opal Bank', domain: 'opal.example', protocol: 'OIDC', contact: 'identity@opal.example', status: 'Active' },
];

export const REG_CARDS = [
  { key: 'kb', title: 'Knowledge base', body: 'Read legal text article by article, with commentary and cross references.', locked: false },
  { key: 'cases', title: 'Case Laws', body: 'Browse GDPR judgments and the obligations they interpret.', locked: false },
  { key: 'framework', title: 'Control Framework', body: 'See which controls are mapped to each legal obligation.', locked: false },
  { key: 'penalty', title: 'Penalty Tracker', body: 'Track fines and enforcement actions by regulator.', locked: true },
];

export const LAWS = [
  { id: 'gdpr', name: 'EU GDPR 2016', articles: 99, unlocked: true },
  { id: 'dpdp', name: 'India DPDP Act 2023', articles: 44, unlocked: true },
  { id: 'ccpa', name: 'California CCPA 2018', articles: 28, unlocked: true },
  { id: 'ukdpa', name: 'UK Data Protection Act 2018', articles: 215, unlocked: false },
];

export const CASE_LAWS = [
  { id: 'cl1', name: 'Case C-001/24, Example v. Authority', court: 'CJEU', date: '2025-03-12', topic: 'Legitimate interest' },
  { id: 'cl2', name: 'Case C-017/23, Sample Ltd', court: 'CJEU', date: '2024-11-02', topic: 'Data subject access' },
  { id: 'cl3', name: 'Placeholder v. Regulator [2024]', court: 'UK', date: '2024-06-19', topic: 'Damages for non-material harm' },
];
