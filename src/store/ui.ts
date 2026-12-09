import { useEffect } from 'react';
import { create } from 'zustand';
import type { Capability } from '../auth/permissions';

interface UiState {
  title: string;
  subtitle: string;
  /**
   * The access-request form: null when closed, a capability when opened from a Forbidden
   * toast (pre-filled), or 'custom' when opened from Settings (the user picks the screen).
   */
  accessDraft: Capability | 'custom' | null;
  setPage: (title: string, subtitle: string) => void;
  openAccessRequest: (capability?: Capability) => void;
  closeAccessRequest: () => void;
}

export const useUi = create<UiState>()((set) => ({
  title: '',
  subtitle: '',
  accessDraft: null,
  setPage: (title, subtitle) => set({ title, subtitle }),
  openAccessRequest: (capability) => set({ accessDraft: capability ?? 'custom' }),
  closeAccessRequest: () => set({ accessDraft: null }),
}));

/** Sets the header title / subtitle for the current page. */
export function usePage(title: string, subtitle: string) {
  const setPage = useUi((s) => s.setPage);
  useEffect(() => {
    setPage(title, subtitle);
  }, [title, subtitle, setPage]);
}
