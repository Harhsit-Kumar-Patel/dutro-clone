export interface Company {
  id: string;
  name: string;
  projectId: string;
  details: {
    parentEntity: string;
    employeeCount: string;
    businessModel: string;
    specialCategoryData: string;
    industry: string;
    jurisdiction: string;
    website: string;
  };
  dpoIds: string[];
  programOwner: string;
}

export interface Project {
  id: string;
  name: string;
  status: 'Active' | 'Archived';
  createdBy: string;
  updatedAt: string;
}

const PROJECT_NAMES = ['Northwind Privacy Programme', 'Harbor Health Rollout', 'Aster Retail EU', 'Cobalt Fintech', 'Juniper Logistics', 'Meridian Insurance', 'Orchid Edtech', 'Pinecrest Manufacturing', 'Quartz Media', 'Redwood SaaS', 'Summit Telecom', 'Tidewater Energy', 'Vantage Pharma'];

export const PROJECTS: Project[] = PROJECT_NAMES.map((name, i) => ({
  id: `p-${String(i + 1).padStart(2, '0')}`,
  name,
  status: i === 11 ? 'Archived' : 'Active',
  createdBy: i % 2 ? 'Alex Morgan' : 'Maya Fischer',
  updatedAt: new Date(Date.UTC(2026, 10, 28 - i)).toISOString(),
}));

const COMPANY_NAMES = ['Demo Finance Ltd', 'Bluebird Clinics', 'Copperline Retail', 'Delta Freight GmbH', 'Evergreen Schools', 'Foxglove Insurance', 'Granite Labs', 'Helios Energy', 'Ironwood Telecom', 'Juno Media', 'Kestrel Pharma', 'Lumen Software', 'Marigold Foods', 'Nimbus Travel', 'Opal Bank'];

export const COMPANIES: Company[] = [
  {
    id: 'test-corp',
    name: 'Test Corp',
    projectId: 'p-01',
    details: {
      parentEntity: 'Test Corp',
      employeeCount: '0-100',
      businessModel: 'B2B2C',
      specialCategoryData: 'Health data',
      industry: 'Telemedicine',
      jurisdiction: 'India',
      website: 'https://www.testcorp.example',
    },
    dpoIds: ['u-dpo', 'u-08'],
    programOwner: 'Maya Fischer',
  },
  ...COMPANY_NAMES.map((name, i) => ({
    id: `c-${i + 2}`,
    name,
    projectId: PROJECTS[(i + 1) % PROJECTS.length]!.id,
    details: {
      parentEntity: name,
      employeeCount: ['100-500', '500-1000', '1000-5000'][i % 3]!,
      businessModel: ['B2B', 'B2C', 'B2B2C'][i % 3]!,
      specialCategoryData: '—',
      industry: ['Financial services', 'Healthcare', 'Retail', 'Logistics', 'Education'][i % 5]!,
      jurisdiction: ['European Union', 'United Kingdom', 'United States', 'India'][i % 4]!,
      website: `https://www.${name.toLowerCase().split(' ')[0]}.example`,
    },
    dpoIds: [],
    programOwner: '—',
  })),
];

export const companyById = (id: string) => COMPANIES.find((c) => c.id === id);

export interface Department {
  id: string;
  name: string;
  type: string;
  structure: 'Centralised' | 'Decentralised';
  owner: string;
  priority: 'High' | 'Medium' | 'Low';
  unread: number;
}

export const DEPARTMENTS: Department[] = [
  { id: 'engineering', name: 'Engineering', type: 'Technology', structure: 'Centralised', owner: 'Jonas Silva', priority: 'High', unread: 3 },
  { id: 'finance', name: 'Finance', type: 'Corporate', structure: 'Centralised', owner: 'Ines Novak', priority: 'Medium', unread: 0 },
  { id: 'hr', name: 'HR', type: 'People', structure: 'Centralised', owner: 'Lena Lind', priority: 'High', unread: 1 },
  { id: 'it-security', name: 'IT Security', type: 'Technology', structure: 'Centralised', owner: 'Omar Haddad', priority: 'High', unread: 0 },
  { id: 'legal', name: 'Legal', type: 'Corporate', structure: 'Centralised', owner: 'Clara Rossi', priority: 'Medium', unread: 2 },
  { id: 'marketing', name: 'Marketing', type: 'Commercial', structure: 'Decentralised', owner: 'Felix Berg', priority: 'Medium', unread: 0 },
  { id: 'operations', name: 'Operations', type: 'Operations', structure: 'Centralised', owner: 'Nadia Mensah', priority: 'Low', unread: 0 },
  { id: 'support', name: 'Customer Support', type: 'Commercial', structure: 'Decentralised', owner: 'Hugo Duarte', priority: 'Medium', unread: 0 },
  { id: 'procurement', name: 'Procurement', type: 'Corporate', structure: 'Centralised', owner: 'Aiko Tanaka', priority: 'Low', unread: 0 },
];

export const deptById = (id: string) => DEPARTMENTS.find((d) => d.id === id);

export interface LegalEntity {
  id: string;
  name: string;
  country: string;
  type: string;
  jurisdictions: string[];
  registration: string;
}

export const LEGAL_ENTITIES: LegalEntity[] = [
  { id: 'le-1', name: 'Test Corp Holdings', country: 'India', type: 'Parent', jurisdictions: ['India DPDP'], registration: 'REG-0001' },
  { id: 'le-2', name: 'Test Corp Europe B.V.', country: 'Netherlands', type: 'Subsidiary', jurisdictions: ['EU GDPR'], registration: 'REG-0002' },
  { id: 'le-3', name: 'Test Corp UK Ltd', country: 'United Kingdom', type: 'Subsidiary', jurisdictions: ['UK GDPR'], registration: 'REG-0003' },
  { id: 'le-4', name: 'Test Corp Inc.', country: 'United States', type: 'Subsidiary', jurisdictions: ['CCPA'], registration: 'REG-0004' },
  { id: 'le-5', name: 'Test Corp Health Pvt Ltd', country: 'India', type: 'Subsidiary', jurisdictions: ['India DPDP'], registration: 'REG-0005' },
  { id: 'le-6', name: 'Test Corp GmbH', country: 'Germany', type: 'Branch', jurisdictions: ['EU GDPR'], registration: 'REG-0006' },
  { id: 'le-7', name: 'Test Corp Pte Ltd', country: 'Singapore', type: 'Branch', jurisdictions: ['PDPA'], registration: 'REG-0007' },
];
