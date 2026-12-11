/** Role ids. Kept free of imports so the sign-in store can read them while restoring a saved session. */
export type Role = 'enterprise_admin' | 'dpo' | 'program_owner' | 'consultant' | 'dept_owner' | 'dept_poc';

/** Highest first; the order of the demo role switcher. */
export const ROLES: Role[] = ['enterprise_admin', 'dpo', 'program_owner', 'consultant', 'dept_owner', 'dept_poc'];
