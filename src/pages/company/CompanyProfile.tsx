import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { BarChart3, Building, CheckCircle2, Eye, FileSearch, Globe, LayoutGrid, Loader2, Pencil, Plus, Trash2, TriangleAlert, Users } from 'lucide-react';
import { Button, Count, Drawer, EmptyRow, FilterSelect, FormModal, Heading, IconButton, KpiStrip, Modal, PageBody, Pill, SearchInput, Table, Tabs, type FormField } from '../../components/ui';
import { usePage } from '../../store/ui';
import { toast } from '../../toast/toast';
import { useApp, useCompany, type DeptRow } from '../../store/app';
import { withApproval, diff, submitLabel } from '../../approvals/run';
import { PendingBadge } from '../../approvals/PendingBadge';
import { useAuth, useCan } from '../../auth/useAuth';

const useAuthRole = () => useAuth((s) => s.role);
import { guard } from '../../auth/guard';
import { BUSINESS_MODELS, DATA_PROTECTION_REGULATIONS, DEPARTMENTS, DEPARTMENT_TYPES, EMPLOYEE_COUNTS, INDUSTRIES, JURISDICTION_OPTIONS, LEGAL_ENTITIES, SECTORAL_REGULATIONS, SPECIAL_CATEGORY_DATA, STANDARDS, type Department, type LegalEntity } from '../../mock/companies';
import { BUSINESS_PROCESSES, VENDORS } from '../../mock/records';
import { CONTROLS } from '../../mock/controls';
import { userById } from '../../mock/users';

type TabKey = 'overview' | 'legal-entities' | 'departments';

const DETAIL_FIELDS = [
  { key: 'parentEntity', label: 'Parent Entity' },
  { key: 'employeeCount', label: 'Employee Count' },
  { key: 'businessModel', label: 'Business Model' },
  { key: 'specialCategoryData', label: 'Special Category Data' },
  { key: 'industry', label: 'Industry' },
  { key: 'jurisdiction', label: 'Operating Jurisdiction' },
  { key: 'website', label: 'Website URL' },
] as const;

/** The live "Edit Company Details" form: multi-value pickers read "Add another…". */
const EDIT_DETAIL_FIELDS: FormField[] = [
  { key: 'parentEntity', label: 'Parent Entity', required: true },
  { key: 'employeeCount', label: 'Employee Count', options: EMPLOYEE_COUNTS },
  { key: 'businessModel', label: 'Business Model', options: BUSINESS_MODELS, multi: true, required: true, placeholder: 'Add another business model…' },
  { key: 'specialCategoryData', label: 'Special Category Data', options: SPECIAL_CATEGORY_DATA, multi: true, placeholder: 'Add another…' },
  { key: 'industry', label: 'Industry', options: INDUSTRIES, multi: true, required: true, placeholder: 'Add another industry…' },
  { key: 'jurisdiction', label: 'Operating Jurisdiction', options: JURISDICTION_OPTIONS, multi: true, required: true, placeholder: 'Add another jurisdiction…' },
  { key: 'website', label: 'Website', required: true, placeholder: 'https://' },
];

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
  const role = useAuthRole();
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
        <h3 className="flex items-center gap-2 text-[13px] font-semibold text-head">
          Company Details <PendingBadge target={`company:${companyId}`} />
        </h3>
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
        title="Edit Company Details"
        description="Update your company information"
        submitLabel={submitLabel(role, 'edit-company-details', 'Save Changes')}
        fields={EDIT_DETAIL_FIELDS}
        initial={company.details as unknown as Record<string, string>}
        onClose={() => setEditing(false)}
        onSubmit={(v) => {
          setEditing(false);
          const labels = Object.fromEntries(DETAIL_FIELDS.map((f) => [f.key, f.label]));
          withApproval(
            {
              taskId: 'edit-company-details',
              target: `company:${companyId}`,
              title: `Company details of ${company.name}`,
              changes: diff(company.details, v, labels),
              action: { kind: 'company.edit', companyId, patch: v },
            },
            () => {
              editCompany(companyId, v);
              toast.success('Company details saved');
            },
            'edit company details',
          );
        }}
      />
      <WebsiteReport open={report} url={company.details.website} onClose={() => setReport(false)} />
    </div>
  );
}

/* ---------------- Legal entities ---------------- */
const ENTITY_FIELDS: FormField[] = [
  { key: 'name', label: 'Entity name', required: true },
  { key: 'type', label: 'Entity type', options: ['Parent Entity', 'Subsidiary'], required: true, placeholder: 'Select type…' },
  { key: 'jurisdictions', label: 'Applicable jurisdictions', options: JURISDICTION_OPTIONS, multi: true, required: true, placeholder: 'Add jurisdiction…' },
  { key: 'regulations', label: 'Data protection regulations', options: DATA_PROTECTION_REGULATIONS, multi: true, placeholder: 'Add regulation…' },
  { key: 'sectoral', label: 'Sectoral data protection regulations', options: SECTORAL_REGULATIONS, multi: true, placeholder: 'Add regulation…' },
  { key: 'standards', label: 'Applicable standards', options: STANDARDS, multi: true, placeholder: 'Add standard…' },
  { key: 'owner', label: 'Entity owner', hint: 'For reference only. Actual users are assigned from Administration › Users.' },
];
const split = (v?: string) => (v ? v.split(',').map((x) => x.trim()).filter(Boolean) : []);
const entityToForm = (e: LegalEntity): Record<string, string> => ({ name: e.name, type: e.type, jurisdictions: e.jurisdictions.join(', '), regulations: (e.regulations ?? []).join(', '), sectoral: (e.sectoral ?? []).join(', '), standards: (e.standards ?? []).join(', '), owner: e.owner ?? '' });
const entityFromForm = (v: Record<string, string>) => ({ name: v.name!, country: split(v.jurisdictions)[0] ?? '', type: v.type!, jurisdictions: split(v.jurisdictions), regulations: split(v.regulations), sectoral: split(v.sectoral), standards: split(v.standards), owner: v.owner ?? '' });
const entityTotal = (e: LegalEntity) => (e.regulations?.length ?? 0) + (e.sectoral?.length ?? 0) + (e.standards?.length ?? 0);

function LegalEntities() {
  const canView = useCan('legalEntity.view');
  const rows = useApp((st) => st.records.legalEntities);
  const setRows = (legalEntities: LegalEntity[]) => useApp.getState().setRecords({ legalEntities });
  const role = useAuthRole();
  const [q, setQ] = useState('');
  const [jur, setJur] = useState('');
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<LegalEntity | null>(null);
  const [viewing, setViewing] = useState<LegalEntity | null>(null);
  const jurisdictions = Array.from(new Set(rows.flatMap((e) => e.jurisdictions)));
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
      <Table head={['Entity name', 'Applicable jurisdictions', 'Total regulations & standards', 'Actions']}>
        {!canView ? (
          <tr data-testid="legal-entities-forbidden">
            <td colSpan={4} className="py-6! text-center text-[13px] font-semibold text-danger">
              Forbidden
            </td>
          </tr>
        ) : (
          <>
            {shown.map((e) => (
              <tr key={e.id}>
                <td className="font-medium text-head">
                  <span className="inline-flex flex-wrap items-center gap-2">
                    {e.name} <PendingBadge target={`entity:${e.id}`} />
                  </span>
                </td>
                <td>
                  <span className="inline-flex flex-wrap gap-1">
                    {e.jurisdictions.slice(0, 2).map((j) => (
                      <Pill key={j} tone="blue">
                        {j}
                      </Pill>
                    ))}
                    {e.jurisdictions.length > 2 && <Pill tone="grey">+{e.jurisdictions.length - 2} more</Pill>}
                  </span>
                </td>
                <td>{entityTotal(e)}</td>
                <td>
                  <div className="flex gap-0.5">
                    <IconButton aria-label={`View ${e.name}`} onClick={() => setViewing(e)}>
                      <Eye size={14} />
                    </IconButton>
                    <IconButton aria-label={`Edit ${e.name}`} onClick={() => setEditing(e)}>
                      <Pencil size={14} />
                    </IconButton>
                    <IconButton aria-label="Delete" className="hover:text-danger" onClick={() => setRows(rows.filter((r) => r.id !== e.id))}>
                      <Trash2 size={14} />
                    </IconButton>
                  </div>
                </td>
              </tr>
            ))}
            {!shown.length && <EmptyRow cols={4}>No legal entities.</EmptyRow>}
          </>
        )}
      </Table>
      <FormModal
        open={adding}
        title="Add Legal Entity"
        description="Fill in the details for the new entity"
        submitLabel="Add Entity"
        fields={ENTITY_FIELDS}
        onClose={() => setAdding(false)}
        onSubmit={(v) => {
          setRows([...rows, { id: `le-${Date.now()}`, registration: `REG-${String(rows.length + 1).padStart(4, '0')}`, ...entityFromForm(v) }]);
          setAdding(false);
          toast.success('Legal entity added');
        }}
      />
      <FormModal
        open={!!editing}
        title={`Edit ${editing?.name ?? ''}`}
        description="Update the details for this entity"
        submitLabel={submitLabel(role, 'edit-a-legal-entity', 'Save Changes')}
        initial={editing ? entityToForm(editing) : undefined}
        fields={ENTITY_FIELDS}
        onClose={() => setEditing(null)}
        onSubmit={(v) => {
          const e = editing!;
          setEditing(null);
          const patch: Partial<LegalEntity> = entityFromForm(v);
          withApproval(
            {
              taskId: 'edit-a-legal-entity', target: `entity:${e.id}`, title: `Legal entity ${e.name}`,
              changes: diff(entityToForm(e), v, { name: 'Entity name', type: 'Entity type', jurisdictions: 'Applicable jurisdictions', regulations: 'Data protection regulations', sectoral: 'Sectoral regulations', standards: 'Applicable standards', owner: 'Entity owner' }),
              action: { kind: 'list.update', list: 'legalEntities', id: e.id, patch: patch as Record<string, unknown> },
            },
            () => {
              setRows(rows.map((x) => (x.id === e.id ? { ...x, ...patch } : x)));
              toast.success('Legal entity updated');
            },
            'edit legal entity',
          );
        }}
      />
      <Modal open={!!viewing} title={viewing?.name ?? ''} onClose={() => setViewing(null)} width={520}>
        {viewing && (
          <div className="space-y-4 text-xs">
            {(
              [
                ['Applicable jurisdictions', viewing.jurisdictions],
                ['Data protection regulations', viewing.regulations ?? []],
                ['Sectoral data protection regulations', viewing.sectoral ?? []],
                ['Applicable standards', viewing.standards ?? []],
              ] as const
            ).map(([k, list]) => (
              <div key={k}>
                <div className="mb-1 text-[10px] font-semibold tracking-wider text-muted uppercase">{k}</div>
                {list.length ? (
                  <ul className="space-y-0.5 text-head">
                    {list.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-muted">—</span>
                )}
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={() => { const v = viewing; setViewing(null); setEditing(v); }}>
              <Pencil size={13} /> Edit this entity
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ---------------- Departments ---------------- */
const DEPT_FIELDS: FormField[] = [
  { key: 'name', label: 'Department name', required: true, section: 'Department details' },
  { key: 'type', label: 'Department type', options: DEPARTMENT_TYPES, required: false, hint: "The department type selected here is used to populate this department's privacy questionnaire in Data Discovery." },
  { key: 'structure', label: 'Department structure', options: ['Centralised', 'Decentralised'] },
  { key: 'legalEntities', label: 'Entity mapping', options: LEGAL_ENTITIES.map((e) => e.name), multi: true, placeholder: 'Select entities', showIf: (v) => v.structure === 'Decentralised' },
  { key: 'priority', label: 'Priority', options: ['High', 'Medium', 'Low'], required: true },
  { key: 'owner', label: 'Department owner', hint: 'This field is intended for stakeholder mapping purposes only. User assignment is managed exclusively through Administration › Users.' },
];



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
  const rows = useApp((s) => s.records.departments);
  const role = useAuthRole();
  const setRecords = useApp((s) => s.setRecords);
  const setRows = (departments: DeptRow[]) => setRecords({ departments });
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
      <Table head={['Department', 'Department structure', 'Owner', 'Priority', 'Actions']}>
        {shown.map((d) => (
          <tr key={d.id}>
            <td className="font-medium text-head">
              <span className="inline-flex items-center gap-2">
                {d.name} <PendingBadge target={`dept:${d.id}`} />
              </span>
            </td>
            <td>
              <div>{d.structure}</div>
              <div className="text-[11px] text-muted">{d.legalEntities}</div>
            </td>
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
        {!shown.length && <EmptyRow cols={5}>No departments match these filters.</EmptyRow>}
      </Table>
      <FormModal
        open={!!form}
        title={form?.mode === 'edit' ? `Edit ${form.dept.name}` : 'Add Department'}
        description={form?.mode === 'edit' ? 'Update the details for this department' : 'Fill in the details for the new department'}
        submitLabel={form?.mode === 'edit' ? submitLabel(role, 'edit-a-department', 'Save Changes') : 'Add Department'}
        fields={DEPT_FIELDS}
        initial={form?.mode === 'edit' ? { name: form.dept.name, type: form.dept.type, structure: form.dept.structure, legalEntities: form.dept.legalEntities === 'All Legal Entities' ? '' : form.dept.legalEntities, owner: form.dept.owner, priority: form.dept.priority } : { name: '', type: '', structure: 'Centralised', legalEntities: '', owner: '', priority: '' }}
        onClose={() => setForm(null)}
        onSubmit={(v) => {
          const patch = { name: v.name!, type: v.type || 'Other', structure: v.structure as Department['structure'], legalEntities: v.structure === 'Decentralised' && v.legalEntities ? v.legalEntities : 'All Legal Entities', owner: v.owner || '—', priority: v.priority as Department['priority'] };
          setForm(null);
          if (form?.mode === 'edit') {
            const dept = form.dept;
            withApproval(
              {
                taskId: 'edit-a-department',
                target: `dept:${dept.id}`,
                title: `Department ${dept.name}`,
                changes: diff(dept, patch, { name: 'Name', structure: 'Structure', legalEntities: 'Legal entities', owner: 'Owner', priority: 'Priority' }),
                action: { kind: 'list.update', list: 'departments', id: dept.id, patch },
              },
              () => {
                setRows(rows.map((r) => (r.id === dept.id ? { ...r, ...patch } : r)));
                toast.success('Department updated');
              },
              'edit department',
            );
          } else {
            setRows([...rows, { id: `d-${Date.now()}`, unread: 0, ...patch }]);
            toast.success('Department added');
          }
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
