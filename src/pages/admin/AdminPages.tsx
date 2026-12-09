import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import clsx from 'clsx';
import { ArrowRight, Info, Inbox, Plus, Sparkles, Trash2, UserPlus } from 'lucide-react';
import { Avatar, Banner, Button, Card, Count, EmptyRow, EmptyState, FilterSelect, FormModal, Heading, IconButton, NameCell, PageBody, Pill, SearchInput, Segmented, Table, Tabs } from '../../components/ui';
import { usePage } from '../../store/ui';
import { toast } from '../../toast/toast';
import { requestDetails, useApp, useCurrentUser } from '../../store/app';
import { COMPANIES, PROJECTS, companyById } from '../../mock/companies';
import { USERS, userById, type User } from '../../mock/users';
import { SSO_ORGS } from '../../mock/admin';
import { fmtDate } from '../../lib/util';

const peopleFor = (companyId: string) => USERS.filter((u) => u.companyIds.includes(companyId)).length;
const ROLES = Array.from(new Set(USERS.map((u) => u.role)));

/* ---------------- Admin Panel ---------------- */
type AdminTab = 'companies' | 'approvals' | 'assignments';
type ApprovalTab = 'signups' | 'sso' | 'laws' | 'access';
type Decision = 'Pending' | 'Approved' | 'Declined';

function CompaniesTab() {
  const nav = useNavigate();
  const setCompany = useApp((s) => s.setCompany);
  const [q, setQ] = useState('');
  const [project, setProject] = useState('');
  const rows = COMPANIES.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()) && (!project || PROJECTS.find((p) => p.id === c.projectId)?.name === project));
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search companies..." value={q} onChange={(e) => setQ(e.target.value)} className="w-64" />
        <FilterSelect label="Project" options={PROJECTS.map((p) => p.name)} value={project} onChange={setProject} />
        <Count shown={rows.length} total={COMPANIES.length} noun="companies" />
      </div>
      <Banner icon={<Info size={14} />} className="mb-3">
        Clicking a company switches the app to it and opens its Company Profile. Every page in the sidebar then shows that company's data.
      </Banner>
      <Table head={['Company', 'Project', 'People assigned', 'Actions']}>
        {rows.map((c) => {
          const n = peopleFor(c.id);
          return (
            <tr key={c.id}>
              <td>
                <NameCell name={c.name} square />
              </td>
              <td>{PROJECTS.find((p) => p.id === c.projectId)?.name}</td>
              <td>{n ? <span className="font-medium text-primary">{n} people</span> : <span className="text-warn">No one assigned</span>}</td>
              <td>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setCompany(c.id);
                    nav(`/c/${c.id}/profile`);
                  }}
                >
                  Switch to company <ArrowRight size={12} />
                </Button>
              </td>
            </tr>
          );
        })}
      </Table>
    </>
  );
}

function DecisionTable({ helper, head, rows, empty }: { helper: string; head: string[]; rows: React.ReactNode[]; empty: string }) {
  return (
    <>
      <p className="mb-3 max-w-xl text-xs text-muted">{helper}</p>
      <Table head={head}>
        {rows}
        {!rows.length && <EmptyRow cols={head.length}>{empty}</EmptyRow>}
      </Table>
    </>
  );
}

function RequestedBy({ name, role, email }: { name: string; role: string; email: string }) {
  return (
    <div className="flex items-center gap-2">
      <Avatar name={name} size={26} />
      <div>
        <div className="font-medium text-head">{name}</div>
        <div className="text-[11px] text-muted">
          {role} · {email}
        </div>
      </div>
    </div>
  );
}

function Actions({ onApprove, onReject }: { onApprove: () => void; onReject: () => void }) {
  return (
    <div className="flex gap-1.5">
      <Button size="sm" onClick={onApprove}>
        Approve
      </Button>
      <Button size="sm" variant="outline" onClick={onReject}>
        Reject
      </Button>
    </div>
  );
}

function ApprovalsTab() {
  const [params, setParams] = useSearchParams();
  const sub = (params.get('sub') as ApprovalTab) || 'laws';
  const [decision, setDecision] = useState<Decision>('Pending');
  const lawUnlocks = useApp((s) => s.lawUnlocks);
  const decideLaw = useApp((s) => s.decideLaw);
  const accessRequests = useApp((s) => s.accessRequests);
  const decideAccess = useApp((s) => s.decideAccess);
  const pendingLaws = lawUnlocks.filter((l) => l.status === 'Pending').length;
  const pendingAccess = accessRequests.filter((r) => r.status === 'Pending').length;
  const setSub = (k: ApprovalTab) => setParams({ tab: 'approvals', sub: k });

  const subTabs: [ApprovalTab, string][] = [
    ['signups', 'User sign-ups'],
    ['sso', 'SSO onboarding'],
    ['laws', `Law unlocks (${pendingLaws})`],
    ['access', `Access requests (${pendingAccess})`],
  ];

  return (
    <>
      <div className="mb-4 inline-flex rounded-sm border border-hair bg-card p-0.5">
        {subTabs.map(([k, l]) => (
          <button key={k} onClick={() => setSub(k)} className={clsx('rounded-[3px] px-3 py-1.5 text-xs', sub === k ? 'bg-soft font-semibold text-head' : 'text-muted hover:text-head')}>
            {l}
          </button>
        ))}
      </div>

      {sub === 'signups' && <EmptyState icon={<UserPlus size={22} />} title="No sign-ups waiting" body="New sign-ups appear here until you approve or reject them." />}

      {sub === 'sso' && (
        <div className="space-y-4">
          <Card className="p-5">
            <div className="text-[13px] font-semibold text-head">Organization SSO onboarding</div>
            <div className="mt-0.5 text-xs text-muted">0 requests need attention</div>
          </Card>
          <Card className="flex items-center justify-between p-5">
            <div>
              <div className="text-[13px] font-semibold text-head">Onboard a new client</div>
              <div className="text-xs text-muted">Register an identity provider so a client's staff can sign in with company SSO.</div>
            </div>
            <Button onClick={() => toast.info('SSO onboarding', 'Not part of the prototype.')}>Onboard new client</Button>
          </Card>
          <Table head={['Organization', 'Domain', 'Contact', 'Status']}>
            {SSO_ORGS.map((o) => (
              <tr key={o.id}>
                <td className="font-medium text-head">{o.org}</td>
                <td>
                  {o.domain} · {o.protocol}
                </td>
                <td>{o.contact}</td>
                <td>
                  <Pill tone="green">{o.status}</Pill>
                </td>
              </tr>
            ))}
          </Table>
        </div>
      )}

      {(sub === 'laws' || sub === 'access') && (
        <div className="mb-4 flex flex-wrap items-start gap-4">
          <Segmented
            value={decision}
            onChange={setDecision}
            options={[
              { key: 'Pending', label: 'Pending' },
              { key: 'Approved', label: 'Approved' },
              { key: 'Declined', label: 'Declined' },
            ]}
          />
        </div>
      )}

      {sub === 'laws' && (
        <DecisionTable
          helper="Approving opens the law in Regulatory Intelligence, view only, for the whole company. It does not add it to their control framework."
          head={['Law', 'Company', 'Requested by', 'Reason', 'Requested', decision === 'Pending' ? 'Actions' : 'Status']}
          empty={`No ${decision.toLowerCase()} law unlocks.`}
          rows={lawUnlocks
            .filter((l) => l.status === decision)
            .map((l) => (
              <tr key={l.id}>
                <td className="max-w-[160px] font-medium text-head">{l.law}</td>
                <td>{l.company}</td>
                <td>
                  <RequestedBy {...l.requestedBy} />
                </td>
                <td>{l.reason ?? <i className="text-muted">No reason given</i>}</td>
                <td className="whitespace-nowrap">{fmtDate(l.requestedAt)}</td>
                <td>
                  {decision === 'Pending' ? (
                    <Actions
                      onApprove={() => {
                        decideLaw(l.id, true);
                        toast.success('Law unlocked', `${l.law} is now visible to ${l.company}.`);
                      }}
                      onReject={() => {
                        decideLaw(l.id, false);
                        toast.info('Request declined', l.law);
                      }}
                    />
                  ) : (
                    <Pill tone={l.status === 'Approved' ? 'green' : 'red'}>{l.status}</Pill>
                  )}
                </td>
              </tr>
            ))}
        />
      )}

      {sub === 'access' && (
        <DecisionTable
          helper="Approving a request raised from a Forbidden message grants that capability to the person across this workspace. Requests raised from Settings are free-form: approving one only notifies the requester. Rejecting keeps the Forbidden message."
          head={['Access requested', 'Landscape › Screen', 'Requested by', 'Reason', 'Approver', 'Requested', decision === 'Pending' ? 'Actions' : 'Status']}
          empty={`No ${decision.toLowerCase()} access requests. A DPO can raise one from the "Request access" link in a Forbidden message.`}
          rows={accessRequests
            .filter((r) => r.status === decision)
            .map((r) => {
              const u = userById(r.userId)!;
              const d = requestDetails(r);
              return (
                <tr key={r.id}>
                  <td className="font-medium text-head">
                    {d.action}
                    <div className="font-mono text-[10px] text-muted">{r.capability ?? 'custom request'}</div>
                  </td>
                  <td className="text-xs">
                    <div className="text-head">{d.landscape}</div>
                    <div className="text-muted">{d.screen}</div>
                  </td>
                  <td>
                    <RequestedBy name={u.name} role={u.role} email={u.email} />
                  </td>
                  <td>{r.reason || <i className="text-muted">No reason given</i>}</td>
                  <td>{r.approverRole}</td>
                  <td className="whitespace-nowrap">{fmtDate(r.createdAt)}</td>
                  <td>
                    {decision === 'Pending' ? (
                      <Actions
                        onApprove={() => {
                          decideAccess(r.id, true);
                          toast.success('Access granted', r.capability ? `${u.name} can now ${d.action.toLowerCase()}.` : `${u.name} was notified.`);
                        }}
                        onReject={() => {
                          decideAccess(r.id, false);
                          toast.info('Request declined', `${u.name} was notified.`);
                        }}
                      />
                    ) : (
                      <Pill tone={r.status === 'Approved' ? 'green' : 'red'}>{r.status}</Pill>
                    )}
                  </td>
                </tr>
              );
            })}
        />
      )}
    </>
  );
}

function AssignmentsTab() {
  const [q, setQ] = useState('');
  const [project, setProject] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [viewing, setViewing] = useState<User | null>(null);
  const rows = USERS.filter(
    (u) =>
      `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase()) &&
      (!project || u.projectIds.some((p) => PROJECTS.find((x) => x.id === p)?.name === project)) &&
      (!company || u.companyIds.some((c) => companyById(c)?.name === company)) &&
      (!role || u.role === role),
  );
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search people..." value={q} onChange={(e) => setQ(e.target.value)} className="w-56" />
        <FilterSelect label="Project" options={PROJECTS.map((p) => p.name)} value={project} onChange={setProject} />
        <FilterSelect label="Company" options={COMPANIES.map((c) => c.name)} value={company} onChange={setCompany} />
        <FilterSelect label="Role" options={ROLES} value={role} onChange={setRole} />
        <span className="text-xs text-muted">{rows.length} people</span>
      </div>
      <Table head={['Person', 'Role', 'Assigned projects', 'Assigned companies', 'Actions']}>
        {rows.map((u) => (
          <tr key={u.id}>
            <td>
              <NameCell name={u.name} sub={u.email} />
            </td>
            <td>
              <Pill tone="blue">{u.role}</Pill>
            </td>
            <td>{u.projectIds.length || '—'}</td>
            <td>{u.companyIds.length || '—'}</td>
            <td>
              <Button size="sm" variant="outline" onClick={() => setViewing(u)}>
                View assignments
              </Button>
            </td>
          </tr>
        ))}
      </Table>
      <FormModal
        open={!!viewing}
        title={`Assignments · ${viewing?.name ?? ''}`}
        fields={[
          { key: 'role', label: 'Role', options: ROLES },
          { key: 'company', label: 'Add company', options: COMPANIES.map((c) => c.name) },
        ]}
        initial={viewing ? { role: viewing.role, company: COMPANIES[0]!.name } : undefined}
        submitLabel="Save assignment"
        onClose={() => setViewing(null)}
        onSubmit={() => {
          setViewing(null);
          toast.success('Assignment saved', 'Prototype: not persisted.');
        }}
      />
    </>
  );
}

export function AdminPanelPage() {
  const user = useCurrentUser()!;
  usePage('Admin Panel', `Welcome home, ${user.name}`);
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as AdminTab) || 'companies';
  const pending = useApp((s) => s.lawUnlocks.filter((l) => l.status === 'Pending').length + s.accessRequests.filter((r) => r.status === 'Pending').length);
  return (
    <PageBody wide>
      <Tabs
        value={tab}
        onChange={(k) => setParams({ tab: k })}
        tabs={[
          { key: 'companies', label: 'Companies', count: COMPANIES.length },
          { key: 'approvals', label: 'Approvals', count: pending },
          { key: 'assignments', label: 'Assignments' },
        ]}
      />
      <div className="mt-5">
        {tab === 'companies' && <CompaniesTab />}
        {tab === 'approvals' && <ApprovalsTab />}
        {tab === 'assignments' && <AssignmentsTab />}
      </div>
    </PageBody>
  );
}

/* ---------------- Projects ---------------- */
export function ProjectsPage() {
  usePage('Projects', 'Manage compliance projects');
  const [rows, setRows] = useState(PROJECTS);
  const [q, setQ] = useState('');
  const [adding, setAdding] = useState(false);
  const user = useCurrentUser()!;
  const shown = rows.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <PageBody wide>
      <div className="mb-3 flex items-center gap-2">
        <SearchInput placeholder="Search projects..." value={q} onChange={(e) => setQ(e.target.value)} className="w-64" />
        <Count shown={shown.length} total={rows.length} noun="projects" />
        <div className="flex-1" />
        <Button onClick={() => setAdding(true)}>
          <Plus size={13} /> Create project
        </Button>
      </div>
      <Table head={['Project', 'Status', 'Assigned companies', 'Created by', 'Last updated', 'Actions']}>
        {shown.map((p) => (
          <tr key={p.id}>
            <td>
              <NameCell name={p.name} square />
            </td>
            <td>
              <Pill tone={p.status === 'Active' ? 'green' : 'grey'}>{p.status}</Pill>
            </td>
            <td>{COMPANIES.filter((c) => c.projectId === p.id).length}</td>
            <td>{p.createdBy}</td>
            <td>{fmtDate(p.updatedAt)}</td>
            <td>
              <Button size="sm" variant="outline" onClick={() => toast.info(p.name, 'Project detail is not part of the prototype.')}>
                Open project
              </Button>
            </td>
          </tr>
        ))}
      </Table>
      <FormModal
        open={adding}
        title="Create project"
        fields={[{ key: 'name', label: 'Project name' }]}
        onClose={() => setAdding(false)}
        onSubmit={(v) => {
          setRows([{ id: `p-${Date.now()}`, name: v.name || 'Untitled project', status: 'Active', createdBy: user.name, updatedAt: new Date().toISOString() }, ...rows]);
          setAdding(false);
          toast.success('Project created');
        }}
      />
    </PageBody>
  );
}

/* ---------------- Users ---------------- */
export function UsersPage() {
  usePage('User Management', 'Manage roles, status, system access');
  const [rows, setRows] = useState(USERS);
  const [tab, setTab] = useState<'All' | 'Active' | 'Pending' | 'Suspended'>('All');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<User | null>(null);
  const byTab = tab === 'All' ? rows : rows.filter((u) => u.status === tab);
  const shown = byTab.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase()));
  const n = (s: User['status']) => rows.filter((u) => u.status === s).length;
  return (
    <PageBody wide>
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { key: 'All', label: 'All', count: rows.length },
          { key: 'Active', label: 'Active', count: n('Active') },
          { key: 'Pending', label: 'Pending', count: n('Pending') },
          { key: 'Suspended', label: 'Suspended', count: n('Suspended') },
        ]}
      />
      <div className="mt-5 mb-3 flex items-center gap-2">
        <SearchInput placeholder="Search by name or email..." value={q} onChange={(e) => setQ(e.target.value)} className="w-72" />
        <Count shown={shown.length} total={byTab.length} noun="members" />
      </div>
      <Table head={['Member', 'Status', 'Assignments', 'Actions']}>
        {shown.map((u) => (
          <tr key={u.id}>
            <td>
              <NameCell name={u.name} sub={u.email} />
            </td>
            <td className={u.status === 'Active' ? 'font-medium text-ok' : u.status === 'Pending' ? 'font-medium text-warn' : 'font-medium text-danger'}>{u.status}</td>
            <td>{u.companyIds.length ? <span className="text-primary">{u.companyIds.length} assignment{u.companyIds.length > 1 ? 's' : ''}</span> : '—'}</td>
            <td>
              <div className="flex items-center gap-1">
                <Button size="sm" variant="outline" onClick={() => setEditing(u)}>
                  Edit access
                </Button>
                <IconButton
                  aria-label="Remove user"
                  className="hover:text-danger"
                  disabled={u.id === 'u-dpo' || u.id === 'u-admin'}
                  onClick={() => {
                    setRows(rows.filter((r) => r.id !== u.id));
                    toast.success('Member removed', u.name);
                  }}
                >
                  <Trash2 size={14} />
                </IconButton>
              </div>
            </td>
          </tr>
        ))}
        {!shown.length && <EmptyRow cols={4}>No members.</EmptyRow>}
      </Table>
      <FormModal
        open={!!editing}
        title={`Edit access · ${editing?.name ?? ''}`}
        fields={[
          { key: 'role', label: 'Role', options: ROLES },
          { key: 'status', label: 'Status', options: ['Active', 'Pending', 'Suspended'] },
        ]}
        initial={editing ? { role: editing.role, status: editing.status } : undefined}
        onClose={() => setEditing(null)}
        onSubmit={(v) => {
          setRows(rows.map((r) => (r.id === editing!.id ? { ...r, role: v.role as User['role'], status: v.status as User['status'] } : r)));
          setEditing(null);
          toast.success('Access updated');
        }}
      />
    </PageBody>
  );
}

/* ---------------- Prompts (out of scope) ---------------- */
export function PromptsPage() {
  usePage('Prompts', 'AI agent instructions');
  return (
    <PageBody>
      <EmptyState icon={<Sparkles size={24} />} title="Not included in the prototype" body="Prompt editing for AI agents (Control Mapping, Gap Analysis, Org-Wide Gap Assessment, Minutes of Meeting) is out of scope." />
    </PageBody>
  );
}

/* ---------------- Pending case laws ---------------- */
export function CaseLawsPage() {
  usePage('Pending case laws', 'Fetch official hits, then accept into case laws');
  const [court, setCourt] = useState<'eu' | 'uk' | 'nl'>('eu');
  const [fetching, setFetching] = useState(false);
  return (
    <PageBody>
      <Tabs
        value={court}
        onChange={setCourt}
        tabs={[
          { key: 'eu', label: 'EU (CJEU)' },
          { key: 'uk', label: 'UK' },
          { key: 'nl', label: 'NL' },
        ]}
      />
      <p className="mt-4 text-xs text-muted">New judgments are fetched from the official source, reviewed here, then accepted into Case Laws.</p>
      <Banner tone="grey" className="mt-3">
        Fetched items are uncurated stubs: title, date and link only. Add the summary and mapped obligations after accepting.
      </Banner>
      <div className="my-4 flex gap-2">
        <Button
          variant="outline"
          className="border-primary! text-primary!"
          disabled={fetching}
          onClick={() => {
            setFetching(true);
            setTimeout(() => {
              setFetching(false);
              toast.info('No new judgments', 'Nothing published in the last 14 days. (Mock fetch)');
            }, 1800);
          }}
        >
          {fetching ? 'Fetching...' : 'Fetch from CELLAR'}
        </Button>
        <Button variant="outline" disabled>
          Accept selected
        </Button>
        <Button variant="outline" disabled>
          Discard selected
        </Button>
      </div>
      <Card className="py-12 text-center">
        <Inbox size={24} className="mx-auto mb-2 text-muted" />
        <div className="text-sm font-semibold text-head">Inbox is empty.</div>
        <div className="mt-1 text-xs text-muted">Click Fetch from CELLAR to look for new judgments (last 14 days).</div>
      </Card>
    </PageBody>
  );
}
