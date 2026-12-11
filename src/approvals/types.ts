import type { Role } from '../auth/permissions';

/** One approval task from the DUTRO Mechanism Sheet. */
export interface ApprovalRule {
  /** Slug of the task name, used by the screens that raise requests. */
  id: string;
  task: string;
  landscape: string;
  screen: string;
  /** Roles whose changes must be approved before they take effect. */
  submittedBy: Role[];
  /** Views and approves first. */
  l1: Role;
  /** Optional escalation target when Level 1 is unsure. */
  l2: Role | null;
  uiGuideRows: number[];
}
