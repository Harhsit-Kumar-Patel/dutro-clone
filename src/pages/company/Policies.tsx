import { useState } from 'react';
import { Download, Plus, Sparkles } from 'lucide-react';
import { Avatar, Button, Card, EmptyState, FormModal, Heading, KpiCards, PageBody, Pill, SearchInput, Select } from '../../components/ui';
import { usePage } from '../../store/ui';
import { toast } from '../../toast/toast';
import { POLICIES, type Policy } from '../../mock/records';

const STATUS_TONE = { Published: 'green', Draft: 'grey', 'In Review': 'blue', 'Pending Approval': 'amber', Archived: 'grey' } as const;

export function PoliciesPage() {
  usePage('Policy Centre', 'Policy management & publishing');
  const [rows, setRows] = useState<Policy[]>(POLICIES);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [adding, setAdding] = useState(false);
  const shown = rows.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()) && (!status || p.status === status) && (!type || p.audience === type));

  return (
    <PageBody>
      <Heading
        title="Policy Centre"
        sub={`${rows.length} policies · AI-assisted drafting enabled`}
        actions={
          <>
            <Button variant="outline" onClick={() => toast.success('Export started', 'Prototype: no file.')}>
              <Download size={13} /> Export all
            </Button>
            <Button variant="indigo" disabled title="AI drafting is not part of the prototype">
              <Sparkles size={13} /> Generate with AI
            </Button>
            <Button onClick={() => setAdding(true)}>
              <Plus size={13} /> Add Policy
            </Button>
          </>
        }
      />
      <KpiCards
        items={[
          { label: 'Published', value: rows.filter((p) => p.status === 'Published').length, tone: 'ok' },
          { label: 'In Review / Approval', value: rows.filter((p) => p.status === 'In Review' || p.status === 'Pending Approval').length, tone: 'primary' },
          { label: 'Draft', value: rows.filter((p) => p.status === 'Draft').length },
          { label: 'Review overdue', value: rows.filter((p) => p.overdueDays).length, tone: 'warn' },
          { label: 'Expiring this month', value: 0, tone: 'danger' },
        ]}
      />
      <div className="mt-6 mb-4 flex gap-2">
        <SearchInput placeholder="Search policies..." value={q} onChange={(e) => setQ(e.target.value)} className="flex-1" />
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-44">
          <option value="">All Statuses</option>
          {['Draft', 'In Review', 'Pending Approval', 'Published', 'Archived'].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
        <Select value={type} onChange={(e) => setType(e.target.value)} className="w-36">
          <option value="">All Types</option>
          <option>External</option>
          <option>Internal</option>
        </Select>
      </div>
      {shown.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {shown.map((p) => (
            <Card key={p.id} className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[13px] font-semibold text-head">{p.name}</div>
                  <div className="mt-0.5 text-[11px] text-muted">
                    {p.type} · {p.version}
                  </div>
                </div>
                <Pill tone={STATUS_TONE[p.status]}>{p.status}</Pill>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-muted">
                  {p.owner ? <Avatar name={p.owner} size={22} /> : <span className="grid h-[22px] w-[22px] place-items-center rounded-full bg-primary text-[10px] font-bold text-white">?</span>}
                  {p.owner ?? 'Unassigned'}
                </span>
                <span className="text-head">{p.audience}</span>
              </div>
              {p.overdueDays && <div className="mt-3 rounded-sm bg-red-50 px-3 py-2 text-[11px] text-danger dark:bg-red-950">Overdue by {p.overdueDays} days</div>}
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState title="No policies match" body="Try a different status or type." />
      )}
      <FormModal
        open={adding}
        title="Add policy"
        fields={[
          { key: 'name', label: 'Policy name' },
          { key: 'type', label: 'Type', options: ['Privacy Notice', 'Cookie Policy', 'Retention Policy', 'Security Policy'] },
          { key: 'audience', label: 'Audience', options: ['Internal', 'External'] },
        ]}
        onClose={() => setAdding(false)}
        onSubmit={(v) => {
          setRows([...rows, { id: `pol-${Date.now()}`, name: v.name || 'Untitled policy', type: v.type!, status: 'Draft', version: 'v0.1', audience: v.audience as Policy['audience'], owner: null }]);
          setAdding(false);
          toast.success('Policy created as draft');
        }}
      />
    </PageBody>
  );
}
