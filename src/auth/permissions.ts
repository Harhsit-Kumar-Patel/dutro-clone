import { useAuth } from './useAuth';

export type Role = 'dpo' | 'enterprise_admin';

export const ROLES: Role[] = ['dpo', 'enterprise_admin'];

export const ROLE_LABELS: Record<Role, string> = {
  dpo: 'DPO',
  enterprise_admin: 'Enterprise Admin',
};

/** Every gated capability. Anything not listed here is allowed for every role. */
export const CAPABILITIES = [
  'company.edit',
  'department.add',
  'department.edit',
  'legalEntity.view',
  'legalEntity.add',
  'control.add',
  'control.importMaster',
  'gap.add',
  'gap.edit',
  'nav.riskRegister',
  'nav.policyCentre',
  'nav.admin',
] as const;

export type Capability = (typeof CAPABILITIES)[number];

/** Human-readable names, used by the access-request form and approvals table. */
export const CAPABILITY_LABELS: Record<Capability, string> = {
  'company.edit': 'Edit company details',
  'department.add': 'Add department',
  'department.edit': 'Edit department',
  'legalEntity.view': 'View legal entities',
  'legalEntity.add': 'Add legal entity',
  'control.add': 'Add control',
  'control.importMaster': 'Import from master DB',
  'gap.add': 'Add gap',
  'gap.edit': 'Edit gap',
  'nav.riskRegister': 'Open Risk Register',
  'nav.policyCentre': 'Open Policy Centre',
  'nav.admin': 'Open Administration',
};

/** Sidebar landscapes and the screens in each. Used by the access-request form. */
export const LANDSCAPES: Record<string, string[]> = {
  'Company Landscape': ['Company Profile', 'Global Framework', 'Dashboard', 'Data Lineage', 'Workspace'],
  'Department Landscape': ['Discovery', 'Vendors', 'Evidence Bank'],
  'Risk Landscape': ['Gap Analysis', 'Risk Register', 'Reports'],
  'Trust Landscape': ['Compliance Log', 'Policy Centre', 'Regulatory Intelligence'],
  'Consent Landscape': [
    // Cookie Consent sidebar
    'Cookie Consent › Dashboard',
    'Cookie Consent › Scans',
    'Cookie Consent › Inventory',
    'Cookie Consent › Consent testing',
    'Cookie Consent › Banner Design',
    'Cookie Consent › Cookie Policy',
    'Cookie Consent › Consent Ledger',
    'Cookie Consent › Integrations',
    'Cookie Consent › Releases',
    'Cookie Consent › Domain Settings',
    // Universal Consent tabs
    'Universal Consent › Purposes & data',
    'Universal Consent › Privacy notices',
    'Universal Consent › Collection points',
    'Universal Consent › Consent ledger',
  ],
  Administration: ['Admin Panel', 'Projects', 'Users', 'Prompts', 'Pending case laws'],
};

export interface CapabilityContext {
  /** Title-case action shown in the access-request form, e.g. "Edit Company Details". */
  action: string;
  landscape: string;
  screen: string;
}

/** Where each guarded action lives, so a request raised from a Forbidden toast is pre-filled. */
export const CAPABILITY_CONTEXT: Record<Capability, CapabilityContext> = {
  'company.edit': { action: 'Edit Company Details', landscape: 'Company Landscape', screen: 'Company Profile' },
  'department.add': { action: 'Add Department', landscape: 'Company Landscape', screen: 'Company Profile › Departments' },
  'department.edit': { action: 'Edit Department', landscape: 'Company Landscape', screen: 'Company Profile › Departments' },
  'legalEntity.view': { action: 'View Legal Entities', landscape: 'Company Landscape', screen: 'Company Profile › Legal Entities' },
  'legalEntity.add': { action: 'Add Legal Entity', landscape: 'Company Landscape', screen: 'Company Profile › Legal Entities' },
  'control.add': { action: 'Add Control', landscape: 'Company Landscape', screen: 'Global Framework' },
  'control.importMaster': { action: 'Import from Master DB', landscape: 'Company Landscape', screen: 'Global Framework' },
  'gap.add': { action: 'Add Gap', landscape: 'Risk Landscape', screen: 'Gap Analysis' },
  'gap.edit': { action: 'Edit Gap', landscape: 'Risk Landscape', screen: 'Gap Analysis' },
  'nav.riskRegister': { action: 'Open Risk Register', landscape: 'Risk Landscape', screen: 'Risk Register' },
  'nav.policyCentre': { action: 'Open Policy Centre', landscape: 'Trust Landscape', screen: 'Policy Centre' },
  'nav.admin': { action: 'Open Administration', landscape: 'Administration', screen: 'Admin Panel' },
};

const every = (value: boolean) => Object.fromEntries(CAPABILITIES.map((c) => [c, value])) as Record<Capability, boolean>;

export const MATRIX: Record<Role, Record<Capability, boolean>> = {
  enterprise_admin: every(true),
  dpo: every(false),
};

/**
 * True when the role has the capability, or when it has been granted at runtime
 * (approved access request). `overrides` defaults to the live useAuth store.
 */
export function can(role: Role | null, cap: Capability, overrides: readonly Capability[] = useAuth.getState().grantedOverrides): boolean {
  if (!role) return false;
  return MATRIX[role][cap] || overrides.includes(cap);
}
