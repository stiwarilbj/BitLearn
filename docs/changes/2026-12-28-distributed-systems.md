# Two distributed systems courses and a practice cluster

**2026-12-28**

## What changed

A phone can time out when its request disappears or when a successful reply disappears. The first Distributed Systems lesson lets you reproduce both cases. In Architecture and Design, the same uncertainty turns up when a remote observatory tries to publish its work twice.

| Course | Units | Lessons | Pages | Editable programs | Simulator or lab pages | Interviews |
| --- | --- | --- | --- | --- | --- | --- |
| [Distributed Systems](https://stiwarilbj.github.io/BitLearn/#distributed-systems) | 14 | 111 | 771 | 252 | 72 | 14 |
| [Distributed Systems Architecture and Design](https://stiwarilbj.github.io/BitLearn/#distributed-systems-architecture-and-design) | 14 | 111 | 777 | 161 | 105 | 14 |

- The original 96 lessons keep their IDs, bookmarks and progress. The 15 new lessons (1999–2013) sit between 168 and 169. The two new units cover group membership, gossip, consistent snapshots, agreement, faulty participants and the limits of testing. Each has optional replays on the final pages. Eleven earlier examples now run on simulated servers.
- Part 27 (2014–2124) follows Night Watch through storage, replication, scheduling, streams, multi-region data, caching, long workflows, offline editing, upgrades and failure testing. Its final lesson brings the five observatories online together.
- Every lesson has an editable example and two hands-on pages. There are 82 Python server examples across the courses. They execute locally in a browser worker with a simulated network, clock and storage. No machines are provisioned. The timeline is drawn from the run and can be played, paused or stepped through. Compare the last recorded values with the previous run. Long traces disclose when the display stops at 70 events.
- Each 45-minute interview has a brief, clarifying questions, adjustable estimates, a drawing that grows with each decision, failures to consider and a simulator. Activities are optional. There are no grades or quiz gates.

## Where to find it

`src/systems/` and `src/blueprint/` hold the lesson pages, hands-on activities and cases. `src/distributed.ts` keeps the order and replays. `src/sims/` supplies the models and controls. `src/run/cluster/cluster.py` schedules the practice servers and `src/run/Machines.tsx` renders their recorded events. The lesson indexes and case links are in [the two course guides](https://github.com/stiwarilbj/BitLearn/blob/main/PLANS.md#two-distributed-systems-courses).

## How it was checked

- `npm test` and `npm run build` cover the course data, page mix, programs, models, interview diagrams, estimates, progress, TypeScript and offline bundle. Explicit component extensions keep the build working on case-insensitive Macs. The tests cover a new reader taking work, a vote arriving too early, memory being cleared on restart and duplicate offline inserts in SQL.
- `npm run test:systems` and `npm run test:blueprint` exercise all 222 lessons offline, all 28 cases and the navigation, player, bookmarks and practice views. A custom deposit edit checks that the Python output and the displayed balance both change. The browser tests also load a profile with the original 96 lessons completed.
- `npm run test:sims -- 89 184` and `npm run test:sims -- 1999 2124` reach the goals on 22 and 120 simulator pages. The separate lab pages run in the lesson walkthroughs.
- `npm run test:cluster -- 1 7 8 32 500 10001 38526 66577 142700 725479 840001 999999` compares every original and edited server example with CPython under twelve seeds. Native Python is only a developer check.
- `npm run test:sync` uses isolated profiles and simulated Google sign-in and Drive responses. This tests merge, backup and restore without accessing a learner’s Google account.
