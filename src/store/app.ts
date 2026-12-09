import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CAPABILITY_CONTEXT, type Capability, type Role } from '../auth/permissions';
import { useAuth } from '../auth/useAuth';
import { COMPANIES, type Company } from '../mock/companies';
import { LAW_UNLOCKS, type LawUnlock } from '../mock/admin';
import { DEMO_USERS, USERS, roleForUser, type User } from '../mock/users';
import { uid } from '../lib/util';
import { BUSINESS_PROCESSES, type BusinessProcess } from '../mock/records';

export interface AccessRequest {
  id: string;
  userId: string;
  /** Set when raised from a Forbidden toast; null for a free-form request from Settings. */
  capability: Capability | null;
  action: string;
  landscape: string;
  screen: string;
  reason: string;
  approverRole: string;
  status: 'Pending' | 'Approved' | 'Declined';
  createdAt: string;
  decidedBy: string | null;
}

export interface AccessRequestInput {
  capability: Capability | null;
  action: string;
  landscape: string;
  screen: string;
  reason: string;
  approverRole: string;
}

/** Fills in action/landscape/screen for requests saved before those fields existed. */
export function requestDetails(r: AccessRequest): { action: string; landscape: string; screen: string } {
  const ctx = r.capability ? CAPABILITY_CONTEXT[r.capability] : null;
  return { action: r.action ?? ctx?.action ?? '—', landscape: r.landscape ?? ctx?.landscape ?? '—', screen: r.screen ?? ctx?.screen ?? '—' };
}

export interface InboxNote {
  id: string;
  userId: string;
  variant: 'success' | 'info' | 'error';
  title: string;
  body: string;
}

interface AppState {
  theme: 'light' | 'dark';
  lastCompanyId: string;
  sidebarCollapsed: boolean;
  companyEdits: Record<string, Partial<Company['details']>>;
  /** Approved access requests per user; copied into useAuth.grantedOverrides at sign-in. */
  grants: Record<string, Capability[]>;
  accessRequests: AccessRequest[];
  lawUnlocks: LawUnlock[];
  inbox: InboxNote[];
  processes: BusinessProcess[];

  /** Demo sign-in: either seeded email works with any password. */
  login: (email: string) => { user: User; role: Role } | null;
  logout: () => void;
  /** Demo role switch: signs in as the seeded account that has this role. */
  switchToRole: (role: Role) => User | null;
  toggleTheme: () => void;
  setCompany: (id: string) => void;
  toggleSidebar: () => void;
  editCompany: (id: string, patch: Partial<Company['details']>) => void;
  requestAccess: (input: AccessRequestInput) => void;
  decideAccess: (id: string, approve: boolean) => void;
  decideLaw: (id: string, approve: boolean) => void;
  consumeInbox: (userId: string) => InboxNote[];
  /** Creates a Draft business process in the department and returns its id. */
  createProcess: (department: string) => string;
  updateProcess: (id: string, patch: Partial<BusinessProcess>) => void;
  resetDemo: () => void;
}

const initial = {
  theme: 'light' as const,
  lastCompanyId: 'test-corp',
  sidebarCollapsed: false,
  companyEdits: {},
  grants: {},
  accessRequests: [] as AccessRequest[],
  lawUnlocks: LAW_UNLOCKS,
  inbox: [] as InboxNote[],
  processes: BUSINESS_PROCESSES,
};

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      ...initial,

      login: (email) => {
        const user = DEMO_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
        if (!user) return null;
        const role = roleForUser(user);
        useAuth.getState().signIn(user.id, role, get().grants[user.id] ?? []);
        return { user, role };
      },
      logout: () => useAuth.getState().signOut(),
      switchToRole: (role) => {
        const user = DEMO_USERS.find((u) => roleForUser(u) === role);
        if (!user) return null;
        useAuth.getState().signIn(user.id, role, get().grants[user.id] ?? []);
        return user;
      },
      toggleTheme: () => set({ theme: get().theme === 'light' ? 'dark' : 'light' }),
      setCompany: (id) => set({ lastCompanyId: id }),
      toggleSidebar: () => set({ sidebarCollapsed: !get().sidebarCollapsed }),
      editCompany: (id, patch) => set({ companyEdits: { ...get().companyEdits, [id]: { ...get().companyEdits[id], ...patch } } }),

      requestAccess: (input) => {
        const userId = useAuth.getState().userId;
        if (!userId) return;
        set({
          accessRequests: [
            { id: uid('ar'), userId, ...input, status: 'Pending', createdAt: new Date().toISOString(), decidedBy: null },
            ...get().accessRequests,
          ],
        });
      },

      decideAccess: (id, approve) => {
        const { accessRequests, grants, inbox } = get();
        const req = accessRequests.find((r) => r.id === id);
        if (!req) return;
        const auth = useAuth.getState();
        const { action, screen } = requestDetails(req);
        const label = `${action.toLowerCase()} on ${screen}`;
        const cap = req.capability;
        set({
          accessRequests: accessRequests.map((r) => (r.id === id ? { ...r, status: approve ? 'Approved' : 'Declined', decidedBy: auth.userId } : r)),
          grants: approve && cap ? { ...grants, [req.userId]: Array.from(new Set([...(grants[req.userId] ?? []), cap])) } : grants,
          inbox: [
            ...inbox,
            {
              id: uid('n'),
              userId: req.userId,
              variant: approve ? 'success' : 'error',
              title: approve ? 'Access approved' : 'Access request declined',
              body: approve ? (cap ? `You can now ${label}.` : `Your request to ${label} was approved. An admin will set it up.`) : `Your request to ${label} was declined.`,
            },
          ],
        });
        // If the requester is the person signed in right now, apply the grant immediately.
        if (approve && cap && req.userId === auth.userId) auth.grant(cap);
      },

      decideLaw: (id, approve) =>
        set({ lawUnlocks: get().lawUnlocks.map((l) => (l.id === id ? { ...l, status: approve ? 'Approved' : 'Declined' } : l)) }),

      consumeInbox: (userId) => {
        const mine = get().inbox.filter((n) => n.userId === userId);
        if (mine.length) set({ inbox: get().inbox.filter((n) => n.userId !== userId) });
        return mine;
      },

      createProcess: (department) => {
        const id = uid('bp');
        const owner = USERS.find((u) => u.id === useAuth.getState().userId)?.name ?? '—';
        const revalidation = new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10);
        set({ processes: [...get().processes, { id, name: 'Untitled business process', department, owner, status: 'Draft', risk: 'Low', revalidation }] });
        return id;
      },
      updateProcess: (id, patch) => set({ processes: get().processes.map((p) => (p.id === id ? { ...p, ...patch } : p)) }),

      resetDemo: () => {
        set({ ...initial, theme: get().theme });
        useAuth.getState().setOverrides([]);
      },
    }),
    { name: 'dutro-prototype' },
  ),
);

export function useCurrentUser(): User | null {
  const id = useAuth((s) => s.userId);
  return id ? (USERS.find((u) => u.id === id) ?? null) : null;
}

export function useCompany(id: string | undefined): Company | undefined {
  const edits = useApp((s) => (id ? s.companyEdits[id] : undefined));
  const base = COMPANIES.find((c) => c.id === id);
  return base ? { ...base, details: { ...base.details, ...edits } } : undefined;
}
