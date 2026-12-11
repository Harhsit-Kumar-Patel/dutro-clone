import { beforeEach, describe, expect, it, vi } from 'vitest';
import { guard } from './guard';
import { useAuth } from './useAuth';
import type { Capability, Role } from './permissions';
import { useToastStore } from '../toast/toast';

const signInAs = (role: Role, grantedOverrides: Capability[] = []) =>
  useAuth.setState({ userId: 'u-test', role, grantedOverrides });

const toasts = () => useToastStore.getState().toasts;

/** The 8 guarded controls from the spec, with their exact action labels. */
const GUARDED: [Capability, string][] = [
  ['company.edit', 'edit company details'],
  ['department.add', 'add department'],
  ['department.edit', 'edit department'],
  ['legalEntity.add', 'add legal entity'],
  ['control.add', 'add control'],
  ['control.importMaster', 'import from master db'],
  ['gap.add', 'add gap'],
  ['gap.edit', 'edit gap'],
];

describe('guard()', () => {
  beforeEach(() => {
    useToastStore.setState({ toasts: [] });
  });

  it.each(GUARDED)('denied (%s): shows the Forbidden toast and does not run the callback', (cap, label) => {
    // Dept POC takes no part in these tasks, so every one is refused.
    signInAs('dept_poc');
    const onAllowed = vi.fn();
    guard(cap, label, onAllowed);
    expect(onAllowed).not.toHaveBeenCalled();
    expect(toasts()).toHaveLength(1);
    expect(toasts()[0]).toMatchObject({ variant: 'forbidden', title: 'Forbidden', body: `You do not have permission to ${label}.` });
  });

  it.each(GUARDED)('allowed (%s): runs the callback and shows no toast', (cap, label) => {
    signInAs('enterprise_admin');
    const onAllowed = vi.fn();
    guard(cap, label, onAllowed);
    expect(onAllowed).toHaveBeenCalledOnce();
    expect(toasts()).toHaveLength(0);
  });

  it('a runtime grant lets the dept poc through', () => {
    signInAs('dept_poc', ['company.edit']);
    const onAllowed = vi.fn();
    guard('company.edit', 'edit company details', onAllowed);
    expect(onAllowed).toHaveBeenCalledOnce();
    expect(toasts()).toHaveLength(0);
  });

  it('repeating the same denial replaces the toast instead of stacking', () => {
    signInAs('dept_poc');
    guard('gap.add', 'add gap', () => {});
    const first = toasts()[0]!.id;
    guard('gap.add', 'add gap', () => {});
    expect(toasts()).toHaveLength(1);
    expect(toasts()[0]!.id).not.toBe(first);
  });

  it('different denials stack', () => {
    signInAs('dept_poc');
    guard('gap.add', 'add gap', () => {});
    guard('gap.edit', 'edit gap', () => {});
    expect(toasts().map((t) => t.body)).toEqual(['You do not have permission to add gap.', 'You do not have permission to edit gap.']);
  });
});
