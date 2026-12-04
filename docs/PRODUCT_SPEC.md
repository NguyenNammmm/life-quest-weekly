# LifeQuest product scope

LifeQuest is a single-player companion for personal effort. A person turns real activities into quests. Completing a quest grants experience and gold, and the character advances through levels, attributes, class, skills, and equipment. The tone is a dark-fantasy record book, not a productivity dashboard.

This version has no accounts, no server, and no shared world. The save stays on the device.

## Destinations

The app has five tabs.

| Tab | Role |
| --- | --- |
| Home | The current character, experience, gold, and active quests |
| Quests | The quest log and the quest board: the main story, today's dailies, this week's quests, accepted side quests, and quests the player wrote |
| Story | Turn-based campaign stages (Attack / Skill / Run). Separate from the IRL Main Story quest board |
| Character | Identity, attribute allocation, profile editing, equipment, inventory, and skills |
| Rewards | Gold on hand, gold earned, and the equipment shop |
| Progress | Level progress, milestone achievements, and reward history |

## What the player keeps

- A player record: name, gold on hand, and gold earned over the life of the save
- One character: name, class, level, experience, unspent attribute points, and five attributes
- Quests, with a type, a source (system or custom), an optional template, a category, a difficulty, an optional parent, an optional due date, and a stored reward
- One completion record for each one-time quest, and one for each daily or weekly occurrence
- Items, inventory quantities, and three equipment slots: weapon, armor, accessory
- Skills tied to a class
- Achievements and the moment each one opened

Categories are Health, Fitness, Learning, Work, Mindfulness, Social, Creative, Exploration, and Home. Difficulties are Trivial, Easy, Normal, Hard, Epic, and Legendary. Classes offered in onboarding are Warrior, Mage, Assassin, and Ranger. Attributes are Strength, Vitality, Intelligence, Agility, and Wisdom. A class does not restrict quests.

The numbers and the effects of those choices are defined in [GAME_RULES.md](./GAME_RULES.md).

The app supports English and Vietnamese. The device language selects Vietnamese when that is the device language, and English otherwise. Settings stores the choice and updates the open screens.

## What is in place

The app opens on the five destinations. A device with an existing save goes to Home and keeps that save. A device with no save goes through onboarding, then Home. Mobile uses the bottom tab bar. Tablet and desktop use a left sidebar. Quest completion can still be committed through `completeQuest`.

The screens show the save. The quest log can create, edit, complete, archive, and delete eligible custom quests. The game also posts a short main story, three daily quests, three weekly quests, and a board of side quests the player can accept. The character screen spends unspent attribute points, renames the character, and changes the avatar. The class stays as chosen. Each class has three passive skills, opened at levels 1, 5, and 10. A matching skill adds a small amount of experience when a quest is completed. A future level grants 3 attribute points. A save keeps the unspent points it already has. A completed quest shows the stored base experience, each passive bonus, the total, and the gold. When that completion also gains levels, the same notice shows the new level and the attribute points already granted. Dismissing it leaves the save unchanged. The rewards screen sells a fixed catalog of equipment for gold. The character screen equips and unequips owned pieces. Effective attributes include those bonuses. The stored attributes stay as allocated. The progress screen tracks milestone achievements. A milestone opens from gameplay and grants its stored gold and experience once. The reward notice shows quest rewards and any milestones that opened with them. Dismissing the notice leaves the save unchanged.

## Weekly deadline focus

The optional description invites the player to specify when they will start and what they will do. Home previews this description next to the deadline. The quest editor offers today, tomorrow and this Sunday as shortcuts alongside the existing calendar date input. Duplicate dates are omitted.

Home highlights an active quest with a deadline today through the local Sunday, selecting the nearest upcoming deadline first; if none qualifies, an overdue current entry can be highlighted. For equal deadlines, an actionable quest comes before a main quest blocked by required children, and a custom quest with an explicit date comes before an automatic one. Quests retains its existing journal and adds due-this-week and overdue filters. The overdue filter includes saved open occurrences from earlier periods, but the player cannot complete those occurrences as if they were current. A recovery prompt suggests opening the quest and choosing a small next step.

A date lasts through the end of that date in the device's local time. A saved recurring occurrence is due at the end of its day or Sunday unless its explicit date falls within that occurrence; dates are never reused in later periods. Active system occurrences whose period differs from the assigned period are excluded; saved completions retain their period. Home's weekly count covers saved entries with deadlines in the current week; periods never created are not counted, and this count is not an experiment or a measured improvement. Completion uses the existing reward flow and shows timing when it can be derived from available data. Stored rewards can be reviewed in quest history. When at least three completions span two local days, Home can suggest a familiar hour only if there is a unique most frequent hour and it appears on at least two days.

## Weekly intention

The seven-day strip groups saved quests by their local due date, including late completions in the number completed. The separate on-time counter includes only completions classified as on time. For quests due today, Home and the journal show the day and update the reminder at six and three hours before local midnight. These in-app cues use the existing date-only deadline.

A player may write, edit or clear a one-line intention of at most 120 characters on Home. It is optional, does not change quests or rewards, and is stored in account-scoped settings under the local Monday date. Each week starts with its own intention. Save errors are shown and do not confirm success.
