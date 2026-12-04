import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { localDateKey, mondayOf } from '@/domain/services/recurrence';
import { loadWeeklyIntention, saveWeeklyIntention } from '@/game/commands/weeklyIntention';
import { useAuthStore } from '@/stores/authStore';
import { useWeeklyIntentionStore } from '@/stores/weeklyIntentionStore';
import { colors, fonts, spacing } from '@/theme';

export function WeeklyIntention({ now }: { now: Date }) {
  const userId = useAuthStore((state) => state.user?.id ?? null);
  const week = localDateKey(mondayOf(now));
  if (!userId) return null;
  return <IntentionEditor key={`${userId}:${week}`} userId={userId} week={week} />;
}

function IntentionEditor({ userId, week }: { userId: string; week: string }) {
  const { t } = useTranslation();
  const state = useWeeklyIntentionStore();
  const scope = `${userId}:${week}`;
  const current = state.scope === scope;
  const [editing, setEditing] = useState(false);
  const savingRef = useRef(false);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    void loadWeeklyIntention(userId, week);
  }, [userId, week]);
  const loading = !current || state.status === 'idle' || state.status === 'loading';
  const saving = current && state.status === 'saving';
  const failed = current && state.status === 'error';
  const openEditor = () => {
    setDraft(state.value);
    setEditing(true);
  };
  const save = async () => {
    if (savingRef.current) return;
    savingRef.current = true;
    try {
      if (await saveWeeklyIntention(userId, week, draft)) setEditing(false);
    } finally {
      savingRef.current = false;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppText variant="label" color={colors.gold}>
          {t('weeklyIntention.title')}
        </AppText>
        {!editing && !loading && !failed ? (
          <Pressable accessibilityRole="button" onPress={openEditor} style={styles.link}>
            <AppText variant="label" color={colors.goldBright}>
              {t(state.value ? 'weeklyIntention.edit' : 'weeklyIntention.add')}
            </AppText>
          </Pressable>
        ) : null}
      </View>
      {loading ? <AppText variant="caption">{t('weeklyIntention.loading')}</AppText> : null}
      {failed && !editing ? (
        <View style={styles.actions}>
          <AppText variant="caption" color={colors.danger}>
            {t('weeklyIntention.loadError')}
          </AppText>
          <Pressable
            accessibilityRole="button"
            onPress={() => void loadWeeklyIntention(userId, week)}
            style={styles.link}
          >
            <AppText variant="label" color={colors.goldBright}>
              {t('weeklyIntention.retry')}
            </AppText>
          </Pressable>
        </View>
      ) : null}
      {!loading && !failed && !editing ? (
        <AppText variant="body" color={state.value ? colors.ivory : colors.parchmentDim}>
          {state.value || t('weeklyIntention.empty')}
        </AppText>
      ) : null}
      {editing ? (
        <View style={styles.editor}>
          <TextInput
            accessibilityLabel={t('weeklyIntention.input')}
            value={draft}
            onChangeText={setDraft}
            editable={!saving}
            maxLength={120}
            placeholder={t('weeklyIntention.placeholder')}
            placeholderTextColor={colors.muted}
            style={styles.input}
          />
          <AppText variant="caption">{t('weeklyIntention.count', { count: draft.length })}</AppText>
          {failed ? (
            <AppText variant="caption" color={colors.danger}>
              {t('weeklyIntention.saveError')}
            </AppText>
          ) : null}
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              disabled={saving}
              onPress={() => void save()}
              style={styles.primary}
            >
              <AppText variant="label" color={colors.ink}>
                {t(saving ? 'weeklyIntention.saving' : 'weeklyIntention.save')}
              </AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={saving}
              onPress={() => setEditing(false)}
              style={styles.link}
            >
              <AppText variant="label" color={colors.goldBright}>
                {t('weeklyIntention.cancel')}
              </AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={saving}
              onPress={() => setDraft('')}
              style={styles.link}
            >
              <AppText variant="label" color={colors.parchmentDim}>
                {t('weeklyIntention.clear')}
              </AppText>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: spacing.lg, gap: spacing.sm, borderTopWidth: 1, borderColor: colors.line },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  editor: { gap: spacing.sm },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    backgroundColor: colors.surfaceMuted,
    color: colors.ivory,
    fontFamily: fonts.body,
    fontSize: 16,
    paddingHorizontal: spacing.md,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  link: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.sm },
  primary: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.gold,
  },
});
