import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import clsx from 'clsx';
import { Copy, Download, Globe2, History, Languages, Loader2, Palette, Plus, Save, Sparkles, Settings2, ShieldCheck } from 'lucide-react';
import { Button, Card, EmptyRow, Field, FilterSelect, FormModal, Heading, Input, Modal, PageBody, Pill, SearchInput, Segmented, Table, Tabs, Textarea } from '../../components/ui';
import { usePage } from '../../store/ui';
import { toast } from '../../toast/toast';
import type { ShellContext } from '../../layouts/AppShell';
import { CONSENT_SERIES, COOKIES, type CookieRow, COOKIE_DOMAINS, DOMAINS, LEDGER, POLICY_LANGUAGES, PROVIDERS, RELEASES, SCANS, TEST_RUNS } from '../../mock/consent';
import { fmtDate, rng } from '../../lib/util';

const useDomain = () => useOutletContext<ShellContext>().cookieDomain;

/* ---------------- Dashboard ---------------- */
function ConsentChart({ days }: { days: number }) {
  const data = useMemo(() => {
    const r = rng(days);
    return Array.from({ length: Math.min(days, 30) }, () => CONSENT_SERIES.map((_, i) => Math.round(r() * (i === 0 ? 40 : i === 1 ? 18 : 8))));
  }, [days]);
  const max = Math.max(...data.map((d) => d.reduce((a, b) => a + b, 0)));
  const w = 760;
  const h = 220;
  const bw = w / data.length;
  return (
    <svg viewBox={`0 0 ${w} ${h + 20}`} className="w-full">
      {[0, 0.5, 1].map((t) => (
        <line key={t} x1={0} x2={w} y1={h - t * h} y2={h - t * h} stroke="var(--c-hair)" />
      ))}
      {data.map((d, i) => {
        let y = h;
        return (
          <g key={i}>
            {d.map((v, s) => {
              const bh = (v / max) * (h - 10);
              y -= bh;
              return <rect key={s} x={i * bw + 3} y={y} width={bw - 6} height={bh} fill={CONSENT_SERIES[s]!.color} rx={1} />;
            })}
          </g>
        );
      })}
      <text x={0} y={h + 16} fontSize={10} fill="var(--c-muted)">
        {days} days ago
      </text>
      <text x={w} y={h + 16} fontSize={10} fill="var(--c-muted)" textAnchor="end">
        Today
      </text>
    </svg>
  );
}

export function CookieDashboard() {
  usePage('Dashboard', 'Cookie consent overview');
  const domain = useDomain();
  const [range, setRange] = useState<'7' | '30' | '90'>('30');
  const scale = Number(range) / 30;
  return (
    <PageBody>
      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-head">Dashboard</h2>
            <p className="mt-1 text-xs text-muted">Consent activity and release readiness for {domain}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Segmented accent="cookie" value={range} onChange={setRange} options={[{ key: '7', label: '7D' }, { key: '30', label: '30D' }, { key: '90', label: '90D' }]} />
            <FilterSelect label="Domains · 1 selected" options={COOKIE_DOMAINS} value="" onChange={() => {}} className="w-52" />
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 divide-x divide-hair rounded-sm border border-hair md:grid-cols-5">
          {[
            ['Consent receipts', Math.round(1240 * scale), 'Distinct receipts with events in this period'],
            ['Active grants', Math.round(812 * scale), 'Unexpired receipts granting an optional category'],
            ['Denied or withdrawn', Math.round(301 * scale), 'Unexpired receipts with no optional grant'],
            ['Average grant rate', '65%', 'Mean optional-category rate'],
            ['Reject all responses', Math.round(188 * scale), 'Initial Reject All decisions in this period'],
          ].map(([l, v, s]) => (
            <div key={l as string} className="p-4">
              <div className="text-xs text-head">{l}</div>
              <div className="my-2 text-xl font-semibold text-head">{v}</div>
              <div className="text-[11px] text-muted">{s}</div>
            </div>
          ))}
        </div>
        <Card className="mt-6 p-5">
          <div className="mb-3 text-[13px] font-semibold text-head">Consent responses</div>
          <div className="mb-4 flex flex-wrap gap-x-4 gap-y-1">
            {CONSENT_SERIES.map((s) => (
              <span key={s.key} className="flex items-center gap-1.5 text-[11px] text-ink">
                <span className="h-2 w-2 rounded-sm" style={{ background: s.color }} /> {s.key}
              </span>
            ))}
          </div>
          <ConsentChart days={Number(range)} />
        </Card>
      </Card>
    </PageBody>
  );
}

/* ---------------- Scans ---------------- */
export function CookieScans() {
  usePage('Scans', 'Discover cookies and trackers');
  const domain = useDomain();
  const [scans, setScans] = useState(SCANS);
  const [running, setRunning] = useState(false);
  const start = () => {
    setRunning(true);
    setTimeout(() => {
      setRunning(false);
      setScans([{ id: `s${Date.now()}`, domain, startedAt: new Date().toISOString(), pages: 37, found: 7, newItems: 0, status: 'Completed' }, ...scans]);
      toast.success('Scan complete', `${domain}: 7 cookies found, nothing new. (Mock)`);
    }, 2500);
  };
  return (
    <PageBody>
      <Heading title="Scans" sub="Crawl a domain to discover cookies, storage and pixels." actions={<Button variant="cookie" onClick={start} disabled={running}>{running ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />} {running ? 'Scanning...' : 'New scan'}</Button>} />
      <div className="mb-6 grid grid-cols-3 gap-3">
        {[['Last scan', fmtDate(scans[0]!.startedAt)], ['Items found', scans[0]!.found], ['New since last scan', scans[0]!.newItems]].map(([l, v]) => (
          <Card key={l as string} className="p-4">
            <div className="text-[11px] text-muted">{l}</div>
            <div className="mt-1 text-lg font-semibold text-head">{v}</div>
          </Card>
        ))}
      </div>
      <Table head={['Domain', 'Started', 'Pages', 'Found', 'New', 'Status']}>
        {scans.map((s) => (
          <tr key={s.id}>
            <td className="font-medium text-head">{s.domain}</td>
            <td>{fmtDate(s.startedAt)}</td>
            <td>{s.pages}</td>
            <td>{s.found}</td>
            <td>{s.newItems}</td>
            <td>
              <Pill tone={s.status === 'Completed' ? 'green' : 'red'}>{s.status}</Pill>
            </td>
          </tr>
        ))}
      </Table>
    </PageBody>
  );
}

/* ---------------- Inventory ---------------- */
export function CookieInventory() {
  usePage('Inventory', 'Cookies & providers');
  const [tab, setTab] = useState<'cookies' | 'other' | 'providers' | 'categories'>('cookies');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [rows, setRows] = useState(COOKIES);
  const [adding, setAdding] = useState(false);
  const cats = ['Strictly necessary', 'Functional', 'Analytics', 'Marketing'] as const;
  const shown = rows.filter((c) => (tab === 'cookies' ? c.type === 'Cookie' : c.type !== 'Cookie') && c.name.toLowerCase().includes(q.toLowerCase()) && (!cat || c.category === cat));
  return (
    <PageBody wide>
      <Heading
        title="Cookies & providers"
        actions={
          <>
            <Button variant="outline" onClick={() => toast.success('Draft saved')}>
              <Save size={13} /> Save Draft
            </Button>
            <Button
              variant="cookie"
              onClick={() => setAdding(true)}
            >
              <Plus size={13} /> Add Cookie
            </Button>
          </>
        }
      />
      <Tabs value={tab} onChange={setTab} tabs={[{ key: 'cookies', label: 'Cookies' }, { key: 'other', label: 'Other Tracking Technologies' }, { key: 'providers', label: 'Providers' }, { key: 'categories', label: 'Categories' }]} />
      <div className="mt-5">
        {(tab === 'cookies' || tab === 'other') && (
          <>
            <div className="mb-3 flex gap-2">
              <SearchInput placeholder="Search by name..." value={q} onChange={(e) => setQ(e.target.value)} className="w-64" />
              <FilterSelect label="Category" options={cats} value={cat} onChange={setCat} />
            </div>
            <Table head={['Name', 'Type', 'Provider', 'Category', 'Duration', 'Purpose', 'Review', 'Actions']}>
              {shown.map((c) => (
                <tr key={c.id}>
                  <td className="font-mono text-[11px] text-head">{c.name}</td>
                  <td>{c.type}</td>
                  <td>{c.provider}</td>
                  <td>{c.category}</td>
                  <td>{c.duration}</td>
                  <td className="text-muted">{c.purpose}</td>
                  <td>
                    <Pill tone={c.review === 'Reviewed' ? 'green' : 'amber'}>{c.review}</Pill>
                  </td>
                  <td>
                    <Button size="sm" variant="outline" onClick={() => setRows(rows.map((r) => (r.id === c.id ? { ...r, review: 'Reviewed' } : r)))} disabled={c.review === 'Reviewed'}>
                      Mark reviewed
                    </Button>
                  </td>
                </tr>
              ))}
              {!shown.length && <EmptyRow cols={8}>Nothing found.</EmptyRow>}
            </Table>
          </>
        )}
        {tab === 'providers' && (
          <Table head={['Provider', 'Items', 'Country']}>
            {PROVIDERS.map((p) => (
              <tr key={p.name}>
                <td className="font-medium text-head">{p.name}</td>
                <td>{p.cookies}</td>
                <td>{p.country}</td>
              </tr>
            ))}
          </Table>
        )}
        {tab === 'categories' && (
          <Table head={['Category', 'Items', 'Consent required']}>
            {cats.map((c) => (
              <tr key={c}>
                <td className="font-medium text-head">{c}</td>
                <td>{rows.filter((r) => r.category === c).length}</td>
                <td>{c === 'Strictly necessary' ? 'No' : 'Yes'}</td>
              </tr>
            ))}
          </Table>
        )}
      </div>
      <FormModal
        open={adding}
        title="Add Cookie"
        submitLabel="Add Cookie"
        fields={[
          { key: 'name', label: 'Name', required: true, placeholder: 'e.g. _session' },
          { key: 'type', label: 'Type', options: ['Cookie', 'Local storage', 'Pixel'] },
          { key: 'provider', label: 'Provider', required: true, placeholder: 'First party' },
          { key: 'category', label: 'Category', required: true, options: cats },
          { key: 'duration', label: 'Duration', placeholder: 'Session, 30 days, 13 months...' },
          { key: 'purpose', label: 'Purpose', textarea: true, required: true },
        ]}
        validate={(v) => (rows.some((c) => c.name === v.name) ? { name: 'A cookie with that name already exists.' } : ({} as Record<string, string>))}
        onClose={() => setAdding(false)}
        onSubmit={(v) => {
          setRows([...rows, { id: `ck${Date.now()}`, name: v.name!, type: v.type as CookieRow['type'], provider: v.provider!, category: v.category as CookieRow['category'], duration: v.duration || 'Session', purpose: v.purpose!, review: 'Needs review' }]);
          if (v.type !== 'Cookie') setTab('other');
          setAdding(false);
          toast.success('Cookie added', `${v.name} needs review before publishing.`);
        }}
      />
    </PageBody>
  );
}

/* ---------------- Consent testing ---------------- */
export function CookieTesting() {
  usePage('Consent testing', 'Consent validation');
  const domain = useDomain();
  const [runs, setRuns] = useState(TEST_RUNS);
  const [running, setRunning] = useState(false);
  return (
    <PageBody>
      <Heading
        title="Consent Validation"
        sub="Check that the banner actually blocks trackers until consent is given."
        actions={
          <Button
            variant="cookie"
            disabled={running}
            onClick={() => {
              setRunning(true);
              setTimeout(() => {
                setRunning(false);
                setRuns([{ id: `t${Date.now()}`, name: 'Reject all blocks marketing', domain, at: new Date().toISOString(), result: 'Passed' }, ...runs]);
              }, 2000);
            }}
          >
            {running ? <Loader2 size={13} className="animate-spin" /> : <ShieldCheck size={13} />} {running ? 'Running...' : 'New test'}
          </Button>
        }
      />
      <Table head={['Test', 'Domain', 'Run at', 'Result']}>
        {runs.map((t) => (
          <tr key={t.id}>
            <td className="font-medium text-head">{t.name}</td>
            <td>{t.domain}</td>
            <td>{fmtDate(t.at)}</td>
            <td>
              <Pill tone={t.result === 'Passed' ? 'green' : 'red'}>{t.result}</Pill>
            </td>
          </tr>
        ))}
      </Table>
    </PageBody>
  );
}

/* ---------------- Banner design ---------------- */
interface BannerDraft {
  title: string;
  message: string;
  layout: 'box' | 'bar';
  color: string;
  accept: string;
  reject: string;
  prefs: string;
}

const BANNER_STEPS = ['Content', 'Layout', 'Buttons', 'Review'] as const;

function BannerPreview({ d }: { d: BannerDraft }) {
  return (
    <div className={clsx('absolute border border-hair bg-card p-4 shadow-lg', d.layout === 'box' ? 'bottom-4 left-4 w-80 rounded-md' : 'right-0 bottom-0 left-0')}>
      <div className="text-[13px] font-semibold text-head">{d.title}</div>
      <p className="mt-1 text-[11px] text-muted">{d.message}</p>
      <div className="mt-3 flex gap-2">
        <button className="rounded-sm px-3 py-1.5 text-[11px] font-semibold text-white" style={{ background: d.color }}>
          {d.accept}
        </button>
        <button className="rounded-sm border px-3 py-1.5 text-[11px] font-semibold" style={{ borderColor: d.color, color: d.color }}>
          {d.reject}
        </button>
        <button className="px-2 text-[11px] text-muted underline">{d.prefs}</button>
      </div>
    </div>
  );
}

function BannerStepper({ open, initial, onClose, onSave }: { open: boolean; initial: BannerDraft; onClose: () => void; onSave: (d: BannerDraft) => void }) {
  const [step, setStep] = useState(0);
  const [d, setD] = useState(initial);
  useEffect(() => {
    if (open) {
      setStep(0);
      setD(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const set = <K extends keyof BannerDraft>(k: K, v: BannerDraft[K]) => setD({ ...d, [k]: v });
  const stepValid = step !== 0 || Boolean(d.title.trim() && d.message.trim());
  const last = step === BANNER_STEPS.length - 1;
  return (
    <Modal
      open={open}
      title="Edit draft"
      onClose={onClose}
      width={620}
      footer={
        <>
          <Button variant="outline" onClick={step === 0 ? onClose : () => setStep(step - 1)}>
            {step === 0 ? 'Cancel' : 'Back'}
          </Button>
          <Button variant="cookie" disabled={!stepValid} onClick={() => (last ? onSave(d) : setStep(step + 1))}>
            {last ? 'Save draft' : 'Next'}
          </Button>
        </>
      }
    >
      <ol className="mb-2 flex items-center gap-2" aria-label="Steps">
        {BANNER_STEPS.map((name, i) => (
          <li key={name} className="flex flex-1 items-center gap-2">
            <span className={clsx('grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-bold', i < step ? 'bg-ok text-white' : i === step ? 'bg-cookie text-white' : 'bg-soft text-muted')}>{i < step ? '✓' : i + 1}</span>
            <span className={clsx('text-[11px]', i === step ? 'font-semibold text-head' : 'text-muted')} aria-current={i === step ? 'step' : undefined}>
              {name}
            </span>
            {i < BANNER_STEPS.length - 1 && <span className="h-px flex-1 bg-hair" />}
          </li>
        ))}
      </ol>
      {step === 0 && (
        <>
          <Field label="Title">
            <Input value={d.title} onChange={(e) => set('title', e.target.value)} />
          </Field>
          <Field label="Message">
            <Textarea value={d.message} onChange={(e) => set('message', e.target.value)} />
          </Field>
          {!stepValid && <p className="text-[11px] text-danger">Title and message are required.</p>}
        </>
      )}
      {step === 1 && (
        <>
          <Field label="Layout">
            <Segmented accent="cookie" value={d.layout} onChange={(v) => set('layout', v)} options={[{ key: 'box', label: 'Box' }, { key: 'bar', label: 'Bar' }]} />
          </Field>
          <Field label="Accent colour">
            <input type="color" value={d.color} onChange={(e) => set('color', e.target.value)} className="block h-8 w-full rounded-sm border border-line" />
          </Field>
        </>
      )}
      {step === 2 && (
        <>
          <Field label="Accept button">
            <Input value={d.accept} onChange={(e) => set('accept', e.target.value)} />
          </Field>
          <Field label="Reject button">
            <Input value={d.reject} onChange={(e) => set('reject', e.target.value)} />
          </Field>
          <Field label="Preferences link">
            <Input value={d.prefs} onChange={(e) => set('prefs', e.target.value)} />
          </Field>
        </>
      )}
      {step === 3 && (
        <div className="relative h-56 overflow-hidden rounded-sm border border-hair bg-soft">
          <BannerPreview d={d} />
        </div>
      )}
    </Modal>
  );
}

export function CookieBanner() {
  usePage('Banner Design', 'Consent banner experience');
  const [draft, setDraft] = useState<BannerDraft>({
    title: 'We value your privacy',
    message: 'We use cookies to run this site and, with your consent, to measure and improve it.',
    layout: 'box',
    color: '#F28C28',
    accept: 'Accept all',
    reject: 'Reject all',
    prefs: 'Preferences',
  });
  const [editing, setEditing] = useState(false);
  return (
    <PageBody>
      <Heading
        title="Banner Design"
        actions={
          <>
            <Button variant="outline" onClick={() => toast.info('Templates', 'Template gallery is not part of the prototype.')}>
              Start from template
            </Button>
            <Button variant="outline" onClick={() => toast.info('Releases', 'See Delivery > Releases.')}>
              <History size={13} /> View releases
            </Button>
          </>
        }
      />
      <div className="grid gap-4 md:grid-cols-[280px_1fr]">
        <Card className="space-y-3 p-4">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-head">Draft v3</span>
            <Pill tone="grey">Draft</Pill>
          </div>
          <dl className="space-y-1.5 text-[11px]">
            <div className="flex justify-between">
              <dt className="text-muted">Layout</dt>
              <dd className="text-head capitalize">{draft.layout}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">
                <Palette size={11} className="mr-1 inline" />
                Accent
              </dt>
              <dd className="flex items-center gap-1 text-head">
                <span className="h-3 w-3 rounded-sm" style={{ background: draft.color }} /> {draft.color}
              </dd>
            </div>
          </dl>
          <Button variant="cookie" className="w-full" onClick={() => setEditing(true)}>
            Edit draft
          </Button>
        </Card>
        <Card className="relative min-h-[360px] overflow-hidden bg-soft">
          <div className="p-6 text-[11px] text-muted">Preview · {draft.layout === 'box' ? 'bottom-left box' : 'bottom bar'}</div>
          <BannerPreview d={draft} />
        </Card>
      </div>
      <BannerStepper
        open={editing}
        initial={draft}
        onClose={() => setEditing(false)}
        onSave={(d) => {
          setDraft(d);
          setEditing(false);
          toast.success('Draft saved', 'Submit it from Delivery > Releases when ready.');
        }}
      />
    </PageBody>
  );
}

/* ---------------- Cookie policy ---------------- */
export function CookiePolicy() {
  usePage('Cookie Policy', 'Policy text shown to visitors');
  const [lang, setLang] = useState('en');
  const [mode, setMode] = useState<'dutro' | 'own'>('dutro');
  return (
    <PageBody>
      <Heading
        title="Cookie Policy"
        actions={
          <Button variant="indigo" disabled title="AI translation is not part of the prototype">
            <Sparkles size={13} /> Translate with AI
          </Button>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Segmented accent="cookie" value={mode} onChange={setMode} options={[{ key: 'dutro', label: 'Generated policy' }, { key: 'own', label: 'My own policy' }]} />
        <div className="flex flex-wrap items-center gap-1">
          <Languages size={14} className="mr-1 text-muted" />
          {POLICY_LANGUAGES.map((l) => (
            <button key={l} onClick={() => setLang(l)} className={clsx('rounded-sm px-2 py-1 font-mono text-[11px]', lang === l ? 'bg-cookie text-white' : 'text-muted hover:bg-soft')}>
              {l}
            </button>
          ))}
        </div>
      </div>
      {mode === 'dutro' ? (
        <div className="grid gap-4 md:grid-cols-[260px_1fr]">
          <Card className="space-y-3 p-4">
            <div className="text-[13px] font-semibold text-head">Editor</div>
            <label className="block text-[11px] text-head">
              Heading colour
              <input type="color" defaultValue="#232323" className="mt-1 block h-7 w-full" />
            </label>
            <label className="block text-[11px] text-head">
              Table header label
              <Input defaultValue="Cookie" className="mt-1" />
            </label>
            <Button variant="cookie" className="w-full" onClick={() => toast.success('Policy saved', `Language: ${lang}`)}>
              Save
            </Button>
          </Card>
          <Card className="p-6">
            <h3 className="text-base font-semibold text-head">Cookie Policy ({lang})</h3>
            <p className="mt-2 text-xs text-muted">Placeholder policy text. This section lists the cookies used on the site, grouped by category, generated from the inventory.</p>
            <div className="mt-4">
              <Table head={['Cookie', 'Provider', 'Category', 'Duration']}>
                {COOKIES.slice(0, 5).map((c) => (
                  <tr key={c.id}>
                    <td className="font-mono text-[11px]">{c.name}</td>
                    <td>{c.provider}</td>
                    <td>{c.category}</td>
                    <td>{c.duration}</td>
                  </tr>
                ))}
              </Table>
            </div>
          </Card>
        </div>
      ) : (
        <Card className="p-6">
          <label className="block text-xs font-semibold text-head">
            Policy URL
            <Input placeholder="https://www.testcorp.example/cookie-policy" className="mt-1" />
          </label>
        </Card>
      )}
    </PageBody>
  );
}

/* ---------------- Consent ledger ---------------- */
export function CookieLedger() {
  usePage('Consent Ledger', 'Evidence of every consent decision');
  const [type, setType] = useState('');
  const [decision, setDecision] = useState('');
  const [dom, setDom] = useState('');
  const rows = LEDGER.filter((l) => (!type || l.eventType === type) && (!decision || l.decision === decision) && (!dom || l.domain === dom));
  return (
    <PageBody wide>
      <Heading
        title="Consent Ledger"
        actions={
          <>
            <Button variant="outline" onClick={() => toast.success('CSV export ready', 'Prototype: no file.')}>
              <Download size={13} /> CSV
            </Button>
            <Button variant="outline" onClick={() => toast.success('JSON export ready', 'Prototype: no file.')}>
              <Download size={13} /> JSON
            </Button>
          </>
        }
      />
      <div className="mb-3 flex flex-wrap gap-2">
        <FilterSelect label="Event type" options={['Initial decision', 'Update', 'Withdrawal', 'Expiry']} value={type} onChange={setType} />
        <FilterSelect label="Decision" options={['Accept all', 'Reject all', 'Custom']} value={decision} onChange={setDecision} />
        <FilterSelect label="Domain" options={COOKIE_DOMAINS} value={dom} onChange={setDom} />
        <Input type="date" className="w-40" />
      </div>
      <Table head={['Receipt', 'Event type', 'Decision', 'Domain', 'Date']}>
        {rows.map((l) => (
          <tr key={l.id}>
            <td className="font-mono text-[11px] text-muted">{l.id}</td>
            <td>{l.eventType}</td>
            <td>
              <Pill tone={l.decision === 'Accept all' ? 'green' : l.decision === 'Reject all' ? 'red' : 'blue'}>{l.decision}</Pill>
            </td>
            <td>{l.domain}</td>
            <td>{new Date(l.at).toLocaleString('en-GB')}</td>
          </tr>
        ))}
        {!rows.length && <EmptyRow cols={5}>No consent events match.</EmptyRow>}
      </Table>
    </PageBody>
  );
}

/* ---------------- Integrations ---------------- */
export function CookieIntegrations() {
  usePage('Integrations', 'Install and connect the banner');
  const domain = useDomain();
  const [gcm, setGcm] = useState(true);
  const [gtm, setGtm] = useState(false);
  const snippet = `<script src="https://cdn.example/consent-loader.js" data-domain="${domain}" data-key="DEMO-KEY-0000"></script>`;
  return (
    <PageBody>
      <Heading title="Integrations" />
      <Card className="p-5">
        <div className="mb-1 text-[13px] font-semibold text-head">Install loader snippet</div>
        <p className="mb-3 text-xs text-muted">Paste this as the first script in the &lt;head&gt; of every page. Placeholder key shown.</p>
        <div className="flex items-start gap-2 rounded-sm bg-[#1c1c1e] p-3 font-mono text-[11px] text-green-300">
          <code className="flex-1 break-all">{snippet}</code>
          <button
            aria-label="Copy"
            className="text-white/60 hover:text-white"
            onClick={() => {
              navigator.clipboard?.writeText(snippet);
              toast.success('Snippet copied');
            }}
          >
            <Copy size={14} />
          </button>
        </div>
      </Card>
      {[
        ['Google Consent Mode v2', 'Send consent state to Google tags.', gcm, setGcm],
        ['Google Tag Manager', 'Expose consent events to the dataLayer.', gtm, setGtm],
      ].map(([t, d, on, set]) => (
        <Card key={t as string} className="mt-3 flex items-center justify-between p-5">
          <div>
            <div className="text-[13px] font-semibold text-head">{t as string}</div>
            <div className="text-xs text-muted">{d as string}</div>
          </div>
          <button onClick={() => (set as (v: boolean) => void)(!on)} className={clsx('relative h-5 w-9 rounded-full transition-colors', on ? 'bg-cookie' : 'bg-line')} aria-label={`Toggle ${t}`}>
            <span className={clsx('absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all', on ? 'left-[18px]' : 'left-0.5')} />
          </button>
        </Card>
      ))}
    </PageBody>
  );
}

/* ---------------- Releases ---------------- */
export function CookieReleases() {
  usePage('Releases', 'Review and publish banner versions');
  const [rows, setRows] = useState(RELEASES);
  const next = (status: string) => (status === 'Draft' ? 'In Review' : status === 'In Review' ? 'Approved' : status === 'Approved' ? 'Published' : status);
  const action = (status: string) => (status === 'Draft' ? 'Submit review' : status === 'In Review' ? 'Approve' : status === 'Approved' ? 'Publish' : null);
  return (
    <PageBody>
      <Heading title="Releases" sub="Draft → In Review → Approved → Published" />
      <Table head={['Version', 'Status', 'Author', 'Updated', '']}>
        {rows.map((r) => (
          <tr key={r.version}>
            <td className="font-mono font-semibold text-head">{r.version}</td>
            <td>
              <Pill tone={r.status === 'Published' ? 'green' : r.status === 'Archived' ? 'grey' : r.status === 'Draft' ? 'grey' : 'orange'}>{r.status}</Pill>
            </td>
            <td>{r.author}</td>
            <td>{fmtDate(r.at)}</td>
            <td className="text-right">
              {action(r.status) && (
                <Button
                  size="sm"
                  variant="cookie"
                  onClick={() => {
                    const n = next(r.status);
                    setRows(rows.map((x) => (x.version === r.version ? { ...x, status: n, at: new Date().toISOString() } : n === 'Published' && x.status === 'Published' ? { ...x, status: 'Archived' } : x)));
                    toast.success(`${r.version} ${n.toLowerCase()}`);
                  }}
                >
                  {action(r.status)}
                </Button>
              )}
            </td>
          </tr>
        ))}
      </Table>
    </PageBody>
  );
}

/* ---------------- Domain settings ---------------- */
export function CookieDomains() {
  usePage('Domain Settings', 'Domains served by this workspace');
  const [rows, setRows] = useState(DOMAINS);
  const [adding, setAdding] = useState(false);
  const [domain, setDomain] = useState('');
  const [env, setEnv] = useState('Production');
  const [error, setError] = useState('');
  const add = () => {
    const d = domain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d)) return setError('Enter a domain like www.example.com');
    if (rows.some((r) => r.domain === d)) return setError('That domain is already added.');
    setRows([...rows, { domain: d, verification: 'Pending', environment: env, banner: 'Not published', updatedAt: new Date().toISOString() }]);
    setAdding(false);
    setDomain('');
    toast.success('Domain added', `Verify ${d} to publish the banner there.`);
  };
  return (
    <PageBody wide>
      <Heading
        title="Domain Settings"
        actions={
          <Button
            variant="cookie"
            disabled={adding}
            onClick={() => {
              setAdding(true);
              setError('');
            }}
          >
            <Plus size={13} /> Add Domain
          </Button>
        }
      />
      {adding && (
        <Card className="mb-3 flex flex-wrap items-start gap-2 p-3">
          <div className="min-w-[260px] flex-1">
            <Input
              autoFocus
              aria-label="Domain"
              placeholder="www.example.com"
              value={domain}
              onChange={(e) => {
                setDomain(e.target.value);
                setError('');
              }}
              onKeyDown={(e) => e.key === 'Enter' && add()}
            />
            {error && <p className="mt-1 text-[11px] text-danger">{error}</p>}
          </div>
          <select aria-label="Environment" value={env} onChange={(e) => setEnv(e.target.value)} className="h-9 rounded-sm border-[1.5px] border-line bg-card px-2 text-xs text-head">
            <option>Production</option>
            <option>Staging</option>
          </select>
          <Button variant="outline" className="h-9" onClick={() => setAdding(false)}>
            Cancel
          </Button>
          <Button variant="cookie" className="h-9" onClick={add}>
            Add
          </Button>
        </Card>
      )}
<Table head={['Domain', 'Verification', 'Environment', 'Banner', 'Last updated', 'Actions']}>
        {rows.map((d) => (
          <tr key={d.domain}>
            <td className="font-medium text-head">
              <Globe2 size={13} className="mr-1.5 inline text-muted" />
              {d.domain}
            </td>
            <td>
              <Pill tone={d.verification === 'Verified' ? 'green' : 'amber'}>{d.verification}</Pill>
            </td>
            <td>{d.environment}</td>
            <td>{d.banner}</td>
            <td>{fmtDate(d.updatedAt)}</td>
            <td>
              <div className="flex gap-1.5">
                <Button size="sm" variant="outline" disabled={d.verification === 'Verified'} onClick={() => setRows(rows.map((x) => (x.domain === d.domain ? { ...x, verification: 'Verified' } : x)))}>
                  Verify
                </Button>
                <Button size="sm" variant="outline" onClick={() => toast.info('Configuration', `${d.domain} settings are not part of the prototype.`)}>
                  <Settings2 size={12} /> Open configuration
                </Button>
              </div>
            </td>
          </tr>
        ))}
      </Table>
    </PageBody>
  );
}
