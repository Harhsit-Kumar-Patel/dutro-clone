import { daysAgo, pick, rng } from '../lib/util';

export const COOKIE_DOMAINS = ['app.testcorp.example', 'www.testcorp.example', 'staging.testcorp.example'];

export interface CookieRow {
  id: string;
  name: string;
  type: 'Cookie' | 'Local storage' | 'Pixel';
  provider: string;
  category: 'Strictly necessary' | 'Functional' | 'Analytics' | 'Marketing';
  duration: string;
  purpose: string;
  review: 'Reviewed' | 'Needs review';
}

export const COOKIES: CookieRow[] = [
  { id: 'ck1', name: 'session_id', type: 'Cookie', provider: 'First party', category: 'Strictly necessary', duration: 'Session', purpose: 'Keeps the user signed in', review: 'Reviewed' },
  { id: 'ck2', name: 'csrf_token', type: 'Cookie', provider: 'First party', category: 'Strictly necessary', duration: 'Session', purpose: 'Protects form submissions', review: 'Reviewed' },
  { id: 'ck3', name: 'consent_state', type: 'Cookie', provider: 'First party', category: 'Strictly necessary', duration: '12 months', purpose: 'Stores consent choices', review: 'Reviewed' },
  { id: 'ck4', name: 'ui_prefs', type: 'Local storage', provider: 'First party', category: 'Functional', duration: 'Persistent', purpose: 'Remembers layout preferences', review: 'Reviewed' },
  { id: 'ck5', name: '_an_id', type: 'Cookie', provider: 'Acorn Analytics', category: 'Analytics', duration: '13 months', purpose: 'Distinguishes visitors', review: 'Needs review' },
  { id: 'ck6', name: '_an_sess', type: 'Cookie', provider: 'Acorn Analytics', category: 'Analytics', duration: '30 minutes', purpose: 'Groups page views into sessions', review: 'Needs review' },
  { id: 'ck7', name: 'adpx', type: 'Pixel', provider: 'Example Ads', category: 'Marketing', duration: '90 days', purpose: 'Measures ad conversions', review: 'Needs review' },
];

export const PROVIDERS = [
  { name: 'First party', cookies: 4, country: 'India' },
  { name: 'Acorn Analytics', cookies: 2, country: 'Ireland' },
  { name: 'Example Ads', cookies: 1, country: 'United States' },
];

export const SCANS = [
  { id: 's3', domain: 'app.testcorp.example', startedAt: daysAgo(1), pages: 42, found: 7, newItems: 1, status: 'Completed' },
  { id: 's2', domain: 'www.testcorp.example', startedAt: daysAgo(8), pages: 18, found: 5, newItems: 0, status: 'Completed' },
  { id: 's1', domain: 'staging.testcorp.example', startedAt: daysAgo(15), pages: 9, found: 4, newItems: 4, status: 'Failed' },
];

export const TEST_RUNS = [
  { id: 't2', name: 'Reject all blocks analytics', domain: 'app.testcorp.example', at: daysAgo(2), result: 'Passed' },
  { id: 't1', name: 'GPC signal honoured', domain: 'www.testcorp.example', at: daysAgo(9), result: 'Failed' },
];

const r = rng(5);
export const LEDGER = Array.from({ length: 24 }, (_, i) => ({
  id: `rcpt-${(1000 + i).toString(16)}`,
  eventType: pick(r, ['Initial decision', 'Update', 'Withdrawal', 'Expiry']),
  decision: pick(r, ['Accept all', 'Reject all', 'Custom']),
  domain: pick(r, COOKIE_DOMAINS),
  at: daysAgo(Math.floor(i / 3), i % 12),
}));

export const RELEASES = [
  { version: 'v3', status: 'Draft', author: 'Dana Okafor', at: daysAgo(0) },
  { version: 'v2', status: 'Published', author: 'Maya Fischer', at: daysAgo(12) },
  { version: 'v1', status: 'Archived', author: 'Maya Fischer', at: daysAgo(40) },
];

export const DOMAINS = COOKIE_DOMAINS.map((d, i) => ({
  domain: d,
  verification: i === 2 ? 'Pending' : 'Verified',
  environment: i === 2 ? 'Staging' : 'Production',
  banner: i === 2 ? 'Not published' : 'v2 live',
  updatedAt: daysAgo(i * 4 + 1),
}));

export const POLICY_LANGUAGES = ['ar', 'de', 'en', 'es', 'fr', 'hi', 'it', 'ja', 'ko', 'nl', 'pt', 'zh'];

export const CONSENT_SERIES = [
  { key: 'Initial Accept All', color: '#16A34A' },
  { key: 'Initial preferences', color: '#367AFF' },
  { key: 'GPC recorded', color: '#7C3AED' },
  { key: 'Consent updates', color: '#0891B2' },
  { key: 'Initial Reject All', color: '#F28C28' },
  { key: 'Later refusals', color: '#B91C1C' },
  { key: 'Withdrawals', color: '#CA8A04' },
  { key: 'Expiry events', color: '#6B7280' },
];

/* ---------- Universal consent ---------- */
export const PROGRAMMES = [{ id: 'prog-1', name: 'Customer communications', status: 'ACTIVE' }];

export const PURPOSES = [
  { id: 'pu1', name: 'Product updates by email', data: ['Email address', 'Name'], status: 'PUBLISHED', version: 2 },
  { id: 'pu2', name: 'Personalised recommendations', data: ['Purchase history', 'Device ID'], status: 'PUBLISHED', version: 1 },
  { id: 'pu3', name: 'Research surveys', data: ['Email address'], status: 'DRAFT', version: 1 },
];

export const NOTICES = [{ id: 'n1', name: 'Customer privacy notice', version: 'v4', languages: 3, status: 'PUBLISHED' }];
export const COLLECTION_POINTS = [
  { id: 'cp1', name: 'Web signup form', channel: 'Web', purposes: 2, status: 'Connected' },
  { id: 'cp2', name: 'Mobile app onboarding', channel: 'Mobile', purposes: 1, status: 'Connected' },
];
