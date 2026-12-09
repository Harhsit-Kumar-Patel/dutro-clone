import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { TOAST_DURATION_MS, useToastStore, type Toast } from './toast';
import { useNavigate } from 'react-router-dom';
import { useUi } from '../store/ui';
import { useApp } from '../store/app';
import { useAuth } from '../auth/useAuth';

const ICON = {
  forbidden: <XCircle size={18} color="#DC2626" />,
  error: <XCircle size={18} color="#DC2626" />,
  success: <CheckCircle2 size={18} className="text-ok" />,
  info: <Info size={18} className="text-primary" />,
};

const LEFT_BORDER = { forbidden: '#DC2626', error: '#DC2626', success: '#16A34A', info: '#367AFF' };

function ToastCard({ t }: { t: Toast }) {
  const dismiss = useToastStore((s) => s.dismiss);
  const openAccessRequest = useUi((s) => s.openAccessRequest);
  const [paused, setPaused] = useState(false);
  const remaining = useRef(TOAST_DURATION_MS);

  useEffect(() => {
    if (paused) return;
    const started = Date.now();
    const timer = setTimeout(() => dismiss(t.id), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - started;
    };
  }, [paused, dismiss, t.id]);

  const navigate = useNavigate();
  const alreadySent = useApp((st) => !!t.capability && st.accessRequests.some((r) => r.capability === t.capability && r.userId === useAuth.getState().userId && r.status === 'Pending'));
  return (
    <div
      role="alert"
      data-variant={t.variant}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="animate-toast pointer-events-auto flex w-[360px] items-start gap-2.5 rounded-[4px] bg-card shadow-[0_4px_12px_rgba(0,0,0,0.08)]"
      style={{ border: '1px solid #E2E2DC', borderLeft: `3px solid ${LEFT_BORDER[t.variant]}`, padding: '12px 14px' }}
    >
      <span className="mt-px shrink-0">{ICON[t.variant]}</span>
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold text-[#1A1A18] dark:text-head">{t.title}</div>
        {t.body && <div className="mt-0.5 text-xs text-muted">{t.body}</div>}
        {t.link && (
          <button
            className="mt-1.5 text-xs font-semibold text-primary hover:underline"
            onClick={() => {
              navigate(t.link!.to);
              dismiss(t.id);
            }}
          >
            {t.link.label}
          </button>
        )}
        {t.variant === 'forbidden' && t.capability && (
          <button
            className="mt-1.5 text-xs font-semibold text-primary hover:underline"
            onClick={() => {
              openAccessRequest(t.capability!);
              dismiss(t.id);
            }}
          >
            {alreadySent ? 'Request already sent' : 'Request access'}
          </button>
        )}
      </div>
      <button onClick={() => dismiss(t.id)} aria-label="Close" className="-mt-0.5 -mr-1 shrink-0 p-0.5 text-muted hover:text-head">
        <X size={14} />
      </button>
    </div>
  );
}

/** Renders the toast stack above everything (header included). Wrap the app once. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const toasts = useToastStore((s) => s.toasts);
  return (
    <>
      {children}
      <div className="pointer-events-none fixed z-[100] flex flex-col gap-2" style={{ top: 16, right: 16 }}>
        {toasts.map((t) => (
          <ToastCard key={t.id} t={t} />
        ))}
      </div>
    </>
  );
}
