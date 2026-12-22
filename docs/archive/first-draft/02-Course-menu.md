# What should we teach?

**A menu of 20 subject areas, 80 courses within them and 16 standalone course ideas.** Pick freely across levels. This is a long-term menu. The proposed opening collection has three courses.

## How to pick

- Choose an **area** such as **A** or write “Algorithms” to request a family of courses. The four entries are a suggested starting set.
- Pick an **individual course** such as **A2** to prioritize only that course. Use **@** after any topic you want to keep as a single independently browsable course. For example, “Operating systems, Recursion@, Git@” requests a family and two standalone courses.
- Give any pick a priority of **first**, **next**, **someday** or **skip**. If I suggest an area and you want it condensed, your @ takes priority. If you promote a subsection to a course, keep a short introduction in the parent and link to the deeper course.
- Each row in a subject table is one course. Read the middle column left to right as its ordered subsections. Each subsection would contain several interactive lessons. The last column gives you a sample activity. See [the opening collection](03-Opening-collection.md) for a fully expanded example.

**Level key** · **1** starts from everyday experience · **2** assumes a few basic ideas or the suggested bridge · **3** expects prior study or programming experience. These are entry recommendations. A learner can try an example before committing.

I checked breadth against [ACM, IEEE-CS and AAAI's CS2023 knowledge areas](https://csed.acm.org/knowledge-areas/). The grouping, course titles, sequences and activities here are original proposals. The menu deliberately includes theory, hardware, human factors and the social consequences of computing alongside programming.

## Choose a destination

| If you want to… | Start here | Then explore | Final challenge |
|---|---|---|---|
| Learn from scratch | F1 → F2 | D1 → A1 → E1 | Build a ticket scanner and catch a regression |
| Understand how a computer works | H1 → H2 | H3 → O1 → O2 | Explain why a tiny change made a program slow |
| Get good at solving problems | F2 → M1 → D1 | A1 → A2 → D3 → A3 → A4 | Solve an unfamiliar routing puzzle and defend the trade-off |
| Build an app people can use | F1 → W1 → U1 | W2 → W3 → B1 → Y1 → E2 | Ship a usable booking flow in a practice environment |
| Understand a production outage | N1 → W3 → B1 | C1 → B3 → S1 → S4 | Rebuild a timeline from traces and pick a recovery plan |
| Build an AI feature | F2 → M3 → M4 | V1 → I1 → I2 → I3 → I4 | Make a search tool and demonstrate a case where it fails |
| Make games and visual tools | F1 → M4 → G1 | G2 → G3 → G4 → U2 | Make a tiny playable scene with accessible controls |
| Study how languages work | F2 → D1 → T1 | L1 → L2 → L3 → L4 | Design a language for lighting a stage |
| Learn physical computing | F1 → H1 | R1 → R2 → R3 → R4 | Direct a simulated robot through unreliable readings |

These are optional routes across shared courses. A course keeps its progress everywhere it appears. The full routes become available as the catalog grows. The first three courses stand alone.

## F · Programming foundations

| Course and level | Subsections in order | One activity |
|---|---|---|
| **F1 · How Programs Think** · 1 | State → decisions → loops → functions and tests | Run an entrance scanner and find the first person it lets in by mistake. |
| **F2 · Python by Experiment** · 1 | Values and types → strings and lists → dictionaries → functions and files | Turn a messy set list into running times, then add a song with a missing duration. |
| **F3 · JavaScript and Events** · 2 | Values and scope → event handlers → promises → event loop | Reorder two responses so the most recent search wins. |
| **F4 · Modeling with Objects** · 2 | Identity → state and methods → composition → interfaces | Swap two payment simulators without changing the ticket desk. |

## D · Data structures

| Course and level | Subsections in order | One activity |
|---|---|---|
| **D1 · Choose a Data Structure** · 1 | Lists → stacks and queues → sets → maps | Choose different storage for undo, a waitlist and duplicate check-ins. |
| **D2 · How Collections Work** · 2 | Memory layouts → resizing → links → hashing and collisions | Move a capacity slider and see the cost of copying a growing list. |
| **D3 · Trees and Priority Queues** · 2 | Traversals → search trees → balancing → heaps | Repair a skewed search tree and compare the longest search before and after. |
| **D4 · Structures for Big Inputs** · 3 | Tries → disjoint sets → range queries → approximate membership | Choose a structure for autocomplete under a memory limit. |

## A · Algorithms

| Course and level | Subsections in order | One activity |
|---|---|---|
| **A1 · Search Without Guessing** · 1 | Linear search → halving → boundaries → cost and strategy | Find a guest among 31 sorted pass IDs using no more than five comparisons. |
| **A2 · Sorting and Growth** · 2 | Counting operations → insertion → partition and merge → stability | Sort runners by time while preserving registration order for ties. |
| **A3 · Routes Through Graphs** · 2 | Graph models → breadth and depth → weighted routes → heuristics | Add a slow bridge and watch the route with the fewest hops lose. |
| **A4 · Designing Algorithms** · 3 | Greedy choices → counterexamples → dynamic programming → reconstruction | Break a tempting packing rule, then recover the items in the best solution. |

## M · Mathematics for computer science

| Course and level | Subsections in order | One activity |
|---|---|---|
| **M1 · Logic and Sets** · 1 | Boolean rules → quantifiers → sets → relations | Expose a faulty eligibility rule with the smallest possible guest list. |
| **M2 · Proofs for Programmers** · 2 | Counterexamples → direct proofs → induction → loop invariants | Rearrange a proof that a search never discards a possible answer. |
| **M3 · Counting and Probability** · 1 | Sample spaces → counting → conditional probability → expected cost | Decide whether an alert is useful after changing the base rate. |
| **M4 · Linear Algebra in Motion** · 1 | Vectors → dot products → matrices → bases and projections | Turn a square into a stage in perspective with two transformations. |

## T · Theory of computation

| Course and level | Subsections in order | One activity |
|---|---|---|
| **T1 · Machines That Recognize Patterns** · 1 | States → transitions → regular languages → equivalent machines | Wire a turnstile that accepts only valid tap sequences. |
| **T2 · Grammars and Parsing** · 2 | Productions → derivations → parse trees → ambiguity | Make one expression produce two trees and fix the precedence rules. |
| **T3 · What Can Computers Decide?** · 3 | Abstract machines → encodings → simulation → limits of decidability | Run a paper machine and distinguish a long run from a proof of nontermination. |
| **T4 · Thinking About Complexity** · 3 | Input size → growth → verification → tractability | Compare checking a proposed timetable with finding one from scratch on tiny instances. |

## L · Programming languages and compilers

| Course and level | Subsections in order | One activity |
|---|---|---|
| **L1 · How Languages Handle Values** · 2 | Names and scope → references → closures → evaluation order | Watch two closures remember different environments. |
| **L2 · Build a Tiny Interpreter** · 2 | Tokens → syntax trees → evaluation → error messages | Invent commands for stage lights and highlight the exact ambiguous instruction. |
| **L3 · Types as Design Tools** · 2 | Product and sum types → inference → generics → exhaustive cases | Remove an impossible ticket state by redesigning its type. |
| **L4 · Inside a Compiler** · 3 | Intermediate forms → control flow → optimization → code generation | Remove redundant work while preserving all observable outputs of a small program. |

## H · Digital logic and computer architecture

| Course and level | Subsections in order | One activity |
|---|---|---|
| **H1 · From Bits to Circuits** · 1 | Representation → gates → adders → memory cells | Connect switches to build a four-bit counter and predict overflow. |
| **H2 · Build a Tiny CPU** · 2 | Registers → arithmetic unit → instructions → fetch and execute | Route one instruction through a working model and explain every changed register. |
| **H3 · Why Memory Is Slow** · 2 | Memory hierarchy → cache lines → locality → misses | Paint the same image in two traversal orders and count cache misses. |
| **H4 · Modern Processor Design** · 3 | Pipelines → hazards → prediction → parallel execution | Reorder independent instructions to remove bubbles in a simplified pipeline. |

## O · Operating systems and systems programming

| Course and level | Subsections in order | One activity |
|---|---|---|
| **O1 · Who Gets the CPU?** · 1 | Processes → context switches → scheduling → fairness | Give an audio player enough time without starving a background task. |
| **O2 · Virtual Memory** · 2 | Address spaces → pages → translation → eviction | Translate a virtual address and decide which page to evict under pressure. |
| **O3 · Files That Survive a Crash** · 2 | Blocks → directories → buffering → recovery | Pull simulated power between two writes and recover a consistent directory. |
| **O4 · Systems Programming in C** · 3 | Layout → pointers → allocation and lifetimes → file I/O | Trace which object is still alive when a function returns. |

## N · Networking and the internet

| Course and level | Subsections in order | One activity |
|---|---|---|
| **N1 · Where Does a Click Go?** · 1 | Names and addresses → routes → requests and responses → caches | Follow a poster image from a browser to its origin, then reload it. |
| **N2 · Reliable Delivery** · 2 | Packets → acknowledgments → loss and reordering → flow control | Drop a packet and reconstruct a message without duplicate bytes. |
| **N3 · Routing a Network** · 2 | Local links → prefixes → route choice → convergence | Disconnect a link and predict which routers change their next hop. |
| **N4 · Real-Time Media** · 3 | Latency → jitter → buffering → adaptation | Balance smooth audio against delay during a simulated live concert. |

## B · Databases

| Course and level | Subsections in order | One activity |
|---|---|---|
| **B1 · SQL Detective** · 1 | Rows and filters → joins → groups → missing values | Find who attended without counting a guest twice after a join. |
| **B2 · Design a Database** · 2 | Entities → keys → normalization → constraints | Redesign a booking sheet so editing a venue changes exactly one record. |
| **B3 · Transactions in Practice** · 2 | Atomicity → isolation → conflicts → retries | Reproduce a double booking, then test a transaction that rejects one buyer. |
| **B4 · Inside a Query Planner** · 3 | Scans → indexes → join strategies → plan estimates | Change a filter's selectivity until a scan becomes the better choice in the model. |

## C · Concurrency and parallel computing

| Course and level | Subsections in order | One activity |
|---|---|---|
| **C1 · The Last Ticket** · 1 | Event order → races → safe claims → retries | Act as the scheduler and make two buyers receive the same seat. Then prevent it. |
| **C2 · Threads and Locks** · 2 | Shared state → critical sections → lock ordering → deadlock | Freeze a kitchen with two cooks and two tools, then change the borrowing rules. |
| **C3 · Asynchronous Programs** · 2 | Tasks → queues → cancellation → backpressure | Stop a slow autocomplete result from overwriting a newer one. |
| **C4 · Thinking in Parallel** · 3 | Splitting work → dependencies → reductions → speedup limits | Add workers to an image processor until coordination dominates. |

## S · Distributed systems and cloud infrastructure

| Course and level | Subsections in order | One activity |
|---|---|---|
| **S1 · Design a Service** · 2 | Traffic estimates → balancing → queues → caches | Handle a ticket drop within a budget while keeping a latency target. |
| **S2 · Copies That Disagree** · 3 | Replication → stale reads → partitions → reconciliation | Let two offline devices edit a playlist and decide what a merge should preserve. |
| **S3 · Containers and Deployment** · 2 | Images → processes → health checks → rollouts | Roll out a faulty version, read health signals and choose when to roll back. |
| **S4 · Reliability Engineering** · 3 | Service goals → metrics and traces → overload → incident response | Locate a slow dependency in a trace and compare two mitigations under the same load. |

## E · Software engineering and developer tools

| Course and level | Subsections in order | One activity |
|---|---|---|
| **E1 · Debugging by Evidence** · 1 | Reproduction → observations → hypotheses → regression tests | Shrink a broken playlist to the smallest input that still fails. |
| **E2 · Working in a Codebase** · 2 | Version history → branches → reviews → continuous integration | Use a commit graph to isolate the edit that broke a build. |
| **E3 · Testing Beyond Examples** · 2 | Boundaries → properties → doubles → integration tests | Design a test suite that catches five subtly broken implementations. |
| **E4 · Software Design Trade-offs** · 3 | Boundaries → dependencies → contracts → refactoring | Replace the alert system while minimizing the modules that must change. |

## W · Web and application development

| Course and level | Subsections in order | One activity |
|---|---|---|
| **W1 · Build a Web Page** · 1 | Semantic HTML → cascade → layout → responsive design | Make a festival schedule readable at three widths and with enlarged text. |
| **W2 · Interactive Interfaces** · 2 | Events → state → rendering → asynchronous views | Repair a seat map that loses the selected seat on refresh. |
| **W3 · APIs That Make Sense** · 2 | Resources → HTTP semantics → validation → pagination | Design an API for a changing waitlist and test page boundaries. |
| **W4 · Mobile and Offline Apps** · 2 | Touch input → lifecycle → local storage → synchronization | Take a simulated train underground and reconcile queued edits on arrival. |

## Y · Security and privacy

| Course and level | Subsections in order | One activity |
|---|---|---|
| **Y1 · Who Should See This?** · 1 | Identity → permissions → least privilege → audit records | Configure fictional staff roles so a snack vendor cannot read attendee addresses. |
| **Y2 · Designing for Privacy** · 1 | Data inventory → minimization → retention → consent | Remove fields from a sign-up form while preserving every necessary feature. |
| **Y3 · Secure Software Design** · 2 | Trust boundaries → validation → safe storage → dependency hygiene | Review a fictional data-flow map and put checks at the correct boundaries. |
| **Y4 · Defending a Service** · 2 | Baselines → alerts → triage → recovery | Use synthetic logs to separate a legitimate traffic surge from a service failure. |

## V · Data science and data engineering

| Course and level | Subsections in order | One activity |
|---|---|---|
| **V1 · Data You Can Trust** · 1 | Types → missingness → duplicates → provenance | Reconcile gate counts with sales and explain the unexplained rows. |
| **V2 · Visualize a Question** · 1 | Comparisons → distributions → scales → uncertainty | Fix a chart that makes a small change appear dramatic. |
| **V3 · Experiments and Inference** · 2 | Sampling → randomization → intervals → interpretation | Re-run a simulated experiment and explain why two estimates disagree. |
| **V4 · Streaming Data Pipelines** · 3 | Ingestion → transformations → event time → late arrivals | Recompute a minute-by-minute audience count after delayed events arrive. |

## I · Artificial intelligence and machine learning

| Course and level | Subsections in order | One activity |
|---|---|---|
| **I1 · How Machines Decide** · 1 | Search → rules → features → basic classifiers | Compare a hand-written sorting rule with a learned boundary on unfamiliar shapes. |
| **I2 · Training a Model** · 2 | Data splits → loss → gradient descent → overfitting | Fit noisy points and watch the validation error change as the model grows. |
| **I3 · Neural Networks by Hand** · 2 | Weighted sums → activations → layers → backpropagation | Move one weight and follow its effect through a tiny network. |
| **I4 · Language Models and Retrieval** · 3 | Tokens → representations → attention → retrieval and evaluation | Build a set-list assistant and identify an answer unsupported by its retrieved notes. |

## G · Graphics, games and simulation

| Course and level | Subsections in order | One activity |
|---|---|---|
| **G1 · From Pixels to Pictures** · 1 | Color → coordinates → rasterization → blending | Paint a triangle by deciding which pixel centers lie inside it. |
| **G2 · A Camera in 3D** · 2 | Transforms → camera → projection → depth | Frame a stage from the balcony and fix a clipping problem. |
| **G3 · Light and Shaders** · 2 | Normals → materials → texture sampling → shading | Turn a matte sphere into brushed metal by adjusting a lighting model. |
| **G4 · Game Systems** · 2 | Game loop → fixed time steps → collision → state machines | Keep a bouncing puck on the same trajectory at different frame rates. |

## U · Human-computer interaction, ethics and society

| Course and level | Subsections in order | One activity |
|---|---|---|
| **U1 · Design for Humans** · 1 | Mental models → affordances → feedback → usability testing | Diagnose why people tap a noninteractive seat label. |
| **U2 · Accessible by Design** · 1 | Semantics → keyboard access → visual contrast → alternatives to motion | Buy a ticket with a keyboard and repair the step where focus gets lost. |
| **U3 · Fairness in Algorithms** · 2 | Labels → subgroup errors → thresholds → competing objectives | Compare two allocation policies and explain who benefits from each. |
| **U4 · Technology and Power** · 1 | Incentives → persuasive design → ranking → accountability | Change the ranking goal of a music feed and observe whose work disappears. |

## R · Embedded systems, robotics and the physical world

| Course and level | Subsections in order | One activity |
|---|---|---|
| **R1 · Meet a Microcontroller** · 1 | Inputs → digital outputs → timing → interrupts | Program a simulated crossing light that responds to a button during a countdown. |
| **R2 · Reading Noisy Sensors** · 2 | Sampling → calibration → filtering → thresholds | Stop a stage light flickering when the sensor hovers near its cutoff. |
| **R3 · Feedback and Control** · 2 | Setpoints → error → proportional control → oscillation | Tune a motor to reach a mark quickly without overshooting it. |
| **R4 · Robot Navigation** · 3 | Coordinates → localization → planning → replanning | Guide a delivery rover around a moving obstacle with imperfect position data. |

## Standalone course candidates

These @ marks are suggestions you can accept, remove or replace. Each entry has its own page, progress, prerequisites and final challenge. “Link from” shows where it would also be discoverable. An introductory concept may appear in another course, but the detailed lessons have one home.

| Pick and level | Subsections in order | Final challenge | Link from |
|---|---|---|---|
| **X01 · Recursion@** · 1 | Smaller problems → base cases → call stack → backtracking | Recover a lost file in nested folders while tracing every return. | F, A |
| **X02 · Big O@** · 1 | Count work → compare growth → combine costs → cases | Find the input size at which a higher setup cost starts to pay off. | A, D |
| **X03 · Dynamic Programming@** · 2 | States → recurrence → caching → reconstruction | Recover the best sequence of non-overlapping shows with different values. | A |
| **X04 · Git Without Fear@** · 1 | Snapshots → branches → merge conflicts → recovery | Preserve two teammates' edits in a simulated repository. | E |
| **X05 · Regular Expressions@** · 1 | Characters → repetition → grouping → anchors | Extract valid seat references from messy text without matching partial IDs. | T, L |
| **X06 · Unicode and Emoji@** · 1 | Code points → encoding → graphemes → normalization | Fix a counter that splits a flag or a family emoji in half. | F, W |
| **X07 · Floating Point@** · 2 | Binary fractions → rounding → accumulated error → tolerances | Repair a simulation that stops one tick late. | H, M |
| **X08 · The Shell@** · 1 | Paths → streams → pipes → composition | Build a pipeline over a disposable collection of fictional logs. | O, E |
| **X09 · DNS@** · 1 | Hierarchy → recursion → records → caching | Explain why two visitors still see different versions of a site after a move. | N |
| **X10 · Caching@** · 2 | Hits and misses → eviction → invalidation → freshness | Keep a schedule fast without displaying a canceled show beyond a stated limit. | S, H, N |
| **X11 · Rust Ownership@** · 2 | Moves → borrowing → mutable access → lifetimes | Route a shared music buffer through readers and a single editor. | L, O |
| **X12 · How Search Engines Work@** · 2 | Crawling a toy web → inverted indexes → ranking → evaluation | Build a tiny search engine for a festival guide and test ambiguous queries. | I, D |
| **X13 · Attention in Transformers@** · 3 | Embeddings → query and key scores → masking → weighted values | Calculate one toy attention head and spot where future information leaked. | I |
| **X14 · Procedural Generation@** · 2 | Seeds → noise → constraints → playability | Generate a cave and guarantee a path between entrance and exit. | G, A |
| **X15 · Audio Programming@** · 1 | Waveforms → sampling → mixing → filters | Rebuild a short sound by matching a displayed waveform, with sound optional. | G, R |
| **X16 · Quantum Computing Basics@** · 2 | Qubit states → single-qubit gates → measurement → entanglement | Predict and compare measurement distributions on a tiny circuit simulator. | H, M |

## Three ways to narrow the menu

| Direction | First three | What makes it a coherent choice | What it postpones |
|---|---|---|---|
| **One concert, three mysteries** · recommended | F1, A1, C1 | Three entry points into the same world. Broad enough to test different interests. | A continuous programming-language sequence |
| **Learn to program** | F1, F2, E1 | One skill grows across the three courses. A learner ends with a working, tested program. | The more unusual systems simulations |
| **Computer science for developers** | C1, B3, S1 | The same failure is examined as an event order problem, a data problem and a service design problem. | A gentle general introduction for absolute beginners |

**My first additions to the recommended set** would be D1, B1 and N1. These extend the scanner, ticket ledger and web request into a connected six-course path. If people mainly ask for coding practice, move F2 ahead of all three.

To make your selection, use [the decision sheet](04-Decisions.md) or just send names in chat.
