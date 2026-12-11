import { ROLE_LABELS, approvalMode, type Role } from '../auth/permissions';
import { useAuth } from '../auth/useAuth';
import { showForbidden, toast, useToastStore } from '../toast/toast';
import { useApp } from '../store/app';
import { DEMO_USERS, roleForUser } from '../mock/users';
import { useApprovals, type Actor, type SubmitInput } from './store';

/** "DPO (Dana Okafor)": the role and, in the demo, the person who holds it. */
export function approverName(role: Role): string {
  const person = DEMO_USERS.find((u) => roleForUser(u) === role);
  return person ? `${ROLE_LABELS[role]} (${person.name})` : ROLE_LABELS[role];
}

export const actorLabel = (r: Actor) => (r === 'user' ? 'New user' : ROLE_LABELS[r]);

/**
 * Carries out an action under its approval rule:
 * - roles listed under "Submitted by" submit it for review (nothing changes until it is approved),
 * - Level 1, Level 2 and higher roles apply it straight away (run),
 * - any other role gets the Forbidden toast.
 *
 * `onSubmitted` runs only when a request was created (e.g. to show "Under Review" straight away).
 * Returns true when the action was applied now.
 */
export function withApproval(input: SubmitInput, run: () => void, deniedLabel: string, onSubmitted?: () => void): boolean {
  const role = useAuth.getState().role;
  const mode = approvalMode(role, input.taskId);
  if (mode === 'direct') {
    run();
    return true;
  }
  if (mode === 'denied') {
    showForbidden(deniedLabel);
    return false;
  }
  const { requests, submit } = useApprovals.getState();
  if (requests.some((r) => r.target === input.target && r.status === 'Pending')) {
    toast.info('Already submitted for review', 'Withdraw the pending request under Approvals to send a new one.');
    return false;
  }
  const req = submit(input);
  if (req) {
    onSubmitted?.();
    useToastStore.getState().show({
      variant: 'success',
      title: 'Submitted for review',
      body: `Sent to ${approverName(req.l1)} for approval${req.l2 ? `; they can escalate to ${ROLE_LABELS[req.l2]}` : ''}. Nothing changes until it is approved.`,
      link: { label: 'Track in Approvals', to: `/c/${useApp.getState().lastCompanyId}/approvals?tab=mine` },
    });
  }
  return false;
}

/** The label for a save/submit button: "Submit for review" for roles whose change needs approval. */
export function submitLabel(role: Role | null, taskId: string, label: string): string {
  return approvalMode(role, taskId) === 'submit' ? 'Submit for review' : label;
}

/** Reactive version of submitLabel for components. */
export function useSubmitLabel(taskId: string, label: string): string {
  const role = useAuth((s) => s.role);
  return submitLabel(role, taskId, label);
}

/** Field-by-field differences for the approval card. */
export function diff<T extends object>(before: T, after: Partial<T>, labels: Partial<Record<keyof T, string>>): { label: string; from?: string; to: string }[] {
  return (Object.keys(labels) as (keyof T)[])
    .filter((k) => k in after && String(after[k] ?? '') !== String(before[k] ?? ''))
    .map((k) => ({ label: labels[k]!, from: String(before[k] ?? '') || '—', to: String(after[k] ?? '') || '—' }));
}
