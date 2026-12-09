import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { FileSpreadsheet, FileText, Hash, Paperclip, Plus, Send } from 'lucide-react';
import { Avatar, Button, Pill } from '../../components/ui';
import { usePage } from '../../store/ui';
import { toast } from '../../toast/toast';
import { useCurrentUser } from '../../store/app';
import { CHANNELS, MESSAGES, type Channel, type Message } from '../../mock/workspace';
import { uid } from '../../lib/util';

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

function dayKey(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function WorkspacePage() {
  usePage('Workspace', 'Channels, threads & evidence');
  const user = useCurrentUser()!;
  const [channels, setChannels] = useState<Channel[]>(CHANNELS);
  const [active, setActive] = useState('general');
  const [messages, setMessages] = useState<Message[]>(MESSAGES);
  const [draft, setDraft] = useState('');
  const [attachment, setAttachment] = useState<Message['attachment']>();
  const endRef = useRef<HTMLDivElement>(null);
  const channel = channels.find((c) => c.id === active)!;
  const list = messages.filter((m) => m.channelId === active).sort((a, b) => a.at.localeCompare(b.at));

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [active, list.length]);

  const send = () => {
    if (!draft.trim() && !attachment) return;
    setMessages([...messages, { id: uid('m'), channelId: active, author: user.name, handle: user.name.split(' ')[0]!.toLowerCase(), at: new Date().toISOString(), text: draft.trim(), attachment }]);
    setDraft('');
    setAttachment(undefined);
  };

  const open = (id: string) => {
    setActive(id);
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
                  onClick={() => {
                    const name = `Channel ${channels.length - 5}`;
                    const id = uid('ch');
                    setChannels([...channels, { id, name, group: 'CUSTOM', unread: 0 }]);
                    setActive(id);
                  }}
                >
                  <Plus size={13} />
                </button>
              )}
            </div>
            {channels
              .filter((c) => c.group === g)
              .map((c) => (
                <button key={c.id} onClick={() => open(c.id)} className={clsx('flex w-full items-center gap-1.5 px-4 py-1.5 text-[13px]', active === c.id ? 'bg-primary-soft font-medium text-primary' : 'text-head hover:bg-soft')}>
                  <Hash size={13} className="text-muted" />
                  <span className="flex-1 truncate text-left">{c.name}</span>
                  {c.unread > 0 && <span className="rounded-full bg-primary px-1.5 text-[10px] font-semibold text-white">{c.unread}</span>}
                </button>
              ))}
          </div>
        ))}
      </div>

      <div className="flex min-w-0 flex-1 flex-col bg-card">
        <div className="flex items-center gap-2 border-b border-hair px-6 py-3">
          <span className="text-sm font-semibold text-head"># {channel.name}</span>
          <span className="text-xs text-muted">· 1 member online</span>
          <Pill tone="green">
            <span className="h-1.5 w-1.5 rounded-full bg-ok" /> Live
          </Pill>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {!list.length && <div className="py-16 text-center text-xs text-muted">No messages in #{channel.name} yet. Start the conversation.</div>}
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
                      <button onClick={() => toast.info(m.attachment!.name, 'File preview is not part of the prototype.')} className="mt-2 flex w-72 items-center gap-3 rounded-sm border border-hair bg-page p-3 text-left hover:border-primary">
                        {m.attachment.type === 'PDF' ? <FileText size={22} className="text-danger" /> : <FileSpreadsheet size={22} className="text-ok" />}
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-head">{m.attachment.name}</div>
                          <div className="text-[11px] text-muted">
                            {m.attachment.size} · {m.attachment.type} · click to preview
                          </div>
                        </div>
                      </button>
                    )}
                  </div>
                </div>
              </Fragment>
            );
          })}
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
            <button aria-label="Attach" onClick={() => setAttachment({ name: 'evidence-note.pdf', size: '64 KB', type: 'PDF' })} className="p-1.5 text-muted hover:text-head">
              <Paperclip size={16} />
            </button>
            <Button onClick={send}>
              <Send size={13} /> Send
            </Button>
          </div>
          <div className="mt-1.5 text-[11px] text-muted">Markdown supported · Enter to send · Shift+Enter for new line</div>
        </div>
      </div>
    </div>
  );
}
