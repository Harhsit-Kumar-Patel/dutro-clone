import { describe, expect, it } from 'vitest';
import { CAPABILITIES, MATRIX, ROLES, approvalMode, can } from './permissions';

describe('can()', () => {
  it('allows every listed capability for enterprise_admin', () => {
    for (const cap of CAPABILITIES) expect(can('enterprise_admin', cap, [])).toBe(true);
  });

  it('dpo is refused everything it does not approve (mirrors the live product)', () => {
    for (const cap of ['department.add', 'legalEntity.view', 'legalEntity.add', 'nav.admin'] as const) {
      expect(can('dpo', cap, [])).toBe(false);
    }
  });

  it('approvers and submitters of an approval task get its button', () => {
    expect(can('dpo', 'company.edit', [])).toBe(true); // Level 1
    expect(can('dpo', 'nav.policyCentre', [])).toBe(true); // approves policies
    expect(can('dpo', 'nav.riskRegister', [])).toBe(true); // approves risks after escalation
    expect(can('consultant', 'company.edit', [])).toBe(true); // submits for approval
    expect(can('dept_owner', 'gap.add', [])).toBe(true); // submits for approval
    expect(can('dept_poc', 'gap.add', [])).toBe(false); // not part of the task
  });

  it('matrix covers every capability for every role', () => {
    for (const role of ROLES) expect(Object.keys(MATRIX[role]).sort()).toEqual([...CAPABILITIES].sort());
  });

  it('returns true when the capability is in grantedOverrides', () => {
    expect(can('dept_poc', 'company.edit', ['company.edit'])).toBe(true);
    expect(can('dept_poc', 'gap.add', ['company.edit'])).toBe(false);
  });

  it('denies everything when nobody is signed in', () => {
    expect(can(null, 'company.edit', ['company.edit'])).toBe(false);
  });
});

describe('approvalMode()', () => {
  it('submitters need approval, Level 1/2 and higher act directly, others are refused', () => {
    expect(approvalMode('dept_owner', 'add-or-edit-a-gap')).toBe('submit');
    expect(approvalMode('program_owner', 'add-or-edit-a-gap')).toBe('direct');
    expect(approvalMode('dpo', 'add-or-edit-a-gap')).toBe('direct');
    expect(approvalMode('enterprise_admin', 'add-or-edit-a-gap')).toBe('direct');
    expect(approvalMode('dept_poc', 'add-or-edit-a-gap')).toBe('denied');
    expect(approvalMode(null, 'add-or-edit-a-gap')).toBe('denied');
    expect(approvalMode('dpo', 'no-such-task')).toBe('denied');
  });
});
