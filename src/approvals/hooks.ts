import { approvalMode } from '../auth/permissions';
import { useAuth } from '../auth/useAuth';
import type { ListKey } from '../store/app';
import { useApprovals, type ApprovalRequest } from './store';

/** 'submit' | 'direct' | 'denied' for the signed-in role. */
export function useApprovalMode(taskId: string) {
  const role = useAuth((s) => s.role);
  return approvalMode(role, taskId);
}

/** New items for a list that are still waiting for approval (shown greyed out until approved). */
export function usePendingAdds<T>(list: ListKey): { req: ApprovalRequest; item: T }[] {
  const requests = useApprovals((s) => s.requests);
  const out: { req: ApprovalRequest; item: T }[] = [];
  for (const r of requests) {
    if (r.status !== 'Pending') continue;
    const a = r.action;
    if (a.kind === 'list.add' && a.list === list) out.push({ req: r, item: a.item as unknown as T });
    if (a.kind === 'list.addMany' && a.list === list) a.items.forEach((item) => out.push({ req: r, item: item as unknown as T }));
  }
  return out;
}

/** Label for a one-click action button: "Close gap (submit for review)" for roles that need approval. */
export function useActionLabel(taskId: string, label: string): string {
  return useApprovalMode(taskId) === 'submit' ? `${label} (submit for review)` : label;
}
