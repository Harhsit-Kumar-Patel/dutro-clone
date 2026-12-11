import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import clsx from 'clsx';
import { ArrowLeft, Info, MessageSquare, Network, Paperclip, Pencil, Plus, Trash2 } from 'lucide-react';
import { Banner, Bar, Button, Card, Count, EmptyRow, EmptyState, Field, FilterSelect, IconButton, Input, KpiStrip, Menu, Modal, PageBody, Pill, SearchInput, Select, Table, Tabs, Textarea } from '../../components/ui';
import { useApp } from '../../store/app';
import { withApproval, diff, submitLabel } from '../../approvals/run';
import { AiMappedControls, CollectEvidenceModal, DfdPanel, EvidencePanel, PiaCard, QuestionEvidence } from './DiscoveryApprovals';
import { bankFor } from '../../mock/questionBank';
import { exportPdf, exportWord } from '../../lib/files';
import { exportRopa, ropaGapAnalysis } from '../../lib/exports';
import { useCurrentUser } from '../../store/app';
import { uid } from '../../lib/util';
import { PendingBadge } from '../../approvals/PendingBadge';
import { approvalMode } from '../../auth/permissions';
import { useAuth } from '../../auth/useAuth';
import { usePage } from '../../store/ui';
import { toast } from '../../toast/toast';
import { DEPARTMENTS, deptById } from '../../mock/companies';
import { CONTROLS, CONTROL_STATUSES, FRAMEWORKS, statusColor } from '../../mock/controls';
import { QUESTIONS, type BusinessProcess } from '../../mock/records';
import { fmtDate } from '../../lib/util';

type Tab = 'overview' | 'controls' | 'processes' | 'lineage' | 'dfd';

interface QItem {
  id: string;
  text: string;
  custom?: boolean;
  answers: string[];
}

const freshQuestions = (): QItem[] => QUESTIONS.map((text, i) => ({ id: `q${i}`, text, answers: [''] }));

/** "What are the different activities…" questions offer a list of example activities. */
const hasExamples = (text: string) => /different activities/i.test(text);

function Examples({ type }: { type: string }) {
  const [open, setOpen] = useState(false);
  const list = bankFor(type).examples;
  if (!list.length) return null;
  return (
    <div className="mt-1">
      <button type="button" className="text-[11px] font-medium text-primary hover:underline" onClick={() => setOpen(!open)}>
        {open ? 'Hide examples' : 'Show examples'}
      </button>
      {open && (
        <div className="mt-1.5 rounded-sm bg-soft px-3 py-2 text-[11px] text-head">
          <div className="mb-1 text-[10px] font-semibold tracking-wider text-muted">EXAMPLES</div>
          {list.map((x) => (
            <div key={x} className={/^[A-H]\. /.test(x) ? 'mt-1.5 font-semibold' : 'pl-3'}>
              {x}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** The live "Question Bank": All Questions plus one category per privacy domain, with evidence hints. */
function QuestionBankModal({ open, type, existing, onClose, onAdd }: { open: boolean; type: string; existing: string[]; onClose: () => void; onAdd: (qs: string[]) => void }) {
  const bank = bankFor(type);
  const ALL = 'All Questions';
  const [cat, setCat] = useState(ALL);
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  useEffect(() => {
    if (open) {
      setPicked([]);
      setQ('');
      setCat(ALL);
    }
  }, [open]);
  const total = bank.categories.reduce((n, c) => n + c.questions.length, 0);
  const cats = bank.categories.filter((c) => cat === ALL || c.name === cat);
  const toggle = (x: string) => setPicked(picked.includes(x) ? picked.filter((p) => p !== x) : [...picked, x]);
  return (
    <Modal
      open={open}
      title="Question Bank"
      onClose={onClose}
      width={820}
      footer={
        <>
          <span className="mr-auto text-xs text-muted">{picked.length ? `${picked.length} selected` : 'No questions selected'}</span>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={!picked.length} onClick={() => onAdd(picked)}>
            Add Selected ({picked.length})
          </Button>
        </>
      }
    >
      <p className="-mt-2 text-xs text-muted">Select questions to add to the questionnaire</p>
      <div className="grid grid-cols-[220px_1fr] gap-4">
        <nav className="max-h-[60vh] space-y-0.5 overflow-y-auto" aria-label="Question categories">
          {[{ name: ALL, n: total }, ...bank.categories.map((c) => ({ name: c.name, n: c.questions.length }))].map((c) => (
            <button key={c.name} onClick={() => setCat(c.name)} className={clsx('flex w-full items-center justify-between rounded-sm px-2.5 py-2 text-left text-xs', cat === c.name ? 'bg-primary-soft font-medium text-primary' : 'text-head hover:bg-soft')}>
              {c.name}
              <span className="text-[10px] text-muted">{c.n}</span>
            </button>
          ))}
        </nav>
        <div className="max-h-[60vh] overflow-y-auto">
          <SearchInput placeholder="Search questions..." value={q} onChange={(e) => setQ(e.target.value)} className="mb-2" />
          {cats.map((c) => {
            const list = c.questions.filter((x) => x.q.toLowerCase().includes(q.toLowerCase()));
            if (!list.length) return null;
            return (
              <div key={c.name} className="mb-3">
                <div className="mb-1 text-[10px] font-semibold tracking-wider text-muted uppercase">{c.name}</div>
                <div className="divide-y divide-hair rounded-sm border border-hair">
                  {list.map((x) => {
                    const already = existing.includes(x.q);
                    return (
                      <label key={x.q} className={clsx('flex items-start gap-2.5 px-3 py-2.5 text-xs', already ? 'opacity-50' : 'cursor-pointer hover:bg-soft/50')}>
                        <input type="checkbox" className="mt-0.5 accent-primary" disabled={already} checked={already || picked.includes(x.q)} onChange={() => toggle(x.q)} />
                        <span className="text-head">
                          {x.q}
                          {already && <span className="ml-1 text-muted">(already added)</span>}
                          {x.evidence && <span className="mt-1 block text-[11px] text-muted">📎 {x.evidence}</span>}
                          {hasExamples(x.q) && <Examples type={type} />}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}

/** Inline evidence box under a question (Collect Evidence). */
function QuestionEvidenceBox({ linkTo, onAdd, onClose }: { linkTo: string; onAdd: () => void; onClose: () => void }) {
  const has = useApp((s) => s.records.evidenceItems.some((e) => e.linkedTo === linkTo));
  return (
    <div className="mt-2 rounded-sm border border-dashed border-hair p-3 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div>
          {!has && <div className="font-medium text-head">No evidence added yet</div>}
          <div className="text-muted">Add a file or a link to documents, screenshots, or supporting material.</div>
        </div>
        <IconButton aria-label="Close evidence" onClick={onClose}>
          <span className="text-sm leading-none">×</span>
        </IconButton>
      </div>
      <Button size="sm" variant="outline" className="mt-2" onClick={onAdd}>
        <Plus size={12} /> Add Evidence
      </Button>
    </div>
  );
}

function Questionnaire({ deptId }: { deptId: string }) {
  const dept = deptById(deptId)!;
  const [items, setItems] = useState<QItem[]>(freshQuestions);
  const [customOpen, setCustomOpen] = useState(false);
  const [customText, setCustomText] = useState('');
  const [bankOpen, setBankOpen] = useState(false);
  const [collectFor, setCollectFor] = useState<QItem | null>(null);
  const [evidenceOpen, setEvidenceOpen] = useState<Record<string, boolean>>({});
  const navigate = useNavigate();
  const { companyId = '' } = useParams();
  const openThread = (it: QItem) => navigate(`/c/${companyId}/workspace?channel=${encodeURIComponent(dept.name)}&thread=Questionnaire&topic=${encodeURIComponent(it.text)}`);
  const custom = dept.type === 'Other';
  useEffect(() => {
    setItems(deptById(deptId)?.type === 'Other' ? [] : freshQuestions());
    setCustomOpen(false);
  }, [deptId]);
  const linkFor = (it: QItem) => `${dept.name} questionnaire: ${it.text}`;
  const total = items.length;
  const answered = items.filter((it) => it.answers.some((x) => x.trim())).length;
  const update = (id: string, fn: (answers: string[]) => string[]) => setItems(items.map((it) => (it.id === id ? { ...it, answers: fn(it.answers) } : it)));
  const addQuestions = (texts: string[], custom: boolean) => setItems([...items, ...texts.map((text) => ({ id: `q-${Math.random().toString(36).slice(2, 8)}`, text, custom, answers: [''] }))]);

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-semibold text-head">
            {custom ? 'Custom Questionnaire' : 'Privacy Questionnaire'} — {dept.name}
          </h3>
          <p className="mt-0.5 text-xs text-muted">
            Department Type: {dept.type} · {answered} / {total} questions answered
          </p>
        </div>
        <div className="flex gap-2">
          <Menu
            label="Export Overview"
            align="right"
            items={[
              {
                label: 'Export as PDF',
                onClick: () =>
                  exportPdf(`${dept.name} - Privacy Questionnaire.pdf`, `Privacy Questionnaire — ${dept.name}`, [
                    `Department type: ${dept.type} · ${answered} / ${total} questions answered`,
                    ...items.flatMap((it, i) => ['', `Q${i + 1}. ${it.text}`, `Answer: ${it.answers.filter((x) => x.trim()).join('; ') || '— not answered —'}`]),
                  ]),
              },
              {
                label: 'Export as Word',
                onClick: () =>
                  exportWord(`${dept.name} - Privacy Questionnaire.doc`, `Privacy Questionnaire — ${dept.name}`, [
                    { text: `Department type: ${dept.type} · ${answered} / ${total} questions answered` },
                    { table: [['#', 'Question', 'Answer'], ...items.map((it, i) => [i + 1, it.text, it.answers.filter((x) => x.trim()).join('; ') || '—'])] },
                  ]),
              },
            ]}
          />
          {custom ? (
            <Button onClick={() => { setCustomText(''); setCustomOpen(true); }}>
              <Plus size={13} /> Add Question
            </Button>
          ) : (
            <Menu
              label="Actions"
              align="right"
              items={[
                { label: 'Add from Question Bank', onClick: () => setBankOpen(true) },
                { label: 'Add Custom Question', onClick: () => { setCustomText(''); setCustomOpen(true); } },
              ]}
            />
          )}
        </div>
      </div>
      <Bar value={total ? (answered / total) * 100 : 0} className="mt-4" />
      <div className="mt-1 text-right text-[11px] text-muted">{total ? Math.round((answered / total) * 100) : 0}%</div>

      {customOpen && (
        <div className="mt-4 rounded-sm border border-primary/40 bg-primary-soft/40 p-3">
          <label className="mb-1.5 block text-[11px] font-semibold text-head" htmlFor="custom-question">
            Custom Question
          </label>
          <Textarea id="custom-question" autoFocus placeholder="Type your question here..." value={customText} onChange={(e) => setCustomText(e.target.value)} />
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

      {!items.length && (
        <EmptyState title="No questions yet" body={`This department uses a custom questionnaire. Click ${custom ? 'Add Question' : 'Actions › Add Custom Question'} to get started.`} />
      )}
      <ol className="mt-4 space-y-6">
        {items.map((it, qi) => {
          return (
            <li key={it.id}>
              <div className="mb-2 flex items-start gap-3 text-[13px] text-head">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-soft text-xs text-muted">{qi + 1}</span>
                <span className="flex-1 pt-1">
                  {it.text}
                  <span title="Answer in your own words. Add one entry per item." className="ml-2 inline-block align-[-2px]">
                    <Info size={14} className="text-muted" />
                  </span>
                  {it.custom && <Pill className="ml-2">Custom</Pill>}
                  {hasExamples(it.text) && <Examples type={dept.type} />}
                </span>
                <Menu
                  align="right"
                  trigger={
                    <IconButton aria-label={`Question ${qi + 1} actions`} className="border border-hair">
                      <Plus size={14} />
                    </IconButton>
                  }
                  items={[
                    { label: 'Collect Evidence', icon: <Paperclip size={13} />, onClick: () => setEvidenceOpen({ ...evidenceOpen, [it.id]: !evidenceOpen[it.id] }) },
                    { label: 'Thread', icon: <MessageSquare size={13} />, onClick: () => openThread(it) },
                  ]}
                />
                <IconButton aria-label={`Remove question ${qi + 1}`} className="hover:text-danger" onClick={() => setItems(items.filter((x) => x.id !== it.id))}>
                  <Trash2 size={14} />
                </IconButton>
              </div>
              <div className="pl-10">
                <Textarea placeholder="Enter your response..." value={it.answers[0] ?? ''} onChange={(e) => update(it.id, () => [e.target.value])} className="min-h-[72px]" />
                <QuestionEvidence linkTo={linkFor(it)} />
                {evidenceOpen[it.id] && (
                  <QuestionEvidenceBox linkTo={linkFor(it)} onAdd={() => setCollectFor(it)} onClose={() => setEvidenceOpen({ ...evidenceOpen, [it.id]: false })} />
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <CollectEvidenceModal open={!!collectFor} deptId={deptId} linkTo={collectFor ? linkFor(collectFor) : ''} question={collectFor?.text ?? ''} onClose={() => setCollectFor(null)} />
      <QuestionBankModal
        open={bankOpen}
        type={dept.type}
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
      <AiMappedControls deptId={deptId} />
      <p className="mb-4 text-xs text-muted">
        {tagged.length} controls tagged to {dept.name}
      </p>
      <KpiStrip items={CONTROL_STATUSES.map((s) => ({ label: s, value: tagged.filter((c) => c.status === s).length, tone: s === 'Compliant' ? 'ok' : s === 'Partially Compliant' ? 'warn' : s === 'Non-Compliant' ? 'danger' : undefined }))} />
      <div className="mt-5 mb-3 flex gap-2 items-center">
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
  const role = useAuth((st) => st.role);
  const [status, setStatus] = useState('');
  const [risk, setRisk] = useState('');
  const [q, setQ] = useState('');
  const mine = processes.filter((b) => b.department === deptId);
  const shown = mine.filter((b) => `${b.name} ${b.owner}`.toLowerCase().includes(q.toLowerCase()) && (!status || b.status === status) && (!risk || b.risk === risk));
  const open = (id: string) => nav(`/c/${companyId}/discovery/${deptId}/process/${id}`);
  return (
    <div className="mt-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-[15px] font-semibold text-head">Business Processes</h3>
          <p className="text-xs text-muted">
            {mine.length} record{mine.length === 1 ? '' : 's'} in this department
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            disabled={!mine.length}
            onClick={() => {
              const gaps = useApp.getState().records.gaps;
              const found = ropaGapAnalysis(mine, gaps, deptById(deptId)?.owner ?? '—');
              if (!found.length) return toast.success('ROPA gap analysis complete', 'No new gaps: every record has its purpose, lawful basis, data subjects, data categories and retention.');
              useApp.getState().setRecords({ gaps: [...found, ...gaps] });
              toast.success('ROPA gap analysis complete', `${found.length} new gap${found.length === 1 ? '' : 's'} added to Gap Analysis.`);
            }}
          >
            ROPA Gap Analysis
          </Button>
          <Menu
            label="Actions"
            align="right"
            items={[
              { label: 'New Business Process', onClick: () => open(createProcess(deptId)) },
              { label: 'Export Excel (ROPA)', onClick: () => exportRopa(mine, 'xlsx', deptById(deptId)?.name) },
              { label: 'Export CSV (ROPA)', onClick: () => exportRopa(mine, 'csv', deptById(deptId)?.name) },
            ]}
          />
        </div>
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
        <SearchInput placeholder="Search by name or owner..." value={q} onChange={(e) => setQ(e.target.value)} className="w-60" />
        <FilterSelect label="Status" options={['Active', 'Draft', 'Under Review']} value={status} onChange={setStatus} />
        <FilterSelect label="Risk Level" options={['Low', 'Medium', 'High']} value={risk} onChange={setRisk} />
        <Count shown={shown.length} total={mine.length} />
      </div>
      <Table head={['Name', 'Owner', 'Status', 'Risk', 'Revalidation', '']}>
        {shown.map((b) => (
          <tr key={b.id}>
            <td>
              <div className="font-medium text-head">{b.name}</div>
              {b.purpose && <div className="line-clamp-2 max-w-md text-[11px] text-muted">{b.purpose}</div>}
            </td>
            <td>{b.owner}</td>
            <td>
              <Pill tone={b.status === 'Active' ? 'green' : b.status === 'Draft' ? 'grey' : 'blue'}>{b.status}</Pill>
            </td>
            <td className={b.risk === 'High' ? 'text-danger' : b.risk === 'Medium' ? 'text-warn' : 'text-ok'}>{b.risk}</td>
            <td className="text-muted">{fmtDate(b.revalidation)}</td>
            <td className="text-right">
              <span className="inline-flex items-center gap-0.5">
                <PendingBadge target={`process:${b.id}`} className="mr-1" />
                <IconButton aria-label={`Edit ${b.name}`} onClick={() => open(b.id)}>
                  <Pencil size={14} />
                </IconButton>
                <IconButton
                  aria-label={submitLabel(role, 'delete-a-ropa-record', '') ? `Delete ${b.name} (submit for review)` : `Delete ${b.name}`}
                  className="hover:text-danger"
                  onClick={() =>
                    withApproval(
                      { taskId: 'delete-a-ropa-record', target: `process:${b.id}`, title: `Delete business process ${b.name}`, changes: [{ label: 'Record', from: b.name, to: 'Deleted' }], action: { kind: 'process.delete', id: b.id } },
                      () => {
                        useApp.setState({ processes: useApp.getState().processes.filter((x) => x.id !== b.id) });
                        toast.success('Business process deleted', b.name);
                      },
                      'delete business process',
                    )
                  }
                >
                  <Trash2 size={14} />
                </IconButton>
              </span>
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
  const role = useAuth((st) => st.role);
  const [values, setValues] = useState<Partial<BusinessProcess>>({});
  usePage(record?.name ?? 'Business process', `Discovery · ${dept?.name ?? ''} · Business process`);
  useEffect(() => {
    if (record) setValues(record);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [processId]);
  if (!record || !dept) return <PageBody>Business process not found.</PageBody>;
  const back = `/c/${companyId}/discovery/${deptId}?tab=processes`;
  const patch = () => ({ ...values, name: values.name?.trim() || 'Untitled business process' });
  const saveDraft = () => {
    updateProcess(record.id, { ...patch(), status: 'Draft' });
    toast.success('Draft saved');
  };
  // Submitting is the approval step: submitters wait for Level 1, approvers activate it directly.
  // A record never approved before is a new ROPA record (create task); later submits are edits.
  const taskId = record.approvedOnce ? 'edit-a-ropa-record' : 'create-a-ropa-record-business-process';
  const submit = () => {
    const p = patch();
    const prev = record.status;
    // A new record's draft is the submitter's own; an approved record keeps its values until the edit is approved.
    const held = record.approvedOnce ? {} : p;
    withApproval(
      {
        taskId,
        target: `process:${record.id}`,
        title: `${record.approvedOnce ? 'Edit' : 'New'} business process ${p.name} (${dept.name})`,
        changes: record.approvedOnce ? diff(record, p, Object.fromEntries(PROCESS_FIELDS.map((f) => [f.key, f.label]))) : PROCESS_FIELDS.filter((f) => p[f.key]).map((f) => ({ label: f.label, to: String(p[f.key]) })),
        action: { kind: 'process.update', id: record.id, patch: { ...p, status: 'Active', approvedOnce: true } },
        revert: { kind: 'process.update', id: record.id, patch: { status: prev === 'Under Review' ? 'Draft' : prev } },
      },
      () => {
        updateProcess(record.id, { ...p, status: 'Active', approvedOnce: true });
        toast.success('Business process activated', 'No approval needed for your role.');
      },
      'submit business process',
      () => updateProcess(record.id, { ...held, status: 'Under Review' }),
    );
  };
  const mode = approvalMode(role, taskId);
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
          <PendingBadge target={`process:${record.id}`} />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={saveDraft} disabled={record.status === 'Under Review'}>
            Save draft
          </Button>
          <Button onClick={submit} disabled={record.status === 'Under Review'}>
            {mode === 'submit' ? 'Submit for review' : record.status === 'Active' ? 'Save and activate' : 'Approve and activate'}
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
      <PiaCard key={record.id} record={record} />
      <EvidencePanel deptId={deptId} linkTo={`Business process: ${record.name}`} />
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
  usePage(`Discovery — ${dept?.name ?? ''}`, 'Department data inventory and privacy assessment');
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
      {tab === 'overview' && (
        <>
          <Questionnaire deptId={deptId} />
        </>
      )}
      {tab === 'controls' && <ControlsTab deptId={deptId} />}
      {tab === 'processes' && <ProcessesTab deptId={deptId} />}
      {tab === 'lineage' && <LineageEmpty kind="Element Lineage" />}
      {tab === 'dfd' && (
        <div className="mt-6">
          <DfdPanel deptId={deptId} />
          <LineageEmpty kind="Data Flow Diagrams" />
        </div>
      )}
    </PageBody>
  );
}

