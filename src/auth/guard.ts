import { can, type Capability } from './permissions';
import { useAuth } from './useAuth';
import { showForbidden } from '../toast/toast';

/**
 * Runs onAllowed when the current role (or a runtime grant) allows `cap`.
 * Otherwise shows the Forbidden toast and does nothing else.
 *
 * actionLabel is lowercase, e.g. "edit company details".
 */
export function guard(cap: Capability, actionLabel: string, onAllowed: () => void): void {
  const { role, grantedOverrides } = useAuth.getState();
  if (can(role, cap, grantedOverrides)) onAllowed();
  else showForbidden(actionLabel, cap);
}
