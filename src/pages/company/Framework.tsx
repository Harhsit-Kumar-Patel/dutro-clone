import { Fragment, useMemo, useState } from 'react';
import { guard } from '../../auth/guard';
import clsx from 'clsx';
import { ChevronDown } from 'lucide-react';
import { Button, Count, FilterSelect, FormModal, KpiStrip, Menu, Modal, PageBody, SearchInput } from '../../components/ui';
import { usePage } from '../../store/ui';
import { toast } from '../../toast/toast';
import { CATEGORIES, CONTROLS, CONTROL_STATUSES, FRAMEWORKS, SUB_CATEGORIES, statusBar, statusColor, type Control, type ControlStatus } from '../../mock/controls';
import { DEPARTMENTS, deptById } from '../../mock/companies';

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
  const [controls, setControls] = useState<Control[]>(CONTROLS);
  const [adding, setAdding] = useState(false);
  const [importing, setImporting] = useState(false);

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
            { label: 'Add Control', onClick: () => guard('control.add', 'add control', () => setAdding(true)) },
            { label: 'Import from Master DB', onClick: () => guard('control.importMaster', 'import from master db', () => setImporting(true)) },
            { label: 'Edit Controls', onClick: () => toast.info('Edit Controls', 'Tag controls to departments here. (Prototype)') },
            { label: 'Export CSV', onClick: () => toast.success('Export started', 'Prototype: no file is generated.') },
            { label: 'Run AI control mapping', onClick: () => {}, disabled: true },
          ]}
        />
      </div>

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
                    <div key={c.id} className="grid grid-cols-[48px_90px_1fr_150px_140px_130px] items-center gap-2 border-b border-hair px-4 py-2.5 text-xs last:border-0">
                      <span />
                      <span className="font-mono text-[11px] text-muted">{c.id}</span>
                      <span className="text-head">{c.title}</span>
                      <span className="text-muted">{c.framework}</span>
                      <span className="text-muted">{c.departments.map((d) => deptById(d)?.name).join(', ') || 'Untagged'}</span>
                      <span className={clsx('text-right font-medium', statusColor[c.status])}>{c.status}</span>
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
        title="Add control"
        submitLabel="Add Control"
        fields={[
          { key: 'id', label: 'Control ID', required: true, placeholder: 'e.g. 3.6.1' },
          { key: 'title', label: 'Title', required: true },
          { key: 'category', label: 'Category', required: true, options: CATEGORIES.map(([c]) => c) },
          { key: 'subCategory', label: 'Sub-Category', options: SUB_CATEGORIES },
          { key: 'framework', label: 'Regulation', options: FRAMEWORKS },
          { key: 'status', label: 'Status', options: CONTROL_STATUSES },
        ]}
        validate={(v) => (controls.some((c) => c.id === v.id && c.category === v.category) ? { id: 'That control ID already exists in this category.' } : ({} as Record<string, string>))}
        onClose={() => setAdding(false)}
        onSubmit={(v) => {
          setControls([...controls, { id: v.id!, title: v.title!, category: v.category!, subCategory: v.subCategory!, framework: v.framework!, status: v.status as ControlStatus, departments: [], updatedAt: new Date().toISOString() }]);
          setOpen(v.category!);
          setAdding(false);
          toast.success('Control added', `${v.id} · ${v.title}`);
        }}
      />
      <ImportMasterModal
        open={importing}
        existing={controls}
        onClose={() => setImporting(false)}
        onImport={(picked) => {
          setControls([...controls, ...picked]);
          setImporting(false);
          toast.success(`${picked.length} control${picked.length === 1 ? '' : 's'} imported`);
        }}
      />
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

function ImportMasterModal({ open, existing, onClose, onImport }: { open: boolean; existing: Control[]; onClose: () => void; onImport: (c: Control[]) => void }) {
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
            Import Selected ({picked.length})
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
