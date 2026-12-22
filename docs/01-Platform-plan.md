> **Earlier planning draft** · See the [current BitLearn plan](05-BitLearn.md) for the chosen name, desktop website, expanded catalog and Machine Learning release.

# Bitflip · A personal computer science lab

**Revised planning brief** · Bitflip is the proposed working name. The product is a free personal website for university-level computer science, professional development and technical interviews. Each visit should make it easy to understand one difficult idea through a short visual problem.

[Choose a course](02-Course-menu.md) · [Try the first 24 lesson outlines](03-Opening-collection.md) · [Review the 13 selected features and local technology plan](04-Decisions.md)

## 1 · The product in one minute

Open the site. Three illustrated servers show versions 8, 7 and 8. A successful write is marked 8. You tap the closest server. Its reply says 7. A small timeline lets you rewind and change where the request goes. Choose the fastest server that can see your change. The diagram identifies the precise guarantee you just enforced. One short question tests it under different conditions.

The next screen offers **Continue**, **Explore freely** and **Save for review**. You can close the website at any point. Returning tomorrow brings you back to the relevant step.

[Brilliant's instructional approach](https://brilliant.org/about/) is the reference for the pace, friendly illustrations, active problem solving, explanations and visible progression. Use original CS artwork, examples, diagrams and wording. Make the main interaction immediately obvious. A hard concept should feel approachable without losing its technical meaning.

### Decisions carried forward

| You chose | Design response |
|---|---|
| University students, professionals and interview candidates | Begin with a direct problem, define unfamiliar terms on demand and offer advanced follow-ups. |
| Undergraduate coverage with graduate depth | Give each large subject a coherent sequence. Put harder counterexamples, assumptions and derivations beside the relevant lesson. |
| Very little code | Every core lesson has a visual route. Selected DSA lessons offer prefilled Python. SQL belongs in database labs. JavaScript and C++ appear only where their particular behavior matters. |
| Short, concept-driven learning | Target 1–10 minutes. Allow sub-minute observations. Replace narrative arcs with progress through the subject itself. |
| Playful artwork, both themes, no mascot | Colorful objects carry meaning. Occasional people can appear in a usability example. No recurring character or presenter. |
| Personal and entirely free | No purchase flow, account wall, hosted model, paid infrastructure, advertising or external runtime service requirement. |
| No competitive or social platform | No streaks, points, rankings, competitive programming, public profiles, friends or study groups. A manually initiated shared editor is the one collaboration tool. |

## 2 · The first screen and navigation

Skip the marketing page. Open directly into **Learn**. The initial view has one clear action and a small number of alternatives.

- **First visit** · A playable preview of “Which value comes back?” followed by three choices, Distributed Systems, DSA to Pass Interviews and Large Language Models. A search field can go straight to DNS, transformers or any published concept.
- **Returning visit** · A large illustration of your active subsection, its next lesson and time estimate. Underneath, show the next few lessons in sequence, then one useful review if available. Example resume line — “You last saw version 9. Which replicas can you read from now?”
- **Taking a break from a course** · Pin another subject without losing the first position. Keep shortcuts to recently opened labs and saved traces.
- **New content** · Add a course to the personal library as soon as it has a playable subsection. Give it a clear scope. The long-term course menu belongs in planning until the lessons exist.

| Destination | Main task | Key behavior |
|---|---|---|
| **Learn** | Resume or start | Restore the exact step and offer a quick recap if time has passed. |
| **Courses** | Search subjects, courses and lessons | Search aliases match both “Big O” and “asymptotic cost.” Results show the course and a time estimate. |
| **Map** | See how ideas relate | Open a focused neighborhood of prerequisites, applications and next topics. Offer the same links as a list. |
| **Labs** | Experiment without an assessment | Reset the starting state, change assumptions, compare two runs and save an interesting case. |
| **Review** | Revisit previously difficult ideas | Choose one to three fresh questions with reasons for the recommendation. Stop freely. |

Keep **Saved**, **Settings** and **Lesson Studio** in a secondary menu. Search remains available from each main destination. On a phone use five bottom navigation items. Inside a lesson hide global navigation behind a clear exit that saves progress.

## 3 · Course page and progression

A course opens with a distinctive illustration, a one-sentence question and a **Resume** or **Start** button. Immediately below, show the sequence of subsections. Open the current one and collapse completed ones. Each lesson shows its title, illustrated concept, time and a quiet state marker.

**Example** · Distributed Systems → Replication and stale reads. Eight nodes progress from a single write through message delays, session guarantees and a final routing challenge. A click on a completed node offers the last attempt, retry and free exploration. All later lessons are inspectable. If an advanced lesson assumes an unfamiliar skill, offer a short bridge and remember where to return.

**Map design** · Start with five broad clusters. Zoom into a course to see prerequisites and applications around one selected concept. For instance, replication leads to stale reads, consistency models and system design. Caching has separate branches for processor caches, HTTP, shared services and LLM inference. A labeled edge explains why two concepts connect. Render only the current neighborhood until the learner expands it.

## 4 · What a lesson feels like

| Moment | Learner experience |
|---|---|
| Observe | A sentence and a diagram make the question concrete. Show only variables that matter to the current step. |
| Predict | Tap an element, mark a range, move a slider or choose a possible outcome. Let the learner explore first when the idea is unfamiliar. |
| Test | Play a short state change. Offer pause, one step forward or back, reset and compare when each actually helps. |
| Understand | Highlight the first meaningful divergence. Explain the cause in a few sentences, name the formal idea and show a small counterexample. |
| Transfer | Change one premise and ask the learner to use the same reasoning. Avoid asking them to repeat a memorized answer. |
| Finish | Show what they have just learned and offer the next lesson or an open sandbox. |

A 35-second lesson can combine the first three moments into one tap and give one line of explanation. A ten-minute challenge can repeat the loop across several decisions. Never add steps just to satisfy a template.

**Hints** · Start with a pointer to the relevant observation. Then suggest a smaller case. Finally show the reasoning with a replay. A learner may reveal the answer, retry with fresh input or continue. The AI tutor is available on request. It stays out of the way of the core explanation.

**Interview mode** · After solving, answer “What assumption did you use?”, “How much work did it take?” or “When would you pick another design?” Mark parts of the diagram to justify the answer, select a reasoning chain or reveal a concise model response for self-assessment. For architecture questions, accept several designs that meet the stated constraints. Expose the trade-offs. No countdown or public scoring.

**Final challenges** · Each course ends with a new situation combining earlier concepts. A system design course might ask for a low-latency feed, then change the freshness requirement. A neural networks course might offer a dataset a linear boundary cannot separate. A long finale is divided into independently resumable decisions.

## 5 · Artwork and interaction direction

**A light, illustrated textbook with moving parts.** Leave breathing room around one central diagram. Use a rounded, legible typeface, large mathematical symbols, restrained outlines and short plain-language prompts. Technical terms and equations can expand inline. Monospace belongs on data, bit patterns and the occasional snippet.

| Subject | Recurring visual vocabulary | Example of meaningful movement |
|---|---|---|
| Distributed systems | Soft blue server blocks, numbered version tiles, coral packets | A packet arrives, then its version tile changes only when applied. |
| Algorithms | Golden tiles, movable brackets, violet comparison beams | Eliminated positions fold down while the candidate stays visible. |
| ML and language models | Colored point clouds, layered cells, token chips, numeric grids | A selected weight brightens its contribution to the output. |
| Computer architecture | Snap-together logic tiles, switches, small registers | Wires highlight in order, with the register changing on a clock edge. |
| Networking | Illustrated devices, dotted routes, envelopes and buffers | A delayed packet moves through a queue beside a latency timeline. |

**Themes** · Light mode uses warm paper, dark ink and saturated accents. Dark mode uses deep navy surfaces and softer light accents. Redraw diagram fills and outlines for both. Preserve the same visual grammar and label every important color with a symbol, number or text. Provide system, light and dark options.

**Layout** · On a laptop, center the question and experiment with contextual controls close to the object. Open an inspector or code view beside it only when requested. On mobile, keep the question, current state and main control together. Offer large tap targets and alternatives to dragging. A full circuit editor can use a focused full-screen view.

**Motion** · A changed value should be easy to follow at a glance. Keep small transitions short. Give instructional sequences a pause button and discrete steps. Respect reduced motion and provide a plain text event log. Use [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) as a design goal and test with touch, keyboard, zoom and a screen reader.

## 6 · Persistent practice without gamification

Record two things separately. A lesson can be **finished** after a worked explanation. A skill can be **demonstrated independently** when the learner applies it correctly to a fresh case. The distinction makes the review queue useful without blocking progress.

- After a hint-heavy attempt, add a changed example to the next review.
- After independent success, try a related problem a few days later, then after a longer gap. Start with approximate intervals of 1, 3, 7 and 21 days and adjust from personal experience.
- After a missed review, offer a short example exposing the particular misconception and bring the skill back sooner.
- Default to at most three suggestions at a time. Show a reason such as “You identified a stale replica but mixed up two session guarantees.” Allow snooze, skip and manual selection.
- Save a useful diagram state, explanation or challenge to revisit. Later changes to the lesson should preserve the original edition or offer a clear migration.

## 7 · Open labs

Each lab has **Guided** and **Explore** views. Guided opens the current lesson. Explore copies its starting state into an independent workspace with extra controls. Going back restores the exact lesson attempt. Saved experiments can serve as personal practice prompts.

| Lab | Change | Inspect |
|---|---|---|
| Algorithms and data structures | Input order, duplicate values, boundaries, traversal choices | Operations, retained candidates, complexity and a comparison trace |
| Replication and networks | Links, latency, message order, retries, packet loss and replica versions | Request history, read values, queue size and violated guarantees |
| Neural networks | Points, activations, weights, layers, learning rate | Activations, loss, gradient direction and decision surface |
| Attention | Tokens, scores, mask, values and head selection | Normalized weights and contributions to one vector |
| Circuits and CPU | Inputs, gates, clock ticks, registers and miniature instructions | Signals, truth tables and before-and-after registers |
| SQL | Sample data and prefilled queries | Joined rows, grouping behavior, constraints and resettable output |

## 8 · Naming directions

| Candidate | Why it could work | Visual direction |
|---|---|---|
| **Bitflip** · my recommendation | Short, recognizable and tied to a tiny interactive action. It can also suggest an error, which suits debugging exercises. | A rounded tile flips between 0 and 1. |
| **Unroll** | Suggests unfolding a difficult idea one step at a time. | A folded strip opens into a trace. |
| **Bitloom** | Suits a broad subject map with many connected ideas. | Colored paths interweave into a simple mark. |
| **Stepwise** | Makes the learning pace immediately understandable. | Three offset squares form a small staircase. |
| **Tinkerbit** | The most playful choice, especially suited to open labs. | Colorful logic blocks click together. |
| **Trace** | A concise, developer-oriented name that emphasizes inspection. | One line connects a sequence of state changes. |
| **Node & Edge** | Emphasizes how ideas connect across subjects. | Two differently shaped nodes share a link. |
| **CS in Motion** | The clearest description if immediate recognition matters most. | A small sequence of diagram frames. |

These are creative suggestions for a personal project. Name, trademark and domain availability have not been checked.

## 9 · What to prioritize

1. **Decide on the learning experience.** Try the three sample problems on paper. Identify which explanations feel too slow, too shallow or genuinely surprising.
2. **After a separate decision to build, test one lesson.** Start with the stale-read example. Verify visual polish, dark mode, phone ergonomics, instant step controls, restore and a fresh check.
3. **Create the 24-lesson pilot.** Make the basic lesson editor alongside the three simulation types. Validate the review queue, map, local backups and optional Python trace.
4. **Complete Distributed Systems.** Reuse the timeline for networking, concurrency and system design. Begin the next extended course based on which subject is most useful.
5. **Expand the labs and optional tools.** Add SQL, neural networks, circuit design, the on-device tutor and private shared editing in independently testable pieces. Follow the [technical plan](04-Decisions.md) for the mobile route and performance checks.

**Current status** · A planning draft with proposed examples and targets. No application, integrations, paid services, model downloads or deployments have been created.
