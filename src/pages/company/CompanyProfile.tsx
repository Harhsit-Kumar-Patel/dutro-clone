import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { BarChart3, Building, CheckCircle2, Eye, FileSearch, Globe, LayoutGrid, Loader2, Pencil, Plus, Trash2, TriangleAlert, Users } from 'lucide-react';
import { Button, Count, Drawer, EmptyRow, FilterSelect, FormModal, Heading, IconButton, KpiStrip, Modal, PageBody, Pill, SearchInput, Table, Tabs, type FormField } from '../../components/ui';
import { usePage } from '../../store/ui';
import { toast } from '../../toast/toast';
import { useApp, useCompany } from '../../store/app';
import { useCan } from '../../auth/useAuth';
import { guard } from '../../auth/guard';
import { DEPARTMENTS, LEGAL_ENTITIES, type Department, type LegalEntity } from '../../mock/companies';
import { BUSINESS_PROCESSES, VENDORS } from '../../mock/records';
import { CONTROLS } from '../../mock/controls';
import { userById } from '../../mock/users';

type TabKey = 'overview' | 'legal-entities' | 'departments';

const DETAIL_FIELDS = [
  { key: 'parentEntity', label: 'Parent Entity' },
  { key: 'employeeCount', label: 'Employee Count', options: ['0-100', '100-500', '500-1000', '1000-5000', '5000+'] },
  { key: 'businessModel', label: 'Business Model', options: ['B2B', 'B2C', 'B2B2C'] },
  { key: 'specialCategoryData', label: 'Special Category Data' },
  { key: 'industry', label: 'Industry' },
  { key: 'jurisdiction', label: 'Operating Jurisdiction' },
  { key: 'website', label: 'Website URL' },
] as const;

/* ---------------- Overview ---------------- */
type ScanState = 'idle' | 'scanning' | 'done';

function WebsiteReport({ open, url, onClose }: { open: boolean; url: string; onClose: () => void }) {
  const checks: [boolean, string][] = [
    [true, 'Privacy notice linked from every page footer'],
    [true, 'Consent banner shown before non-essential cookies'],
    [false, 'Signup form collects phone number without stating the purpose'],
    [false, '2 analytics cookies set before consent on /pricing'],
    [true, 'HTTPS enforced on all pages'],
  ];
  return (
    <Modal open={open} title="Website Report" onClose={onClose} width={560}>
      <p className="text-xs text-muted">
        Mock scan of <span className="font-medium text-head">{url}</span> · just now
      </p>
      <div className="grid grid-cols-4 divide-x divide-hair rounded-sm border border-hair text-center">
        {[
          ['Pages crawled', 42],
          ['Cookies found', 7],
          ['Forms with personal data', 2],
          ['Third-party trackers', 3],
        ].map(([l, v]) => (
          <div key={l} className="px-2 py-3">
            <div className="text-lg font-semibold text-head">{v}</div>
            <div className="text-[10px] text-muted">{l}</div>
          </div>
        ))}
      </div>
      <div className="divide-y divide-hair">
        {checks.map(([ok, text]) => (
          <div key={text} className="flex items-start gap-2 py-2.5 text-xs">
            {ok ? <CheckCircle2 size={15} className="shrink-0 text-ok" /> : <TriangleAlert size={15} className="shrink-0 text-warn" />}
            <span className="text-head">{text}</span>
          </div>
        ))}
      </div>
    </Modal>
  );
}

function Overview({ companyId }: { companyId: string }) {
  const company = useCompany(companyId)!;
  const editCompany = useApp((s) => s.editCompany);
  const [editing, setEditing] = useState(false);
  const [scan, setScan] = useState<ScanState>('idle');
  const [report, setReport] = useState(false);

  const startScan = () => {
    setScan('scanning');
    setTimeout(() => setScan('done'), 3000);
  };

  return (
    <div className="mt-6">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-[13px] font-semibold text-head">Company Details</h3>
        <Button variant="outline" onClick={() => guard('company.edit', 'edit company details', () => setEditing(true))}>
          <Pencil size={13} /> Edit
        </Button>
      </div>
      <div className="divide-y divide-hair border-t border-hair">
        {DETAIL_FIELDS.map((f) => (
          <div key={f.key} className="grid grid-cols-[170px_1fr_auto] items-center py-3.5 text-xs">
            <span className="text-muted">{f.label}</span>
            {f.key === 'website' ? (
              <a href={company.details.website} onClick={(e) => e.preventDefault()} className="text-primary">
                {company.details.website}
              </a>
            ) : (
              <span className="text-head">{company.details[f.key] || '—'}</span>
            )}
            {f.key === 'website' &&
              (scan === 'done' ? (
                <Button variant="outline" size="sm" onClick={() => setReport(true)}>
                  <FileSearch size={13} /> View Website Report
                </Button>
              ) : (
                <Button variant="outline" size="sm" onClick={startScan} disabled={scan === 'scanning'}>
                  {scan === 'scanning' ? <Loader2 size={13} className="animate-spin" /> : <Globe size={13} />} {scan === 'scanning' ? 'Scanning...' : 'Scan Website'}
                </Button>
              ))}
          </div>
        ))}
      </div>
      <FormModal
        open={editing}
        title="Edit company details"
        fields={DETAIL_FIELDS.map((f) => ({ ...f }))}
        initial={company.details as unknown as Record<string, string>}
        onClose={() => setEditing(false)}
        onSubmit={(v) => {
          editCompany(companyId, v);
          setEditing(false);
          toast.success('Company details saved');
        }}
      />
      <WebsiteReport open={report} url={company.details.website} onClose={() => setReport(false)} />
    </div>
  );
}

/* ---------------- Legal entities ---------------- */
function LegalEntities() {
  const canView = useCan('legalEntity.view');
  const [rows, setRows] = useState<LegalEntity[]>(LEGAL_ENTITIES);
  const [q, setQ] = useState('');
  const [jur, setJur] = useState('');
  const [adding, setAdding] = useState(false);
  const jurisdictions = Array.from(new Set(LEGAL_ENTITIES.flatMap((e) => e.jurisdictions)));
  // Inline denial: without legalEntity.view the list is empty and the body shows a red "Forbidden" row.
  const visible = canView ? rows : [];
  const shown = visible.filter((r) => r.name.toLowerCase().includes(q.toLowerCase()) && (!jur || r.jurisdictions.includes(jur)));

  return (
    <div className="mt-6">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search entities..." value={q} onChange={(e) => setQ(e.target.value)} className="w-64" />
        <FilterSelect label="Applicable Jurisdictions" options={jurisdictions} value={jur} onChange={setJur} />
        <Count shown={shown.length} total={visible.length} />
        <div className="flex-1" />
        <Button variant="outline" onClick={() => guard('legalEntity.add', 'add legal entity', () => setAdding(true))}>
          <Plus size={13} /> Add Entity
        </Button>
      </div>
      <Table head={['Legal entity', 'Country', 'Type', 'Applicable jurisdictions', 'Registration', 'Actions']}>
        {!canView ? (
          <tr data-testid="legal-entities-forbidden">
            <td colSpan={6} className="py-6! text-center text-[13px] font-semibold text-danger">
              Forbidden
            </td>
          </tr>
        ) : (
          <>
            {shown.map((e) => (
              <tr key={e.id}>
                <td className="font-medium text-head">{e.name}</td>
                <td>{e.country}</td>
                <td>{e.type}</td>
                <td>
                  {e.jurisdictions.map((j) => (
                    <Pill key={j} tone="blue">
                      {j}
                    </Pill>
                  ))}
                </td>
                <td className="font-mono text-[11px]">{e.registration}</td>
                <td>
                  <div className="flex gap-0.5">
                    <IconButton aria-label="Delete" className="hover:text-danger" onClick={() => setRows(rows.filter((r) => r.id !== e.id))}>
                      <Trash2 size={14} />
                    </IconButton>
                  </div>
                </td>
              </tr>
            ))}
            {!shown.length && <EmptyRow cols={6}>No legal entities.</EmptyRow>}
          </>
        )}
      </Table>
      <FormModal
        open={adding}
        title="Add legal entity"
        submitLabel="Add Entity"
        fields={[
          { key: 'name', label: 'Legal entity', required: true },
          { key: 'country', label: 'Country', required: true },
          { key: 'type', label: 'Type', options: ['Parent', 'Subsidiary', 'Branch'] },
          { key: 'jurisdiction', label: 'Applicable jurisdiction', options: jurisdictions },
          { key: 'registration', label: 'Registration' },
        ]}
        onClose={() => setAdding(false)}
        onSubmit={(v) => {
          setRows([...rows, { id: `le-${Date.now()}`, name: v.name!, country: v.country!, type: v.type!, jurisdictions: [v.jurisdiction!], registration: v.registration || `REG-${String(rows.length + 1).padStart(4, '0')}` }]);
          setAdding(false);
          toast.success('Legal entity added');
        }}
      />
    </div>
  );
}

/* ---------------- Departments ---------------- */
const DEPT_FIELDS: FormField[] = [
  { key: 'name', label: 'Department', required: true },
  { key: 'structure', label: 'Department structure', options: ['Centralised', 'Decentralised'] },
  { key: 'legalEntities', label: 'Legal entities', options: ['All Legal Entities', ...LEGAL_ENTITIES.map((e) => e.name)] },
  { key: 'owner', label: 'Owner' },
  { key: 'priority', label: 'Priority', options: ['High', 'Medium', 'Low'] },
];

type DeptRow = Department & { legalEntities: string };

function DepartmentDrawer({ dept, onClose }: { dept: DeptRow | null; onClose: () => void }) {
  if (!dept) return null;
  const processes = BUSINESS_PROCESSES.filter((b) => b.department === dept.id);
  const vendors = VENDORS.filter((v) => v.department === dept.name);
  const controls = CONTROLS.filter((c) => c.departments.includes(dept.id));
  const rows: [string, React.ReactNode][] = [
    ['Department type', dept.type],
    ['Department structure', dept.structure],
    ['Legal entities', dept.legalEntities],
    ['Owner', dept.owner],
    ['Priority', dept.priority],
    ['Business processes', processes.length],
    ['Vendors', vendors.length],
    ['Controls tagged', controls.length],
  ];
  return (
    <Drawer open title={dept.name} onClose={onClose}>
      <dl className="divide-y divide-hair text-xs">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[150px_1fr] py-2.5">
            <dt className="text-muted">{k}</dt>
            <dd className="text-head">{v}</dd>
          </div>
        ))}
      </dl>
      {processes.length > 0 && (
        <>
          <div className="mt-5 mb-2 text-[11px] font-semibold tracking-wider text-muted uppercase">Business processes</div>
          {processes.map((p) => (
            <div key={p.id} className="flex justify-between border-b border-hair py-2 text-xs last:border-0">
              <span className="text-head">{p.name}</span>
              <Pill tone={p.status === 'Active' ? 'green' : 'grey'}>{p.status}</Pill>
            </div>
          ))}
        </>
      )}
    </Drawer>
  );
}

function Departments() {
  const [rows, setRows] = useState<DeptRow[]>(DEPARTMENTS.map((d) => ({ ...d, legalEntities: 'All Legal Entities' })));
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const [priority, setPriority] = useState('');
  const [owner, setOwner] = useState('');
  const [form, setForm] = useState<null | { mode: 'add' } | { mode: 'edit'; dept: DeptRow }>(null);
  const [viewing, setViewing] = useState<DeptRow | null>(null);
  const shown = rows.filter((d) => d.name.toLowerCase().includes(q.toLowerCase()) && (!type || d.structure === type) && (!priority || d.priority === priority) && (!owner || d.owner === owner));

  return (
    <div className="mt-6">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search departments..." value={q} onChange={(e) => setQ(e.target.value)} className="w-56" />
        <FilterSelect label="Org Type" options={['Centralised', 'Decentralised']} value={type} onChange={setType} />
        <FilterSelect label="Priority" options={['High', 'Medium', 'Low']} value={priority} onChange={setPriority} />
        <FilterSelect label="Owner" options={rows.map((r) => r.owner)} value={owner} onChange={setOwner} />
        <Count shown={shown.length} total={rows.length} />
        <div className="flex-1" />
        <Button variant="outline" className="border-primary! text-primary!" onClick={() => guard('department.add', 'add department', () => setForm({ mode: 'add' }))}>
          <Plus size={13} /> Add Department
        </Button>
      </div>
      <Table head={['Department', 'Department structure', 'Legal entities', 'Owner', 'Priority', 'Actions']}>
        {shown.map((d) => (
          <tr key={d.id}>
            <td className="font-medium text-head">{d.name}</td>
            <td>{d.structure}</td>
            <td>{d.legalEntities}</td>
            <td>{d.owner}</td>
            <td>
              <span className="inline-flex items-center gap-1">
                <BarChart3 size={13} className={d.priority === 'High' ? 'text-danger' : d.priority === 'Medium' ? 'text-warn' : 'text-muted'} />
                {d.priority}
              </span>
            </td>
            <td>
              <div className="flex gap-0.5">
                <IconButton aria-label={`View ${d.name}`} onClick={() => setViewing(d)}>
                  <Eye size={14} />
                </IconButton>
                <IconButton aria-label={`Edit ${d.name}`} onClick={() => guard('department.edit', 'edit department', () => setForm({ mode: 'edit', dept: d }))}>
                  <Pencil size={14} />
                </IconButton>
                <IconButton aria-label={`Delete ${d.name}`} onClick={() => setRows(rows.filter((r) => r.id !== d.id))} className="hover:text-danger">
                  <Trash2 size={14} />
                </IconButton>
              </div>
            </td>
          </tr>
        ))}
        {!shown.length && <EmptyRow cols={6}>No departments match these filters.</EmptyRow>}
      </Table>
      <FormModal
        open={!!form}
        title={form?.mode === 'edit' ? `Edit ${form.dept.name}` : 'Add department'}
        submitLabel={form?.mode === 'edit' ? 'Save' : 'Add Department'}
        fields={DEPT_FIELDS}
        initial={form?.mode === 'edit' ? { name: form.dept.name, structure: form.dept.structure, legalEntities: form.dept.legalEntities, owner: form.dept.owner, priority: form.dept.priority } : undefined}
        onClose={() => setForm(null)}
        onSubmit={(v) => {
          const patch = { name: v.name!, structure: v.structure as Department['structure'], legalEntities: v.legalEntities!, owner: v.owner || '—', priority: v.priority as Department['priority'] };
          if (form?.mode === 'edit') setRows(rows.map((r) => (r.id === form.dept.id ? { ...r, ...patch } : r)));
          else setRows([...rows, { id: `d-${Date.now()}`, type: 'Other', unread: 0, ...patch }]);
          setForm(null);
          toast.success(form?.mode === 'edit' ? 'Department updated' : 'Department added');
        }}
      />
      <DepartmentDrawer dept={viewing} onClose={() => setViewing(null)} />
    </div>
  );
}

/* ---------------- Page ---------------- */
export function CompanyProfilePage() {
  usePage('Company Profile', 'Jurisdictional configuration');
  const { companyId = '' } = useParams();
  const company = useCompany(companyId);
  const canSeeEntities = useCan('legalEntity.view');
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as TabKey) || 'overview';
  if (!company) return <PageBody>Company not found.</PageBody>;
  const dpos = company.dpoIds.map((id) => userById(id)?.name).filter(Boolean).join(', ') || '—';

  return (
    <PageBody>
      <Heading title={company.name} sub="Company setup, legal structure and departments." />
      <KpiStrip
        items={[
          { label: 'Legal Entities', value: canSeeEntities ? LEGAL_ENTITIES.length : 0 },
          { label: 'Departments', value: DEPARTMENTS.length },
          { label: 'Operating Jurisdiction', value: 1 },
          { label: 'Industry', value: 1 },
          { label: 'DPOs', value: <span className="text-xs font-medium text-primary">{dpos}</span> },
          { label: 'Program Owner', value: <span className="text-xs font-medium text-head">{company.programOwner}</span> },
        ]}
      />
      <Tabs
        className="mt-6"
        value={tab}
        onChange={(k) => setParams({ tab: k })}
        tabs={[
          { key: 'overview', label: 'Overview', icon: <LayoutGrid size={14} /> },
          { key: 'legal-entities', label: 'Legal Entities', icon: <Building size={14} /> },
          { key: 'departments', label: 'Departments', icon: <Users size={14} /> },
        ]}
      />
      {tab === 'overview' && <Overview companyId={companyId} />}
      {tab === 'legal-entities' && <LegalEntities />}
      {tab === 'departments' && <Departments />}
    </PageBody>
  );
}
