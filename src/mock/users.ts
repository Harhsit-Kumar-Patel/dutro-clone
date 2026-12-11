import type { Role } from '../auth/permissions';
import { pick, rng } from '../lib/util';

/** Job title shown in the UI. Permissions come from the auth Role (see roleForUser). */
export type UserRole =
  | 'Enterprise Admin' | 'Super Admin' | 'Admin' | 'DPO' | 'Consultant'
  | 'Customer' | 'Program Owner' | 'Dept Owner' | 'Dept POC';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: 'Active' | 'Pending' | 'Suspended';
  companyIds: string[];
  projectIds: string[];
}

const demo = (id: string, name: string, email: string, role: UserRole): User => ({
  id, name, email, phone: '+1 555 0102', role, status: 'Active', companyIds: ['test-corp'], projectIds: ['p-01'],
});

/** Demo logins, one per role. Any password works. */
export const DEMO_USERS: User[] = [
  {
    id: 'u-dpo',
    name: 'Dana Okafor',
    email: 'dpo@demo.test',
    phone: '+1 555 0100',
    role: 'DPO',
    status: 'Active',
    companyIds: ['test-corp'],
    projectIds: ['p-01'],
  },
  {
    id: 'u-admin',
    name: 'Alex Morgan',
    email: 'admin@demo.test',
    phone: '+1 555 0101',
    role: 'Enterprise Admin',
    status: 'Active',
    companyIds: [],
    projectIds: [],
  },
  demo('u-po', 'Priya Nair', 'po@demo.test', 'Program Owner'),
  demo('u-consultant', 'Chris Bauer', 'consultant@demo.test', 'Consultant'),
  demo('u-dept-owner', 'Daniel Kim', 'deptowner@demo.test', 'Dept Owner'),
  demo('u-dept-poc', 'Fatima Zahra', 'deptpoc@demo.test', 'Dept POC'),
];

const FIRST = ['Maya', 'Jonas', 'Ines', 'Theo', 'Lena', 'Omar', 'Sofia', 'Ravi', 'Clara', 'Felix', 'Nadia', 'Hugo', 'Aiko', 'Marco', 'Elif', 'Sam', 'Zara', 'Leo', 'Ana', 'Kofi', 'Iris', 'Pablo', 'Mina', 'Owen'];
const LAST = ['Fischer', 'Silva', 'Novak', 'Haddad', 'Lind', 'Moreau', 'Kowalski', 'Tanaka', 'Rossi', 'Mensah', 'Berg', 'Duarte', 'Varga', 'Quinn', 'Adeyemi', 'Holm'];
const ROLES: UserRole[] = ['Consultant', 'Consultant', 'Customer', 'Program Owner', 'Dept Owner', 'Dept POC', 'Admin', 'DPO', 'Consultant', 'Customer'];

const r = rng(42);
const generated: User[] = Array.from({ length: 40 }, (_, i) => {
  const first = pick(r, FIRST);
  const last = pick(r, LAST);
  const status: User['status'] = i % 9 === 4 ? 'Suspended' : i % 13 === 7 ? 'Pending' : 'Active';
  return {
    id: `u-${String(i + 1).padStart(2, '0')}`,
    name: `${first} ${last}`,
    email: `${first}.${last}${i}@demo.test`.toLowerCase(),
    phone: `+1 555 01${String(i + 10).padStart(2, '0')}`,
    role: ROLES[i % ROLES.length]!,
    status,
    companyIds: i % 5 === 0 ? [] : ['test-corp', `c-${(i % 15) + 2}`].slice(0, (i % 2) + 1),
    projectIds: i % 5 === 0 ? [] : [`p-${String((i % 13) + 1).padStart(2, '0')}`],
  };
});

export const USERS: User[] = [...DEMO_USERS, ...generated];

export const userById = (id: string) => USERS.find((u) => u.id === id);

const TITLE_ROLE: Partial<Record<UserRole, Role>> = {
  'Enterprise Admin': 'enterprise_admin', 'Super Admin': 'enterprise_admin', 'Program Owner': 'program_owner',
  Consultant: 'consultant', 'Dept Owner': 'dept_owner', 'Dept POC': 'dept_poc',
};

export function roleForUser(u: User): Role {
  return TITLE_ROLE[u.role] ?? 'dpo';
}
