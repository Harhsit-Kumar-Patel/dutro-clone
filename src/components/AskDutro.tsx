import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Send } from 'lucide-react';
import { Button, Drawer, Input, Pill } from './ui';
import { useApp } from '../store/app';

interface Hit { kind: string; title: string; sub: string; to: string }
interface Turn { q: string; answer: string; hits: Hit[] }

const STOP = new Set(['the', 'a', 'an', 'of', 'for', 'in', 'on', 'to', 'is', 'are', 'what', 'which', 'show', 'me', 'list', 'find', 'all', 'my', 'how', 'many', 'do', 'we', 'have', 'there', 'any', 'with', 'and', 'or']);

/**
 * Answers questions from this workspace's own records: counts ("how many open gaps?") and searches
 * ("vendors without a DPA", "retention policy"). It does not call an AI service.
 */
function answer(q: string, companyId: string): Turn {
  const { records: r, processes } = useApp.getState();
  const text = q.toLowerCase();
  const words = text.split(/[^a-z0-9.]+/).filter((w) => w && !STOP.has(w));
  const base = `/c/${companyId}`;
  const all: (Hit & { hay: string; status: string; type: string })[] = [
    ...r.gaps.map((g) => ({ type: 'gap', kind: 'Gap', title: g.title, sub: `${g.severity} · ${g.status} · ${g.department}`, to: `${base}/gaps`, hay: `${g.title} ${g.department} ${g.owner}`, status: `${g.status} ${g.severity}` })),
    ...r.risks.map((x) => ({ type: 'risk', kind: 'Risk', title: x.title, sub: `${x.severity} · ${x.status}`, to: `${base}/risks`, hay: `${x.title} ${x.owner}`, status: `${x.status} ${x.severity}` })),
    ...r.vendors.map((v) => ({ type: 'vendor', kind: 'Vendor', title: v.name, sub: `${v.department} · Risk ${v.risk} · ${v.documents.join(', ') || 'no documents'}`, to: `${base}/vendors`, hay: `${v.name} ${v.department} ${v.documents.join(' ')}`, status: `${v.risk} ${v.documents.includes('DPA') ? '' : 'without no dpa missing'}` })),
    ...r.policies.map((p) => ({ type: 'policy', kind: 'Policy', title: p.name, sub: `${p.status} · ${p.owner ?? 'Unassigned'}`, to: `${base}/policies`, hay: `${p.name} ${p.owner ?? ''}`, status: p.status })),
    ...r.evidenceItems.map((e) => ({ type: 'evidence', kind: 'Evidence', title: e.name, sub: `${e.status}${e.linkedTo ? ` · ${e.linkedTo}` : ''}`, to: `${base}/evidence`, hay: `${e.name} ${e.linkedTo}`, status: e.status })),
    ...r.controls.map((c) => ({ type: 'control', kind: 'Control', title: `${c.id} ${c.title}`, sub: `${c.category} · ${c.status}`, to: `${base}/framework`, hay: `${c.id} ${c.title} ${c.category} ${c.subCategory}`, status: c.status })),
    ...processes.map((p) => ({ type: 'process', kind: 'Process', title: p.name, sub: `${p.department} · ${p.status} · ${p.risk} risk`, to: `${base}/discovery/${r.departments.find((d) => d.name === p.department)?.id ?? ''}/process/${p.id}`, hay: `${p.name} ${p.department} ${p.owner} ${p.purpose ?? ''}`, status: `${p.status} ${p.risk}` })),
  ];
  const typeWords: Record<string, string[]> = { gap: ['gap', 'gaps'], risk: ['risk', 'risks'], vendor: ['vendor', 'vendors', 'supplier', 'suppliers'], policy: ['policy', 'policies'], evidence: ['evidence', 'document', 'documents', 'file', 'files'], control: ['control', 'controls'], process: ['process', 'processes', 'activity', 'activities', 'ropa'] };
  const types = Object.keys(typeWords).filter((t) => words.some((w) => typeWords[t]!.includes(w)));
  const rest = words.filter((w) => !Object.values(typeWords).flat().includes(w));
  const pool = types.length ? all.filter((h) => types.includes(h.type)) : all;
  const hits = pool.filter((h) => rest.every((w) => `${h.hay} ${h.status} ${h.sub}`.toLowerCase().includes(w)));
  if (!hits.length) return { q, answer: `I found nothing in this workspace matching “${q}”. Try a record name, a status (open, high, draft) or a type (gaps, vendors, policies).`, hits: [] };
  const by = hits.reduce<Record<string, number>>((m, h) => ({ ...m, [h.kind]: (m[h.kind] ?? 0) + 1 }), {});
  const plural: Record<string, string> = { Gap: 'gaps', Risk: 'risks', Vendor: 'vendors', Policy: 'policies', Evidence: 'evidence items', Control: 'controls', Process: 'processes' };
  const summary = Object.entries(by).map(([k, n]) => `${n} ${n === 1 ? (k === 'Evidence' ? 'evidence item' : k.toLowerCase()) : plural[k]}`).join(', ');
  const counting = /\bhow many|count|number of\b/.test(text);
  return { q, answer: counting ? `There ${hits.length === 1 ? 'is' : 'are'} ${summary}${rest.length ? ` matching “${rest.join(' ')}”` : ''}.` : `Found ${summary}.`, hits: hits.slice(0, 12) };
}

export function AskDutro({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { companyId } = useParams();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const ask = (text: string) => {
    if (!text.trim() || !companyId) return;
    setTurns((t) => [...t, answer(text.trim(), companyId)]);
    setQ('');
  };
  return (
    <Drawer open={open} title="Ask Dutro" onClose={onClose}>
      <div className="flex h-full flex-col text-xs">
        {!companyId ? (
          <p className="text-muted">Open a company to ask about its records.</p>
        ) : (
          <>
            <p className="text-muted">Answers come from this company’s records: gaps, risks, vendors, policies, evidence, controls and business processes.</p>
            {!turns.length && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {['How many open gaps?', 'High risks', 'Vendors without DPA', 'Draft policies', 'Evidence pending verification'].map((s) => (
                  <button key={s} onClick={() => ask(s)} className="rounded-full border border-hair px-2.5 py-1 text-head hover:border-primary">
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div className="mt-3 flex-1 space-y-4 overflow-y-auto">
              {turns.map((t, i) => (
                <div key={i}>
                  <div className="ml-auto w-fit max-w-[85%] rounded-md bg-primary px-3 py-1.5 text-white">{t.q}</div>
                  <div className="mt-2 text-head">{t.answer}</div>
                  <div className="mt-1.5 space-y-1">
                    {t.hits.map((h) => (
                      <button
                        key={h.kind + h.title}
                        onClick={() => {
                          nav(h.to);
                          onClose();
                        }}
                        className="flex w-full items-start gap-2 rounded-sm border border-hair px-2 py-1.5 text-left hover:border-primary"
                      >
                        <Pill tone="grey">{h.kind}</Pill>
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-head">{h.title}</span>
                          <span className="block truncate text-[11px] text-muted">{h.sub}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                ask(q);
              }}
            >
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about gaps, vendors, policies..." />
              <Button type="submit" aria-label="Ask">
                <Send size={13} />
              </Button>
            </form>
          </>
        )}
      </div>
    </Drawer>
  );
}
