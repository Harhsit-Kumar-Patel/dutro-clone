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
  { key: 'kb', title: 'Knowledge base', body: 'Legal text, article by article', locked: false },
  { key: 'cases', title: 'Case Laws', body: 'GDPR judgments with the principle they establish and articles cited', locked: false },
  { key: 'framework', title: 'Control Framework', body: 'Mapped controls linked to the obligations they satisfy', locked: false },
  { key: 'penalty', title: 'Penalty Tracker', body: 'Coming soon — enforcement actions and fine amounts by regulator', locked: true },
  { key: 'playground', title: 'Playground', body: 'Test and validate tools before their data goes live — results are not saved', locked: false },
];

/** Knowledge base laws by jurisdiction, as listed on the live site. `count` is empty for "Coming soon". */
export const LAWS: { id: string; name: string; jurisdiction: string; region: string; count?: string; unlocked: boolean }[] = [
  { id: 'ccpa', name: 'California CCPA 2018', jurisdiction: 'United States', region: 'California', count: '83 sections', unlocked: true },
  { id: 'cpra', name: 'California CPRA 2023', jurisdiction: 'United States', region: 'California', unlocked: false },
  { id: 'nist', name: 'NIST DPF 2020', jurisdiction: 'United States', region: 'United States', unlocked: false },
  { id: 'gdpr', name: 'EU GDPR 2018', jurisdiction: 'European Union', region: 'European Union', count: '99 articles', unlocked: true },
  { id: 'gdpr-rec', name: 'EU GDPR Recitals 2016', jurisdiction: 'European Union', region: 'European Union', unlocked: false },
  { id: 'aiact', name: 'EU AI Act 2024', jurisdiction: 'European Union', region: 'European Union', unlocked: false },
  { id: 'dsa', name: 'EU DSA 2022', jurisdiction: 'European Union', region: 'European Union', unlocked: false },
  { id: 'edpb', name: 'EU EDPB Guidelines (WP29) 2018', jurisdiction: 'European Union', region: 'European Union', unlocked: false },
  { id: 'eprivacy', name: 'EU ePrivacy Directive 2002', jurisdiction: 'European Union', region: 'European Union', unlocked: false },
  { id: 'dpdpa', name: 'Indian DPDPA 2023', jurisdiction: 'India', region: 'India', count: '44 sections', unlocked: true },
  { id: 'dpdp-rules', name: 'Indian DPDP Rules 2025', jurisdiction: 'India', region: 'India', unlocked: false },
  { id: 'lgpd', name: 'Brazil LGPD 2018', jurisdiction: 'Brazil', region: 'Brazil', unlocked: false },
  { id: 'pipeda', name: 'Canada PIPEDA 2000', jurisdiction: 'Canada', region: 'Canada', unlocked: false },
  { id: 'quebec', name: 'Canada Quebec Law 25 2021', jurisdiction: 'Canada', region: 'Quebec', unlocked: false },
  { id: 'lfpdppp', name: 'Mexico LFPDPPP 2025', jurisdiction: 'Mexico', region: 'Mexico', unlocked: false },
  { id: 'ukdpa', name: 'UK DPA 2018', jurisdiction: 'United Kingdom', region: 'United Kingdom', unlocked: false },
  { id: 'duaa', name: 'UK DUAA 2025', jurisdiction: 'United Kingdom', region: 'United Kingdom', unlocked: false },
  { id: 'ukgdpr', name: 'UK GDPR 2021', jurisdiction: 'United Kingdom', region: 'United Kingdom', unlocked: false },
  { id: 'ico', name: 'UK ICO Guidance', jurisdiction: 'United Kingdom', region: 'United Kingdom', unlocked: false },
  { id: 'pecr', name: 'UK PECR 2003', jurisdiction: 'United Kingdom', region: 'United Kingdom', unlocked: false },
  { id: 'iso27701', name: 'ISO/IEC 27701:2025', jurisdiction: 'International', region: 'International', unlocked: false },
];

export const CASE_LAWS = [
  { id: 'cl1', name: 'Case C-001/24, Example v. Authority', court: 'CJEU', date: '2025-03-12', topic: 'Legitimate interest' },
  { id: 'cl2', name: 'Case C-017/23, Sample Ltd', court: 'CJEU', date: '2024-11-02', topic: 'Data subject access' },
  { id: 'cl3', name: 'Placeholder v. Regulator [2024]', court: 'UK', date: '2024-06-19', topic: 'Damages for non-material harm' },
];
