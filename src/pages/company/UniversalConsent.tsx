import { useState } from 'react';
import clsx from 'clsx';
import { Check, History, Plus, RefreshCw } from 'lucide-react';
import { Button, Card, FormModal, Modal, PageBody, Pill, Select, Table, Tabs } from '../../components/ui';
import { fmtDate } from '../../lib/util';
import { usePage } from '../../store/ui';
import { toast } from '../../toast/toast';
import { COLLECTION_POINTS, LEDGER, NOTICES, PROGRAMMES, PURPOSES } from '../../mock/consent';
import { useApp, type Purpose } from '../../store/app';
import { useAuth } from '../../auth/useAuth';
import { submitLabel, withApproval } from '../../approvals/run';
import { PendingBadge } from '../../approvals/PendingBadge';

const PUBLISH_TASK = 'publish-a-purpose-privacy-notice-or-collection-point';

function publishPurpose(p: Purpose, patch: Partial<Purpose>, reason?: string) {
  const version = p.status === 'PUBLISHED' ? p.version + 1 : p.version;
  const next = { ...patch, status: 'PUBLISHED', version, history: [...(p.history ?? []), { version, name: patch.name ?? p.name, data: patch.data ?? p.data, at: new Date().toISOString(), reason }] };
  withApproval(
    {
      taskId: PUBLISH_TASK, target: `purpose:${p.id}`, title: `Publish purpose "${patch.name ?? p.name}" v${next.version}`,
      changes: [
        ...(patch.name && patch.name !== p.name ? [{ label: 'Purpose', from: p.name, to: patch.name }] : []),
        ...(patch.data && patch.data.join(', ') !== p.data.join(', ') ? [{ label: 'Data elements', from: p.data.join(', '), to: patch.data.join(', ') }] : []),
        { label: 'Status', from: `${p.status} v${p.version}`, to: `PUBLISHED v${next.version}` },
        ...(reason ? [{ label: 'Reason', to: reason }] : []),
      ],
      action: { kind: 'list.update', list: 'purposes', id: p.id, patch: next },
    },
    () => {
      useApp.getState().setRecords({ purposes: useApp.getState().records.purposes.map((x) => (x.id === p.id ? { ...x, ...next } : x)) });
      toast.success('Purpose published', `${next.name ?? p.name} is now v${next.version}.`);
    },
    'publish purpose',
  );
}

type Tab = 'purposes' | 'notices' | 'points' | 'ledger';
const STEPS = ['Select purpose and data', 'Create the notice', 'Connect a channel', 'Review and activate'];

export function UniversalConsentPage() {
  usePage('Universal Consent', 'Identity-linked permissions across every channel');
  const [programmes, setProgrammes] = useState(PROGRAMMES);
  const [programme, setProgramme] = useState(PROGRAMMES[0]!.id);
  const [newProg, setNewProg] = useState(false);
  const [amending, setAmending] = useState<(typeof PURPOSES)[number] | null>(null);
  const [tab, setTab] = useState<Tab>('purposes');
  const [historyOf, setHistoryOf] = useState<Purpose | null>(null);
  const purposes = useApp((s) => s.records.purposes);
  const setPurposes = (list: Purpose[]) => useApp.getState().setRecords({ purposes: list });
  const role = useAuth((s) => s.role);
  const [adding, setAdding] = useState(false);
  const prog = programmes.find((p) => p.id === programme)!;

  return (
    <PageBody>
      <div className="mb-5 flex items-center gap-2">
        <Select value={programme} onChange={(e) => setProgramme(e.target.value)} className="w-64">
          {programmes.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
        <Button variant="outline" onClick={() => toast.success('Refreshed')} aria-label="Refresh">
          <RefreshCw size={13} />
        </Button>
        <div className="flex-1" />
        <Button onClick={() => setNewProg(true)}>
          <Plus size={13} /> New programme
        </Button>
      </div>

      <Card className="p-5">
        <div className="flex items-center gap-2">
          <span className="text-[15px] font-semibold text-head">{prog.name}</span>
          <Pill tone={prog.status === 'ACTIVE' ? 'green' : 'grey'}>{prog.status}</Pill>
        </div>
        <div className="mt-4 grid grid-cols-4 divide-x divide-hair rounded-sm border border-hair">
          {[
            ['Consent purposes', purposes.length],
            ['Notices', NOTICES.length],
            ['Collection points', COLLECTION_POINTS.length],
            ['Evidence events', LEDGER.length],
          ].map(([l, v]) => (
            <div key={l as string} className="p-3">
              <div className="text-lg font-semibold text-head">{v}</div>
              <div className="text-[11px] text-muted">{l}</div>
            </div>
          ))}
        </div>
        <ol className="mt-4 grid grid-cols-4 gap-2">
          {STEPS.map((s, i) => (
            <li key={s} className={clsx('flex items-center gap-2 rounded-sm border px-3 py-2 text-[11px]', i < 3 ? 'border-green-200 bg-green-50 text-green-800 dark:border-green-900 dark:bg-green-950 dark:text-green-300' : 'border-hair text-muted')}>
              <span className={clsx('grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-bold', i < 3 ? 'bg-ok text-white' : 'bg-soft')}>{i < 3 ? <Check size={11} /> : i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
      </Card>

      <Tabs
        className="mt-6"
        value={tab}
        onChange={setTab}
        tabs={[
          { key: 'purposes', label: 'Purposes & data' },
          { key: 'notices', label: 'Privacy notices' },
          { key: 'points', label: 'Collection points' },
          { key: 'ledger', label: 'Consent ledger' },
        ]}
      />
      <div className="mt-5">
        {tab === 'purposes' && (
          <>
            <div className="mb-3 flex justify-end">
              <Button onClick={() => setAdding(true)}>
                <Plus size={13} /> Add purpose
              </Button>
            </div>
            <div className="space-y-2">
              {purposes.map((p) => (
                <Card key={p.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-[13px] font-medium text-head">
                      {p.name} <Pill tone={p.status === 'PUBLISHED' ? 'green' : 'grey'}>{p.status}</Pill> <PendingBadge target={`purpose:${p.id}`} />
                    </div>
                    <div className="mt-0.5 text-[11px] text-muted">
                      v{p.version} · {p.data.join(', ')}
                    </div>
                  </div>
                  <button aria-label="History" className="text-muted hover:text-head" onClick={() => setHistoryOf(p as Purpose)}>
                    <History size={15} />
                  </button>
                  {p.status === 'DRAFT' && (
                    <Button size="sm" onClick={() => publishPurpose(p, {})}>
                      {submitLabel(role, PUBLISH_TASK, 'Publish')}
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setAmending(p)}
                  >
                    Amend
                  </Button>
                </Card>
              ))}
            </div>
          </>
        )}
        {tab === 'notices' && (
          <Table head={['Notice', 'Version', 'Languages', 'Status']}>
            {NOTICES.map((n) => (
              <tr key={n.id}>
                <td className="font-medium text-head">{n.name}</td>
                <td>{n.version}</td>
                <td>{n.languages}</td>
                <td>
                  <Pill tone="green">{n.status}</Pill>
                </td>
              </tr>
            ))}
          </Table>
        )}
        {tab === 'points' && (
          <Table head={['Collection point', 'Channel', 'Purposes', 'Status']}>
            {COLLECTION_POINTS.map((c) => (
              <tr key={c.id}>
                <td className="font-medium text-head">{c.name}</td>
                <td>{c.channel}</td>
                <td>{c.purposes}</td>
                <td>
                  <Pill tone="green">{c.status}</Pill>
                </td>
              </tr>
            ))}
          </Table>
        )}
        {tab === 'ledger' && (
          <Table head={['Receipt', 'Event', 'Decision', 'Date']}>
            {LEDGER.slice(0, 12).map((l) => (
              <tr key={l.id}>
                <td className="font-mono text-[11px] text-muted">{l.id}</td>
                <td>{l.eventType}</td>
                <td>{l.decision}</td>
                <td>{new Date(l.at).toLocaleString('en-GB')}</td>
              </tr>
            ))}
          </Table>
        )}
      </div>
      <FormModal
        open={adding}
        title="Add purpose"
        submitLabel="Add purpose"
        fields={[
          { key: 'name', label: 'Purpose', required: true },
          { key: 'data', label: 'Data elements (comma separated)', required: true, placeholder: 'Email address, Name' },
        ]}
        onClose={() => setAdding(false)}
        onSubmit={(v) => {
          setPurposes([...purposes, { id: `pu${Date.now()}`, name: v.name || 'New purpose', data: (v.data || '').split(',').map((s) => s.trim()).filter(Boolean), status: 'DRAFT', version: 1 }]);
          setAdding(false);
          toast.success('Purpose added as draft');
        }}
      />
      <FormModal
        open={newProg}
        title="New consent programme"
        description="Group related purposes, notices, collection points and evidence for one audience."
        submitLabel="Create programme"
        initial={{ name: '', people: 'Customers' }}
        fields={[
          { key: 'name', label: 'Programme name', required: true, placeholder: 'Customer communications', hint: 'Use a name that consent owners and auditors will recognise.' },
          { key: 'people', label: 'People covered', options: ['Customers', 'Employees', 'Applicants', 'Prospects', 'Members'], hint: "This becomes the programme's identity namespace." },
        ]}
        onClose={() => setNewProg(false)}
        onSubmit={(v) => {
          const id = `prog-${Date.now()}`;
          setProgrammes([...programmes, { id, name: v.name!, status: 'DRAFT' }]);
          setProgramme(id);
          setNewProg(false);
          toast.success('Programme created', v.name);
        }}
      />
      <FormModal
        open={!!amending}
        title={`Amend · ${amending?.name ?? ''}`}
        submitLabel={submitLabel(role, PUBLISH_TASK, 'Publish amendment')}
        initial={amending ? { name: amending.name, data: amending.data.join(', '), reason: '' } : undefined}
        fields={[
          { key: 'name', label: 'Purpose', required: true },
          { key: 'data', label: 'Data elements (comma separated)', required: true },
          { key: 'reason', label: 'Reason for amendment', textarea: true, required: true },
        ]}
        onClose={() => setAmending(null)}
        onSubmit={(v) => {
          const p = amending!;
          setAmending(null);
          publishPurpose(p as Purpose, { name: v.name!, data: v.data!.split(',').map((d) => d.trim()).filter(Boolean) }, v.reason);
        }}
      />
      <Modal open={!!historyOf} title={`Version history · ${historyOf?.name ?? ''}`} onClose={() => setHistoryOf(null)} width={560}>
        {historyOf && (
          <Table head={['Version', 'Purpose', 'Data elements', 'Published', 'Reason']}>
            {[...(historyOf.history?.length ? historyOf.history : [{ version: historyOf.version, name: historyOf.name, data: historyOf.data, at: '', reason: 'Seeded version' }])].reverse().map((h, i) => (
              <tr key={h.version + h.at}>
                <td className="font-mono text-[11px]">
                  v{h.version} {i === 0 && <Pill tone="blue">Current</Pill>}
                </td>
                <td>{h.name}</td>
                <td>{h.data.join(', ')}</td>
                <td className="text-muted">{h.at ? fmtDate(h.at) : '—'}</td>
                <td>{h.reason || '—'}</td>
              </tr>
            ))}
          </Table>
        )}
        {historyOf?.status === 'DRAFT' && <p className="mt-2 text-[11px] text-muted">A draft is open. It becomes a new version when published.</p>}
      </Modal>
    </PageBody>
  );
}
