import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { BookOpen, Download, Gavel, Layers, Lock, Scale } from 'lucide-react';
import { Button, Card, Count, EmptyRow, EmptyState, FilterSelect, Heading, Modal, PageBody, Pill, SearchInput, Segmented, Table, Tabs } from '../../components/ui';
import { usePage } from '../../store/ui';
import { toast } from '../../toast/toast';
import { useApp, useCurrentUser } from '../../store/app';
import { CONTROLS, CONTROL_STATUSES, FRAMEWORKS, statusColor } from '../../mock/controls';
import { deptById } from '../../mock/companies';
import { BUSINESS_PROCESSES, FEED, MINUTES, VENDORS, type Significance, type Stream } from '../../mock/records';
import { CASE_LAWS, LAWS, REG_CARDS } from '../../mock/admin';
import { fmtDate } from '../../lib/util';
import { FeedRow } from './Dashboard';

/* ---------------- Reports ---------------- */
type ReportTab = 'controls' | 'processes' | 'vendors' | 'minutes';
export function ReportsPage() {
  usePage('Reports', 'Compliance analytics & exports');
  const [tab, setTab] = useState<ReportTab>('controls');
  const [q, setQ] = useState('');
  const [fw, setFw] = useState('');
  const [status, setStatus] = useState('');
  const rows = CONTROLS.filter((c) => `${c.id} ${c.title}`.toLowerCase().includes(q.toLowerCase()) && (!fw || c.framework === fw) && (!status || c.status === status));
  const exportCsv = () => toast.success('CSV export ready', 'Prototype: no file is downloaded.');
  return (
    <PageBody wide>
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { key: 'controls', label: 'Controls Compliance' },
          { key: 'processes', label: 'Business Processes' },
          { key: 'vendors', label: 'Vendors' },
          { key: 'minutes', label: 'Minutes of Meeting' },
        ]}
      />
      <div className="mt-6">
        {tab === 'controls' && (
          <>
            <Heading title="Controls Detail" sub={`${CONTROLS.length} controls`} />
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <SearchInput placeholder="Search controls..." value={q} onChange={(e) => setQ(e.target.value)} className="w-64" />
              <FilterSelect label="Framework" options={FRAMEWORKS} value={fw} onChange={setFw} />
              <FilterSelect label="Status" options={CONTROL_STATUSES} value={status} onChange={setStatus} />
              <Count shown={rows.length} total={CONTROLS.length} />
              <div className="flex-1" />
              <Button onClick={exportCsv}>
                <Download size={13} /> Export CSV
              </Button>
            </div>
            <Table head={['Control ID', 'Title', 'Framework', 'Category', 'Status', 'Last updated']}>
              {rows.slice(0, 60).map((c) => (
                <tr key={c.category + c.id}>
                  <td className="font-mono text-[11px] text-muted">{c.id}</td>
                  <td className="text-head">{c.title}</td>
                  <td>{c.framework}</td>
                  <td>{c.category}</td>
                  <td className={clsx('font-medium', statusColor[c.status])}>{c.status}</td>
                  <td className="text-muted">{fmtDate(c.updatedAt)}</td>
                </tr>
              ))}
              {!rows.length && <EmptyRow cols={6}>No controls match.</EmptyRow>}
            </Table>
            {rows.length > 60 && <p className="mt-2 text-[11px] text-muted">Showing first 60 rows. Export CSV for the full list.</p>}
          </>
        )}
        {tab === 'processes' && (
          <>
            <Heading title="Business Processes" sub={`${BUSINESS_PROCESSES.length} records`} actions={<Button onClick={exportCsv}><Download size={13} /> Export CSV</Button>} />
            <Table head={['Name', 'Department', 'Owner', 'Status', 'Risk', 'Revalidation']}>
              {BUSINESS_PROCESSES.map((b) => (
                <tr key={b.id}>
                  <td className="font-medium text-head">{b.name}</td>
                  <td>{deptById(b.department)?.name}</td>
                  <td>{b.owner}</td>
                  <td>{b.status}</td>
                  <td>{b.risk}</td>
                  <td className="text-muted">{fmtDate(b.revalidation)}</td>
                </tr>
              ))}
            </Table>
          </>
        )}
        {tab === 'vendors' && (
          <>
            <Heading title="Vendors" sub={`${VENDORS.length} vendors`} actions={<Button onClick={exportCsv}><Download size={13} /> Export CSV</Button>} />
            <Table head={['Vendor', 'Department', 'Documents', 'Risk', 'Updated']}>
              {VENDORS.map((v) => (
                <tr key={v.id}>
                  <td className="font-medium text-head">{v.name}</td>
                  <td>{v.department}</td>
                  <td>{v.documents.join(', ') || '—'}</td>
                  <td>{v.risk}</td>
                  <td className="text-muted">{v.updatedAt}</td>
                </tr>
              ))}
            </Table>
          </>
        )}
        {tab === 'minutes' &&
          (MINUTES.length ? null : (
            <EmptyState title="No minutes of meeting yet" body="Minutes are generated from meeting recordings by an AI agent, which is not part of the prototype." action={<Button disabled>Generate minutes</Button>} />
          ))}
      </div>
    </PageBody>
  );
}

/* ---------------- Compliance Log ---------------- */
const STREAMS: Stream[] = ['ACCESS', 'RISK', 'ASSESSMENT', 'VENDOR', 'EVIDENCE', 'POLICY'];
function dayLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const diff = Math.floor((new Date(today.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86400000);
  if (diff === 0) return 'TODAY';
  if (diff === 1) return 'YESTERDAY';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase();
}

export function ComplianceLogPage() {
  usePage('Compliance Log', 'Company compliance activity record');
  const [mode, setMode] = useState<'activity' | 'audit'>('activity');
  const [q, setQ] = useState('');
  const [stream, setStream] = useState('');
  const [sig, setSig] = useState('');
  const [outcome, setOutcome] = useState('');
  const rows = FEED.filter((f) => f.text.toLowerCase().includes(q.toLowerCase()) && (!stream || f.stream === stream) && (!sig || f.significance === (sig as Significance)) && (!outcome || f.outcome === outcome));
  const groups = useMemo(() => {
    const m = new Map<string, typeof rows>();
    rows.forEach((r) => {
      const k = dayLabel(r.at);
      m.set(k, [...(m.get(k) ?? []), r]);
    });
    return [...m.entries()];
  }, [rows]);

  return (
    <PageBody>
      <Segmented
        value={mode}
        onChange={setMode}
        options={[
          { key: 'activity', label: 'Activity' },
          { key: 'audit', label: 'Audit trail' },
        ]}
      />
      <p className="mt-4 mb-4 text-xs text-muted">
        {mode === 'activity' ? 'Everything that changed the compliance posture of this company, newest first.' : 'Immutable record of who did what, with outcome. Exportable for auditors.'}
      </p>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchInput placeholder="Search entries..." value={q} onChange={(e) => setQ(e.target.value)} className="w-64" />
        <FilterSelect label="Stream" options={STREAMS} value={stream} onChange={setStream} />
        <FilterSelect label="Significance" options={['High', 'Medium', 'Low']} value={sig} onChange={setSig} />
        <FilterSelect label="Outcome" options={['Success', 'Rejected', 'Pending']} value={outcome} onChange={setOutcome} />
        <span className="text-xs text-muted">{rows.length} entries</span>
      </div>
      {mode === 'activity' ? (
        groups.map(([day, items]) => (
          <div key={day} className="mb-5">
            <div className="mb-2 text-[10px] font-semibold tracking-[0.08em] text-muted">{day}</div>
            <div className="overflow-hidden rounded-sm border border-hair">
              {items.map((f) => (
                <FeedRow key={f.id} f={f} />
              ))}
            </div>
          </div>
        ))
      ) : (
        <Table head={['Time', 'Actor', 'Role', 'Stream', 'Event', 'Outcome']}>
          {rows.slice(0, 50).map((f) => (
            <tr key={f.id}>
              <td className="whitespace-nowrap text-muted">{new Date(f.at).toLocaleString('en-GB')}</td>
              <td className="text-head">{f.actor}</td>
              <td className="capitalize">{f.actorRole}</td>
              <td>{f.stream}</td>
              <td>{f.text}</td>
              <td>
                <Pill tone={f.outcome === 'Success' ? 'green' : f.outcome === 'Rejected' ? 'red' : 'amber'}>{f.outcome}</Pill>
              </td>
            </tr>
          ))}
        </Table>
      )}
      {!rows.length && <EmptyState title="No entries" body="Try clearing the filters." />}
    </PageBody>
  );
}

/* ---------------- Regulatory Intelligence ---------------- */
const REG_ICONS = { kb: <BookOpen size={18} />, cases: <Gavel size={18} />, framework: <Layers size={18} />, penalty: <Scale size={18} /> };

export function RegulatoryPage() {
  usePage('Regulatory Intelligence', 'Law repository & commentary');
  const [open, setOpen] = useState<string | null>(null);
  const user = useCurrentUser()!;
  const lawUnlocks = useApp((s) => s.lawUnlocks);
  return (
    <PageBody>
      <Heading title="Overview" sub="Legal text, judgments and the controls that implement them." />
      <div className="grid gap-4 md:grid-cols-2">
        {REG_CARDS.map((c) => (
          <Card key={c.key} className={clsx('overflow-hidden', c.locked && 'opacity-70')}>
            <div className="flex items-center gap-2 bg-primary-soft px-4 py-3 text-primary">
              {REG_ICONS[c.key as keyof typeof REG_ICONS]}
              <span className="text-[13px] font-semibold">{c.title}</span>
              {c.locked && (
                <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-muted">
                  <Lock size={12} /> Coming soon
                </span>
              )}
            </div>
            <div className="px-4 py-4">
              <p className="text-xs text-muted">{c.body}</p>
              <Button variant="outline" className="mt-4" disabled={c.locked} onClick={() => setOpen(c.key)}>
                Open
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={open === 'kb'} title="Knowledge base" onClose={() => setOpen(null)} width={560}>
        {LAWS.map((l) => {
          const unlocked = l.unlocked || lawUnlocks.some((u) => u.law.startsWith(l.name.split(' ').slice(0, 2).join(' ')) && u.status === 'Approved');
          return (
            <div key={l.id} className="flex items-center justify-between border-b border-hair py-2.5 text-xs last:border-0">
              <div>
                <div className="font-medium text-head">{l.name}</div>
                <div className="text-muted">{l.articles} articles</div>
              </div>
              {unlocked ? (
                <Pill tone="green">View only</Pill>
              ) : (
                <Button size="sm" variant="outline" onClick={() => toast.success('Unlock requested', `An administrator will review access to ${l.name} for ${user.name.split(' ')[0]}.`)}>
                  <Lock size={12} /> Request unlock
                </Button>
              )}
            </div>
          );
        })}
      </Modal>
      <Modal open={open === 'cases'} title="Case Laws" onClose={() => setOpen(null)} width={560}>
        {CASE_LAWS.map((c) => (
          <div key={c.id} className="border-b border-hair py-2.5 text-xs last:border-0">
            <div className="font-medium text-head">{c.name}</div>
            <div className="text-muted">
              {c.court} · {fmtDate(c.date)} · {c.topic}
            </div>
          </div>
        ))}
      </Modal>
      <Modal open={open === 'framework'} title="Control Framework" onClose={() => setOpen(null)} width={560}>
        {FRAMEWORKS.map((f) => (
          <div key={f} className="flex justify-between border-b border-hair py-2.5 text-xs last:border-0">
            <span className="font-medium text-head">{f}</span>
            <span className="text-muted">{CONTROLS.filter((c) => c.framework === f).length} mapped controls</span>
          </div>
        ))}
      </Modal>
    </PageBody>
  );
}
