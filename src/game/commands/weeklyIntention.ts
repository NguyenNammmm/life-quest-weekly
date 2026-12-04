import { getSetting, setSetting } from '@/data/repositories/settingsRepository';
import { useAuthStore } from '@/stores/authStore';
import { useWeeklyIntentionStore } from '@/stores/weeklyIntentionStore';

const keyFor = (week: string) => `weekly_intention:${week}`;
const scopeFor = (userId: string, week: string) => `${userId}:${week}`;

export async function loadWeeklyIntention(userId: string, week: string): Promise<void> {
  const scope = scopeFor(userId, week);
  const revision = useWeeklyIntentionStore.getState().begin(scope, 'loading');
  try {
    const value = await getSetting(keyFor(week), userId);
    if (useAuthStore.getState().user?.id === userId) {
      useWeeklyIntentionStore.getState().resolve(scope, revision, value ?? '');
    }
  } catch {
    useWeeklyIntentionStore.getState().fail(scope, revision);
  }
}

export async function saveWeeklyIntention(userId: string, week: string, input: string): Promise<boolean> {
  const value = input.trim();
  if (value.length > 120 || useAuthStore.getState().user?.id !== userId) return false;
  const scope = scopeFor(userId, week);
  const revision = useWeeklyIntentionStore.getState().begin(scope, 'saving');
  try {
    await setSetting(keyFor(week), value, userId);
    if (useAuthStore.getState().user?.id !== userId) return false;
    const state = useWeeklyIntentionStore.getState();
    if (state.scope !== scope || state.revision !== revision) return false;
    state.resolve(scope, revision, value);
    return true;
  } catch {
    useWeeklyIntentionStore.getState().fail(scope, revision);
    return false;
  }
}
