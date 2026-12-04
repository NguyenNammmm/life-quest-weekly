import { create } from 'zustand';

type Status = 'idle' | 'loading' | 'ready' | 'saving' | 'error';
interface IntentionState {
  scope: string | null;
  value: string;
  status: Status;
  revision: number;
  begin: (scope: string, status: 'loading' | 'saving') => number;
  resolve: (scope: string, revision: number, value: string) => void;
  fail: (scope: string, revision: number) => void;
}

export const useWeeklyIntentionStore = create<IntentionState>((set, get) => ({
  scope: null,
  value: '',
  status: 'idle',
  revision: 0,
  begin: (scope, status) => {
    const revision = get().revision + 1;
    set((state) => ({ scope, status, revision, value: state.scope === scope ? state.value : '' }));
    return revision;
  },
  resolve: (scope, revision, value) => set((state) =>
    state.scope === scope && state.revision === revision ? { value, status: 'ready' } : state,
  ),
  fail: (scope, revision) => set((state) =>
    state.scope === scope && state.revision === revision ? { status: 'error' } : state,
  ),
}));
