import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { useApp } from '../store/app';
import { useUi } from '../store/ui';
import { useAuth } from '../auth/useAuth';
import { toast } from '../toast/toast';
import { CAPABILITY_CONTEXT, LANDSCAPES } from '../auth/permissions';
import { fmtDate } from '../lib/util';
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
              <Select value={landscape} onChange={(e) => setLandscape(e.target.value)} aria-label="Landscape">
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
              <Input list="access-screens" value={screen} onChange={(e) => setScreen(e.target.value)} placeholder={landscape ? 'Type or pick a screen' : 'Pick a landscape first'} aria-label="Screen" />
              <datalist id="access-screens">
                {(LANDSCAPES[landscape] ?? []).map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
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
