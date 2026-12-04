import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { CharacterMark } from '@/components/character/CharacterMark';
import { ResponsiveColumns } from '@/components/layout/ResponsiveColumns';
import { DestinationHeader } from '@/components/layout/DestinationHeader';
import {
  Button,
  CoinMark,
  EmptyState,
  InlineFeedback,
  Metric,
  Panel,
  ProgressBar,
  Screen,
  SectionHeader,
} from '@/components/ui';
import { AppText } from '@/components/ui/AppText';
import {
  deadlineEntries,
  deadlineStatus,
  entryDeadline,
  preferredCompletionHour,
  weeklyDeadlineProgress,
} from '@/domain/services/deadlineService';
import { experienceToAdvance } from '@/domain/services/levelService';
import { questEntries, requiredSubquestsOpen, type QuestEntry } from '@/domain/services/questService';
import { localDateKey, periodKey } from '@/domain/services/recurrence';
import { ActivityOverview } from '@/features/home/ActivityOverview';
import { QuestCard } from '@/features/quests/QuestCard';
import { questDescription, questTitle } from '@/features/quests/questText';
import { DomainError } from '@/domain/errors';
import { completeQuest } from '@/game/commands/completeQuest';
import { assignSystemQuests } from '@/game/commands/assignSystemQuests';
import { formatNumber } from '@/lib/format';
import { useLayoutMode } from '@/layout/useLayoutMode';
import { formatLocalDeadline, useLocalClock } from '@/lib/useLocalClock';
import { usePlayerStore } from '@/stores/playerStore';
import { useProgressStore } from '@/stores/progressStore';
import { useQuestStore } from '@/stores/questStore';
import { colors, spacing } from '@/theme';

/** Both dates are local calendar dates; UTC arithmetic avoids DST-length days. */
function dayDifference(dueOn: string, now: Date): number {
  const toDay = (value: string) => {
    const [year = 0, month = 1, day = 1] = value.split('-').map(Number);
    return Date.UTC(year, month - 1, day) / 86400000;
  };
  return toDay(dueOn) - toDay(localDateKey(now));
}

export function HomeScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const now = useLocalClock();
  const { mode } = useLayoutMode();
  const player = usePlayerStore((state) => state.player);
  const character = usePlayerStore((state) => state.character);
  const quests = useQuestStore((state) => state.quests);
  const occurrences = useQuestStore((state) => state.occurrences);
  const completions = useQuestStore((state) => state.completions);
  const unlocked = useProgressStore((state) => state.unlocked);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const completing = useRef(false);
  const todayKey = localDateKey(now);
  useFocusEffect(
    useCallback(() => {
      assignSystemQuests().catch(() => undefined);
    }, [todayKey]),
  );

  if (!player || !character) {
    return (
      <Screen>
        <DestinationHeader
          eyebrow={t('home.eyebrow')}
          title={t('home.title')}
          subtitle={t('character.saveNotReady')}
        />
      </Screen>
    );
  }

  const entries = questEntries(quests, occurrences, 'all', '', now).filter((entry) =>
    entry.quest.recurrence === 'none'
      ? entry.quest.status === 'active'
      : entry.occurrence?.status !== 'completed',
  );
  const attention = deadlineEntries(entries, now, quests);
  const priority = attention[0];
  const description = priority ? questDescription(priority.quest, t) : '';
  const preferredHour = preferredCompletionHour(completions);
  const overdue = questEntries(quests, occurrences, 'overdue', '', now).length;
  const others = entries.filter((entry) => entry.quest.id !== priority?.quest.id).slice(0, 3);
  const required = experienceToAdvance(character.level);
  const className = character.classId ? t(`classes.${character.classId}.name`) : t('character.unchosen');
  const recorded = quests.flatMap<QuestEntry>((quest) =>
    quest.recurrence === 'none'
      ? [{ quest, occurrence: null }]
      : occurrences
          .filter((occurrence) => occurrence.questId === quest.id)
          .map((occurrence) => ({ quest, occurrence })),
  );
  const weekly = weeklyDeadlineProgress(recorded, now);
  const weekPanel = (
    <Panel>
      <AppText variant="label" color={colors.gold}>
        {t('weeklyFocus.weekly')}
      </AppText>
      {weekly.total > 0 ? (
        <>
          <AppText variant="stat" color={colors.goldBright}>
            {formatNumber(weekly.onTime)} / {formatNumber(weekly.total)}
          </AppText>
          <ProgressBar value={weekly.onTime} max={weekly.total} fill={colors.sage} />
          <AppText variant="caption">{t('weeklyFocus.recorded')}</AppText>
        </>
      ) : (
        <AppText variant="caption">{t('weeklyFocus.unavailable')}</AppText>
      )}
      {overdue > 0 ? (
        <Button
          tone="secondary"
          label={t('weeklyFocus.reviewOverdue', { count: overdue })}
          onPress={() => router.push('/quests?filter=overdue')}
        />
      ) : null}
    </Panel>
  );
  let dueLabel = '';
  const dueOn = priority ? entryDeadline(priority) : null;
  if (dueOn) {
    const diff = dayDifference(dueOn, now);
    if (diff === 0) dueLabel = t('weeklyFocus.today');
    else if (diff === 1) dueLabel = t('weeklyFocus.tomorrow');
    else if (diff === -1) dueLabel = t('weeklyFocus.yesterday');
    else dueLabel = formatLocalDeadline(dueOn, i18n.language);
  }
  const isOverdue = priority ? deadlineStatus(priority, now) === 'overdue' : false;
  const blocked = priority ? requiredSubquestsOpen(priority.quest, quests) : false;
  const currentOccurrence =
    priority?.quest.recurrence === 'none' ||
    Boolean(
      priority?.occurrence && priority.occurrence.periodKey === periodKey(priority.quest.recurrence, now),
    );
  const canComplete = Boolean(priority && !blocked && currentOccurrence);
  const finish = () => {
    if (!priority || !canComplete || completing.current) return;
    completing.current = true;
    setPending(true);
    setError(null);
    completeQuest(priority.quest.id)
      .catch((caught: unknown) => {
        const code = caught instanceof DomainError ? caught.message : 'generic';
        setError(
          t(`quests.validation.${code}`, {
            defaultValue: t('quests.validation.generic'),
          }),
        );
      })
      .finally(() => {
        completing.current = false;
        setPending(false);
      });
  };
  const identity = (
    <Panel style={styles.identityPanel}>
      <View style={styles.identity}>
        <CharacterMark avatarId={character.avatarId} name={character.name} />
        <View style={styles.identityText}>
          <AppText variant="heading" numberOfLines={2}>
            {character.name}
          </AppText>
          <AppText variant="caption">{className}</AppText>
        </View>
        <View style={styles.level}>
          <AppText variant="label">{t('character.levelShort')}</AppText>
          <AppText variant="stat">{character.level}</AppText>
        </View>
      </View>
      <ProgressBar value={character.experience} max={required} />
      <View style={styles.footer}>
        <AppText variant="caption">
          {t('character.expProgress', {
            current: formatNumber(character.experience),
            required: formatNumber(required),
          })}
        </AppText>
        <View style={styles.gold} accessibilityLabel={t('rewards.goldLabel', { amount: player.gold })}>
          <CoinMark />
          <AppText variant="caption" color={colors.goldBright}>
            {formatNumber(player.gold)}
          </AppText>
        </View>
      </View>
    </Panel>
  );

  return (
    <Screen>
      <DestinationHeader
        eyebrow={t('home.eyebrow')}
        title={t('home.title')}
        subtitle={t('home.subtitle')}
      />
      <ResponsiveColumns
        main={
          <>
            {priority ? (
              <View style={styles.section}>
                <Panel style={styles.hero}>
                  <View style={styles.heroTop}>
                    <View style={styles.heroLabel}>
                      <Ionicons name="sparkles-outline" size={16} color={colors.gold} />
                      <AppText variant="label" color={colors.gold}>
                        {t('weeklyFocus.priority')}
                      </AppText>
                    </View>
                    <View style={[styles.status, isOverdue && styles.statusLate]}>
                      <AppText variant="label" color={isOverdue ? '#E8AAA0' : colors.goldBright}>
                        {t(isOverdue ? 'deadlines.overdue' : 'deadlines.soon')}
                      </AppText>
                    </View>
                  </View>
                  <AppText variant="title" color={colors.ivory} numberOfLines={3}>
                    {questTitle(priority.quest, t)}
                  </AppText>
                  {description ? (
                    <AppText variant="body" color={colors.parchment} numberOfLines={3}>
                      {description}
                    </AppText>
                  ) : null}
                  <View style={styles.meta}>
                    <Ionicons name="time-outline" size={16} color={colors.gold} />
                    <AppText variant="body" color={colors.parchment} style={{ flex: 1 }}>
                      {dueLabel} · {t('deadlines.endOfDay')}
                    </AppText>
                  </View>
                  <AppText variant="caption">
                    {t('quests.reward', {
                      exp: formatNumber(
                        priority.occurrence?.experienceReward ?? priority.quest.experienceReward,
                      ),
                      gold: formatNumber(priority.occurrence?.goldReward ?? priority.quest.goldReward),
                      goldLabel: t('common.gold'),
                    })}
                  </AppText>
                  {isOverdue ? <AppText variant="caption">{t('deadlines.recovery')}</AppText> : null}
                  {canComplete ? (
                    <Button
                      disabled={pending}
                      label={pending ? t('quests.completing') : t('quests.complete')}
                      onPress={finish}
                    />
                  ) : null}
                  {blocked ? <AppText variant="caption">{t('quests.blocked')}</AppText> : null}
                  <Button
                    tone="secondary"
                    label={t('weeklyFocus.open')}
                    onPress={() => router.push(`/quest/${priority.quest.id}`)}
                  />
                  <InlineFeedback message={error} tone="danger" />
                </Panel>
                {!isOverdue && preferredHour !== null ? (
                  <View style={styles.reminder}>
                    <Ionicons name="notifications-outline" size={20} color={colors.gold} />
                    <View style={styles.reminderText}>
                      <AppText variant="label" color={colors.goldBright}>
                        {t('weeklyFocus.reminder')}
                      </AppText>
                      <AppText variant="caption">
                        {t('weeklyFocus.reminderBody', {
                          hour: String(preferredHour).padStart(2, '0'),
                        })}
                      </AppText>
                    </View>
                  </View>
                ) : null}
              </View>
            ) : (
              <Panel>
                <EmptyState
                  icon="book-outline"
                  title={t('deadlines.empty')}
                  message={t('deadlines.emptyBody')}
                />
                <Button label={t('quests.create')} onPress={() => router.push('/quest/edit')} />
              </Panel>
            )}
            {mode === 'mobile' ? weekPanel : null}
            <View style={styles.section}>
              {others.length ? <SectionHeader title={t('weeklyFocus.other')} /> : null}
              {others.map((entry) => (
                <QuestCard entry={entry} key={entry.occurrence?.id ?? entry.quest.id} />
              ))}
              <Button
                tone="secondary"
                label={t('weeklyFocus.all')}
                onPress={() => router.push('/quests?filter=all')}
              />
            </View>
            <ActivityOverview />
          </>
        }
        aside={
          <>
            {identity}
            {mode !== 'mobile' ? weekPanel : null}
            <Panel>
              <View style={styles.metrics}>
                <Metric label={t('home.achievements')} value={formatNumber(unlocked.length)} />
                <Metric label={t('home.unspent')} value={formatNumber(character.unspentStatPoints)} />
              </View>
            </Panel>
          </>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  section: { gap: spacing.md },
  hero: {
    borderColor: colors.goldDeep,
    backgroundColor: '#211D15',
    padding: spacing.xl,
    gap: spacing.lg,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  heroLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 1,
  },
  status: {
    borderWidth: 1,
    borderColor: colors.goldDeep,
    backgroundColor: '#382D1C',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  statusLate: { borderColor: '#69423B', backgroundColor: '#3B2420' },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  reminder: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: '#211D15',
    borderWidth: 1,
    borderColor: colors.lineStrong,
  },
  reminderText: { flex: 1, gap: spacing.xs },
  identityPanel: { borderColor: colors.lineStrong },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  identityText: { flex: 1, flexShrink: 1, gap: spacing.xs },
  level: { alignItems: 'flex-end', gap: 2 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  gold: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
