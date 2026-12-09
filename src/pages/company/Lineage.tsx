import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { Background, Controls, MiniMap, ReactFlow, type Edge, type Node } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { AlertTriangle, CircleHelp, GitBranch, LayoutGrid, RefreshCw, Save, ShoppingBasket, Workflow } from 'lucide-react';
import { Button, Card, FilterSelect, PageBody } from '../../components/ui';
import { usePage } from '../../store/ui';
import { toast } from '../../toast/toast';
import { useApp } from '../../store/app';
import { DEPARTMENTS } from '../../mock/companies';

type Kind = 'Collection' | 'Processing' | 'Storage' | 'Internal' | 'External';
const KIND_COLOR: Record<Kind, string> = { Collection: '#367AFF', Processing: '#7C3AED', Storage: '#16A34A', Internal: '#6B7280', External: '#F28C28' };

type View = 'department' | 'vendor' | 'crossborder' | 'journey' | 'risk';
const VIEWS: { key: View; label: string; help: string }[] = [
  { key: 'department', label: 'Department network', help: 'How data moves between departments.' },
  { key: 'vendor', label: 'Vendor map', help: 'Which vendors receive data and from where.' },
  { key: 'crossborder', label: 'Cross-border', help: 'Transfers that leave the home jurisdiction.' },
  { key: 'journey', label: 'Data journey', help: 'One data element from collection to deletion.' },
  { key: 'risk', label: 'Risk heatmap', help: 'Nodes coloured by open gaps and risks.' },
];

interface Spec {
  id: string;
  label: string;
  kind: Kind;
  risk?: number;
}

const SETS: Record<View, { nodes: Spec[]; edges: [string, string, string?][] }> = {
  department: {
    nodes: [
      { id: 'web', label: 'Signup form', kind: 'Collection' },
      { id: 'eng', label: 'Engineering', kind: 'Internal' },
      { id: 'hr', label: 'HR', kind: 'Internal' },
      { id: 'fin', label: 'Finance', kind: 'Internal' },
      { id: 'mkt', label: 'Marketing', kind: 'Internal' },
      { id: 'db', label: 'Customer DB', kind: 'Storage' },
      { id: 'pay', label: 'Payroll run', kind: 'Processing' },
    ],
    edges: [['web', 'eng', 'Contact data'], ['eng', 'db'], ['db', 'mkt', 'Email'], ['hr', 'pay', 'Salary'], ['pay', 'fin'], ['db', 'fin', 'Billing']],
  },
  vendor: {
    nodes: [
      { id: 'mkt', label: 'Marketing', kind: 'Internal' },
      { id: 'hr', label: 'HR', kind: 'Internal' },
      { id: 'eng', label: 'Engineering', kind: 'Internal' },
      { id: 'v1', label: 'Acorn Analytics', kind: 'External' },
      { id: 'v2', label: 'Brightpay Payroll', kind: 'External' },
      { id: 'v3', label: 'Cloudnest Hosting', kind: 'External' },
    ],
    edges: [['mkt', 'v1', 'Usage events'], ['hr', 'v2', 'Employee records'], ['eng', 'v3', 'All app data']],
  },
  crossborder: {
    nodes: [
      { id: 'in', label: 'India (home)', kind: 'Internal' },
      { id: 'eu', label: 'Ireland · SCCs', kind: 'External' },
      { id: 'us', label: 'United States · DPF', kind: 'External' },
      { id: 'sg', label: 'Singapore', kind: 'External' },
    ],
    edges: [['in', 'eu', 'Analytics'], ['in', 'us', 'Ads'], ['in', 'sg', 'Support']],
  },
  journey: {
    nodes: [
      { id: 'a', label: 'Email captured', kind: 'Collection' },
      { id: 'b', label: 'Validated', kind: 'Processing' },
      { id: 'c', label: 'CRM', kind: 'Storage' },
      { id: 'd', label: 'Newsletter tool', kind: 'External' },
      { id: 'e', label: 'Deleted after 24m', kind: 'Processing' },
    ],
    edges: [['a', 'b'], ['b', 'c'], ['c', 'd', 'Consent: marketing'], ['c', 'e', 'Retention']],
  },
  risk: {
    nodes: [
      { id: 'hr', label: 'HR', kind: 'Internal', risk: 2 },
      { id: 'mkt', label: 'Marketing', kind: 'Internal', risk: 3 },
      { id: 'eng', label: 'Engineering', kind: 'Internal', risk: 1 },
      { id: 'fin', label: 'Finance', kind: 'Internal', risk: 0 },
      { id: 'v1', label: 'Acorn Analytics', kind: 'External', risk: 3 },
    ],
    edges: [['mkt', 'v1'], ['hr', 'fin'], ['eng', 'mkt']],
  },
};

const RIGHTS = ['Access', 'Correction', 'Deletion', 'Restriction', 'Portability', 'Objection', 'Consent withdrawal'];

function layout(specs: Spec[], baskets: boolean, impacted: Set<string>, riskView: boolean): Node[] {
  const kinds: Kind[] = ['Collection', 'Processing', 'Storage', 'Internal', 'External'];
  return specs.map((s, i) => {
    const col = baskets ? kinds.indexOf(s.kind) : i % 3;
    const row = baskets ? specs.filter((x, j) => x.kind === s.kind && j < i).length : Math.floor(i / 3);
    const color = riskView ? ['#16A34A', '#CA8A04', '#F28C28', '#DC2626'][s.risk ?? 0]! : KIND_COLOR[s.kind];
    return {
      id: s.id,
      position: { x: col * 210, y: row * 110 + (baskets ? 0 : (i % 3) * 30) },
      data: { label: s.label },
      style: {
        border: `1.5px solid ${color}`,
        borderRadius: 4,
        fontSize: 11,
        padding: 8,
        width: 150,
        background: impacted.has(s.id) ? '#FEF3C7' : 'var(--c-card)',
        color: 'var(--c-ink)',
        boxShadow: impacted.has(s.id) ? '0 0 0 3px #FDE68A' : undefined,
      },
    };
  });
}

export function LineagePage() {
  usePage('Company Data Lineage', 'Approved data journeys across the company');
  const [view, setView] = useState<View>('department');
  const [baskets, setBaskets] = useState(false);
  const [right, setRight] = useState('Access');
  const [impacted, setImpacted] = useState<Set<string>>(new Set());
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [dept, setDept] = useState('');
  const [rebuilding, setRebuilding] = useState(false);
  const [layoutKey, setLayoutKey] = useState(0);
  const set = SETS[view];
  const theme = useApp((s) => s.theme);

  const nodes = useMemo(() => layout(set.nodes, baskets, impacted, view === 'risk'), [set, baskets, impacted, view, layoutKey]);
  const edges: Edge[] = useMemo(
    () => set.edges.map(([s, t, label], i) => ({ id: `e${i}`, source: s, target: t, label, animated: impacted.has(s) && impacted.has(t), style: { stroke: '#9CA3AF' }, labelStyle: { fontSize: 10 } })),
    [set, impacted],
  );
  const counters = { flows: set.edges.length, processes: set.nodes.filter((n) => n.kind === 'Processing').length, vendors: set.nodes.filter((n) => n.kind === 'External').length, risk: set.nodes.filter((n) => (n.risk ?? 0) >= 2).length };

  const runImpact = () => {
    const hit = new Set(set.nodes.filter((n) => n.kind !== 'Collection' && (right !== 'Consent withdrawal' || n.kind === 'External')).map((n) => n.id));
    setImpacted(hit);
    toast.info(`${right} request impact`, `${hit.size} systems would need to act on this request.`);
  };

  return (
    <PageBody wide className="flex h-full gap-4">
      <Card className="w-[280px] shrink-0 space-y-3 self-start p-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-head">
          <GitBranch size={14} className="text-primary" /> Company lineage
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {VIEWS.map((v) => (
            <button
              key={v.key}
              onClick={() => {
                setView(v.key);
                setImpacted(new Set());
              }}
              className={clsx('flex items-center justify-between rounded-sm border px-2 py-2 text-left text-[11px] font-semibold', view === v.key ? 'border-primary bg-primary-soft text-primary' : 'border-hair bg-soft/50 text-head')}
            >
              {v.label}
              <span title={v.help}>
                <CircleHelp size={12} className="text-muted" />
              </span>
            </button>
          ))}
        </div>
        <Button
          variant="outline"
          className="w-full"
          disabled={rebuilding}
          onClick={() => {
            setRebuilding(true);
            setTimeout(() => {
              setRebuilding(false);
              toast.success('Lineage rebuilt', 'Built from approved business processes.');
            }, 1200);
          }}
        >
          <RefreshCw size={13} className={rebuilding ? 'animate-spin' : ''} /> {rebuilding ? 'Rebuilding...' : 'Rebuild lineage'}
        </Button>
        <Button variant="outline" className="w-full" onClick={() => toast.success('View saved')}>
          <Save size={13} /> Save my view
        </Button>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-hair bg-hair">
          {[
            ['Flows', counters.flows],
            ['Processes', counters.processes],
            ['Vendors', counters.vendors],
            ['Review/Risk', counters.risk],
          ].map(([l, n]) => (
            <div key={l} className="bg-card px-3 py-2">
              <div className="text-base font-semibold text-head">{n}</div>
              <div className="text-[11px] text-muted">{l}</div>
            </div>
          ))}
        </div>
        <div className="rounded-sm border border-hair bg-soft/50 p-2.5">
          <div className="flex justify-between text-[11px] font-semibold text-head">
            Approved coverage <span>4/7 · 57%</span>
          </div>
          <div className="mt-1 text-[10px] text-muted">1 review · 1 draft · 0 stale · 1 missing</div>
        </div>
        <div className="rounded-sm border border-hair">
          <button onClick={() => setFiltersOpen(!filtersOpen)} className="w-full px-2.5 py-2 text-left text-[11px] font-semibold text-head">
            {filtersOpen ? '▾' : '▸'} Filters
          </button>
          {filtersOpen && (
            <div className="border-t border-hair p-2">
              <FilterSelect label="All departments" options={DEPARTMENTS.map((d) => d.name)} value={dept} onChange={setDept} className="w-full" />
            </div>
          )}
        </div>
        {dept && (
          <div className="flex gap-2 rounded-sm border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300">
            <AlertTriangle size={13} className="shrink-0" /> No lineage facts matched this view for {dept}. Showing the company-wide graph.
          </div>
        )}
        <div>
          <div className="mb-1.5 text-[11px] font-semibold text-head">Rights request impact</div>
          <div className="flex flex-wrap gap-1">
            {RIGHTS.map((r) => (
              <button key={r} onClick={() => setRight(r)} className={clsx('rounded-sm border px-1.5 py-1 text-[10px]', right === r ? 'border-primary bg-primary-soft text-primary' : 'border-hair text-muted')}>
                {r}
              </button>
            ))}
          </div>
          <Button className="mt-2 w-full" onClick={runImpact}>
            Run impact
          </Button>
        </div>
      </Card>

      <Card className="relative min-h-[620px] flex-1 overflow-hidden">
        <div className="absolute top-3 right-3 left-3 z-10 flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setLayoutKey(layoutKey + 1)}>
            <LayoutGrid size={13} /> Auto layout
          </Button>
          <div className="inline-flex overflow-hidden rounded-sm border border-hair">
            <button onClick={() => setBaskets(false)} className={clsx('flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold', !baskets ? 'bg-primary text-white' : 'bg-card text-head')}>
              <Workflow size={13} /> Flow
            </button>
            <button onClick={() => setBaskets(true)} className={clsx('flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold', baskets ? 'bg-primary text-white' : 'bg-card text-head')}>
              <ShoppingBasket size={13} /> Baskets
            </button>
          </div>
          <div className="ml-auto flex items-center gap-2 rounded-sm border border-hair bg-card px-2 py-1">
            {(Object.keys(KIND_COLOR) as Kind[]).map((k) => (
              <span key={k} className="flex items-center gap-1 text-[10px] text-muted">
                <span className="h-2.5 w-2.5 rounded-full border-2" style={{ borderColor: KIND_COLOR[k] }} /> {k}
              </span>
            ))}
          </div>
        </div>
        <ReactFlow key={`${view}-${baskets}-${layoutKey}-${[...impacted].join()}`} defaultNodes={nodes} defaultEdges={edges} className={theme} fitView fitViewOptions={{ padding: 0.4 }} nodesConnectable={false}>
          <Background gap={16} size={1} />
          <Controls />
          <MiniMap pannable zoomable />
        </ReactFlow>
      </Card>
    </PageBody>
  );
}
