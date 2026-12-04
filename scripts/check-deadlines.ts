import assert from 'node:assert/strict';
import {
  completionTiming,
  closingWindow,
  deadlineEntries,
  deadlineForPeriod,
  deadlineStatus,
  preferredCompletionHour,
  weeklyDeadlineProgress,
} from '../src/domain/services/deadlineService';
import { createQuest } from '../src/domain/services/questService';
import type { QuestEntry } from '../src/domain/services/questService';

assert.equal(closingWindow('2026-12-04', new Date(2026, 11, 4, 12)), 'dueToday');
assert.equal(closingWindow('2026-12-04', new Date(2026, 11, 4, 18)), 'withinSixHours');
assert.equal(closingWindow('2026-12-04', new Date(2026, 11, 4, 21)), 'withinThreeHours');
assert.equal(closingWindow('2026-12-04', new Date(2026, 11, 5)), null);
assert.equal(closingWindow('2026-12-05', new Date(2026, 11, 4, 23, 59)), null);
assert.equal(closingWindow(null, new Date(2026, 11, 4)), null);

const make = (id: string, dueOn: string | null): QuestEntry => ({
  quest: createQuest({
    id,
    title: id,
    description: '',
    category: 'home',
    questType: 'side',
    difficulty: 'easy',
    dueOn,
    createdAt: '2026-11-01T00:00:00.000Z',
    quests: [],
  }),
  occurrence: null,
});
const now = new Date(2026, 11, 4, 23, 59);
const today = make('today', '2026-12-04');
const sunday = make('sunday', '2026-12-06');
const monday = make('monday', '2026-12-07');
const late = make('late', '2026-12-03');
assert.equal(deadlineStatus(today, now), 'soon');
assert.equal(deadlineStatus(today, new Date(2026, 11, 5, 0, 0)), 'overdue');
assert.equal(deadlineStatus(sunday, now), 'soon');
assert.equal(deadlineStatus(monday, now), null);
assert.equal(deadlineStatus(make('none', null), now), null);
assert.deepEqual(
  deadlineEntries([late, sunday, today, monday], now).map((e) => e.quest.id),
  ['today', 'sunday', 'late'],
);
const recurring = {
  ...today,
  quest: { ...today.quest, recurrence: 'daily' as const, questType: 'daily' as const },
};
assert.equal(deadlineStatus(recurring, now), null);
const completedAt = new Date(2026, 11, 4, 23, 59).toISOString();
const completed = {
  ...today,
  quest: { ...today.quest, status: 'completed' as const, completedAt, updatedAt: completedAt },
};
assert.equal(completionTiming(completed), 'onTime');
const after = new Date(2026, 11, 5, 0, 0).toISOString();
assert.equal(
  completionTiming({ ...completed, quest: { ...completed.quest, completedAt: after, updatedAt: after } }),
  'late',
);
assert.equal(
  completionTiming({
    ...completed,
    quest: { ...completed.quest, updatedAt: new Date(2026, 11, 6).toISOString() },
  }),
  null,
);
assert.equal(completionTiming(recurring), null);
const dailyOccurrence = {
  id: 'occ',
  questId: recurring.quest.id,
  periodKey: 'day:2026-12-04',
  status: 'active' as const,
  experienceReward: 30,
  goldReward: 12,
  createdAt: completedAt,
  completedAt: null,
};
const dailyEntry = { ...recurring, occurrence: dailyOccurrence };
assert.equal(deadlineStatus(dailyEntry, now), 'soon');
assert.equal(deadlineStatus(dailyEntry, new Date(2026, 11, 5)), 'overdue');
assert.equal(deadlineForPeriod(recurring.quest, 'day:2026-12-05'), '2026-12-05');
const weekly = {
  ...recurring.quest,
  recurrence: 'weekly' as const,
  questType: 'weekly' as const,
  dueOn: '2026-12-02',
};
assert.equal(deadlineForPeriod(weekly, 'week:2026-11-30'), '2026-12-02');
assert.equal(deadlineForPeriod(weekly, 'week:2026-12-07'), '2026-12-13');
assert.equal(deadlineForPeriod(weekly, 'week:2026-12-06'), null);
const systemWeekly = { ...weekly, source: 'system' as const, assignedPeriod: 'week:2026-11-30' };
const rotated = {
  quest: { ...systemWeekly, assignedPeriod: 'week:2026-12-07', dueOn: null },
  occurrence: { ...dailyOccurrence, periodKey: 'week:2026-11-30' },
};
assert.equal(deadlineStatus(rotated, now), null);
assert.equal(
  completionTiming({ ...rotated, occurrence: { ...rotated.occurrence, status: 'completed', completedAt } }),
  'onTime',
);
const auto = {
  quest: {
    ...dailyEntry.quest,
    id: 'auto',
    source: 'system' as const,
    assignedPeriod: 'day:2026-12-04',
    dueOn: null,
  },
  occurrence: { ...dailyOccurrence, questId: 'auto' },
};
assert.deepEqual(
  deadlineEntries([auto, today], now, [auto.quest, today.quest]).map((entry) => entry.quest.id),
  ['today', 'auto'],
);

const weeklyEntry = {
  quest: weekly,
  occurrence: {
    ...dailyOccurrence,
    periodKey: 'week:2026-11-30',
    status: 'completed' as const,
    completedAt,
  },
};
assert.equal(completionTiming(weeklyEntry), 'late');
assert.deepEqual(weeklyDeadlineProgress([completed, weeklyEntry], now), { onTime: 1, total: 2 });

const completion = {
  id: '1',
  questId: 'a',
  playerId: 'p',
  occurrenceId: null,
  baseExperience: 30,
  bonusExperience: 0,
  bonusLines: [],
  experienceAwarded: 30,
  goldAwarded: 12,
  completedAt,
  recordedQuestType: 'side' as const,
  recordedCategory: 'home' as const,
  recordedPeriodKey: null,
};
assert.equal(preferredCompletionHour([completion, completion]), null);
assert.equal(preferredCompletionHour([completion, completion, completion]), null);
const nextDay = { ...completion, completedAt: new Date(2026, 11, 5, 23, 0).toISOString() };
assert.equal(preferredCompletionHour([completion, completion, nextDay]), 23);
console.log('Deadline regression checks passed.');
