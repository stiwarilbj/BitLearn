> **Earlier planning draft** · See the [current BitLearn plan](05-BitLearn.md) for the chosen name, desktop website, expanded catalog and Machine Learning release.

# The first 24 lessons

**Three independently playable subsections.** Each contains eight lessons. They sample the long courses before we invest in a full catalog. All 24 core activities are visual. Two optional code panels in the DSA subsection arrive prefilled. Nothing requires an empty editor.

[Course catalog](02-Course-menu.md) · [Website plan](01-Platform-plan.md) · [Technology and feature decisions](04-Decisions.md)

## 17.3 · Distributed Systems — Replication and stale reads

**Visual language** · Three rounded server blocks hold cards stamped with version numbers. A small triangle marks the leader. A packet slides between blocks only when the learner presses Step or Play. The screen always shows the last version each server applied.

**Assumptions for this unit** · One fixed leader, two followers, one record and an ordered stream of committed versions. A write can be acknowledged before every follower applies it. Reads ask for the latest value of a single record at the chosen replica. No failover or conflicting writers in this unit.

| Lesson | Target time | What you do | What you should see |
|---|---:|---|---|
| 1 · One write, three copies | 40 sec | Tap a new value at the leader. Predict how many replicas already have it. | A committed write can precede propagation to a follower. |
| 2 · Received versus applied | 2 min | Deliver a packet to B, then advance its application separately. | A message in a queue does not yet change the readable version. |
| 3 · Which value comes back? | 2 min | Pick a read destination while B and C lag by different amounts. | The same request can reach different versions. |
| 4 · I just saved that | 4 min | Reproduce a stale read after a successful write. Rewind and change only the read destination. | A client's observed value can go backward. |
| 5 · Remember the minimum | 3 min | Attach the acknowledged version to the next read. Select all eligible replicas. | A follower can safely serve this session once it has caught up enough. |
| 6 · Read twice, go backward | 3 min | Read a version written by someone else, then read from a lagging follower. | Monotonic reads protect earlier observations, including other people's writes. |
| 7 · What if the leader is unreachable? | 5 min | Try waiting, routing elsewhere or reporting that a fresh-enough read is unavailable. | The required guarantee determines which options are honest. |
| 8 · Final challenge — Keep the promise | 7 min | Route four reads through changing replica states. Meet the requested guarantee and explain one wait. | Freshness, latency and availability can require different decisions. |

**Estimated first pass** · 26 minutes 40 seconds, spread over as many sessions as desired.

### Play lesson 4 now

A label has changed from **Draft** to **Ready**. Your write succeeded at version 8. The application sends the next read to whichever server responds fastest.

| Replica | Last applied | Value | Response time |
|---|---:|---|---:|
| A · leader | 8 | Ready | 80 ms |
| B · follower | 7 | Draft | 12 ms |
| C · follower | 8 | Ready | 25 ms |

**First prediction** · Which value will the fastest response show? Choose A, B or C, then name the value.

**Experiment** · The fastest response comes from B. A blue line connects the successful write at A to the request that read Draft at B. Slide the timeline back. All three servers keep their current state. You may change the read destination exactly once.

**Second prediction** · Which server gives the quickest response that reflects at least your successful write?

**Feedback by choice**

- **A** — “Your change is visible. Another replica already has version 8. Can you save 55 ms?”
- **B** — “B answered in 12 ms. Its card still says 7. What number did the write confirmation give you?”
- **C** — “C has applied version 8 and answers in 25 ms. You kept the promise without returning to the leader.”

**Name the concept** · Read-your-writes means a later read in this session should reflect your completed write or a subsequent version. The version check works under the single ordered history assumed here. It does not ensure the newest global value.

**New case** · A holds version 10. B holds 8. C holds 9. Your last successful write was version 8 and you have since read version 9. Is B sufficient if you require only read-your-writes? What if you also require monotonic reads?

**Answer** · B meets the write floor of 8. Monotonic reads require at least 9 because you have already observed it. A and C qualify for both. The lesson tests the distinction by changing a single fact about the session. [Read-your-writes reference](https://jepsen.io/consistency/models/read-your-writes)

**Open sandbox** · Alter replication delays, choose what the session remembers, change destinations and compare response times. A text view lists versions in order. Any replay can become a fresh challenge by hiding the returned value.

---

## 03.4 · DSA to Pass Interviews — Binary search and boundaries

**Visual language** · Each tile shows its index above its value. Brackets mark the remaining interval. A hatched region marks discarded positions. A separate marker records the best answer still under consideration.

| Lesson | Target time | What you do | Interview skill |
|---|---:|---|---|
| 1 · Can I discard this half? | 45 sec | Inspect one sorted value and shade the impossible side. | Say what assumption makes elimination safe. |
| 2 · The search must shrink | 2 min | Repair an update that keeps revisiting the same midpoint. | Explain progress and termination. |
| 3 · One interval convention | 3 min | Move left-inclusive and right-exclusive brackets around a small array. | Keep the search range and insertion position distinct. |
| 4 · Equal is not enough | 4 min | Find the first matching value among duplicates. | Recognize a boundary problem inside an exact-match prompt. |
| 5 · Missing targets | 3 min | Insert a missing number at the beginning, middle or end. | Return an insertion point and check existence separately. |
| 6 · Binary search on the answer | 5 min | Find the smallest capacity that allows a fixed-order shipment within a day limit. | Identify and defend a monotone feasibility test. |
| 7 · Catch the boundary bug | 4 min | Find the smallest input that breaks a proposed rule. Optionally run prefilled Python. | Explain the bug using an invariant and a counterexample. |
| 8 · Final challenge — Choose and defend | 7 min | Solve an unlabeled minimum-feasible-speed prompt. Select an invariant, state the cost and answer a follow-up. | Defend the strategy under changed assumptions. Optional Python reveal. |

**Estimated first pass** · 28 minutes 45 seconds.

### Play lesson 4 now

**Prompt** · Find the first index whose value is at least 5.

| Index | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Value | 1 | 3 | 5 | **5** | 5 | 8 | 11 |

**You looked at index 3 and found 5. What next?**

- Return index 3.
- Keep index 3 as a possible answer and investigate smaller indices.
- Throw away indices 0 through 3 and continue right.

Choosing the first answer lights up a second 5 at index 2. “You found a match. Which word in the prompt are we still checking?” Choosing the third answer highlights the discarded candidates. The middle choice is correct.

**Step through the reasoning.** We use a range that includes its left end and excludes its right end. The right boundary can still be the eventual insertion position.

| Step | Indices still to inspect | Inspect | Fact learned | Next boundaries |
|---|---|---|---|---|
| 1 | 0 through 6 | Index 3 holds 5 | The first qualifying position is at or before 3. | Left 0, right 3 |
| 2 | 0 through 2 | Index 1 holds 3 | Positions 0 and 1 are too small. | Left 2, right 3 |
| 3 | 2 only | Index 2 holds 5 | Position 2 qualifies. | Left 2, right 2 |

**Answer** · The boundaries meet at index 2. Every value to its left is below 5. Every existing value from that index onward is at least 5.

**Interview follow-up** · Change the target to 6. The answer is index 5, where the value is 8. The target need not occur in the array. Change it to 12 and the insertion point is 7, just after the final item. An empty input gives 0.

**Cost check** · With constant-time indexed access, each comparison cuts the remaining search roughly in half. The iterative approach uses logarithmic time and constant auxiliary space. In lesson 6 a feasibility check can itself require a complete scan, so learners must account for that additional cost.

**Optional code surface** · A later lesson opens the corresponding working Python example. Edit the numbers or one comparison, run, then inspect each midpoint. The visual solution stays available for reference. Typing and reading code are optional.

---

## 27.3 · Large Language Models — Attention

**Visual language** · A single row of token tiles above a grid. Selecting a token highlights one row of scores. A shutter covers positions the token cannot use. Selecting an output reveals the contributions from each allowed value. Weight labels and numbers accompany the color scale.

**Assumptions** · A single causal self-attention head in a decoder-only model. Start with scalar values and precomputed scores. Later expose the small vectors. Keep the output of this head distinct from the eventual next-token probabilities.

| Lesson | Target time | What you do | What it teaches |
|---|---:|---|---|
| 1 · Where can this token look? | 40 sec | Select the current position and mark which earlier or current positions it may use. | A causal dependency has a direction. |
| 2 · Queries, keys and values | 3 min | Hold the keys fixed and change the query. Then change only a value. | How weights are chosen and what information is mixed are separate questions. |
| 3 · From similarity to a score | 4 min | Multiply paired coordinates, add them and apply the scale factor. | Where one attention score comes from. |
| 4 · The future token | 3 min | Move a mask over a three-token example and compare the output. | An unavailable position must contribute no probability mass. |
| 5 · Turning scores into weights | 4 min | Compare equal and unequal scores, then shift all visible scores by the same amount. | Softmax normalizes relative scores. |
| 6 · Mix the values | 3 min | Change one value and predict how much the output moves. | Weighted contributions can be traced numerically. |
| 7 · All positions at once | 5 min | Fill the allowed cells of a causal grid and inspect each row. | Parallel training can respect the order constraint. |
| 8 · Final challenge — Find the leak | 6 min | Diagnose a wrong mask, repair it and compute a new row with different scores. | Separate masking, weight normalization and value mixing. |

**Estimated first pass** · 28 minutes 40 seconds.

### Play lesson 4 now

**Prompt** · At position 2, this decoder should use positions 1 and 2, including itself. During training the full sequence is on screen. Can position 3 influence the result?

| Position | 1 | 2 · current | 3 · future |
|---|---:|---:|---:|
| Precomputed score | 0 | 0 | 0 |
| Value | 2 | 4 | 12 |
| Weight with the mask missing | ⅓ | ⅓ | ⅓ |

**Try it without the mask.** Equal scores give equal weights. The output is 6. Change only the future value from 12 to 30. The output becomes 12. The current position can now depend on information that should be unavailable.

**Repair it.** Cover the third score before normalization. The two allowed positions each receive half the weight. The output is 3, independent of the hidden value.

**A tempting mistake.** Set the future contribution to zero after normalization and leave the other weights unchanged. That gives 2. Ask the learner to add the remaining weights. They sum to two thirds. Removing the masked position before normalization or correctly renormalizing the allowed weights yields 3.

**Fresh check.** Give the first two visible positions normalized weights of one quarter and three quarters, with values 8 and 4. Hide a future value of 900. The correct output is 5. Ask which input can change without changing this row. Then ask whether 5 is the probability of the next token. It is a scalar head output in this simplified model.

**Go deeper.** Reveal how the scores arise from a scaled query–key dot product. Show different values for the same attention weights, then place two heads side by side in the next subsection. [Transformer architecture and masking](https://arxiv.org/abs/1706.03762)

## What the editor needs to capture

| Field | Distributed Systems | DSA | LLMs |
|---|---|---|---|
| Starting state | Replica versions, delays, session floor | Sorted input, target, bounds | Tokens, visible scores, values, mask |
| Allowed actions | Step, route, deliver, apply, wait | Inspect, move bounds, mark a candidate | Cover, uncover, adjust a score or value |
| Evidence of a misconception | Picks the fastest stale replica | Stops at any equal element | Zeros a value and keeps the wrong denominator |
| Correctness test | Required version and stated objective | First qualifying position and justified elimination | Visible weights and output, within a stated rounding tolerance |
| Accessible alternative | Ordered event log with status table | Numbered list with explicit bracket controls | Numeric grid with labeled visibility toggles |
| Explore freely | Change delays and requirements | Edit the array or target | Change scores, masks and values |

**Total guided time estimate** · 84 minutes 5 seconds across 24 lessons. These are planning estimates. Optional explanations, coding, repeated attempts and open labs are outside the estimates.

## What makes the pilot a useful test

- Can you start each investigation from its first sentence and picture?
- Can you predict the result, undo an action and explain why the answer changed?
- Does a second example expose memorization of the earlier answer?
- Can every core activity be completed on a phone, without a keyboard or account?
- Can the same editor produce a second example using different content and the same interaction?
- Does the interface stay responsive when a large optional module is unavailable or loading?

A full course ends with a cumulative interactive challenge. These three subsection challenges provide an earlier test of that format. They do not imply completion of the corresponding full courses.
