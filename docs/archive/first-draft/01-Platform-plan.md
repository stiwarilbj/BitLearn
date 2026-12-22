# A computer science lab you can rewind

**Planning draft** · No implementation decisions are final. The concept is a CS-only learning website where learners can predict what a computer will do, run a small experiment, rewind it, change one rule and prove their understanding in a new situation.

| To make this decision | Read this |
|---|---|
| What should the platform feel like, and how should it work? | This plan |
| Which subjects are worth teaching? | [Course menu · 20 areas and 16 standalone ideas](02-Course-menu.md) |
| Could the actual lessons be fun and rigorous? | [One concert, three mysteries · 36 lessons and three worked examples](03-Opening-collection.md) |
| Which features, technologies and integrations should we choose? | [Decision sheet · start with the first eight questions](04-Decisions.md) |

## 1 · The pitch

**Homepage headline** · *Two people just bought the last ticket.*

**Next line** · *You control the order of events. Can you find out how it happened?*

The first thing a visitor sees is a seat, two phones and a button for each buyer's next action. In under a minute, the visitor can cause or avoid a double booking. When two confirmations appear, the page offers **Rewind one step**. When only one appears, it asks **Can you get both phones to say yes?** The rest of the site opens from that experiment.

[Brilliant's CS offering](https://brilliant.org/cs/) and its [learning paths](https://brilliant.org/help/features/what-are-learning-paths/) are useful references for guided sequences, short interactive problems and checks. Our distinctive feature would be letting a learner **inspect the history of a system and branch from any decision**. A person who learns the controls in a ticket puzzle should recognize them in an algorithm, a processor and a neural network.

### The people to design for first

| Learner | Question they bring | First route | What a good outcome looks like |
|---|---|---|---|
| Curious beginner | “Could I understand programming?” | No-code gate puzzle → F1 → optional Python | They change a rule and predict the result on a new case. |
| CS student | “I have seen binary search. Why do my bounds keep breaking?” | Search for a concept → A1 boundary challenge → targeted review | They explain which positions remain possible and why the range shrinks. |
| Working developer | “How did the app sell one seat twice?” | C1 challenge → counterexample → B3 or S1 when available | They reproduce the failure and defend a fix under stated assumptions. |

**Recommended primary audience** · Curious beginners and early CS students. Offer experienced learners a “Try the challenge” shortcut. Advanced depth is a separate choice from reading level. A demanding lesson can still use plain language.

**Scope rule** · Every lesson should teach a computational idea or a skill needed to build, reason about or evaluate computing systems. Math earns a place when it explains something concrete, such as why a dot product changes lighting. Ethics earns a place through choices such as how a ranking rule distributes attention.

## 2 · How the library fits together

| Level | Job | Example |
|---|---|---|
| Subject area | Groups related courses and explains how to start | Algorithms |
| Course | A promise a learner can complete and a final task | Search Without Guessing |
| Subsection | One coherent cluster of skills | Halving the search space |
| Lesson | One playable investigation | Five looks before showtime |
| Step | A single meaningful action | Reveal a card and indicate which positions are impossible |
| Skill | Reusable evidence across lessons | Preserve all possible answers when narrowing a range |

**Standalone topics** · A topic ending in @ becomes one course with its own subsections, lessons and completion. It can appear in several collections. For example, Recursion@ could appear in Programming, Algorithms and Languages while keeping one progress record. The @ is planning shorthand. Learners see the course title.

**Paths** · A path is an ordered playlist of existing courses for a goal such as “Understand a web request.” It can include a standalone course. Assign prerequisites to specific skills, offer a short bridge when one is missing and allow learners to proceed. Avoid creating a second copy of the lesson for another path.

**Search vocabulary** · A search for “off by one,” “less than or equal” or “last index” can surface a specific boundaries lesson. Show why the result matched, its parent course and the smallest useful prerequisite. A result that requires typing should indicate that before a mobile learner opens it.

## 3 · The website, screen by screen

Start with four learner destinations, **Home**, **Explore**, **Practice** and **Notebook**. Keep global search and account controls nearby. Add a separate Labs destination when several open-ended simulations exist. The first version can keep experiments within their courses.

| Screen | What appears first | Primary action | A detail worth getting right |
|---|---|---|---|
| Public home | Playable ticket puzzle, then three course previews and a sample result | Try a move | Offer “Browse all courses” immediately for learners with a specific goal. |
| Optional welcome | Goal, comfort level and preferred activity | Get a starting point | Ask after the first useful action. Make the questions skippable and editable. |
| Learner home | Resume card with the exact paused problem, one small review and one next choice | Continue | If new, show one recommended starting problem. If caught up, offer a new challenge. |
| Explore | Search, subject areas, standalone courses and goal paths | Preview a course | Filters for depth, estimated time, coding requirement, language and device needs. Keep the learner's filter state on return. |
| Subject page | What the area helps you explain, starter course and related choices | Find my level | Show full courses and focused electives. Only advertise content that exists. |
| Course overview | A working miniature, outcomes, assumed skills, approximate time, four subsections and a preview of the finale | Start, resume or try the challenge | Expand the current subsection and show completed, skipped and available lessons distinctly. |
| Subsection | One goal, its three lessons and a short readiness check | Enter the next problem | Let a learner revisit any step without losing their current place. |
| Lesson | One question, the experiment, the current state and controls | Predict, step or check | Keep the task visible during feedback. Preserve the learner's work after an error. |
| Course finale | Unfamiliar problem, success criteria, scratch space and a test panel | Test a solution | Accept multiple valid strategies. Explain what the tests covered and what remains untested. |
| Practice | A short mix of due concepts, reasons and estimated duration | Start a set | Let the learner swap a problem, review the lesson or stop after one. |
| Notebook | Saved replays, personal explanations, bookmarks and projects | Reopen an experiment | Save the lesson version and starting conditions. Mark older examples clearly after revisions. |
| Progress | Skills demonstrated, evidence still needed and next suggested challenges | Inspect a skill | Link every label to a specific task. Make completion and independent performance separately visible. |
| Account and help | Save or sync, accessibility, reminders, privacy, export, deletion and issue reporting | Adjust preferences | Put a short “Report a problem” action on every lesson, with a preview of what gets sent. |
| Author workspace | Drafts, reviewers, interactive preview, test cases, versions and learner reports | Preview as a learner | Begin with a structured editorial template. Build a dedicated editor only when authoring volume warrants it. |

### Four journeys worth rehearsing

1. **Guest to learner.** A visitor follows a link to a puzzle, finishes a trial, sees one related course and chooses whether to save across devices. Preserve the attempt either way. Explain that guest progress belongs to this browser and can disappear if local data is cleared.
2. **Returning learner.** “You had narrowed 31 possible passes to 7.” Resume at that state, with a two-action recap or restart. Keep the earlier attempt available for comparison.
3. **Experienced learner.** A learner opens A1 directly, solves a fresh challenge and gets credit for demonstrated skills. Offer the two missing boundary lessons. Leave every skipped lesson available.
4. **Stuck learner.** After a repeated mistake, offer to replay the first divergence, work a smaller example or visit a prerequisite. Return them to the exact original state after the detour.

### What the interface should feel like

**Recommended direction** · A calm, illustrated technical workbench. Warm light background, ink-dark text, restrained blues for the learner's actions and amber for changed state. Pair every color with a label, shape or icon. Keep code and counters in a legible monospace face. Give each course a visual object such as a wristband, stack of cards or pair of phones.

**Wide screens** · The experiment takes roughly two thirds of the workspace. The prompt, current prediction, hints and explanation take the rest. Pin step controls below the experiment. A small history strip lets the learner select any past decision. Show a second run only on request.

**Phones** · Stack the prompt, experiment and primary action. Use one move per tap, a list alternative to diagrams and an expandable history. Collapse code into an optional panel. If a future project genuinely needs a keyboard, offer an equivalent reasoning exercise plus a way to save the typing task for later.

**Motion and access** · Animate a changed value only when it helps explain causality. Provide pause, single-step, undo, reduced motion and a text account of changes. Avoid drag-only interactions, time pressure, sound-only cues and color-only state. Set [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) as the design target and test the core interactions with keyboard, screen reader, zoom and touch.

## 4 · How to make lessons worth playing

**Default length to test** · Five to ten minutes for a concept, fifteen to twenty-five for a final challenge. A subsection has two guided investigations and a third lesson that asks the learner to use the idea with less help. The opening collection ends each course with a project in that third slot. Adjust durations after observing learners.

| Moment | What the learner sees or does | Why it is there |
|---|---|---|
| Hook | A specific failure, mystery or goal | Gives the learner a reason to care about the concept. |
| Predict | Choose an outcome or mark a region before running anything | Makes the learner's current model visible. Allow “I don't know yet.” |
| Experiment | Advance, stop, change one choice and replay | Connects a decision to its consequence. |
| Explain | Point to the first relevant change, then see the formal concept and a concise example | Connects intuition to vocabulary and, where helpful, notation. |
| Repair or create | Update a rule, route, program or structure | Requires constructing a solution. |
| Use elsewhere | Solve the same underlying problem with a new surface story and different values | Checks whether the idea travels beyond the tutorial. |
| Save | Choose a replay or write a one-line takeaway | Leaves something personal to return to. |

The [Institute of Education Sciences practice guide](https://ies.ed.gov/ncee/wwc/PracticeGuide/1) informs the use of worked examples, retrieval, later review and explanation. The lesson lengths, thresholds and review intervals here are hypotheses to test.

### A small library of interactions

| Reusable format | Learner action | First use | Later reuse |
|---|---|---|---|
| **State table and rule editor** | Step, inspect values and change one rule | Gate scanner | CPU registers, lifetime diagrams, function calls |
| **Ordered collection** | Reveal, select a range, reorder or partition | Sorted pass IDs | Queues, sorting, memory pages |
| **Event timeline** | Advance one actor, drop an event or compare orderings | Double booking | Threads, networks, event loops, distributed systems |
| Graph builder | Connect nodes and watch a signal propagate | Route around a closed link | Logic circuits, syntax trees, neural networks |
| Query workbench | Predict rows, run a query and trace where each row came from | Duplicate guest counts | Analytics, indexes, data cleaning |
| Parameter experiment | Turn one control and compare runs against a goal | Fit a line to points | Rendering, audio, sensors, queueing |
| Code and test bench | Edit real code, run visible cases and inspect a failing input | Python version of a gate rule | Data structures, testing, small projects |
| Counterexample challenge | Find the smallest input that defeats a claim | Unsorted guest list | Proofs, algorithm design, testing, model evaluation |

Start with the first three formats. Share prediction controls, history, hints and accessible text between them. Each new format should have a second plausible course that will use it. A strong one-off can still be worth it if it teaches something the existing formats cannot.

**Replay contract** · A replay remembers the lesson edition, initial values, random seed where applicable and ordered choices. Rewinding then changing a choice creates a second run and keeps the original. A recorded simulation can be replayed exactly under the same rules. For unrestricted code with variable timing or external input, keep a recorded trace and label fresh executions separately.

### Feedback that helps without taking over

- **Mistake specific.** If the learner discards the wrong half, bring back the last visible comparison and ask which values could still match. Explain a correct guess when the reasoning is incomplete.
- **Three hint levels.** Draw attention to a fact, suggest an operation, then work a smaller example. A learner can request the full explanation. Offer a fresh independent attempt afterward.
- **Multiple correct answers.** Grade the conditions that must hold. A route-finding exercise can have several equally short paths. A search lesson can distinguish finding the item from guaranteeing a limit on comparisons.
- **Unexpected answers.** Show a concrete failed case if one is known. If the checker cannot judge a novel approach, say so and offer comparison with a worked example plus an issue report. Keep open reflection separate from automatically scored tests.
- **Failure recovery.** An interrupted run or broken widget never counts as an incorrect answer. Save the last stable step and provide restart, retry or a simpler equivalent view.

## 5 · Progress, practice and motivation

Keep two records. **Course progress** tells a learner where they have been. **Skill evidence** tells them what they have demonstrated. A learner can finish with hints, skip ahead by proving a skill or revisit an old concept without losing progress.

| Skill label | Proposed evidence | Next recommendation |
|---|---|---|
| Seen | Tried the idea or watched an example | One guided attempt |
| Practicing | Solved with help or repeated the same example | A new problem with fewer prompts |
| Independent | Solved an unfamiliar case and answered the key reasoning check unaided | Another context after a delay |
| Retained | Solved a different case independently in a later session | Occasional mixed practice or a harder application |

**Scheduling experiment** · Offer one review at the next session, another around a week later and a later mixed review if it still seems useful. On difficulty, offer a smaller case, then a fresh one. Cap the default set at three items. Display reasons such as “You found the pass, but the last two positions were tricky.” Let the learner dismiss or reschedule.

**Weekly loop** · Choose a personal goal, complete a few investigations, revisit a skill and save a project or explanation. A personal gallery of “things I can explain” is a fitting reward. Keep reminders opt-in. Test optional streaks only if learners want them. Avoid lives, penalties for hints and public rankings in the pilot.

**Social layer, later** · Start with a link to a clean puzzle that opens at the same starting state. A separate opt-in action can share a reviewed replay. Ask for a preview before sharing. Keep notebooks private by default. Private pairs are a more manageable next step than public comments, which bring moderation and safeguarding work.

## 6 · Producing the curriculum

**Ownership** · One person can hold several roles, but make the passes distinct. A subject author specifies the idea, an interaction designer chooses the action, a reviewer tries to disprove the checker, and a learner tests comprehension. Track authorship, review date and the lesson edition.

### The brief every lesson needs

1. One observable learning outcome and the minimum prerequisite skills.
2. A scenario, opening question, initial state and list of permitted actions.
3. The correct reasoning, valid alternative answers, two likely misconceptions and the evidence that separates them.
4. Three graduated hints, an explanation, a fresh check and a later review variant.
5. A reference run, a common wrong run, edge cases and expected outcomes.
6. Text and keyboard equivalents, narrow-screen behavior and a reduced-motion version.
7. A rough time estimate, a method for saving progress and a record of which evidence the learner earns.
8. A source or derivation for technical claims and an explicit note on what a simplified model leaves out.

**Editorial workflow** · Pitch → paper test → interactive draft → subject review → accessibility and device checks → small pilot → publish → revise. Preview the answers and each hint path. Check empty lists, repeated values, interrupted lessons, restart, previous attempts after a content update and alternative correct solutions. Keep an earlier published edition available for old replays or offer an explained migration.

**Scope reality** · Thirty-six lessons imply 36 independent checks and at least 36 review variants if every lesson gets one of each. Those need authoring and review. Measure the hours for the first three representative lessons before estimating the full release. Separate time spent building a reusable simulator from time spent authoring its next example.

## 7 · How the parts would fit together

**Technology is a choice for later.** The [decision sheet](04-Decisions.md) pairs specific tools with experiences they would enable. These are the responsibilities to plan for regardless of the stack.

| Part | What it owns | Important boundary |
|---|---|---|
| Content library | Courses, subsection order, steps, skill links, variants and published editions | Store lesson meaning separately from its visual presentation. |
| Lesson player | The current prompt, experiment, history, hints and navigation | A page refresh can restore a stable checkpoint. |
| Simulation or code environment | The rules, visible state, controlled inputs and outputs | A simplified model states its assumptions. A real program is labeled as such. |
| Assessment | Valid outcomes, reasoning checks, known misconceptions and hint use | Explain why a case failed. Never treat a timeout of the platform as learner failure. |
| Learner records | Attempts, resume point, independent checks, review queue and saved work | A skill can serve several courses. Keep the learner's notes separate from aggregate analytics. |
| Recommendations | Missing prerequisites, requested goals, recent trouble and due reviews | Begin with transparent rules. Every recommendation should explain itself. |
| Publishing and quality | Review state, reports, test fixtures, rollback and accessibility checks | A correction should preserve earned progress and explain material changes. |

**Account policy to try** · Start as a guest. Offer an account for sync when there is progress worth saving. On sign-in merge completed work, preserve divergent attempts and ask which unfinished run to resume. Give people an export and deletion route. Decide the target age range and launch regions before collecting personal data or enabling classroom, AI or community features.

**Running code** · Begin with authored simulations. If Python is selected, plan a separate, restricted execution environment without access to account data, an interrupt button, resource limits, controlled network behavior and resettable storage. A worker can keep the interface responsive. Treat isolation as its own design and review task. The relevant platform references are [MDN on workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers), [frame sandboxing](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe) and [content security policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP). Client results are appropriate for personal practice. Revisit assessment integrity separately before offering verified credentials.

**Optional AI tutor** · First author the most common hints. Later, let learners explicitly ask for a different explanation of the current step. Show what context would be sent, omit account details and unrelated notebook content, and provide a non-AI route. Require the tutor to use the actual state and lesson objective. Keep the simulator or tests responsible for correctness. Evaluate against known wrong turns, plausible alternate solutions, misleading prompts and requests to reveal the answer. Track cost and instructor corrections before expansion.

## 8 · A release sequence with stopping points

| Stage | Deliverable | Evidence to move on |
|---|---|---|
| **0 · Plan and playtest** | Choose audience, course set and interaction style. Run the three paper activities in [the opening collection](03-Opening-collection.md). | People can start a puzzle, describe a discovery and use the idea elsewhere. Confusing instructions have been revised. |
| **1 · One great lesson** | After approval to build, make C1 lesson 04 with step, rewind, a hint, a fresh check, reset, text alternative and resume. | Learners can recover from an error on phone and desktop and identify why two confirmations occurred. |
| **2 · Private mini-library** | Three connected lessons per course, nine total. Add Explore, course pages, guest progress, one short practice set and issue reporting. | A new visitor finds a relevant lesson, finishes a short sequence and resumes it later. At least one author besides the original designer can prepare a variant from the brief. |
| **3 · Opening release** | Expand to 36 lessons, including three finales. Add a notebook, optional sync, review variants and a stable publishing process. | Each complete course passes technical and accessibility review. Returning learners can solve changed cases. Support and authoring effort are understood. |
| **4 · Grow by demand** | Choose D1, B1 and N1, a deeper Python path or a different set based on learner requests. Introduce one new kind of lab at a time. | A new course fills a documented gap and justifies the ongoing maintenance of its tools. |
| **5 · Optional audiences** | Choose one expansion such as classrooms, professional projects, paired play or an AI tutor. | A defined audience asks for it and someone owns privacy, support, reliability and recurring cost. |

**Nine-lesson pilot detail** · Use F1 lessons 01, 04 and 05 with a short introduction to updating a count. Use A1 lessons 01, 04 and 05, ending with a changed deck. Use C1 lessons 01, 02 and 04 with a recap of valid orderings. Each is a short sampler. Name it as such until the remaining subsections are ready.

### What to measure

| Question | Suggested measure | Decision it should inform |
|---|---|---|
| Can people begin? | Visitors who take a meaningful first action divided by visitors who see the playable prompt | Revise the opening prompt, controls or loading experience. |
| Did the explanation help? | Among learners who missed a concept, proportion solving a fresh related case after feedback | Rewrite the feedback or change the exercise. |
| Can they transfer it? | First independent successes on a changed exit problem divided by learners who attempt it. Report non-attempts separately. | Decide whether a lesson is ready to publish. |
| Does it stick? | Later independent successes among those offered and attempting a delayed check. Also report return and attempt rates. | Adjust review frequency and difficulty. |
| Is the experience equitable? | Compare completion issues by input method and device where volunteered or observable without sensitive profiling. Include direct usability sessions. | Prioritize accessibility and performance fixes. |
| Can we keep producing this? | Author and reviewer hours per tested lesson, broken steps, support reports and runtime cost per completed lab | Reuse, narrow or retire costly interactions. |

**Primary outcome** · How many learners independently solve a new problem using an idea they encountered in an earlier session each week? Pair the count with the success rate and the number offered the check. A weekly count alone can rise simply because traffic grew.

### Business and operating choices

**Start with a free pilot.** If the goal is a public resource, make the content easy to link, budget for ongoing review and consider grants or sponsorship with editorial separation. If the goal is a subscription, keep at least one complete course and its practice free. A paid tier could offer deeper projects, optional coaching or additional collections. If schools are the goal, first test teacher-assigned links and a simple explanation of skill evidence. Save rostering, grade exchange and institutional sales for a real partner.

**Budget drivers** · Authoring and reviewing lessons, building each new simulator, maintaining devices and browsers, optional code execution, AI usage, media delivery and learner support. Put a monthly ceiling on variable services before choosing them. A credible timeline needs the team size, polish target and measured time for the pilot lessons.

**What I would defer** · A large custom authoring platform, native apps, unrestricted server-side execution, public forums, leaderboards, formal certificates, billing and a general-purpose chatbot. Each can be reconsidered when a chosen audience or course requires it.

**Next decision** · Choose a primary learner, three courses, a preferred lesson style and one feature you want people to remember. The first eight prompts in [the decision sheet](04-Decisions.md) are enough for that conversation.
