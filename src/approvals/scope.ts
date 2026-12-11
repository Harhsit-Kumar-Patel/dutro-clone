import type { Records } from '../store/app';
import type { BusinessProcess } from '../mock/records';
import type { ApplyAction, ApprovalRequest } from './store';

/** Where a request sits in the company: used to filter and group the approval lists. */
export interface RequestScope {
  department?: string;
  process?: string;
  /** Legal entities the request's department covers. Empty means the whole company. */
  entities: string[];
  /** Product area, e.g. "Evidence Bank" or "Discovery". */
  module: string;
}

type Obj = Record<string, unknown>;
const str = (v: unknown) => (typeof v === 'string' && v ? v : undefined);

/** Objects the request touches: new items, patches, and the current record they point at. */
function touched(a: ApplyAction, records: Records, processes: BusinessProcess[]): Obj[] {
  const find = (list: string, id: string) => ((records as unknown as Record<string, Obj[]>)[list] ?? []).find((x) => x.id === id);
  switch (a.kind) {
    case 'list.add':
      return [a.item];
    case 'list.addMany':
    case 'list.set':
      return a.items;
    case 'list.update':
      return [a.patch, find(a.list, a.id) ?? {}];
    case 'list.remove':
      return [find(a.list, a.id) ?? {}];
    case 'process.update':
      return [a.patch as Obj, (processes.find((p) => p.id === a.id) as unknown as Obj) ?? {}, { processId: a.id }];
    case 'process.delete':
      return [(processes.find((p) => p.id === a.id) as unknown as Obj) ?? {}, { processId: a.id }];
    case 'batch':
      return a.actions.flatMap((x) => touched(x, records, processes));
    default:
      return [];
  }
}

export function scopeOf(r: ApprovalRequest, records: Records, processes: BusinessProcess[]): RequestScope {
  const depts = records.departments;
  const deptName = (v?: string) => (v ? (depts.find((d) => d.id === v || d.name.toLowerCase() === v.toLowerCase())?.name ?? undefined) : undefined);
  let department: string | undefined;
  let process: string | undefined;
  const objs = touched(r.action, records, processes);
  if (r.target.startsWith('process:')) objs.push({ processId: r.target.slice(8) });
  for (const o of objs) {
    department ??= deptName(str(o.department)) ?? deptName(str(o.deptId)) ?? deptName(str(o.folderId)?.replace(/^ef-/, '')) ?? deptName(str((o.departments as string[] | undefined)?.[0]));
    const pid = str(o.processId);
    const p = pid ? processes.find((x) => x.id === pid) : undefined;
    if (p) {
      process ??= p.name;
      department ??= deptName(p.department);
    }
    const link = str(o.linkedTo);
    if (link?.startsWith('Business process: ')) {
      process ??= link.slice(18);
      department ??= deptName(processes.find((x) => x.name === process)?.department);
    }
    const q = link?.match(/^(.+?) questionnaire:/)?.[1];
    if (q) department ??= deptName(q);
    if (link?.startsWith('Department: ')) department ??= deptName(link.slice(12));
  }
  if (!process && r.action.kind === 'list.add' && r.action.list === ('processes' as never)) process = str((r.action.item as Obj).name);
  const row = depts.find((d) => d.name === department);
  const entities = row && row.legalEntities && row.legalEntities !== 'All Legal Entities' ? row.legalEntities.split(',').map((s) => s.trim()).filter(Boolean) : [];
  return { department, process, entities, module: r.screen };
}
