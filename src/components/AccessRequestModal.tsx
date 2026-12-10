import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Clock } from 'lucide-react';
import { useApp } from '../store/app';
import { useUi } from '../store/ui';
import { useAuth } from '../auth/useAuth';
import { toast } from '../toast/toast';
import { CAPABILITY_CONTEXT, LANDSCAPES } from '../auth/permissions';
import { fmtDate } from '../lib/util';
import clsx from 'clsx';
import { Button, Field, Input, Modal, Select, Textarea } from './ui';

/** Every access request is approved by the Enterprise Admin (a fuller hierarchy comes later). */
const APPROVER = 'Enterprise Admin';

/**
 * Access-request form.
 * - Opened from a Forbidden toast: action, landscape and screen are pre-filled and read-only.
 * - Opened from Settings → Profile ("New access request"): the user picks the landscape and types the screen.
 */
export function AccessRequestModal() {
  const draft = useUi((s) => s.accessDraft);
  const close = useUi((s) => s.closeAccessRequest);
  const requestAccess = useApp((s) => s.requestAccess);
  const userId = useAuth((s) => s.userId);
  const capability = draft && draft !== 'custom' ? draft : null;
  const pending = useApp((s) => (capability ? s.accessRequests.find((r) => r.userId === userId && r.capability === capability && r.status === 'Pending') : undefined));

  const [landscape, setLandscape] = useState('');
  const [screen, setScreen] = useState('');
  const [action, setAction] = useState('');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!draft) return;
    const ctx = capability ? CAPABILITY_CONTEXT[capability] : null;
    setLandscape(ctx?.landscape ?? '');
    setScreen(ctx?.screen ?? '');
    setAction(ctx?.action ?? '');
    setReason('');
    setErrors({});
  }, [draft, capability]);

  if (!draft) return null;
  const prefilled = capability !== null;

  const submit = () => {
    const e: Record<string, string> = {};
    if (!landscape) e.landscape = 'Select a landscape.';
    if (!screen.trim()) e.screen = 'Enter the screen.';
    if (!action.trim()) e.action = 'Describe the access you need.';
    setErrors(e);
    if (Object.keys(e).length) return;
    requestAccess({ capability, action: action.trim(), landscape, screen: screen.trim(), reason: reason.trim(), approverRole: APPROVER });
    close();
    toast.success('Request sent', `The ${APPROVER} will review your request.`);
  };

  return (
    <Modal
      open
      title={prefilled ? 'Request access' : 'New access request'}
      onClose={close}
      footer={
        <>
          <Button variant="outline" onClick={close}>
            {pending ? 'Close' : 'Cancel'}
          </Button>
          <Button onClick={submit} disabled={!!pending}>
            {pending ? 'Request already sent' : 'Submit request'}
          </Button>
        </>
      }
    >
      {pending && (
        <div role="status" className="flex items-start gap-2 rounded-sm border border-warn/40 bg-warn/10 px-3 py-2 text-xs text-head">
          <Clock size={14} className="mt-0.5 shrink-0 text-warn" />
          <span>
            <b>Request already sent</b> on {fmtDate(pending.createdAt)}. It is waiting for {pending.approverRole}. You can follow it in Settings → Profile.
          </span>
        </div>
      )}

      <Field label="Access needed">
        {prefilled ? (
          <Input value={action} readOnly className="bg-soft" aria-label="Access needed" />
        ) : (
          <>
            <Input value={action} onChange={(e) => setAction(e.target.value)} placeholder="e.g. Edit Gap" aria-label="Access needed" />
            {errors.action && <p className="mt-1 text-[11px] text-danger">{errors.action}</p>}
          </>
        )}
      </Field>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Landscape">
          {prefilled ? (
            <Input value={landscape} readOnly className="bg-soft" aria-label="Landscape" />
          ) : (
            <>
              <Select value={landscape} onChange={(e) => { setLandscape(e.target.value); setScreen(""); }} aria-label="Landscape">
                <option value="">Select landscape…</option>
                {Object.keys(LANDSCAPES).map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </Select>
              {errors.landscape && <p className="mt-1 text-[11px] text-danger">{errors.landscape}</p>}
            </>
          )}
        </Field>
        <Field label="Screen">
          {prefilled ? (
            <Input value={screen} readOnly className="bg-soft" aria-label="Screen" />
          ) : (
            <>
              <ScreenCombobox value={screen} onChange={setScreen} options={LANDSCAPES[landscape] ?? []} disabled={!landscape} />
              {errors.screen && <p className="mt-1 text-[11px] text-danger">{errors.screen}</p>}
            </>
          )}
        </Field>
      </div>

      <Field label="Reason" hint="Tell the approver why you need this.">
        <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. I need to correct the employee count before the audit." disabled={!!pending} />
      </Field>
      <Field label="Approver" hint="All access requests go to the Enterprise Admin.">
        <Input value={APPROVER} readOnly className="bg-soft" aria-label="Approver" />
      </Field>
    </Modal>
  );
}

/**
 * Screen picker: click to open the list for the chosen landscape, type to filter it.
 * Free text is allowed for screens that aren't listed. (Replaces <datalist>, which
 * doesn't open reliably in Safari / WebKit views.)
 */
function ScreenCombobox({ value, onChange, options, disabled }: { value: string; onChange: (v: string) => void; options: string[]; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState(false);
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);
  const shown = typed && value.trim() ? options.filter((o) => o.toLowerCase().includes(value.trim().toLowerCase())) : options;

  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);

  const pick = (o: string) => {
    onChange(o);
    setTyped(false);
    setOpen(false);
  };
  const show = () => {
    if (disabled) return;
    setTyped(false);
    setActive(Math.max(0, options.indexOf(value)));
    setOpen(true);
  };

  return (
    <div ref={wrap} className="relative">
      <Input
        role="combobox"
        aria-label="Screen"
        aria-expanded={open}
        aria-controls="screen-options"
        autoComplete="off"
        disabled={disabled}
        value={value}
        placeholder={disabled ? 'Pick a landscape first' : 'Type or pick a screen'}
        className="pr-8"
        onFocus={show}
        onClick={show}
        onChange={(e) => {
          onChange(e.target.value);
          setTyped(true);
          setActive(0);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (!open) return show();
            setActive((a) => Math.min(a + 1, shown.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === 'Enter' && open && shown[active]) {
            e.preventDefault();
            pick(shown[active]!);
          } else if (e.key === 'Escape' && open) {
            e.stopPropagation();
            setOpen(false);
          }
        }}
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label="Show screens"
        disabled={disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => (open ? setOpen(false) : show())}
        className="absolute top-1/2 right-2 -translate-y-1/2 p-0.5 text-muted hover:text-head disabled:opacity-40"
      >
        <ChevronDown size={14} className={clsx('transition-transform', open && 'rotate-180')} />
      </button>
      {open && !disabled && (
        <ul id="screen-options" role="listbox" className="absolute top-full right-0 left-0 z-50 mt-1 max-h-60 overflow-y-auto rounded-sm border border-hair bg-card py-1 shadow-lg">
          {shown.map((o, i) => (
            <li
              key={o}
              role="option"
              aria-selected={o === value}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setActive(i)}
              onClick={(e) => {
                // The field sits inside a <label>; stop the click being forwarded to the input (which would reopen the list).
                e.preventDefault();
                pick(o);
              }}
              className={clsx('flex cursor-pointer items-center justify-between px-3 py-1.5 text-xs text-head', i === active && 'bg-soft')}
            >
              {o}
              {o === value && <Check size={12} className="text-primary" />}
            </li>
          ))}
          {!shown.length && <li className="px-3 py-2 text-xs text-muted">No match. “{value.trim()}” will be used as typed.</li>}
        </ul>
      )}
    </div>
  );
}
