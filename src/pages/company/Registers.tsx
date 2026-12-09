import { useState } from 'react';
import clsx from 'clsx';
import { CheckCircle2, Download, FileText, Folder, Pencil, Plus, ShieldAlert, Trash2, Upload } from 'lucide-react';
import { Button, Count, EmptyRow, FilterSelect, FormModal, Heading, IconButton, KpiCards, KpiStrip, NameCell, PageBody, SearchInput, Select, Table } from '../../components/ui';
import { usePage } from '../../store/ui';
import { toast } from '../../toast/toast';
import { guard } from '../../auth/guard';
import { DEPARTMENTS } from '../../mock/companies';
import {
  EVIDENCE_FOLDERS, EVIDENCE_KPIS, GAPS, RISKS, RISK_CATEGORIES, VENDORS, gapStatusColor, severityColor,
  type Gap, type Risk, type Severity, type Vendor,
} from '../../mock/records';
import { fmtDate } from '../../lib/util';

const DEPT_NAMES = DEPARTMENTS.map((d) => d.name);
const SEVERITIES: Severity[] = ['Critical', 'High', 'Medium', 'Low'];

/* ---------------- Vendors ---------------- */
export function VendorsPage() {
  usePage('Vendors', 'Third-party vendor management');
  const [rows, setRows] = useState<Vendor[]>(VENDORS);
  const [q, setQ] = useState('');
  const [dept, setDept] = useState('');
  const [risk, setRisk] = useState('');
  const [sort, setSort] = useState('az');
  const [adding, setAdding] = useState(false);
  const shown = rows
    .filter((v) => v.name.toLowerCase().includes(q.toLowerCase()) && (!dept || v.department === dept) && (!risk || v.risk === risk))
    .sort((a, b) => (sort === 'az' ? a.name.localeCompare(b.name) : sort === 'za' ? b.name.localeCompare(a.name) : b.updatedAt.localeCompare(a.updatedAt)));

  return (
    <PageBody>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search vendors..." value={q} onChange={(e) => setQ(e.target.value)} className="w-64" />
        <FilterSelect label="Department" options={DEPT_NAMES} value={dept} onChange={setDept} />
        <FilterSelect label="Risk" options={['Not Assessed', 'Low', 'Medium', 'High']} value={risk} onChange={setRisk} />
        <Select value={sort} onChange={(e) => setSort(e.target.value)} className="w-36">
          <option value="az">Name A-Z</option>
          <option value="za">Name Z-A</option>
          <option value="recent">Recently updated</option>
        </Select>
        <div className="flex-1" />
        <Button onClick={() => setAdding(true)}>
          <Plus size={14} /> Add Vendor
        </Button>
      </div>
      <Table head={['Vendor', 'Department', 'Documents uploaded', 'Risk', 'Updated', '']}>
        {shown.map((v) => (
          <tr key={v.id}>
            <td>
              <NameCell name={v.name} />
            </td>
            <td>{v.department}</td>
            <td>
              <div className="flex gap-3">
                {v.documents.length ? (
                  v.documents.map((d) => (
                    <span key={d} className="inline-flex items-center gap-1 font-medium text-ok">
                      {d} <CheckCircle2 size={12} />
                    </span>
                  ))
                ) : (
                  <span className="text-muted">—</span>
                )}
              </div>
            </td>
            <td className={clsx(v.risk === 'High' ? 'text-danger' : v.risk === 'Medium' ? 'text-warn' : v.risk === 'Low' ? 'text-ok' : 'text-muted')}>{v.risk}</td>
            <td className="font-mono text-[11px] text-muted">{v.updatedAt}</td>
            <td>
              <div className="flex justify-end gap-0.5">
                <IconButton aria-label="View documents" onClick={() => toast.info('Document preview', 'Not part of the prototype.')}>
                  <FileText size={14} />
                </IconButton>
                <IconButton aria-label="Download" onClick={() => toast.success('Download started', 'Prototype: no file.')}>
                  <Download size={14} />
                </IconButton>
                <IconButton
                  aria-label="Delete"
                  className="hover:text-danger"
                  onClick={() => {
                    setRows(rows.filter((r) => r.id !== v.id));
                    toast.success('Vendor removed', v.name);
                  }}
                >
                  <Trash2 size={14} />
                </IconButton>
              </div>
            </td>
          </tr>
        ))}
        {!shown.length && <EmptyRow cols={6}>No vendors found.</EmptyRow>}
      </Table>
      <FormModal
        open={adding}
        title="Add Vendor"
        submitLabel="Add Vendor"
        fields={[
          { key: 'name', label: 'Name', required: true, placeholder: 'Vendor name' },
          { key: 'department', label: 'Department', required: true, options: DEPT_NAMES },
          { key: 'website', label: 'Website URL', placeholder: 'https://', type: 'url' },
          { key: 'notes', label: 'Notes', textarea: true },
        ]}
        validate={(v) => (v.website && !/^https?:\/\/\S+\.\S+/.test(v.website) ? { website: 'Enter a full URL starting with http:// or https://' } : ({} as Record<string, string>))}
        onClose={() => setAdding(false)}
        onSubmit={(v) => {
          setRows([{ id: `v-${Date.now()}`, name: v.name!, department: v.department!, website: v.website || undefined, notes: v.notes || undefined, documents: [], risk: 'Not Assessed', updatedAt: new Date().toISOString().slice(0, 10) }, ...rows]);
          setAdding(false);
          toast.success('Vendor added', v.name);
        }}
      />
    </PageBody>
  );
}

/* ---------------- Evidence Bank ---------------- */
export function EvidencePage() {
  usePage('Evidence Bank', 'Control evidence repository');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [folders, setFolders] = useState(EVIDENCE_FOLDERS);
  const shown = folders.filter((f) => f.name.toLowerCase().includes(q.toLowerCase()) && (!status || (status === 'Has items' ? f.items > 0 : f.items === 0)));
  return (
    <PageBody>
      <KpiCards
        items={[
          { label: 'Total Items', value: EVIDENCE_KPIS.total },
          { label: 'Verified', value: EVIDENCE_KPIS.verified, tone: 'ok' },
          { label: 'Pending Verification', value: EVIDENCE_KPIS.pending, tone: 'warn' },
          { label: 'Expiring Soon', value: EVIDENCE_KPIS.expiringSoon },
          { label: 'Expired', value: EVIDENCE_KPIS.expired, tone: 'danger' },
        ]}
      />
      <div className="mt-8">
        <Heading
          title="Evidence Bank"
          actions={
            <>
              <Button variant="outline" onClick={() => toast.success('Preparing download', 'Prototype: no archive is generated.')}>
                <Download size={13} /> Download All
              </Button>
              <Button
                onClick={() => {
                  setFolders(folders.map((f, i) => (i === 0 ? { ...f, items: f.items + 1, updatedAt: new Date().toISOString() } : f)));
                  toast.success('Evidence uploaded', `Added to ${folders[0]!.name}. Pending verification.`);
                }}
              >
                <Upload size={13} /> Upload
              </Button>
            </>
          }
        />
        <div className="mb-3 flex gap-2">
          <SearchInput placeholder="Search folders..." value={q} onChange={(e) => setQ(e.target.value)} className="w-64" />
          <FilterSelect label="Status" options={['Has items', 'Empty']} value={status} onChange={setStatus} />
        </div>
        <Table head={['Name', 'Owner', 'Last updated', 'Status']}>
          {shown.map((f) => (
            <tr key={f.id} className="cursor-pointer hover:bg-soft/50" onClick={() => toast.info(f.name, `${f.items} evidence items. Folder view is not part of the prototype.`)}>
              <td>
                <span className="inline-flex items-center gap-2 font-medium text-head">
                  <Folder size={15} className="fill-amber-100 text-amber-500" /> {f.name}
                </span>
              </td>
              <td>{f.owner}</td>
              <td className="text-muted">{fmtDate(f.updatedAt)}</td>
              <td className="text-muted">{f.items} items</td>
            </tr>
          ))}
          {!shown.length && <EmptyRow cols={4}>No folders match.</EmptyRow>}
        </Table>
      </div>
    </PageBody>
  );
}

/* ---------------- Gap Analysis ---------------- */
export function GapsPage() {
  usePage('Gap Analysis', 'Compliance gap identification');
  const [rows, setRows] = useState<Gap[]>(GAPS);
  const [q, setQ] = useState('');
  const [source, setSource] = useState('');
  const [dept, setDept] = useState('');
  const [sev, setSev] = useState('');
  const [form, setForm] = useState<null | { mode: 'add' } | { mode: 'edit'; gap: Gap }>(null);
  const shown = rows.filter(
    (g) => `${g.id} ${g.title} ${g.owner}`.toLowerCase().includes(q.toLowerCase()) && (!source || g.source === source) && (!dept || g.department === dept) && (!sev || g.severity === sev),
  );
  const n = (s: Gap['status']) => rows.filter((g) => g.status === s).length;

  return (
    <PageBody>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => guard('gap.add', 'add gap', () => setForm({ mode: 'add' }))}>
          <Plus size={14} /> Add Gap
        </Button>
      </div>
      <KpiStrip
        items={[
          { label: 'Total', value: rows.length },
          { label: 'Open', value: n('Open'), tone: 'warn' },
          { label: 'In Progress', value: n('In Progress'), tone: 'primary' },
          { label: 'Closed', value: n('Closed'), tone: 'ok' },
          { label: 'Critical Severity', value: rows.filter((g) => g.severity === 'Critical').length, tone: 'danger' },
        ]}
      />
      <div className="mt-6 mb-3 flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search by ID, title or owner..." value={q} onChange={(e) => setQ(e.target.value)} className="w-72" />
        <FilterSelect label="Source" options={['Business Process', 'VPA', 'Discovery', 'Website']} value={source} onChange={setSource} />
        <FilterSelect label="Department" options={DEPT_NAMES} value={dept} onChange={setDept} />
        <FilterSelect label="Severity" options={SEVERITIES} value={sev} onChange={setSev} />
        <Count shown={shown.length} total={rows.length} />
      </div>
      <Table head={['Gap ID', 'Title', 'Source', 'Department', 'Severity', 'Status', '']}>
        {shown.map((g) => (
          <tr key={g.id}>
            <td className="font-mono text-[11px] text-muted">{g.id}</td>
            <td className="font-medium text-head">{g.title}</td>
            <td>{g.source}</td>
            <td>{g.department}</td>
            <td className={clsx('font-medium', severityColor[g.severity])}>{g.severity}</td>
            <td className={clsx('font-medium', gapStatusColor[g.status])}>{g.status}</td>
            <td>
              <div className="flex justify-end gap-0.5">
                <IconButton aria-label={`Edit ${g.id}`} onClick={() => guard('gap.edit', 'edit gap', () => setForm({ mode: 'edit', gap: g }))}>
                  <Pencil size={14} />
                </IconButton>
                <IconButton aria-label="Delete" className="hover:text-danger" onClick={() => setRows(rows.filter((r) => r.id !== g.id))}>
                  <Trash2 size={14} />
                </IconButton>
              </div>
            </td>
          </tr>
        ))}
        {!shown.length && <EmptyRow cols={7}>No gaps match these filters.</EmptyRow>}
      </Table>
      <FormModal
        open={!!form}
        title={form?.mode === 'edit' ? `Edit ${form.gap.id}` : 'Add gap'}
        submitLabel={form?.mode === 'edit' ? 'Save' : 'Add Gap'}
        initial={form?.mode === 'edit' ? { ...form.gap } : undefined}
        fields={[
          { key: 'title', label: 'Title', required: true },
          { key: 'source', label: 'Source', options: ['Business Process', 'VPA', 'Discovery', 'Website'] },
          { key: 'department', label: 'Department', options: DEPT_NAMES },
          { key: 'severity', label: 'Severity', options: SEVERITIES },
          { key: 'status', label: 'Status', options: ['Open', 'In Progress', 'Closed'] },
          { key: 'owner', label: 'Owner' },
        ]}
        onClose={() => setForm(null)}
        onSubmit={(v) => {
          if (form?.mode === 'edit') setRows(rows.map((r) => (r.id === form.gap.id ? ({ ...r, ...v } as Gap) : r)));
          else setRows([...rows, { ...(v as unknown as Gap), title: v.title || 'Untitled gap', id: `GAP-${String(rows.length + 1).padStart(3, '0')}` }]);
          setForm(null);
          toast.success(form?.mode === 'edit' ? 'Gap updated' : 'Gap added');
        }}
      />
    </PageBody>
  );
}

/* ---------------- Risk Register (admin) ---------------- */
export function RisksPage() {
  usePage('Risk Register', 'Risk identification & tracking');
  const [rows, setRows] = useState<Risk[]>(RISKS);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [sev, setSev] = useState('');
  const [status, setStatus] = useState('');
  const [adding, setAdding] = useState(false);
  const shown = rows.filter((r) => `${r.id} ${r.title} ${r.owner}`.toLowerCase().includes(q.toLowerCase()) && (!cat || r.category === cat) && (!sev || r.severity === sev) && (!status || r.status === status));
  return (
    <PageBody>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => setAdding(true)}>
          <Plus size={14} /> Add Risk
        </Button>
      </div>
      <KpiStrip
        items={[
          { label: 'Total', value: rows.length },
          { label: 'Critical', value: rows.filter((r) => r.severity === 'Critical').length, tone: 'danger' },
          { label: 'High', value: rows.filter((r) => r.severity === 'High').length, tone: 'warn' },
          { label: 'In Remediation', value: rows.filter((r) => r.status === 'In Remediation').length, tone: 'primary' },
          { label: 'Closed', value: rows.filter((r) => r.status === 'Closed').length, tone: 'ok' },
        ]}
      />
      <div className="mt-6 mb-3 flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search by ID, title or owner..." value={q} onChange={(e) => setQ(e.target.value)} className="w-72" />
        <FilterSelect label="Category" options={RISK_CATEGORIES} value={cat} onChange={setCat} />
        <FilterSelect label="Severity" options={SEVERITIES} value={sev} onChange={setSev} />
        <FilterSelect label="Status" options={['Open', 'In Remediation', 'Closed']} value={status} onChange={setStatus} />
        <Count shown={shown.length} total={rows.length} />
      </div>
      <Table head={['Risk ID', 'Title', 'Category', 'Severity', 'Remediation', 'Status']}>
        {shown.map((r) => (
          <tr key={r.id}>
            <td className="font-mono text-[11px] text-muted">{r.id}</td>
            <td className="font-medium text-head">{r.title}</td>
            <td>{r.category}</td>
            <td className={clsx('font-medium', severityColor[r.severity])}>{r.severity}</td>
            <td>{r.remediation}</td>
            <td>{r.status}</td>
          </tr>
        ))}
        {!shown.length && (
          <EmptyRow cols={6}>
            <ShieldAlert size={22} className="mx-auto mb-2" />
            No risks recorded yet.
          </EmptyRow>
        )}
      </Table>
      <FormModal
        open={adding}
        title="Add risk"
        fields={[
          { key: 'title', label: 'Title' },
          { key: 'category', label: 'Category', options: RISK_CATEGORIES },
          { key: 'severity', label: 'Severity', options: SEVERITIES },
          { key: 'remediation', label: 'Remediation', textarea: true },
          { key: 'owner', label: 'Owner' },
        ]}
        onClose={() => setAdding(false)}
        onSubmit={(v) => {
          setRows([...rows, { id: `RSK-${String(rows.length + 1).padStart(3, '0')}`, title: v.title || 'Untitled risk', category: v.category!, severity: v.severity as Severity, remediation: v.remediation || '—', status: 'Open', owner: v.owner || '—' }]);
          setAdding(false);
          toast.success('Risk added');
        }}
      />
    </PageBody>
  );
}
