import { Link, useParams } from 'react-router-dom';
import clsx from 'clsx';
import { Avatar, Bar, Card, ComingSoon, PageBody, SectionLabel, Table } from '../../components/ui';
import { usePage } from '../../store/ui';
import { useAwaitingMe } from '../../approvals/store';
import { ReviewQueue } from '../../approvals/ReviewQueue';
import { useApp } from '../../store/app';
import { CONTROLS } from '../../mock/controls';
import { DEPARTMENTS } from '../../mock/companies';
import { BUSINESS_PROCESSES, EVIDENCE_FOLDERS, EVIDENCE_KPIS, FEED, GAPS, RISKS, VENDORS, significanceBorder } from '../../mock/records';
import { relTime } from '../../lib/util';

function Tile({ label, value, sub, tone }: { label: string; value: React.ReactNode; sub: string; tone?: string }) {
  return (
    <div className="px-6 py-6 text-center">
      <div className="text-[11px] font-medium tracking-[0.06em] text-head uppercase">{label}</div>
      <div className={clsx('my-2 text-3xl font-semibold', tone ?? 'text-head')}>{value}</div>
      <div className="text-xs text-muted">{sub}</div>
    </div>
  );
}

export function FeedRow({ f }: { f: (typeof FEED)[number] }) {
  return (
    <div className={clsx('flex gap-3 border-b border-l-[3px] border-b-hair bg-card px-4 py-3', significanceBorder[f.significance])}>
      <Avatar name={f.actor} size={28} />
      <div className="min-w-0 flex-1">
        <div className="text-[10px] font-semibold tracking-wider text-muted">{f.stream}</div>
        <div className="mt-0.5 text-[13px] text-head">{f.text}</div>
      </div>
      <span className="shrink-0 text-[11px] text-muted">{relTime(f.at)}</span>
    </div>
  );
}

export function DashboardPage() {
  usePage('Governance Overview', 'Strategic privacy analysis');
  const { companyId } = useParams();
  const lastCompanyId = useApp((s) => s.lastCompanyId);
  const pendingApprovals = useAwaitingMe(lastCompanyId).length;
  const compliant = CONTROLS.filter((c) => c.status === 'Compliant').length;
  const openGaps = GAPS.filter((g) => g.status !== 'Closed');
  const sevs = ['Critical', 'High', 'Medium', 'Low'] as const;
  const sources = ['Business Process', 'VPA', 'Discovery', 'Website'] as const;
  const gapCount = (src?: string, sev?: string) => GAPS.filter((g) => (!src || g.source === src) && (!sev || g.severity === sev)).length;

  return (
    <PageBody>
      <div className="grid grid-cols-2 divide-x divide-hair border-y border-hair md:grid-cols-4">
        <Tile label="PCF Compliant" value={`${Math.round((compliant / CONTROLS.length) * 100)}%`} sub={`${compliant} of ${CONTROLS.length} controls`} />
        <Tile label="Open Gaps" value={openGaps.length} sub={`${openGaps.filter((g) => g.severity === 'Critical').length} critical`} tone="text-danger" />
        <Tile label="Open Risks" value={RISKS.length} sub="No risks recorded" />
        <Tile label="Pending Approvals" value={pendingApprovals} sub="Awaiting your review" />
      </div>

      <SectionLabel>Reviews</SectionLabel>
      <ReviewQueue companyId={lastCompanyId} />

      <SectionLabel>Module completion</SectionLabel>
      <div className="grid grid-cols-2 divide-x divide-hair border-y border-hair md:grid-cols-4">
        {[
          { label: 'Company', pct: 89, sub: '8 of 9 fields filled', color: 'bg-ok', text: 'text-ok' },
          { label: 'Department', pct: 8, sub: `${DEPARTMENTS.length} depts tracked`, color: 'bg-danger', text: 'text-danger' },
        ].map((m) => (
          <div key={m.label} className="px-6 py-6">
            <div className="text-[11px] font-medium tracking-[0.06em] text-head uppercase">{m.label}</div>
            <Bar value={m.pct} color={m.color} className="my-3 max-w-[125px]" />
            <span className={clsx('text-2xl font-semibold', m.text)}>{m.pct}%</span> <span className="text-xs text-muted">{m.sub}</span>
          </div>
        ))}
        {['Risk', 'Trust'].map((l) => (
          <div key={l} className="px-6 py-6">
            <div className="text-[11px] font-medium tracking-[0.06em] text-head uppercase">{l}</div>
            <Bar value={0} className="my-3 max-w-[125px]" />
            <span className="text-2xl text-muted">—</span> <span className="ml-8 text-xs text-muted">Coming soon</span>
          </div>
        ))}
      </div>

      <SectionLabel
        right={
          <Link to={`/c/${companyId}/compliance-log`} className="text-xs text-primary">
            View all
          </Link>
        }
      >
        Compliance feed
      </SectionLabel>
      <div className="border-t border-hair">
        {FEED.slice(0, 5).map((f) => (
          <FeedRow key={f.id} f={f} />
        ))}
      </div>

      <SectionLabel>Department landscape</SectionLabel>
      <Table head={['Department', 'Processing activities', 'Vendors', 'PIA/DPIA', 'Gaps', 'Risks', 'Evidence']}>
        {DEPARTMENTS.map((d) => (
          <tr key={d.id}>
            <td>
              <Link to={`/c/${companyId}/discovery/${d.id}`} className="font-medium text-head hover:text-primary">
                {d.name}
              </Link>
            </td>
            <td>{BUSINESS_PROCESSES.filter((b) => b.department === d.id).length}</td>
            <td>{VENDORS.filter((v) => v.department === d.name).length}</td>
            <td>0</td>
            <td>{GAPS.filter((g) => g.department === d.name).length}</td>
            <td>0</td>
            <td>{EVIDENCE_FOLDERS.find((e) => e.name === d.name)?.items ?? 0}</td>
          </tr>
        ))}
      </Table>

      <SectionLabel>Gap analysis</SectionLabel>
      <Table head={['', ...sevs, 'Total']}>
        {sources.map((s) => (
          <tr key={s}>
            <td className="font-medium text-head">{s}</td>
            {sevs.map((v) => (
              <td key={v}>{gapCount(s, v)}</td>
            ))}
            <td className="font-semibold">{gapCount(s)}</td>
          </tr>
        ))}
        <tr className="bg-soft/50 font-semibold">
          <td>Total</td>
          {sevs.map((v) => (
            <td key={v}>{gapCount(undefined, v)}</td>
          ))}
          <td>{GAPS.length}</td>
        </tr>
      </Table>

      <SectionLabel>Evidence bank & vendor risk</SectionLabel>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <div className="text-[11px] font-medium tracking-[0.06em] text-muted uppercase">Evidence bank</div>
          <div className="mt-3 grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="text-xl font-semibold text-head">{EVIDENCE_KPIS.total}</div>
              <div className="text-[11px] text-muted">Items</div>
            </div>
            <div>
              <div className="text-xl font-semibold text-ok">{EVIDENCE_KPIS.verified}</div>
              <div className="text-[11px] text-muted">Verified</div>
            </div>
            <div>
              <div className="text-xl font-semibold text-warn">{EVIDENCE_KPIS.pending}</div>
              <div className="text-[11px] text-muted">Pending</div>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="text-[11px] font-medium tracking-[0.06em] text-muted uppercase">Vendor risk</div>
          <div className="mt-3 grid grid-cols-4 gap-3 text-center">
            {(['High', 'Medium', 'Low', 'Not Assessed'] as const).map((r) => (
              <div key={r}>
                <div className={clsx('text-xl font-semibold', r === 'High' ? 'text-danger' : r === 'Medium' ? 'text-warn' : r === 'Low' ? 'text-ok' : 'text-muted')}>{VENDORS.filter((v) => v.risk === r).length}</div>
                <div className="text-[11px] text-muted">{r}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <SectionLabel>Coming soon</SectionLabel>
      <div className="grid gap-4 md:grid-cols-3">
        {['Remediation Progress', 'Pending Actionables', 'Risk Register Status', 'Policy & Audit Readiness', 'Key Deliverables', 'Actions & Next Steps'].map((t, i) => (
          <ComingSoon key={t} title={t}>
            <div className="text-2xl font-semibold text-head">{[42, 12, 7, 68, 5, 9][i]}{i === 0 || i === 3 ? '%' : ''}</div>
            <Bar value={[42, 30, 55, 68, 20, 40][i]!} className="mt-3" />
            <div className="mt-2 text-[11px] text-muted">Sample figures</div>
          </ComingSoon>
        ))}
      </div>
    </PageBody>
  );
}
