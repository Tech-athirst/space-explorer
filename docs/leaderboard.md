# Rankings, completion and XP

## What #1 means today

The Rankings screen shows **one local profile**. The component prints #1 beside the saved display name, or “Local player” when the name is empty. It never compares students, sorts scores or breaks ties. Changing the name edits this same profile.

The browser stores the profile, XP, completion IDs and award history in localStorage under `space-explorer-v3`. The previous snapshot uses the same key with `-backup` appended. Signing into a pilot account leaves this shared local course intact. Backups and restores require explicit action. Anyone using the same browser profile and site origin shares that save. A different domain, port, device or browser profile has separate storage. Clearing site data can erase the record.

## How credit is earned

| Subject | Academy | Construction | Expedition | Available XP |
| --- | ---: | ---: | ---: | ---: |
| Digital Electronics | 1,650 | 2,200 | 2,500 | 6,350 |
| Analog Electronics | 1,200 | 1,800 | 2,400 | 5,400 |
| Control Systems | 1,200 | 1,800 | 2,400 | 5,400 |
| Network Theory | 900 | 1,350 | 1,800 | 4,050 |

The table lists award rules for a fresh save, never student results. The available total is **21,200 XP**.

- A digital lab awards its configured XP on the first passing submission. [Lab requirements](subjects-and-levels.md) list the individual amounts. The chapter’s Level 1 counts as complete when all its labs pass. Partial digital progress can earn XP before that level counts.
- A field challenge awards XP the first time its model accepts the saved circuit or settings. Demonstrations and replays earn no additional points.
- Completion is the rounded percentage of passed playable levels in the current selection. The denominator is 135 overall. Network Theory has 27 activities, nine per chapter. Each other subject has 36 challenges, twelve per level. Tutorial checkpoints are independent of XP and challenge scores.
- Each mission after the opener awards 100, 150 or 200 XP on its first pass in Chapters 1, 2 or 3 respectively. Missions grade the simulated design. Practice questions are confined to tutorials. Grades start at 100 per attempt, with deductions of 5 per failed submission and 3 per requested hint down to 65. A better grade replaces the earlier mark without changing XP.
- The overall heading reads the saved XP counter. Subject and chapter totals use recorded completions. Legacy analog and control awards are carried into the corresponding bars and their maximums, without granting new level completions. Older totals with no matching breakdown can differ from the bar total. The screen reports the difference.
- The step chart plots cumulative XP at recorded local award times. One award appears as a single point. The award selector shows exact totals and highlights the selected point. Undated balances are never assigned an estimated time.

See [scoring](../src/subjects/academy.ts), [awards](../src/App.tsx), [persistence](../src/services/save.ts) and [display](../src/components/Academy/Rankings.tsx).

## Online duels

Open Duel to see up to ten pilots who have finished matches. First place goes to the highest Elo rating. Ties favor more wins, then fewer matches played, then alphabetical pilot name. All pilots start at 1000, retaining previous wins and course progress. Each rated result adds the rounded value of 32 × (actual score − expected score) to the host rating and subtracts it from the guest rating. Expected score is 1 / (1 + 10^((guest rating − host rating)/400)). A win counts as 1, a draw as 0.5 and a loss as 0. A timeout with no answers changes neither rating.

When the second pilot joins, their average rating determines the shared questions. Below 1100 both get five core problems. From 1100 they get two core calculations, two advanced calculations and an advanced design. From 1200 all five are advanced. The server grades four numeric answers and one submitted design per player in five minutes, one point each. Equal scores count as a match for each pilot with no win. Matches use separate accounts, a shared deadline and server-side scoring. If both players disconnect, a timed-out match needs a participant to reconnect before room expiry to finalize it.

The public question bank and ability to register multiple pilots make this suitable for casual practice. The course XP total does not determine duel ranking.

## Future shared course rankings

A possible future service would authenticate students, separate cohorts, validate submissions on the server and store one award per student and versioned activity. It would aggregate verified XP overall or by subject, rank highest totals first and give equal totals equal rank. A class should see only permitted display names. A migration would need an explicit policy for older, editable local records. None of this service is deployed or required for the current game.
