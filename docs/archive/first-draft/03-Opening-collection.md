# One concert, three mysteries

**Proposed opening collection** · Three independently playable courses · Four subsections per course · Three lessons per subsection · 36 lessons total, including three final projects.

The venue is an old planetarium hosting its first live show. Doors open in an hour. The team needs to fix a gate scanner, search the guest list and explain a double booking. Each course opens with a problem a curious beginner can investigate. The optional coding extensions can go deeper.

Use one recurring detail, **seat C7**, across the courses. In F1, C7 is the value read by a scanner. In A1, it is a record to find. In C1, it is a resource two people want. At the end, let the learner explain why finding a seat, checking its availability and claiming it are three different operations.

The setting is an experiment. The underlying lessons should also work with a library loan, a multiplayer lobby or a shared bicycle. Prove that by switching contexts for the independent checks.

## F1 · How Programs Think

**Promise** · Follow a small program, predict what it will do and change a rule with confidence. No prior code. Start with movable rules and offer a Python view. The final project has a complete visual route and an optional written version.

| Subsection | Lesson | What the learner does | Evidence of understanding |
|---|---|---|---|
| 1 · State | **01 · Before doors open** | Set capacity and attendance, then advance three arrivals. | Distinguish what can change from the fixed capacity. |
| 1 · State | **02 · The borrowed number** | Copy a count to a sign, admit a guest and predict both displays. | Explain why the copied number is stale. |
| 1 · State | **03 · One out, two in** | Reconstruct a missing event from the final attendance. | Find a valid sequence and recognize another valid answer. |
| 2 · Decisions | **04 · Choose a gate** | Route passes using a single yes/no rule. | Predict both branches, including the rejected case. |
| 2 · Decisions | **05 · The 101st guest** | Adjust the admission test at the exact limit. | Pass the cases below, at and above capacity. |
| 2 · Decisions | **06 · Staff or guest?** | Combine a valid credential check with two possible entrance types. | Find a counterexample to an overly permissive rule. |
| 3 · Loops | **07 · Scan the line** | Advance one scan at a time and mark the current position. | Predict whether an empty line runs even once. |
| 3 · Loops | **08 · Count the accepted passes** | Put the counter update in the correct branch. | Count accepted passes across mixed input. |
| 3 · Loops | **09 · Stuck at the gate** | Fix a loop that never moves past a rejected pass. | Explain what changes on every iteration and why it stops. |
| 4 · Functions and tests | **10 · Two gates, one rule** | Replace duplicated decisions with a named rule. | Predict how changing one rule affects both gates. |
| 4 · Functions and tests | **11 · Try to break it** | Choose a short set of inputs to expose three faulty rules. | Cover an empty line, a rejected pass and the final free place. |
| 4 · Functions and tests | **12 · Open the doors** | Build and test the entrance controller for a new venue. | Admit only eligible people up to capacity and keep the count accurate. |

### Lesson 05 in full · The 101st guest

**What appears first** · A counter shows 99 people inside. The sign says capacity 100. Two visitors have valid passes. “How many people should the gate admit?” The learner taps 0, 1 or 2. No syntax appears yet.

1. **Commit to a prediction.** Keep it visible. Play the existing rule, which admits a valid visitor whenever the current count is at most 100. The counter advances to 100, then 101. Pause at the second decision.
2. **Inspect the moment of failure.** Show two columns, “Before checking” and “After admitting.” Ask which number the gate actually compared with capacity. Stepping backward should reveal 100 immediately before the error.
3. **Repair the rule.** Offer “below capacity,” “at capacity” and “at or below capacity.” Also allow “the new count would be at most capacity” as an equivalent repair when testing one arrival at a time.
4. **Respond to the exact mistake.** For “at capacity,” show that the gate refuses a guest at 99. For “at or below,” freeze the gate at 100 and ask, “How many free places are there right now?” A correct answer gets a replay of the two runs side by side.
5. **Change the setting.** An elevator permits eight people. Seven are inside and a party of two must travel together. Ask the learner to change the rule. One empty place is insufficient. Check that the current count plus the entire party fits.
6. **Offer real code.** Reveal the matching Python comparison in a future coding version. Let the learner change one operator and run the same tests. A successful visual solution already completes the core lesson.

**Hint sequence** · “Look at the count before the gate opens.” → “What happens when the count already equals capacity?” → Show one worked example with a capacity of three, then return to a fresh case.

**Exit check** · At seven of eight, a party of one succeeds and a party of two fails. A learner who has only memorized “less than” will need to reconsider the size of the incoming group.

**Author note** · This gate processes one arrival at a time. State that assumption. C1 deliberately removes it.

## A1 · Search Without Guessing

**Promise** · Choose a search strategy, keep track of what is still possible and explain when sorting helps. Use distinct numeric pass IDs first. Introduce duplicate keys only after a successful exact search.

| Subsection | Lesson | What the learner does | Evidence of understanding |
|---|---|---|---|
| 1 · Linear search | **01 · Find guest 42** | Reveal one wristband at a time in an unordered tray. | Find the ID and count inspections. |
| 1 · Linear search | **02 · Are they missing?** | Decide when an absence claim is justified. | Explain why an unseen card might still match. |
| 1 · Linear search | **03 · The lucky first card** | Compare the same strategy on three orders. | Distinguish a lucky run from a worst case. |
| 2 · Halving | **04 · The list is sorted** | Reveal one value and shade only impossible positions. | Point to the ordering fact that justifies each elimination. |
| 2 · Halving | **05 · Five looks before showtime** | Find a pass among 31 sorted IDs in five inspections. | Keep the target in the remaining range at every step. |
| 2 · Halving | **06 · One card out of order** | Move one card and reproduce a false absence. | State the condition under which halving is safe. |
| 3 · Boundaries | **07 · Keep the middle?** | Repair bounds that repeat the same comparison. | Make the range shrink on every unsuccessful step. |
| 3 · Boundaries | **08 · The empty interval** | Search for a missing ID between two adjacent IDs. | Stop at the right time and identify an insertion point. |
| 3 · Boundaries | **09 · First matching wristband** | Find the earliest of several equal group IDs. | Continue in the correct direction after an equal comparison. |
| 4 · Cost and strategy | **10 · Double the crowd** | Compare inspection counts as the tray grows. | Predict a worst-case bound for 63 sorted IDs. |
| 4 · Cost and strategy | **11 · Worth sorting?** | Spend a fixed budget on sorting, then run repeated searches. | Pick a strategy using the supplied setup and lookup costs. |
| 4 · Cost and strategy | **12 · Run the help desk** | Route one-off, repeated and changing lookup requests. | Defend a strategy for each workload and diagnose a broken assumption. |

### Lesson 05 in full · Five looks before showtime

**The physical puzzle** · Give someone 31 face-down index cards sorted by distinct pass ID, smallest on the left. They know the target ID is present. One inspection reveals a card and lets them compare it with the target. They must identify the target by revealing it. Which position would they choose first if the target could be anywhere?

1. **Let them try.** A learner can open any card. Use a fixed deck for a run and reveal it after the attempt. Never move the target to punish a choice.
2. **Show the risk of the first move.** Choosing position 8 leaves up to 23 cards on the right. Choosing position 16 leaves at most 15 on either side. Ask which choice gives the smaller worst case. A lucky hit on card 8 still counts as a hit.
3. **Work one path.** In this particular sorted deck the target is at position 23. Revealing positions 16, 24, 20, 22 and 23 gives “too small, too large, too small, too small, found.” After each comparison the learner marks the remaining positions. Make the distinction between a position and the ID printed there explicit.
4. **Catch a reasoning error.** If the learner removes the higher half after seeing a value below the target, keep their choice visible. Ask, “Could a smaller card to the left possibly hold the larger ID?” Let them undo the decision.
5. **Challenge the guarantee.** Show the worst possible remaining counts after each miss, starting at 31 and falling to 15, 7, 3, 1 and 0. Ask why four inspections can guarantee success for 15 cards and cannot do so for 31.
6. **Transfer.** A sorted archive contains 63 numbered tapes. The learner gets six inspections. In a second archive, one tape is out of order. Ask for a safe strategy and a reason.

**Alternative controls** · A numbered list with “inspect here,” “keep lower positions” and “keep higher positions” exposes the same puzzle without precise pointing. Announce the remaining range after each move.

**Exit check** · Require a justified elimination on a new deck and recognition that an unordered tray breaks the guarantee. A lucky five-click result alone is inconclusive.

## C1 · The Last Ticket

**Promise** · Explain how correct-looking individual actions can give an incorrect result together. The learner controls time. No knowledge of databases or threads is required.

| Subsection | Lesson | What the learner does | Evidence of understanding |
|---|---|---|---|
| 1 · Event order | **01 · Two phones, one seat** | Compare the seat ledger with the two phones. | Distinguish a screen's remembered value from the current record. |
| 1 · Event order | **02 · Take the next step** | Advance either buyer while keeping each buyer's own steps in order. | Produce two different valid orderings. |
| 1 · Event order | **03 · Can this happen?** | Reconstruct a timeline from partial receipts. | Identify an impossible ordering and the missing prerequisite. |
| 2 · Races | **04 · Both saw available** | Create two confirmations for C7 from one seat. | Point to the precise decision that used stale information. |
| 2 · Races | **05 · One line lies** | Compare a final ledger with the history of confirmations. | Explain why a single final owner does not prove only one success. |
| 2 · Races | **06 · Faster is still fallible** | Shrink a delay and hunt for a failing ordering. | Distinguish less frequent failure from prevention. |
| 3 · Safe claims | **07 · Check and claim** | Replace two separate steps with one indivisible conditional claim. | Predict both possible winners and the losing response. |
| 3 · Safe claims | **08 · Lock the right thing** | Compare a lock per phone, per seat and per venue in the model. | Preserve the one-winner rule while allowing independent seat sales. |
| 3 · Safe claims | **09 · Test every order** | Explore all orderings of a tiny two-step model. | Explain what exhaustive checking establishes within that model. |
| 4 · Retries | **10 · The reply went missing** | Drop a confirmation after a successful claim. | Explain why a timeout leaves the result unknown. |
| 4 · Retries | **11 · One request, twice** | Attach a stable request ID to repeated submissions and store the outcome with the claim. | Replay an existing result without issuing a second reservation. |
| 4 · Retries | **12 · Reopen the box office** | Protect a two-seat sale against overlap and a lost reply. | Demonstrate one owner per seat, correct confirmations and safe retries in the model. |

### Lesson 04 in full · Both saw available

**Opening line** · “Ada and Jo have confirmations for seat C7. The venue has exactly one C7. Can you make that happen again?”

**Play it on paper** · Use one seat card, two buyer cards and two slips of paper for confirmations. Each buyer gets two actions in order. First, read the seat card and remember what it says. Second, if that earlier reading was “available,” write the buyer's name on the card and take a confirmation slip. Otherwise, report sold out. The flawed second action never rechecks the card.

| Move | Seat card after move | Ada remembers | Jo remembers | Confirmations |
|---|---|---|---|---|
| Start | Available | — | — | None |
| Ada reads | Available | Available | — | None |
| Jo reads | Available | Available | Available | None |
| Ada acts | Ada | Available | Available | Ada |
| Jo acts | Jo | Available | Available | Ada and Jo |

**The teaching moment** · Pause before Jo's final action. Ask two different questions. “Who owns the seat right now?” and “What does Jo's phone remember?” If the answers match, replay only the earlier read and Ada's write. If the learner blames the display, hide both screens and count the two confirmation slips.

**Rewind** · Return to just after Ada's read. Let Ada act before Jo reads. The second buyer now sees “taken.” Keep both histories side by side and ask for the first point where the histories diverge. Introduce the term *race condition* after the learner has made both outcomes happen.

**Later repair in lesson 07** · Each buyer now asks one shared desk to claim the seat only if it is still free. In this simplified model the desk finishes checking and assigning before it accepts another claim. It issues a confirmation only for success. Either buyer can win. Two buyers cannot both win.

**Author's answer key for lesson 09** · Write A for Ada's next action and J for Jo's. The original two-action model has six possible sequences. AAJJ and JJAA give one confirmation. AJAJ, AJJA, JAAJ and JAJA give two. The repaired model has two single-action orderings, AJ and JA. Both succeed for the first buyer only. These counts describe possible orders, with no assumption that all are equally likely.

**What the model leaves out** · One desk, one authoritative record, no cancellations, no payment processor and no server crash. Lesson 10 adds a missing reply. B3 later asks how a database can enforce a claim. S2 asks what changes when there are multiple copies.

**Exit check** · Two library patrons request the last copy of a book. Give the learner three proposed fixes, refreshing the screen faster, disabling a single patron's button, or making the shared desk check and claim in one step. Ask them to produce a failing order for one of the weaker fixes and defend the stronger one.

## What remains after each course

| Course | Keep in the learner's notebook | Try later with fresh data |
|---|---|---|
| F1 | A working entrance rule, its edge cases and an optional Python version | Route groups onto a ferry with limited capacity. |
| A1 | Two search replays annotated with which positions were impossible | Locate the earliest version of an app with a persistent bug, given that the bug stays present once introduced. |
| C1 | A before-and-after timeline and a one-sentence safety rule | Allocate the final shared bike when two kiosks request it. |

**Optional finale after all three** · The show moves to a smaller auditorium. Find a guest's reservation, verify that their party fits and handle two desks offering the same replacement seats. Let learners choose to fix one layer at a time. A final report shows which assumption each repair depends on. This follow-on project is outside the 36-lesson count.

## First playtest, before building a lesson engine

1. **Invite people from the intended audience.** Try a complete beginner, a CS student and someone who writes software. If one audience is the clear priority, recruit more from that group. Ask before recording anything.
2. **Prepare three cheap props.** Two counters and two passes for F1, 31 numbered cards for A1 and a seat card with confirmation slips for C1. Give each learner one or two activities, changing the order across sessions.
3. **Read only the opening prompt.** Observe their first action. If they ask how the rules work, record the exact question before explaining. Distinguish a confusing control from a confusing concept.
4. **Withhold the names of the concepts.** Ask “What changed?” and “What would break your fix?” before introducing the terms. Record whether the learner can explain a cause in their own words.
5. **Give the new setting.** Track independent success, success after a hint, or still stuck. If volunteers return, use a new example after a delay. Treat an early handful of sessions as design feedback.
6. **Choose the first digital lesson.** Prefer a puzzle people can start unassisted, where the replay changes their explanation and where several can solve a fresh problem. If a popular puzzle teaches little, repair the exit check before expanding it.

Return to [the site plan](01-Platform-plan.md) or [choose a different opening collection](02-Course-menu.md).
