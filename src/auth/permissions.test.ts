import { describe, expect, it } from 'vitest';
import { CAPABILITIES, MATRIX, can } from './permissions';

describe('can()', () => {
  it('allows every listed capability for enterprise_admin', () => {
    for (const cap of CAPABILITIES) expect(can('enterprise_admin', cap, [])).toBe(true);
  });

  it('denies every listed capability for dpo', () => {
    for (const cap of CAPABILITIES) expect(can('dpo', cap, [])).toBe(false);
  });

  it('matrix covers every capability for both roles', () => {
    expect(Object.keys(MATRIX.dpo).sort()).toEqual([...CAPABILITIES].sort());
    expect(Object.keys(MATRIX.enterprise_admin).sort()).toEqual([...CAPABILITIES].sort());
  });

  it('returns true when the capability is in grantedOverrides', () => {
    expect(can('dpo', 'company.edit', ['company.edit'])).toBe(true);
    expect(can('dpo', 'gap.add', ['company.edit'])).toBe(false);
  });

  it('denies everything when nobody is signed in', () => {
    expect(can(null, 'company.edit', ['company.edit'])).toBe(false);
  });
});
