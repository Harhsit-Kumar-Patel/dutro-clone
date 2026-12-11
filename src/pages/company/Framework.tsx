import { Fragment, useMemo, useState } from 'react';
import { guard } from '../../auth/guard';
import clsx from 'clsx';
import { ChevronDown, Pencil, Trash2 } from 'lucide-react';
import { Banner, Button, Count, FilterSelect, FormModal, IconButton, KpiStrip, Menu, Modal, PageBody, SearchInput } from '../../components/ui';
import { useApp } from '../../store/app';
import { useAuth } from '../../auth/useAuth';
import { submitLabel, withApproval } from '../../approvals/run';
import { PendingBadge } from '../../approvals/PendingBadge';
import { usePendingAdds } from '../../approvals/hooks';
import { usePage } from '../../store/ui';
import { toast } from '../../toast/toast';
import { CATEGORIES, CONTROLS, CONTROL_STATUSES, FRAMEWORKS, SUB_CATEGORIES, statusBar, statusColor, type Control, type ControlStatus } from '../../mock/controls';
import { DEPARTMENTS, deptById } from '../../mock/companies';
import { exportControls } from '../../lib/exports';
import { loadFile, parseFileValue, readSpreadsheet } from '../../lib/files';

const SHORT: Record<ControlStatus, string> = { Compliant: 'C', 'Partially Compliant': 'PC', 'Non-Compliant': 'NC', 'Not Started': 'NS' };

export function ProgressSegments({ controls }: { controls: Control[] }) {
  const counts = CONTROL_STATUSES.map((s) => [s, controls.filter((c) => c.status === s).length] as const).filter(([, n]) => n > 0);
  return (
    <div>
      <div className="flex h-1.5 w-full max-w-[180px] overflow-hidden rounded-full bg-soft">
        {counts.map(([s, n]) => (
          <div key={s} className={statusBar[s]} style={{ width: `${(n / controls.length) * 100}%` }} />
        ))}
      </div>
      <div className="mt-1 flex gap-2 text-[9.5px] font-medium text-muted">
        {counts.map(([s, n]) => (
          <span key={s} className={statusColor[s]}>
            {n} {SHORT[s]}
          </span>
        ))}
      </div>
    </div>
  );
}

export function FrameworkPage() {
  usePage('Framework Library', 'Control mapping & compliance');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [sub, setSub] = useState('');
  const [dept, setDept] = useState('');
  const [reg, setReg] = useState('');
  const [open, setOpen] = useState<string | null>(CATEGORIES[0]![0]);
  const controls = useApp((st) => st.records.controls);
  const setControls = (list: Control[]) => useApp.getState().setRecords({ controls: list });
  const role = useAuth((st) => st.role);
  const pendingControls = usePendingAdds<Control>('controls');
  const [adding, setAdding] = useState(false);
  const [importing, setImporting] = useState(false);
  const [wiping, setWiping] = useState(false);
  const [editing, setEditing] = useState<Control | null>(null);
  const [uploading, setUploading] = useState(false);
  const [toggling, setToggling] = useState(false);
  const sfx = (task: string) => (submitLabel(role, task, '') ? ' (submit for review)' : '');

  const filtered = useMemo(
    () =>
      controls.filter(
        (c) =>
          (!q || `${c.id} ${c.title}`.toLowerCase().includes(q.toLowerCase())) &&
          (!status || c.status === status) &&
          (!category || c.category === category) &&
          (!sub || c.subCategory === sub) &&
          (!dept || c.departments.includes(DEPARTMENTS.find((d) => d.name === dept)?.id ?? '')) &&
          (!reg || c.framework === reg),
      ),
    [controls, q, status, category, sub, dept, reg],
  );

  const count = (s: ControlStatus) => controls.filter((c) => c.status === s).length;

  return (
    <PageBody>
      <KpiStrip
        items={[
          { label: 'Total Controls', value: controls.length },
          { label: 'Compliant', value: count('Compliant'), tone: 'ok' },
          { label: 'Partially Compliant', value: count('Partially Compliant'), tone: 'warn' },
          { label: 'Non-Compliant', value: count('Non-Compliant'), tone: 'danger' },
          { label: 'Not Started', value: count('Not Started') },
        ]}
      />
      <div className="mt-6 mb-3 flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search controls..." value={q} onChange={(e) => setQ(e.target.value)} className="w-64" />
        <FilterSelect label="Status" options={CONTROL_STATUSES} value={status} onChange={setStatus} />
        <FilterSelect label="Category" options={CATEGORIES.map(([c]) => c)} value={category} onChange={setCategory} />
        <FilterSelect label="Sub-Category" options={SUB_CATEGORIES} value={sub} onChange={setSub} />
        <FilterSelect label="Department" options={DEPARTMENTS.map((d) => d.name)} value={dept} onChange={setDept} />
        <FilterSelect label="Regulation" options={FRAMEWORKS} value={reg} onChange={setReg} />
      </div>
      <div className="mb-4 flex items-center gap-3">
        <Count shown={filtered.length} total={controls.length} />
        <Menu
          label="Actions"
          items={[
            { label: 'Export CSV', onClick: () => exportControls(filtered) },
            { label: 'Import Controls', onClick: () => guard('control.importMaster', 'import controls', () => setUploading(true)) },
            { label: 'Import from Master DB', onClick: () => guard('control.importMaster', 'import from master db', () => setImporting(true)) },
            { label: 'Add Control', onClick: () => guard('control.add', 'add control', () => setAdding(true)) },
            { label: toggling ? 'Done toggling' : 'Toggle Controls', onClick: () => setToggling(!toggling) },
            { label: 'Wipe Framework', onClick: () => setWiping(true), danger: true },
          ]}
        />
        {toggling && <span className="text-[11px] text-muted">Tick or untick controls to mark them in or out of scope.</span>}
      </div>

      <PendingBadge target="framework:wipe" className="mb-2" />
      {pendingControls.length > 0 && <Banner tone="amber" className="mb-3">{pendingControls.length} new control{pendingControls.length === 1 ? ' is' : 's are'} waiting for approval and will appear here once approved.</Banner>}
      <div className="overflow-hidden rounded-sm border border-hair bg-card">
        <div className="grid grid-cols-[48px_1fr_220px_130px] border-b border-hair bg-soft/60 px-4 py-2.5 text-[10px] font-semibold tracking-[0.06em] text-muted uppercase">
          <span>#</span>
          <span>Category</span>
          <span>Progress</span>
          <span className="text-right">Controls</span>
        </div>
        {CATEGORIES.map(([cat], i) => {
          const items = filtered.filter((c) => c.category === cat);
          if (!items.length) return null;
          const isOpen = open === cat;
          return (
            <Fragment key={cat}>
              <button onClick={() => setOpen(isOpen ? null : cat)} className="grid w-full grid-cols-[48px_1fr_220px_130px] items-center border-b border-hair px-4 py-3 text-left text-xs hover:bg-soft/50">
                <span className="text-muted">{i + 1}</span>
                <span className="font-medium text-head">{cat}</span>
                <ProgressSegments controls={items} />
                <span className="flex items-center justify-end gap-2 text-muted">
                  {items.length} controls <ChevronDown size={14} className={clsx('transition-transform', isOpen && 'rotate-180')} />
                </span>
              </button>
              {isOpen && (
                <div className="border-b border-hair bg-page/60">
                  {items.map((c) => (
                    <div key={c.id} className={clsx('grid grid-cols-[48px_90px_1fr_150px_140px_130px_150px] items-center gap-2 border-b border-hair px-4 py-2.5 text-xs last:border-0', c.inScope === false && 'opacity-60')}>
                      <span />
                      <span className="font-mono text-[11px] text-muted">{c.id}</span>
                      <span className="text-head">
                        {c.title} <PendingBadge target={`control:${c.id}`} className="ml-1" />
                      </span>
                      <span className="text-muted">{c.framework}</span>
                      <span className="text-muted">{c.departments.map((d) => deptById(d)?.name).join(', ') || 'Untagged'}</span>
                      <span className={clsx('text-right font-medium', statusColor[c.status])}>{c.status}</span>
                      <span className="flex items-center justify-end gap-1">
                        {toggling && <label className="flex cursor-pointer items-center gap-1 text-[11px] text-muted" title={`In scope${sfx('mark-a-control-in-scope-or-out-of-scope')}`}>
                          <input
                            type="checkbox"
                            className="accent-primary"
                            aria-label={`In scope ${c.id}${sfx('mark-a-control-in-scope-or-out-of-scope')}`}
                            checked={c.inScope !== false}
                            onChange={() => {
                              const to = c.inScope === false;
                              withApproval(
                                {
                                  taskId: 'mark-a-control-in-scope-or-out-of-scope', target: `control:${c.id}`, title: `Mark control ${c.id} ${to ? 'in scope' : 'out of scope'}`,
                                  changes: [{ label: 'Scope', from: to ? 'Out of scope' : 'In scope', to: to ? 'In scope' : 'Out of scope' }],
                                  action: { kind: 'list.update', list: 'controls', id: c.id, patch: { inScope: to } },
                                },
                                () => {
                                  setControls(controls.map((x) => (x.id === c.id ? { ...x, inScope: to } : x)));
                                  toast.success(to ? 'Control in scope' : 'Control out of scope', c.id);
                                },
                                'change control scope',
                              );
                            }}
                          />
                          In scope
                        </label>}
                        {!toggling && c.inScope === false && <span className="text-[11px] text-muted">Out of scope</span>}
                        <IconButton aria-label={`Edit ${c.id}${sfx('set-a-control-s-compliance-status-and-owner-departments')}`} onClick={() => setEditing(c)}>
                          <Pencil size={13} />
                        </IconButton>
                        <IconButton
                          aria-label={`Delete ${c.id}${sfx('add-or-delete-a-single-control')}`}
                          className="hover:text-danger"
                          onClick={() =>
                            withApproval(
                              { taskId: 'add-or-delete-a-single-control', target: `control:${c.id}`, title: `Delete control ${c.id} · ${c.title}`, changes: [{ label: 'Control', from: `${c.id} · ${c.title}`, to: 'Deleted' }], action: { kind: 'list.remove', list: 'controls', id: c.id } },
                              () => {
                                setControls(controls.filter((x) => x.id !== c.id));
                                toast.success('Control deleted', c.id);
                              },
                              'delete control',
                            )
                          }
                        >
                          <Trash2 size={13} />
                        </IconButton>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Fragment>
          );
        })}
        {!filtered.length && <div className="py-10 text-center text-xs text-muted">No controls match these filters.</div>}
      </div>
      <FormModal
        open={adding}
        title="Add Control"
        description="Define a new control in the framework"
        submitLabel={submitLabel(role, 'add-or-delete-a-single-control', 'Save Control')}
        initial={{ category: '', newCategory: '', title: '', laws: '' }}
        fields={[
          { key: 'category', label: 'Category', required: true, options: [...CATEGORIES.map(([c], i) => `${i + 1}. ${c}`), '+ New category...'], placeholder: '— select category —' },
          { key: 'newCategory', label: 'New category name', required: true, showIf: (v) => v.category === '+ New category...' },
          { key: 'title', label: 'Business requirement', required: true, textarea: true, placeholder: 'The outcome the company must meet' },
          { key: 'laws', label: 'Mapped regulations', options: FRAMEWORKS, multi: true, placeholder: '— add law —' },
        ]}
        onClose={() => setAdding(false)}
        onSubmit={(v) => {
          const newCat = v.category === '+ New category...';
          const category = newCat ? v.newCategory!.trim() : v.category!.replace(/^\d+\. /, '');
          const ci = CATEGORIES.findIndex(([c]) => c === category);
          const n = controls.filter((c) => c.category === category).length + 1;
          const id = `${ci >= 0 ? ci + 1 : CATEGORIES.length + 1}.${n}`;
          const laws = (v.laws ?? '').split(',').map((x) => x.trim()).filter(Boolean);
          const control: Control = { id, title: v.title!, category, subCategory: SUB_CATEGORIES[0], framework: laws[0] ?? FRAMEWORKS[0]!, status: 'Not Started', departments: [], updatedAt: new Date().toISOString() };
          setAdding(false);
          withApproval(
            {
              taskId: 'add-or-delete-a-single-control', target: `control:${control.id}`, title: `Add control ${control.id} · ${control.title}`,
              changes: [{ label: 'Control', to: `${control.id} · ${control.title}` }, { label: 'Category', to: control.category }],
              action: { kind: 'list.add', list: 'controls', item: control as unknown as { id: string } },
            },
            () => {
              setControls([...controls, control]);
              setOpen(category);
              toast.success('Control added', `${id} · ${v.title}`);
            },
            'add control',
          );
        }}
      />
      <FormModal
        open={uploading}
        title="Import Controls"
        description="Upload a spreadsheet of controls (.xlsx or .csv) with category, business requirement and mapped regulations columns."
        submitLabel={submitLabel(role, 'import-framework-controls-spreadsheet-or-master-db', 'Import')}
        fields={[{ key: 'file', label: 'Spreadsheet', required: true, type: 'file', accept: '.xlsx,.csv', hint: 'Columns: Control (optional), Category, Business requirement, Sub-category, Mapped regulations, Status. Rows with an existing control number update that control. Tip: Export CSV gives a file in this format.' }]}
        onClose={() => setUploading(false)}
        onSubmit={async (v) => {
          setUploading(false);
          const ref = parseFileValue(v.file)!;
          let rows: string[][] = [];
          try {
            rows = await readSpreadsheet((await loadFile(ref.id))!, ref.name);
          } catch {
            return toast.error('Could not read the file', 'Use an .xlsx or .csv spreadsheet.');
          }
          const head = (rows[0] ?? []).map((h) => h.toLowerCase());
          const col = (...names: string[]) => head.findIndex((h) => names.some((n) => h.includes(n)));
          const ci = { id: col('control'), cat: col('category'), req: col('requirement', 'title'), sub: col('sub'), law: col('regulation', 'law', 'framework'), status: col('status') };
          if (ci.cat < 0 || ci.req < 0) return toast.error('Missing columns', 'The first row must name at least Category and Business requirement columns.');
          if (ci.sub === ci.cat) ci.sub = head.findIndex((h, i) => i !== ci.cat && h.includes('sub'));
          const now = new Date().toISOString();
          const added: Control[] = [];
          const updated: Control[] = [];
          rows.slice(1).forEach((r) => {
            const category = r[ci.cat]?.trim();
            const title = r[ci.req]?.trim();
            if (!category || !title) return;
            const status = (CONTROL_STATUSES as readonly string[]).includes(r[ci.status] ?? '') ? (r[ci.status] as ControlStatus) : 'Not Started';
            const law = ci.law >= 0 && r[ci.law] ? r[ci.law]!.split(/[;,]/)[0]!.trim() : FRAMEWORKS[0]!;
            const id = ci.id >= 0 ? r[ci.id]?.trim() : '';
            const existing = id ? [...controls, ...updated].find((c) => c.id === id && c.category === category) : undefined;
            if (existing) updated.push({ ...existing, title, framework: law, status, subCategory: ci.sub >= 0 && r[ci.sub] ? r[ci.sub]! : existing.subCategory, updatedAt: now });
            else {
              const catNo = CATEGORIES.findIndex(([c]) => c === category);
              const n = [...controls, ...added].filter((c) => c.category === category).length + 1;
              added.push({ id: id || `${catNo >= 0 ? catNo + 1 : CATEGORIES.length + 1}.${n}`, title, category, subCategory: ci.sub >= 0 && r[ci.sub] ? r[ci.sub]! : SUB_CATEGORIES[0], framework: law, status, departments: [], updatedAt: now });
            }
          });
          if (!added.length && !updated.length) return toast.info('Nothing to import', `${ref.name} has no rows with a category and business requirement.`);
          withApproval(
            {
              taskId: 'import-framework-controls-spreadsheet-or-master-db', target: `control-import:${Date.now()}`, title: `Import controls from ${ref.name}`,
              changes: [{ label: 'Spreadsheet', to: ref.name }, { label: 'New controls', to: String(added.length) }, { label: 'Updated controls', to: String(updated.length) }],
              action: {
                kind: 'batch',
                actions: [
                  ...added.map((c) => ({ kind: 'list.add' as const, list: 'controls' as const, item: c as unknown as { id: string } })),
                  ...updated.map((c) => ({ kind: 'list.update' as const, list: 'controls' as const, id: c.id, patch: c as unknown as Record<string, unknown> })),
                ],
              },
            },
            () => {
              const cur = useApp.getState().records.controls;
              setControls([...cur.map((c) => updated.find((u) => u.id === c.id && u.category === c.category) ?? c), ...added]);
              toast.success('Import finished', `${added.length} added, ${updated.length} updated from ${ref.name}.`);
            },
            'import controls',
          );
        }}
      />
      <ImportMasterModal
        open={importing}
        existing={[...controls, ...pendingControls.map((p) => p.item)]}
        label={submitLabel(role, 'import-framework-controls-spreadsheet-or-master-db', 'Import Selected')}
        onClose={() => setImporting(false)}
        onImport={(picked) => {
          setImporting(false);
          withApproval(
            {
              taskId: 'import-framework-controls-spreadsheet-or-master-db', target: `control-import:${Date.now()}`, title: `Import ${picked.length} control${picked.length === 1 ? '' : 's'} from Master DB`,
              changes: picked.map((c) => ({ label: c.id, to: c.title })),
              action: { kind: 'list.addMany', list: 'controls', items: picked as unknown as { id: string }[] },
            },
            () => {
              setControls([...controls, ...picked]);
              toast.success(`${picked.length} control${picked.length === 1 ? '' : 's'} imported`);
            },
            'import from master db',
          );
        }}
      />
      <FormModal
        open={!!editing}
        title={`Edit control ${editing?.id ?? ''}`}
        submitLabel={submitLabel(role, 'set-a-control-s-compliance-status-and-owner-departments', 'Save')}
        initial={editing ? { status: editing.status, departments: editing.departments.map((d) => deptById(d)?.name ?? d).join(', ') } : undefined}
        fields={[
          { key: 'status', label: 'Compliance status', options: CONTROL_STATUSES },
          { key: 'departments', label: 'Owner departments (comma separated)', placeholder: DEPARTMENTS.slice(0, 2).map((d) => d.name).join(', ') },
        ]}
        onClose={() => setEditing(null)}
        onSubmit={(v) => {
          const c = editing!;
          setEditing(null);
          const names = (v.departments ?? '').split(',').map((x) => x.trim()).filter(Boolean);
          const departments = names.map((n) => DEPARTMENTS.find((d) => d.name.toLowerCase() === n.toLowerCase())?.id).filter((x): x is string => !!x);
          const patch = { status: v.status as ControlStatus, departments, updatedAt: new Date().toISOString() };
          const before = c.departments.map((d) => deptById(d)?.name).join(', ') || 'Untagged';
          const after = departments.map((d) => deptById(d)?.name).join(', ') || 'Untagged';
          withApproval(
            {
              taskId: 'set-a-control-s-compliance-status-and-owner-departments', target: `control:${c.id}`, title: `Control ${c.id} status and owners`,
              changes: [...(c.status !== patch.status ? [{ label: 'Status', from: c.status, to: patch.status }] : []), ...(before !== after ? [{ label: 'Owner departments', from: before, to: after }] : [])],
              action: { kind: 'list.update', list: 'controls', id: c.id, patch },
            },
            () => {
              setControls(controls.map((x) => (x.id === c.id ? { ...x, ...patch } : x)));
              toast.success('Control updated', c.id);
            },
            'edit control',
          );
        }}
      />
      <Modal
        open={wiping}
        title="Wipe the whole framework?"
        onClose={() => setWiping(false)}
        footer={
          <>
            <Button variant="outline" onClick={() => setWiping(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setWiping(false);
                withApproval(
                  {
                    taskId: 'wipe-the-whole-framework', target: 'framework:wipe', title: `Wipe the framework (${controls.length} controls)`,
                    changes: [{ label: 'Controls', from: String(controls.length), to: '0' }], action: { kind: 'list.set', list: 'controls', items: [] },
                  },
                  () => {
                    setControls([]);
                    toast.success('Framework wiped');
                  },
                  'wipe framework',
                );
              }}
            >
              {submitLabel(role, 'wipe-the-whole-framework', 'Wipe framework')}
            </Button>
          </>
        }
      >
        <p className="text-xs text-head">All {controls.length} controls, their statuses and department tags will be removed. This cannot be undone.</p>
      </Modal>
    </PageBody>
  );
}

/* ---------------- Import from Master DB ---------------- */
const MASTER: Omit<Control, 'updatedAt' | 'departments' | 'status'>[] = [
  { id: 'M-1.1', title: 'Appoint and register a Data Protection Officer', category: 'Governance, Accountability & DPO', subCategory: 'Policy', framework: 'EU GDPR 2016' },
  { id: 'M-2.1', title: 'Define retention periods per data category', category: 'Retention & Deletion', subCategory: 'Process', framework: 'India DPDP 2023' },
  { id: 'M-3.1', title: 'Encrypt personal data at rest', category: 'Security Safeguards', subCategory: 'Technical', framework: 'EU GDPR 2016' },
  { id: 'M-3.2', title: 'Review privileged access quarterly', category: 'Security Safeguards', subCategory: 'Process', framework: 'UK GDPR 2021' },
  { id: 'M-4.1', title: 'Notify the regulator of a breach within 72 hours', category: 'Breach Management', subCategory: 'Process', framework: 'EU GDPR 2016' },
  { id: 'M-5.1', title: 'Sign a DPA with every processor', category: 'Vendor & Third-Party Management', subCategory: 'Documentation', framework: 'EU GDPR 2016' },
  { id: 'M-7.1', title: 'Document the transfer mechanism for each export', category: 'Cross-Border Transfers', subCategory: 'Documentation', framework: 'UK GDPR 2021' },
  { id: 'M-12.1', title: 'Block non-essential cookies until consent', category: 'Cookies', subCategory: 'Technical', framework: 'California CCPA 2018' },
];

function ImportMasterModal({ open, existing, label, onClose, onImport }: { open: boolean; existing: Control[]; label: string; onClose: () => void; onImport: (c: Control[]) => void }) {
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const available = MASTER.filter((m) => !existing.some((c) => c.id === m.id));
  const shown = available.filter((m) => `${m.id} ${m.title} ${m.category}`.toLowerCase().includes(q.toLowerCase()));
  const toggle = (id: string) => setPicked(picked.includes(id) ? picked.filter((p) => p !== id) : [...picked, id]);
  const close = () => {
    setPicked([]);
    setQ('');
    onClose();
  };
  return (
    <Modal
      open={open}
      title="Import from Master DB"
      onClose={close}
      width={600}
      footer={
        <>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button
            disabled={!picked.length}
            onClick={() => {
              onImport(available.filter((m) => picked.includes(m.id)).map((m) => ({ ...m, status: 'Not Started', departments: [], updatedAt: new Date().toISOString() })));
              setPicked([]);
              setQ('');
            }}
          >
            {label} ({picked.length})
          </Button>
        </>
      }
    >
      <SearchInput placeholder="Search master controls..." value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="max-h-80 divide-y divide-hair overflow-y-auto rounded-sm border border-hair">
        {shown.map((m) => (
          <label key={m.id} className="flex cursor-pointer items-start gap-3 px-3 py-2.5 text-xs hover:bg-soft/50">
            <input type="checkbox" className="mt-0.5 accent-primary" checked={picked.includes(m.id)} onChange={() => toggle(m.id)} />
            <div>
              <div className="text-head">
                <span className="mr-2 font-mono text-[11px] text-muted">{m.id}</span>
                {m.title}
              </div>
              <div className="text-[11px] text-muted">
                {m.category} · {m.framework}
              </div>
            </div>
          </label>
        ))}
        {!shown.length && <div className="py-8 text-center text-xs text-muted">{available.length ? 'No matches.' : 'Everything in the master DB is already imported.'}</div>}
      </div>
    </Modal>
  );
}
