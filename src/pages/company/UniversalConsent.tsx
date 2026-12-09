import { useState } from 'react';
import clsx from 'clsx';
import { Check, History, Plus, RefreshCw } from 'lucide-react';
import { Button, Card, FormModal, PageBody, Pill, Select, Table, Tabs } from '../../components/ui';
import { usePage } from '../../store/ui';
import { toast } from '../../toast/toast';
import { COLLECTION_POINTS, LEDGER, NOTICES, PROGRAMMES, PURPOSES } from '../../mock/consent';

type Tab = 'purposes' | 'notices' | 'points' | 'ledger';
const STEPS = ['Select purpose and data', 'Create the notice', 'Connect a channel', 'Review and activate'];

export function UniversalConsentPage() {
  usePage('Universal Consent', 'Identity-linked permissions across every channel');
  const [programmes, setProgrammes] = useState(PROGRAMMES);
  const [programme, setProgramme] = useState(PROGRAMMES[0]!.id);
  const [newProg, setNewProg] = useState(false);
  const [amending, setAmending] = useState<(typeof PURPOSES)[number] | null>(null);
  const [tab, setTab] = useState<Tab>('purposes');
  const [purposes, setPurposes] = useState(PURPOSES);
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
                      {p.name} <Pill tone={p.status === 'PUBLISHED' ? 'green' : 'grey'}>{p.status}</Pill>
                    </div>
                    <div className="mt-0.5 text-[11px] text-muted">
                      v{p.version} · {p.data.join(', ')}
                    </div>
                  </div>
                  <button aria-label="History" className="text-muted hover:text-head" onClick={() => toast.info('Version history', `${p.name}: ${p.version} version(s).`)}>
                    <History size={15} />
                  </button>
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
        title="New programme"
        submitLabel="Create programme"
        fields={[
          { key: 'name', label: 'Programme name', required: true, placeholder: 'e.g. Employee communications' },
          { key: 'channel', label: 'First channel', options: ['Web', 'Mobile app', 'Email', 'Call centre', 'In store'] },
          { key: 'description', label: 'Description', textarea: true },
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
        submitLabel="Publish amendment"
        initial={amending ? { name: amending.name, data: amending.data.join(', '), reason: '' } : undefined}
        fields={[
          { key: 'name', label: 'Purpose', required: true },
          { key: 'data', label: 'Data elements (comma separated)', required: true },
          { key: 'reason', label: 'Reason for amendment', textarea: true, required: true },
        ]}
        onClose={() => setAmending(null)}
        onSubmit={(v) => {
          const p = amending!;
          setPurposes(purposes.map((x) => (x.id === p.id ? { ...x, name: v.name!, data: v.data!.split(',').map((d) => d.trim()).filter(Boolean), version: x.version + 1, status: 'PUBLISHED' } : x)));
          setAmending(null);
          toast.success('Purpose amended', `${v.name} is now v${p.version + 1}.`);
        }}
      />
    </PageBody>
  );
}
