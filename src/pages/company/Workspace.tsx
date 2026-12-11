import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { useSearchParams } from 'react-router-dom';
import { ChevronRight, FileSpreadsheet, FileText, Hash, Paperclip, Plus, Send } from 'lucide-react';
import { Avatar, Button, FormModal, Pill } from '../../components/ui';
import { usePage } from '../../store/ui';
import { useApp, useCurrentUser } from '../../store/app';
import { useAuth } from '../../auth/useAuth';
import { submitLabel, withApproval } from '../../approvals/run';
import { PendingBadge } from '../../approvals/PendingBadge';
import { usePendingAdds } from '../../approvals/hooks';
import { CHANNELS, type Channel, type Message } from '../../mock/workspace';
import { uid } from '../../lib/util';
import { downloadStored, fmtSize, pickFile, saveFile } from '../../lib/files';

/** Renders @mentions as blue chips and **bold** as bold. */
function renderText(text: string): ReactNode[] {
  return text.split(/(@\w+|\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('@') ? (
      <span key={i} className="rounded-sm bg-primary-soft px-1 font-medium text-primary">
        {part}
      </span>
    ) : part.startsWith('**') ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

/** Every channel has these sub-threads, as on the live Workspace. */
const THREADS = ['Questionnaire', 'Business processes', 'Data flows', 'Controls', 'Gaps & remediation', 'Evidence requests', 'Manual uploads'];
const threadFrom = (t: string | null) => (t ? (THREADS.find((x) => x.toLowerCase().startsWith(t.toLowerCase())) ?? null) : null);
const short = (t: string) => (t.length > 60 ? `${t.slice(0, 60)}…` : t);

function dayKey(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function WorkspacePage() {
  usePage('Workspace', 'Channels, threads & evidence');
  const user = useCurrentUser()!;
  const [channels, setChannels] = useState<Channel[]>(CHANNELS);
  const [params] = useSearchParams();
  const fromUrl = channels.find((c) => c.id === params.get('channel') || c.name.toLowerCase() === (params.get('channel') ?? '').toLowerCase());
  const [active, setActive] = useState(fromUrl?.id ?? 'general');
  const [thread, setThread] = useState<string | null>(fromUrl ? threadFrom(params.get('thread')) : null);
  const [topic, setTopic] = useState<string | null>(fromUrl ? params.get('topic') : null);
  const [creating, setCreating] = useState(false);
  const [expanded, setExpanded] = useState<string[]>(fromUrl ? [fromUrl.id] : []);
  const room = thread ? `${active}::${thread}${topic ? `::${topic}` : ''}` : active;
  const messages = useApp((s) => s.records.messages);
  const setMessages = (list: Message[]) => useApp.getState().setRecords({ messages: list });
  const role = useAuth((s) => s.role);
  const held = usePendingAdds<Message>('messages').filter((p) => p.item.channelId === room);
  const TASK = 'attach-an-evidence-file-in-a-chat-message';
  const [draft, setDraft] = useState('');
  const [attachment, setAttachment] = useState<Message['attachment']>();
  const endRef = useRef<HTMLDivElement>(null);
  const channel = channels.find((c) => c.id === active)!;
  const list = messages.filter((m) => m.channelId === room).sort((a, b) => a.at.localeCompare(b.at));

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [room, list.length]);

  const send = () => {
    if (!draft.trim() && !attachment) return;
    const msg: Message = { id: uid('m'), channelId: room, author: user.name, handle: user.name.split(' ')[0]!.toLowerCase(), at: new Date().toISOString(), text: draft.trim(), attachment };
    if (attachment) {
      // Evidence shared in chat goes through approval; the message is posted once it is approved.
      withApproval(
        {
          taskId: TASK, target: `message:${msg.id}`, title: `Evidence "${attachment.name}" in #${channel.name}`,
          changes: [{ label: 'Attachment', to: `${attachment.name} (${attachment.size})` }, ...(msg.text ? [{ label: 'Message', to: msg.text }] : [])],
          action: { kind: 'list.add', list: 'messages', item: msg as unknown as { id: string } },
        },
        () => setMessages([...messages, msg]),
        'attach evidence in chat',
      );
    } else setMessages([...messages, msg]);
    setDraft('');
    setAttachment(undefined);
  };

  const open = (id: string, t: string | null = null) => {
    setActive(id);
    setThread(t);
    setTopic(null);
    setChannels(channels.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
  };

  let lastDay = '';
  return (
    <div className="flex h-full">
      <div className="w-60 shrink-0 overflow-y-auto border-r border-hair bg-card py-3">
        {(['GENERAL', 'DEPARTMENTS', 'CUSTOM'] as const).map((g) => (
          <div key={g} className="mb-3">
            <div className="flex items-center justify-between px-4 py-1 text-[10px] font-semibold tracking-[0.08em] text-muted">
              {g}
              {g === 'CUSTOM' && (
                <button
                  aria-label="New channel"
                  onClick={() => setCreating(true)}
                >
                  <Plus size={13} />
                </button>
              )}
            </div>
            {channels
              .filter((c) => c.group === g)
              .map((c) => (
                <Fragment key={c.id}>
                  <div className={clsx('flex w-full items-center text-[13px]', active === c.id && !thread ? 'bg-primary-soft font-medium text-primary' : 'text-head hover:bg-soft')}>
                    <button
                      aria-label={`${expanded.includes(c.id) ? 'Collapse' : 'Expand'} ${c.name}`}
                      className="py-1.5 pr-0.5 pl-2 text-muted"
                      onClick={() => setExpanded(expanded.includes(c.id) ? expanded.filter((x) => x !== c.id) : [...expanded, c.id])}
                    >
                      <ChevronRight size={12} className={clsx('transition-transform', expanded.includes(c.id) && 'rotate-90')} />
                    </button>
                    <button onClick={() => open(c.id)} className="flex flex-1 items-center gap-1.5 py-1.5 pr-4">
                      <Hash size={13} className="text-muted" />
                      <span className="flex-1 truncate text-left">{c.name}</span>
                      {c.unread > 0 && <span className="rounded-full bg-primary px-1.5 text-[10px] font-semibold text-white">{c.unread}</span>}
                    </button>
                  </div>
                  {expanded.includes(c.id) &&
                    THREADS.map((t) => (
                      <button
                        key={t}
                        onClick={() => open(c.id, t)}
                        className={clsx('block w-full py-1 pr-4 pl-11 text-left text-xs', active === c.id && thread === t ? 'bg-primary-soft font-medium text-primary' : 'text-muted hover:bg-soft hover:text-head')}
                      >
                        {t}
                      </button>
                    ))}
                </Fragment>
              ))}
          </div>
        ))}
      </div>

      <FormModal
        open={creating}
        title="Create channel"
        submitLabel="Create"
        fields={[{ key: 'name', label: 'Channel name', required: true, placeholder: 'e.g. dpdpa-readiness' }]}
        onClose={() => setCreating(false)}
        onSubmit={(v) => {
          const id = uid('ch');
          setChannels([...channels, { id, name: v.name!.trim(), group: 'CUSTOM', unread: 0 }]);
          setCreating(false);
          open(id);
        }}
      />
      <div className="flex min-w-0 flex-1 flex-col bg-card">
        <div className="flex items-center gap-2 border-b border-hair px-6 py-3">
          <span className="text-sm font-semibold text-head"># {channel.name}</span>
          {thread && (
            <span className="truncate text-xs text-muted">
              › {thread}
              {topic && ` › ${short(topic)}`}
            </span>
          )}
          <span className="text-xs text-muted">· {channel.group === 'DEPARTMENTS' ? 'Department workspace' : '1 member online'}</span>
          <Pill tone="green">
            <span className="h-1.5 w-1.5 rounded-full bg-ok" /> Live
          </Pill>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {!list.length &&
            (thread ? (
              <div className="py-16 text-center text-xs text-muted">
                <div className="font-medium text-head">
                  No {(topic ? `${thread} › ${short(topic)}` : thread).toLowerCase()} items yet
                </div>
                Evidence and threads from {(topic ? `${thread} › ${short(topic)}` : thread).toLowerCase()} in {channel.name} will appear here.
              </div>
            ) : (
              <div className="py-16 text-center text-xs text-muted">
                <div className="font-medium text-head">Welcome to the {channel.name} workspace</div>
                Start a discussion, mention teammates with @, or attach evidence using the paperclip below.
              </div>
            ))}
          {list.map((m) => {
            const day = dayKey(m.at);
            const divider = day !== lastDay;
            lastDay = day;
            return (
              <Fragment key={m.id}>
                {divider && (
                  <div className="my-4 flex items-center gap-3 text-[11px] font-medium text-muted">
                    <span className="h-px flex-1 bg-hair" />
                    {day}
                    <span className="h-px flex-1 bg-hair" />
                  </div>
                )}
                <div className="mb-4 flex gap-3">
                  <Avatar name={m.author} size={32} square />
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[13px] font-semibold text-head">{m.author}</span>
                      <span className="text-[11px] text-muted">@{m.handle}</span>
                      <span className="text-[11px] text-muted">{new Date(m.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    {m.text && <div className="mt-0.5 text-[13px] leading-relaxed text-ink">{renderText(m.text)}</div>}
                    {m.attachment && (
                      <button onClick={() => void downloadStored(m.attachment!, [`Shared by: ${m.author}`, `Channel: #${channel.name}`])} className="mt-2 flex w-72 items-center gap-3 rounded-sm border border-hair bg-page p-3 text-left hover:border-primary">
                        {m.attachment.type === 'PDF' ? <FileText size={22} className="text-danger" /> : <FileSpreadsheet size={22} className="text-ok" />}
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-head">{m.attachment.name}</div>
                          <div className="text-[11px] text-muted">
                            {m.attachment.size} · {m.attachment.type} · click to download
                          </div>
                        </div>
                      </button>
                    )}
                  </div>
                </div>
              </Fragment>
            );
          })}
          {held.map(({ req, item }) => (
            <div key={req.id} className="mt-3 rounded-sm border border-dashed border-hair p-3 text-xs opacity-80">
              <div className="flex flex-wrap items-center gap-2 text-head">
                <Paperclip size={12} /> {item.attachment?.name} <PendingBadge target={req.target} />
              </div>
              <div className="mt-1 text-[11px] text-muted">{item.text || 'No message'} · posted once approved</div>
            </div>
          ))}
          <div ref={endRef} />
        </div>
        <div className="border-t border-hair px-6 py-3">
          {attachment && (
            <div className="mb-2 inline-flex items-center gap-2 rounded-sm bg-soft px-2 py-1 text-[11px] text-head">
              <Paperclip size={12} /> {attachment.name}
              <button onClick={() => setAttachment(undefined)} className="text-muted">
                ×
              </button>
            </div>
          )}
          <div className="flex items-end gap-2 rounded-sm border-[1.5px] border-line bg-card p-2 focus-within:border-primary">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={2}
              placeholder="Send a note. Type @ to mention a teammate."
              className="flex-1 resize-none bg-transparent text-[13px] text-head outline-none placeholder:text-muted"
            />
            <button
              aria-label="Attach"
              onClick={async () => {
                const f = await pickFile();
                if (!f) return;
                const stored = await saveFile(f);
                const ext = f.name.split('.').pop()?.toUpperCase() ?? 'File';
                setAttachment({ name: f.name, size: fmtSize(f.size), type: /^(XLSX|XLS|CSV)$/.test(ext) ? 'Spreadsheet' : ext, id: stored.id });
              }}
              className="p-1.5 text-muted hover:text-head"
            >
              <Paperclip size={16} />
            </button>
            <Button onClick={send}>
              <Send size={13} /> {attachment ? submitLabel(role, TASK, 'Send') : 'Send'}
            </Button>
          </div>
          <div className="mt-1.5 text-[11px] text-muted">Markdown supported · Enter to send · Shift+Enter for new line</div>
        </div>
      </div>
    </div>
  );
}
