import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Capability, Role } from './permissions';
import { can } from './permissions';
import { ROLES } from './roles';

interface AuthState {
  userId: string | null;
  role: Role | null;
  /** Capabilities granted at runtime on top of the role (e.g. an approved access request). */
  grantedOverrides: Capability[];
  signIn: (userId: string, role: Role, overrides?: Capability[]) => void;
  signOut: () => void;
  setRole: (role: Role) => void;
  grant: (cap: Capability) => void;
  setOverrides: (caps: Capability[]) => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      userId: null,
      role: null,
      grantedOverrides: [],
      signIn: (userId, role, overrides = []) => set({ userId, role, grantedOverrides: overrides }),
      signOut: () => set({ userId: null, role: null, grantedOverrides: [] }),
      setRole: (role) => set({ role }),
      grant: (cap) => set({ grantedOverrides: Array.from(new Set([...get().grantedOverrides, cap])) }),
      setOverrides: (caps) => set({ grantedOverrides: caps }),
    }),
    {
      name: 'dutro-auth',
      // A saved session for a role that no longer exists (e.g. Entity Owner) is signed out.
      merge: (saved, current) => {
        const s = (saved ?? {}) as Partial<AuthState>;
        return s.role && !ROLES.includes(s.role) ? current : { ...current, ...s };
      },
    },
  ),
);

/** Reactive permission check for components. */
export function useCan(cap: Capability): boolean {
  const role = useAuth((s) => s.role);
  const overrides = useAuth((s) => s.grantedOverrides);
  return can(role, cap, overrides);
}
