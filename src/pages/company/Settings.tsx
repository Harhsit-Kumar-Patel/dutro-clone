import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Clock, KeyRound, Lock, Plus } from 'lucide-react';
import { Avatar, Button, Card, Field, FormModal, Input, PageBody, Pill, Tabs } from '../../components/ui';
import { usePage } from '../../store/ui';
import { toast } from '../../toast/toast';
import { requestDetails, useApp, useCurrentUser } from '../../store/app';
import { userById } from '../../mock/users';
import { Link } from 'react-router-dom';
import { useUi } from '../../store/ui';
import { fmtDate } from '../../lib/util';
import { useAuth } from '../../auth/useAuth';
import { ROLE_LABELS } from '../../auth/permissions';
import { companyById } from '../../mock/companies';

type Tab = 'profile' | 'account' | 'security' | 'notifications';

const NOTIF_GROUPS: [string, string[]][] = [
  ['Workspace & Evidence', ['Mentions', 'Evidence activity', 'Evidence verification', 'New channel messages']],
  ['Compliance', ['Gap assigned to me', 'Control status changes', 'Policy review due']],
  ['Access', ['Access request decisions', 'Role changes']],
];

export function SettingsPage() {
  usePage('Settings', 'Manage your account');
  const user = useCurrentUser()!;
  const role = useAuth((s) => s.role)!;
  const roleLabel = ROLE_LABELS[role];
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as Tab) || 'profile';
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const defaults = () => Object.fromEntries(NOTIF_GROUPS.flatMap(([, items]) => items.map((i) => [i, i !== 'New channel messages'])));
  const [prefs, setPrefs] = useState<Record<string, boolean>>(defaults);
  const [pwOpen, setPwOpen] = useState(false);

  return (
    <PageBody>
      <Tabs
        value={tab}
        onChange={(k) => setParams({ tab: k })}
        tabs={[
          { key: 'profile', label: 'Profile' },
          { key: 'account', label: 'Account' },
          { key: 'security', label: 'Security' },
          { key: 'notifications', label: 'Notifications' },
        ]}
      />
      <div className="mt-6 max-w-2xl">
        {tab === 'profile' && (
          <Card className="p-6">
            <div className="mb-6 flex items-center gap-4">
              <Avatar name={user.name} size={64} square />
              <div>
                <div className="text-base font-semibold text-head">{user.name}</div>
                <div className="text-xs text-muted">{user.email}</div>
                <Pill tone="blue" className="mt-1">
                  {roleLabel}
                </Pill>
              </div>
            </div>
            <div className="grid gap-4">
              <Field label="Full Name">
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <Field label="Email">
                <div className="relative">
                  <Input value={user.email} readOnly className="bg-soft pr-8 text-muted" />
                  <Lock size={13} className="absolute top-1/2 right-3 -translate-y-1/2 text-muted" />
                </div>
              </Field>
              <Field label="Phone">
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
              </Field>
              <div>
                <Button onClick={() => toast.success('Profile saved', 'Prototype: changes are not persisted.')}>Save Profile</Button>
              </div>
            </div>
          </Card>
        )}
        {tab === 'profile' && (role === 'enterprise_admin' ? <IncomingAccessRequests /> : <MyAccessRequests />)}
        {tab === 'account' && (
          <div className="space-y-4">
            <Card className="p-6">
              <h3 className="mb-4 text-[13px] font-semibold text-head">Account Details</h3>
              <dl className="grid grid-cols-[140px_1fr] gap-y-3 text-xs">
                <dt className="text-muted">Status</dt>
                <dd>
                  <Pill tone="green">{user.status}</Pill>
                </dd>
                <dt className="text-muted">Role</dt>
                <dd className="text-head">{roleLabel}</dd>
              </dl>
            </Card>
            <Card className="p-6">
              <h3 className="mb-3 text-[13px] font-semibold text-head">Your Assignments</h3>
              {user.companyIds.length ? (
                user.companyIds.map((id) => (
                  <div key={id} className="flex justify-between border-b border-hair py-2 text-xs last:border-0">
                    <span className="text-head">{companyById(id)?.name}</span>
                    <Pill tone="blue">{roleLabel}</Pill>
                  </div>
                ))
              ) : (
                <p className="text-xs text-muted">Enterprise Admins can open every company.</p>
              )}
            </Card>
            <Card className="p-6">
              <h3 className="text-[13px] font-semibold text-head">
                Export Account Data <Pill className="ml-1">Coming soon</Pill>
              </h3>
              <p className="mt-1 mb-3 text-xs text-muted">Download a copy of the personal data held about you.</p>
              <Button variant="outline" disabled>
                Request Export
              </Button>
            </Card>
          </div>
        )}
        {tab === 'security' && (
          <Card className="flex items-center justify-between p-6">
            <div>
              <h3 className="text-[13px] font-semibold text-head">Password</h3>
              <p className="mt-0.5 text-xs text-muted">Change the password you use to sign in.</p>
            </div>
            <Button onClick={() => setPwOpen(true)}>Update Password</Button>
          </Card>
        )}
        {tab === 'notifications' && (
          <Card>
            <div className="grid grid-cols-[1fr_80px] border-b border-hair bg-soft/60 px-5 py-2.5 text-[10px] font-semibold tracking-wider text-muted uppercase">
              <span>Notification</span>
              <span className="text-center">Email</span>
            </div>
            {NOTIF_GROUPS.map(([group, items]) => (
              <div key={group}>
                <div className="px-5 pt-4 pb-1 text-[11px] font-semibold text-head">{group}</div>
                {items.map((i) => (
                  <label key={i} className="grid grid-cols-[1fr_80px] items-center px-5 py-2 text-xs text-ink">
                    {i}
                    <input type="checkbox" className="mx-auto h-3.5 w-3.5 accent-primary" checked={prefs[i]} onChange={(e) => setPrefs({ ...prefs, [i]: e.target.checked })} />
                  </label>
                ))}
              </div>
            ))}
            <div className="flex justify-end gap-2 border-t border-hair px-5 py-3">
              <Button variant="outline" onClick={() => setPrefs(defaults())}>
                Reset to Defaults
              </Button>
              <Button onClick={() => toast.success('Preferences saved')}>Save</Button>
            </div>
          </Card>
        )}
      </div>
      <FormModal
        open={pwOpen}
        title="Update Password"
        submitLabel="Update Password"
        fields={[
          { key: 'current', label: 'Current password', type: 'password', required: true },
          { key: 'next', label: 'New password', type: 'password', required: true, placeholder: 'At least 8 characters' },
          { key: 'confirm', label: 'Confirm new password', type: 'password', required: true },
        ]}
        validate={(v) => {
          const e: Record<string, string> = {};
          if (v.next && v.next.length < 8) e.next = 'Use at least 8 characters.';
          if (v.next && v.current && v.next === v.current) e.next = 'Choose a password different from the current one.';
          if (v.confirm && v.confirm !== v.next) e.confirm = 'Passwords do not match.';
          return e;
        }}
        onClose={() => setPwOpen(false)}
        onSubmit={() => {
          setPwOpen(false);
          toast.success('Password updated', 'Prototype: nothing was stored.');
        }}
      />
    </PageBody>
  );
}

/** Settings → Profile: the signed-in user's access requests, plus a way to raise a new one. */
function MyAccessRequests() {
  const userId = useAuth((s) => s.userId);
  const all = useApp((s) => s.accessRequests);
  const open = useUi((s) => s.openAccessRequest);
  const mine = all.filter((r) => r.userId === userId);
  return (
    <Card className="mt-4 p-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-1.5 text-[13px] font-semibold text-head">
            <KeyRound size={14} /> Access requests
          </h3>
          <p className="mt-0.5 text-xs text-muted">Ask for extra access to a screen. An approver reviews each request.</p>
        </div>
        <Button onClick={() => open()}>
          <Plus size={13} /> New access request
        </Button>
      </div>
      {mine.length ? (
        <ul className="divide-y divide-hair rounded-sm border border-hair">
          {mine.map((r) => {
            const d = requestDetails(r);
            return (
              <li key={r.id} className="flex items-start justify-between gap-3 px-3 py-2.5 text-xs">
                <div className="min-w-0">
                  <div className="font-medium text-head">{d.action}</div>
                  <div className="text-[11px] text-muted">
                    {d.landscape} › {d.screen} · to {r.approverRole} · {fmtDate(r.createdAt)}
                  </div>
                  {r.reason && <div className="mt-0.5 truncate text-[11px] text-muted italic">“{r.reason}”</div>}
                </div>
                {r.status === 'Pending' ? (
                  <Pill tone="amber" className="shrink-0">
                    <Clock size={11} className="mr-1 inline" />
                    Request already sent
                  </Pill>
                ) : (
                  <Pill tone={r.status === 'Approved' ? 'green' : 'red'} className="shrink-0">
                    {r.status}
                  </Pill>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-sm border border-dashed border-line py-6 text-center text-xs text-muted">No access requests yet. Use “Request access” on a Forbidden message, or create one here.</p>
      )}
    </Card>
  );
}

/** Settings → Profile for the Enterprise Admin: requests raised by others, waiting for approval. */
function IncomingAccessRequests() {
  const all = useApp((s) => s.accessRequests);
  const decide = useApp((s) => s.decideAccess);
  const pending = all.filter((r) => r.status === 'Pending');
  return (
    <Card className="mt-4 p-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-1.5 text-[13px] font-semibold text-head">
            <KeyRound size={14} /> Incoming access requests
            {pending.length > 0 && <span className="rounded-full bg-danger px-1.5 text-[10px] font-bold text-white">{pending.length}</span>}
          </h3>
          <p className="mt-0.5 text-xs text-muted">
            {pending.length ? `${pending.length} new access request${pending.length === 1 ? ' has' : 's have'} been raised and need${pending.length === 1 ? 's' : ''} your approval.` : 'No requests are waiting for you.'}
          </p>
        </div>
        <Link to="/admin?tab=approvals&sub=access" className="shrink-0 text-xs font-semibold text-primary hover:underline">
          Open Approvals
        </Link>
      </div>
      {pending.length ? (
        <ul className="divide-y divide-hair rounded-sm border border-hair">
          {pending.map((r) => {
            const d = requestDetails(r);
            const who = userById(r.userId);
            return (
              <li key={r.id} className="flex items-start justify-between gap-3 px-3 py-2.5 text-xs">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-medium text-head">
                    {d.action} <Pill tone="blue">New</Pill>
                  </div>
                  <div className="text-[11px] text-muted">
                    {d.landscape} › {d.screen} · from {who?.name ?? 'Unknown'} ({who?.role ?? '—'}) · {fmtDate(r.createdAt)}
                  </div>
                  {r.reason && <div className="mt-0.5 truncate text-[11px] text-muted italic">“{r.reason}”</div>}
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <Button
                    variant="outline"
                    onClick={() => {
                      decide(r.id, false);
                      toast.info('Request declined', `${who?.name ?? 'The requester'} was notified.`);
                    }}
                  >
                    Reject
                  </Button>
                  <Button
                    onClick={() => {
                      decide(r.id, true);
                      toast.success('Access granted', `${who?.name ?? 'The requester'} was notified.`);
                    }}
                  >
                    Approve
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-sm border border-dashed border-line py-6 text-center text-xs text-muted">You're all caught up. Decided requests are listed under Admin Panel → Approvals.</p>
      )}
    </Card>
  );
}
