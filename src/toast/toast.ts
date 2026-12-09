import { create } from 'zustand';
import type { Capability } from '../auth/permissions';

export type ToastVariant = 'forbidden' | 'success' | 'info' | 'error';

export interface Toast {
  id: number;
  variant: ToastVariant;
  title: string;
  body?: string;
  /** Set on Forbidden toasts so the "Request access" link knows what to ask for. */
  capability?: Capability;
  /** Optional in-app link shown under the body, e.g. "Review requests". */
  link?: { label: string; to: string };
}

export const TOAST_DURATION_MS = 3200;

interface ToastState {
  toasts: Toast[];
  show: (t: Omit<Toast, 'id'>) => number;
  dismiss: (id: number) => void;
}

let nextId = 1;

/**
 * Module-level store so toasts can be raised from plain functions (guard) as well as
 * components. <ToastProvider> renders it; useToast() is the component-facing hook.
 */
export const useToastStore = create<ToastState>()((set, get) => ({
  toasts: [],
  show: (t) => {
    const id = nextId++;
    // Same message already on screen: replace it (restarts its timer) instead of stacking.
    const others = get().toasts.filter((x) => !(x.variant === t.variant && x.title === t.title && x.body === t.body));
    set({ toasts: [...others, { ...t, id }] });
    return id;
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));

export function forbiddenMessage(actionLabel: string) {
  return `You do not have permission to ${actionLabel}.`;
}

export function showForbidden(actionLabel: string, capability?: Capability) {
  return useToastStore.getState().show({ variant: 'forbidden', title: 'Forbidden', body: forbiddenMessage(actionLabel), capability });
}

/** Convenience helpers for non-permission feedback. */
export const toast = {
  success: (title: string, body?: string) => useToastStore.getState().show({ variant: 'success', title, body }),
  info: (title: string, body?: string) => useToastStore.getState().show({ variant: 'info', title, body }),
  error: (title: string, body?: string) => useToastStore.getState().show({ variant: 'error', title, body }),
};

export function useToast() {
  const show = useToastStore((s) => s.show);
  const dismiss = useToastStore((s) => s.dismiss);
  return { show, dismiss, showForbidden, ...toast };
}
