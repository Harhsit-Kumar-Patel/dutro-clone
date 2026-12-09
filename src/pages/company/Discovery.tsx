import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import clsx from 'clsx';
import { ArrowLeft, Info, Network, Pencil, Plus, Trash2 } from 'lucide-react';
import { Banner, Bar, Button, Card, Count, EmptyRow, EmptyState, Field, FilterSelect, IconButton, Input, KpiStrip, Menu, Modal, PageBody, Pill, SearchInput, Select, Table, Tabs, Textarea } from '../../components/ui';
import { useApp } from '../../store/app';
import { usePage } from '../../store/ui';
import { toast } from '../../toast/toast';
import { DEPARTMENTS, deptById } from '../../mock/companies';
import { CONTROLS, CONTROL_STATUSES, FRAMEWORKS, statusColor } from '../../mock/controls';
import { QUESTIONS, QUESTION_BANK, type BusinessProcess } from '../../mock/records';
import { fmtDate } from '../../lib/util';

type Tab = 'overview' | 'controls' | 'processes' | 'lineage' | 'dfd';

interface QItem {
  id: string;
  text: string;
  custom?: boolean;
  answers: string[];
}

const freshQuestions = (): QItem[] => QUESTIONS.map((text, i) => ({ id: `q${i}`, text, answers: [''] }));

function QuestionBankModal({ open, existing, onClose, onAdd }: { open: boolean; existing: string[]; onClose: () => void; onAdd: (qs: string[]) => void }) {
  const cats = Object.keys(QUESTION_BANK);
  const [cat, setCat] = useState(cats[0]!);
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  useEffect(() => {
    if (open) {
      setPicked([]);
      setQ('');
      setCat(cats[0]!);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const list = QUESTION_BANK[cat]!.filter((x) => x.toLowerCase().includes(q.toLowerCase()));
  const toggle = (x: string) => setPicked(picked.includes(x) ? picked.filter((p) => p !== x) : [...picked, x]);
  return (
    <Modal
      open={open}
      title="Add from Question Bank"
      onClose={onClose}
      width={680}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={!picked.length} onClick={() => onAdd(picked)}>
            Add Selected ({picked.length})
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-[180px_1fr] gap-4">
        <nav className="space-y-0.5" aria-label="Question categories">
          {cats.map((c) => {
            const n = QUESTION_BANK[c]!.filter((x) => picked.includes(x)).length;
            return (
              <button key={c} onClick={() => setCat(c)} className={clsx('flex w-full items-center justify-between rounded-sm px-2.5 py-2 text-left text-xs', cat === c ? 'bg-primary-soft font-medium text-primary' : 'text-head hover:bg-soft')}>
                {c}
                {n > 0 && <span className="rounded-full bg-primary px-1.5 text-[10px] text-white">{n}</span>}
              </button>
            );
          })}
        </nav>
        <div>
          <SearchInput placeholder={`Search ${cat.toLowerCase()} questions...`} value={q} onChange={(e) => setQ(e.target.value)} className="mb-2" />
          <div className="divide-y divide-hair rounded-sm border border-hair">
            {list.map((x) => {
              const already = existing.includes(x);
              return (
                <label key={x} className={clsx('flex items-start gap-2.5 px-3 py-2.5 text-xs', already ? 'opacity-50' : 'cursor-pointer hover:bg-soft/50')}>
                  <input type="checkbox" className="mt-0.5 accent-primary" disabled={already} checked={already || picked.includes(x)} onChange={() => toggle(x)} />
                  <span className="text-head">
                    {x}
                    {already && <span className="ml-1 text-muted">(already added)</span>}
                  </span>
                </label>
              );
            })}
            {!list.length && <div className="py-6 text-center text-xs text-muted">No questions match.</div>}
          </div>
        </div>
      </div>
    </Modal>
  );
}

function Questionnaire({ deptId }: { deptId: string }) {
  const dept = deptById(deptId)!;
  const [items, setItems] = useState<QItem[]>(freshQuestions);
  const [customOpen, setCustomOpen] = useState(false);
  const [customText, setCustomText] = useState('');
  const [bankOpen, setBankOpen] = useState(false);
  useEffect(() => {
    setItems(freshQuestions());
    setCustomOpen(false);
  }, [deptId]);
  const total = items.length;
  const answered = items.filter((it) => it.answers.some((x) => x.trim())).length;
  const update = (id: string, fn: (answers: string[]) => string[]) => setItems(items.map((it) => (it.id === id ? { ...it, answers: fn(it.answers) } : it)));
  const addQuestions = (texts: string[], custom: boolean) => setItems([...items, ...texts.map((text) => ({ id: `q-${Math.random().toString(36).slice(2, 8)}`, text, custom, answers: [''] }))]);

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-semibold text-head">Privacy Questionnaire - {dept.name}</h3>
          <p className="mt-0.5 text-xs text-muted">
            Department Type: {dept.type} · {answered} / {total} questions answered
          </p>
        </div>
        <div className="flex gap-2">
          <Menu label="Export Overview" align="right" items={[{ label: 'Export as PDF', onClick: () => toast.success('Export started', 'Prototype: no file.') }, { label: 'Export as Word', onClick: () => toast.success('Export started', 'Prototype: no file.') }]} />
          <Menu
            label="Actions"
            align="right"
            items={[
              { label: 'Add Custom Question', onClick: () => { setCustomText(''); setCustomOpen(true); } },
              { label: 'Add from Question Bank', onClick: () => setBankOpen(true) },
              { label: 'Save', onClick: () => toast.success('Questionnaire saved') },
              { label: 'Clear all answers', onClick: () => setItems(items.map((it) => ({ ...it, answers: [''] }))), danger: true },
            ]}
          />
        </div>
      </div>
      <Bar value={total ? (answered / total) * 100 : 0} className="mt-4" />
      <div className="mt-1 text-right text-[11px] text-muted">{total ? Math.round((answered / total) * 100) : 0}%</div>

      {customOpen && (
        <div className="mt-4 rounded-sm border border-primary/40 bg-primary-soft/40 p-3">
          <label className="mb-1.5 block text-[11px] font-semibold text-head" htmlFor="custom-question">
            Custom question
          </label>
          <Textarea id="custom-question" autoFocus placeholder="Type the question you want this department to answer..." value={customText} onChange={(e) => setCustomText(e.target.value)} />
          <div className="mt-2 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCustomOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!customText.trim()}
              onClick={() => {
                addQuestions([customText.trim()], true);
                setCustomOpen(false);
                toast.success('Question added');
              }}
            >
              Add Question
            </Button>
          </div>
        </div>
      )}

      <ol className="mt-4 space-y-5">
        {items.map((it, qi) => (
          <li key={it.id}>
            <div className="mb-2 flex items-start gap-2 text-xs font-medium text-head">
              <span className="text-muted">{qi + 1}.</span>
              <span className="flex-1">
                {it.text}
                {it.custom && <Pill className="ml-2">Custom</Pill>}
              </span>
              {it.custom ? (
                <IconButton aria-label="Remove question" className="-mt-1 hover:text-danger" onClick={() => setItems(items.filter((x) => x.id !== it.id))}>
                  <Trash2 size={13} />
                </IconButton>
              ) : (
                <span title="Answer in your own words. Add one entry per item.">
                  <Info size={13} className="text-muted" />
                </span>
              )}
            </div>
            {it.answers.map((a, ai) => (
              <div key={ai} className="mb-2 flex gap-2 pl-4">
                <Textarea placeholder="Enter your response..." value={a} onChange={(e) => update(it.id, (ans) => ans.map((x, j) => (j === ai ? e.target.value : x)))} className="min-h-[56px]" />
                <div className="flex flex-col gap-1">
                  <IconButton aria-label="Add entry" onClick={() => update(it.id, (ans) => [...ans, ''])}>
                    <Plus size={14} />
                  </IconButton>
                  <IconButton aria-label="Remove entry" className="hover:text-danger" onClick={() => update(it.id, (ans) => (ans.length > 1 ? ans.filter((_, j) => j !== ai) : ['']))}>
                    <Trash2 size={14} />
                  </IconButton>
                </div>
              </div>
            ))}
          </li>
        ))}
      </ol>
      <QuestionBankModal
        open={bankOpen}
        existing={items.map((it) => it.text)}
        onClose={() => setBankOpen(false)}
        onAdd={(qs) => {
          addQuestions(qs, false);
          setBankOpen(false);
          toast.success(`${qs.length} question${qs.length === 1 ? '' : 's'} added`);
        }}
      />
    </div>
  );
}

function ControlsTab({ deptId }: { deptId: string }) {
  const dept = deptById(deptId)!;
  const [status, setStatus] = useState('');
  const [reg, setReg] = useState('');
  const tagged = CONTROLS.filter((c) => c.departments.includes(deptId));
  const rows = tagged.filter((c) => (!status || c.status === status) && (!reg || c.framework === reg));
  return (
    <div className="mt-6">
      <p className="mb-4 text-xs text-muted">
        {tagged.length} controls tagged to {dept.name}
      </p>
      <KpiStrip items={CONTROL_STATUSES.map((s) => ({ label: s, value: tagged.filter((c) => c.status === s).length, tone: s === 'Compliant' ? 'ok' : s === 'Partially Compliant' ? 'warn' : s === 'Non-Compliant' ? 'danger' : undefined }))} />
      <div className="mt-5 mb-3 flex gap-2">
        <FilterSelect label="Status" options={CONTROL_STATUSES} value={status} onChange={setStatus} />
        <FilterSelect label="Regulation" options={FRAMEWORKS} value={reg} onChange={setReg} />
      </div>
      {tagged.length ? (
        <Table head={['Control ID', 'Title', 'Framework', 'Status']}>
          {rows.map((c) => (
            <tr key={c.category + c.id}>
              <td className="font-mono text-[11px] text-muted">{c.id}</td>
              <td className="text-head">{c.title}</td>
              <td>{c.framework}</td>
              <td className={clsx('font-medium', statusColor[c.status])}>{c.status}</td>
            </tr>
          ))}
          {!rows.length && <EmptyRow cols={4}>No controls match these filters.</EmptyRow>}
        </Table>
      ) : (
        <EmptyState title={`No controls are tagged to ${dept.name}`} body="Tag controls via Edit Controls in the Framework Library." />
      )}
    </div>
  );
}

function ProcessesTab({ deptId }: { deptId: string }) {
  const { companyId } = useParams();
  const nav = useNavigate();
  const processes = useApp((st) => st.processes);
  const createProcess = useApp((st) => st.createProcess);
  const [status, setStatus] = useState('');
  const [risk, setRisk] = useState('');
  const mine = processes.filter((b) => b.department === deptId);
  const shown = mine.filter((b) => (!status || b.status === status) && (!risk || b.risk === risk));
  const open = (id: string) => nav(`/c/${companyId}/discovery/${deptId}/process/${id}`);
  return (
    <div className="mt-6">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-xs text-muted">
          {mine.length} record{mine.length === 1 ? '' : 's'} in this department
        </p>
        <Menu
          label="Actions"
          align="right"
          items={[
            { label: 'New Business Process', onClick: () => open(createProcess(deptId)) },
            { label: 'Export CSV', onClick: () => toast.success('Export started', 'Prototype: no file.') },
          ]}
        />
      </div>
      <KpiStrip
        items={[
          { label: 'Total', value: mine.length },
          { label: 'Active', value: mine.filter((b) => b.status === 'Active').length, tone: 'ok' },
          { label: 'Draft', value: mine.filter((b) => b.status === 'Draft').length },
          { label: 'Under Review', value: mine.filter((b) => b.status === 'Under Review').length, tone: 'primary' },
        ]}
      />
      <div className="mt-5 mb-3 flex items-center gap-2">
        <FilterSelect label="Status" options={['Active', 'Draft', 'Under Review']} value={status} onChange={setStatus} />
        <FilterSelect label="Risk Level" options={['Low', 'Medium', 'High']} value={risk} onChange={setRisk} />
        <Count shown={shown.length} total={mine.length} />
      </div>
      <Table head={['Name', 'Owner', 'Status', 'Risk', 'Revalidation', '']}>
        {shown.map((b) => (
          <tr key={b.id}>
            <td className="font-medium text-head">{b.name}</td>
            <td>{b.owner}</td>
            <td>
              <Pill tone={b.status === 'Active' ? 'green' : b.status === 'Draft' ? 'grey' : 'blue'}>{b.status}</Pill>
            </td>
            <td className={b.risk === 'High' ? 'text-danger' : b.risk === 'Medium' ? 'text-warn' : 'text-ok'}>{b.risk}</td>
            <td className="text-muted">{fmtDate(b.revalidation)}</td>
            <td className="text-right">
              <IconButton aria-label={`Edit ${b.name}`} onClick={() => open(b.id)}>
                <Pencil size={14} />
              </IconButton>
            </td>
          </tr>
        ))}
        {!shown.length && <EmptyRow cols={6}>No business processes yet.</EmptyRow>}
      </Table>
    </div>
  );
}

const PROCESS_FIELDS: { key: keyof BusinessProcess; label: string; options?: string[]; textarea?: boolean }[] = [
  { key: 'name', label: 'Name' },
  { key: 'owner', label: 'Owner' },
  { key: 'purpose', label: 'Purpose of processing', textarea: true },
  { key: 'legalBasis', label: 'Legal basis', options: ['', 'Consent', 'Contract', 'Legal obligation', 'Legitimate interests', 'Vital interests', 'Public task'] },
  { key: 'dataSubjects', label: 'Data subjects', textarea: true },
  { key: 'dataCategories', label: 'Personal data categories', textarea: true },
  { key: 'retention', label: 'Retention period' },
  { key: 'risk', label: 'Risk', options: ['Low', 'Medium', 'High'] },
  { key: 'revalidation', label: 'Revalidation date' },
];

/** Business process record page. Edits are saved as a Draft. */
export function ProcessRecordPage() {
  const { companyId, deptId = '', processId = '' } = useParams();
  const dept = deptById(deptId);
  const record = useApp((st) => st.processes.find((p) => p.id === processId));
  const updateProcess = useApp((st) => st.updateProcess);
  const [values, setValues] = useState<Partial<BusinessProcess>>({});
  usePage(record?.name ?? 'Business process', `Discovery · ${dept?.name ?? ''} · Business process`);
  useEffect(() => {
    if (record) setValues(record);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [processId]);
  if (!record || !dept) return <PageBody>Business process not found.</PageBody>;
  const back = `/c/${companyId}/discovery/${deptId}?tab=processes`;
  const save = (status: BusinessProcess['status']) => {
    updateProcess(record.id, { ...values, name: values.name?.trim() || 'Untitled business process', status });
    toast.success(status === 'Draft' ? 'Draft saved' : 'Submitted for review');
  };
  return (
    <PageBody>
      <Link to={back} className="inline-flex items-center gap-1 text-xs text-primary">
        <ArrowLeft size={13} /> Back to {dept.name} business processes
      </Link>
      <div className="mt-4 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold text-head">{record.name}</h2>
          <Pill tone={record.status === 'Active' ? 'green' : record.status === 'Draft' ? 'grey' : 'blue'}>
            {record.status}
          </Pill>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => save('Draft')}>
            Save draft
          </Button>
          <Button onClick={() => save('Under Review')} disabled={record.status === 'Under Review'}>
            Submit for review
          </Button>
        </div>
      </div>
      <Card className="grid gap-4 p-6 md:grid-cols-2">
        {PROCESS_FIELDS.map((f) => (
          <Field key={f.key} label={f.label}>
            {f.options ? (
              <Select value={(values[f.key] as string) ?? ''} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}>
                {f.options.map((o) => (
                  <option key={o} value={o}>
                    {o || 'Select...'}
                  </option>
                ))}
              </Select>
            ) : f.textarea ? (
              <Textarea value={(values[f.key] as string) ?? ''} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
            ) : (
              <Input type={f.key === 'revalidation' ? 'date' : 'text'} value={(values[f.key] as string) ?? ''} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
            )}
          </Field>
        ))}
      </Card>
      <p className="mt-3 text-[11px] text-muted">Saving keeps the record as a Draft until it is submitted and approved.</p>
    </PageBody>
  );
}

function LineageEmpty({ kind }: { kind: 'Element Lineage' | 'Data Flow Diagrams' }) {
  const [dept, setDept] = useState('');
  return (
    <div className="mt-6">
      <div className="mb-3 flex items-center gap-3">
        <Select value={dept} onChange={(e) => setDept(e.target.value)} className="w-52">
          <option value="">All departments</option>
          {DEPARTMENTS.map((d) => (
            <option key={d.id}>{d.name}</option>
          ))}
        </Select>
        <span className="text-xs text-muted">0 processes · Updated just now</span>
      </div>
      <Banner icon={<Info size={14} />}>
        Built from the business processes and their Personal Data Inventory.{' '}
        <button className="font-semibold underline" onClick={() => toast.info(kind, 'Each process contributes its data elements, systems and recipients.')}>
          Details
        </button>
      </Banner>
      <EmptyState className="mt-4" icon={<Network size={24} />} title="No processes with data in this scope" body="Add data elements to a business process to see its lineage here." />
    </div>
  );
}

export function DiscoveryPage() {
  const { deptId = '' } = useParams();
  const dept = deptById(deptId);
  usePage(`Discovery - ${dept?.name ?? ''}`, 'Department data inventory and privacy assessment');
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as Tab) || 'overview';
  if (!dept) return <PageBody>Department not found.</PageBody>;
  return (
    <PageBody>
      <Tabs
        value={tab}
        onChange={(k) => setParams({ tab: k })}
        tabs={[
          { key: 'overview', label: 'Department Overview' },
          { key: 'controls', label: 'Control Framework' },
          { key: 'processes', label: 'Business Process' },
          { key: 'lineage', label: 'Element Lineage' },
          { key: 'dfd', label: 'Data Flow Diagrams' },
        ]}
      />
      {tab === 'overview' && <Questionnaire deptId={deptId} />}
      {tab === 'controls' && <ControlsTab deptId={deptId} />}
      {tab === 'processes' && <ProcessesTab deptId={deptId} />}
      {tab === 'lineage' && <LineageEmpty kind="Element Lineage" />}
      {tab === 'dfd' && <LineageEmpty kind="Data Flow Diagrams" />}
    </PageBody>
  );
}

