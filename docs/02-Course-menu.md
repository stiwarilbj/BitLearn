> **Earlier planning draft** · See the [current BitLearn plan](05-BitLearn.md) for the chosen name, desktop website, expanded catalog and Machine Learning release.

# The CS curriculum

**33 proposed courses · 5 collections · 4 extended courses**

For university students, working developers and technical interview preparation. Each course stands on its own. Each collection is a way to browse. You can open a concept directly or follow a sequence.

[Website plan](01-Platform-plan.md) · [Play through the sample lessons](03-Opening-collection.md) · [Feature and technology decisions](04-Decisions.md)

## How to read the plan

The proposed lesson budgets add up to **1,358 lessons across the full library**, including 352 for the four extended courses. This is a measure of the long-term ambition. Start with the 24 outlined pilot lessons, then revise scope based on what is useful. A lesson can be a 30-second observation, a 2–5 minute experiment or a 6–10 minute challenge. An extended course stays short at the lesson level.

| Size | Typical scope | How it ends |
|---|---|---|
| Short · 8–14 lessons | A focused practical skill, often finished over a few sittings | Resolve a new situation in the simulator |
| Standard · 20–36 | A coherent undergraduate topic or applied discipline | Combine two or more concepts in one challenge |
| Long · 40–64 | A full subject, including difficult cases and practical trade-offs | Diagnose, defend and improve a design or strategy |
| Extended · 80–96 | Multiple layers of a field, with undergraduate foundations and advanced extensions | Complete a sequence of linked decisions with checkpoints no more than ten minutes apart |

Every ordered list in the tables names course **subsections**. Each subsection contains short interactive lessons. The four extended courses have more detailed breakdowns below. Course numbers are planning references only. An interview course can link to an underlying lesson without asking you to complete it twice.

## 1 · Algorithms, theory and interviewing

| Course | Proposed lessons | Subsections in order | Final interactive challenge |
|---|---:|---|---|
| **01 · Data Structures** | 48 | Arrays and links → stacks and queues → sets and maps → hashing → trees → heaps → tries → graph representations → disjoint sets | Choose representations for five changing workloads, then measure what each change costs. |
| **02 · Algorithms** | 56 | Big O → recursion → invariants → searching → sorting → graph traversal → shortest paths → greedy choices → dynamic programming → amortized analysis | Identify a broken greedy rule, produce a counterexample and compare two valid repairs. |
| **03 · DSA to Pass Interviews** | **88** | Pattern recognition → array and string patterns → trees and graphs → recursion → optimization → mixed interviews | Solve a fresh prompt visually and defend the invariant, complexity and boundary cases. |
| **04 · Theory of Computation** | 40 | Finite automata → regular languages → pumping arguments → grammars → pushdown machines → Turing machines → decidability → complexity classes | Decide which model recognizes each language and explain why a weaker model falls short. |
| **05 · Discrete Math for CS** | 24 | Logic → sets and relations → counting → induction → graphs → elementary number theory | Use counting and modular cycles to predict when two repeating schedules coincide. |
| **06 · Probability and Statistics** | 28 | Events → conditioning → Bayes' rule → random variables → expectation and variance → sampling → intervals → experiments | Change the base rate and sample size, then defend or retract a claim about an alert. |
| **07 · CS Concepts for Technical Interviews** | 24 | Memory and processes → threads → networking → databases → caches → web fundamentals → explaining trade-offs | Respond to a sequence of follow-ups by selecting evidence, drawing a diagram and defending a concise answer. |

**Three distinct goals.** Data Structures explains how representations work. Algorithms explains why procedures are correct and efficient. DSA to Pass Interviews teaches which approach to select when a prompt gives no pattern label. CS Concepts for Technical Interviews covers the short oral questions that often sit outside coding and large system design rounds.

## 2 · Systems and hardware

| Course | Proposed lessons | Subsections in order | Final interactive challenge |
|---|---:|---|---|
| **08 · Computer Architecture** | 48 | Bits and number representations → floating point → gates and adders → registers → CPU datapath → instruction cycle → pipelines → caches → locality | Assemble a small processor, execute a short instruction trace and diagnose a performance bottleneck. |
| **09 · Operating Systems** | 52 | Kernel boundary → processes → scheduling → threads → synchronization → virtual memory → paging → filesystems → I/O → isolation | Balance responsiveness and throughput under CPU and memory pressure. |
| **10 · Concurrency** | 36 | Interleavings → races → critical sections → atomics → locks → deadlock → condition variables → memory visibility → progress guarantees | Find a failing schedule, repair the shared-state rule and verify a second schedule. |
| **11 · Compiler Design** | 44 | Tokens → grammars → parsing → syntax trees → scope and types → intermediate representations → control flow → optimization → code generation | Trace an expression through a miniature compiler and reject an optimization that changes its meaning. |
| **12 · Robotics and Embedded Systems** | 28 | Inputs and outputs → sampling → interrupts → sensor noise → state estimation → feedback → motion planning | Tune a simulated controller to reach the target despite noisy measurements. |
| **13 · Cybersecurity and Privacy** | 32 | Assets and trust boundaries → identity → authorization → data protection → least privilege → privacy and retention → defensive monitoring → recovery | Adjust a fictional system's permissions and data flows to satisfy its functional and privacy requirements. |

## 3 · Internet, databases and distributed systems

| Course | Proposed lessons | Subsections in order | Final interactive challenge |
|---|---:|---|---|
| **14 · Internet Fundamentals** | 24 | URLs → DNS → IP and ports → TCP and UDP → TLS purpose → HTTP requests and responses → GET, POST and other methods → status codes → cookies and caches | Rebuild the sequence behind a page load, a form submission and a cached reload. |
| **15 · Networking** | 36 | Link layer → addressing and subnets → routing → packet loss → reliable transport → flow and congestion control → latency and jitter → QUIC overview | Route a changing workload while balancing retransmissions, delay and throughput. |
| **16 · Databases and Management** | 56 | Data models → keys and constraints → relational algebra → joins → aggregation → indexes and B+ trees → query plans → transactions → isolation → recovery → alternative stores | Fix a duplicate result and a concurrency error, then justify an index under a changed workload. |
| **17 · Distributed Systems** | **96** | Failure models → time and order → consistency → replication → partitioning → consensus → transactions → streams → recovery | Run a replicated service through retries, delay, leadership change and recovery while honoring an explicit guarantee. |
| **18 · Scalability, Security and Reliability** | 48 | Capacity and bottlenecks → load balancing → caching → queues → service boundaries → authorization → observability → reliability targets → overload → recovery | Keep an architecture within its latency and error targets during a surge without losing access controls. |
| **19 · System Design Interviews** | 60 | Clarifying requirements → estimates → interfaces → records and access patterns → architecture → bottlenecks → failures → security → trade-offs → full practice rounds | Design a notification service, then handle a changed delivery guarantee and a large traffic burst. |
| **20 · Web Applications** | 32 | Browser rendering → events and forms → client/server state → HTTP contracts → sessions → caching → asynchronous updates → performance → accessibility | Repair a stale view, a duplicate submission and a slow first render in one visual application model. |

**A useful distinction.** Internet Fundamentals follows one request. Networking explains how packets get there. Distributed Systems asks what independent machines can promise together. Scalability, Security and Reliability examines how a service behaves under pressure. System Design Interviews asks you to choose and defend an architecture under incomplete requirements.

## 4 · Data science and AI

| Course | Proposed lessons | Subsections in order | Final interactive challenge |
|---|---:|---|---|
| **21 · Data Science** | 36 | Sampling → cleaning → missingness → visualization → descriptive statistics → experiments → confounders → interpretation | Recover a trustworthy comparison from incomplete data and explain a reversal across groups. |
| **22 · Artificial Intelligence** | 36 | Agents → search spaces → heuristics → games → constraints → planning → reasoning under uncertainty → reinforcement learning | Choose a strategy for a changing environment and explain a case in which it fails. |
| **23 · Math for Machine Learning** | 24 | Vectors → dot products → matrices → transformations → projection → slopes → partial derivatives → gradients → log probabilities | Follow how changing one parameter affects a prediction and trace the direction that reduces loss. |
| **24 · Machine Learning** | **88** | Features → fitting → loss → optimization → generalization → classical models → evaluation → advanced failure cases | Select a model and threshold, then defend the decision on a shifted population. |
| **25 · Neural Networks** | 56 | Neurons → activations → layers → loss → backpropagation → optimizers → convolution → sequence models → residual connections → normalization | Build a tiny nonlinear classifier and explain where a gradient disappears. |
| **26 · Natural Language Processing** | 32 | Text structure → normalization → tokenization → language modeling → embeddings → sequence tasks → retrieval → evaluation | Build a ranking strategy that works on synonyms and identify the effect of ambiguity. |
| **27 · Large Language Models** | **80** | Tokenization → embeddings → attention → transformers → training → alignment → inference → evaluation → retrieval and tools | Trace one generated token and diagnose a failure caused by missing context, sampling or retrieval. |
| **28 · New Tech — RAG, MCP, ADK and OpenClaw** | 24 | Retrieval and reranking → grounded answers → tool contracts → MCP → agent workflows → ADK → OpenClaw → permissions, testing and failure recovery | Inspect a simulated agent trace, fix a missing source and decide which tool action needs approval. |

**Depth without a long math detour.** Teach counting, basic number theory, probability and statistics directly. Introduce vectors, gradients, logarithms and matrix operations when the relevant ML experiment needs them. Optional derivation cards can go deeper while the main sequence remains visual.

## 5 · Human-computer interaction and developer tools

| Course | Proposed lessons | Subsections in order | Final interactive challenge |
|---|---:|---|---|
| **29 · Human–Computer Interaction** | 24 | Mental models → perception and attention → memory → interaction costs → human error → user studies → evaluation | Compare two interfaces using observed behavior and choose an informative follow-up test. |
| **30 · UI/UX Principles** | 24 | Hierarchy → spacing and typography → affordances → navigation → forms → feedback → accessibility → responsive states | Repair a confusing interface and test it using a keyboard, a narrow screen and enlarged text. |
| **31 · CI/CD** | 12 | Build artifacts → checks and dependencies → continuous integration → staged release → rollback | Repair a pipeline and select a safe rollback after a failed release. |
| **32 · Version Control — Git and GitHub** | 12 | Snapshots → working tree and staging → commits → branches → merges and conflicts → remotes and pull requests | Reconcile two changes while preserving both authors' intentions in a simulated history. |
| **33 · Terminal Use** | 10 | Paths → files → streams → filters → pipes → redirection and exit status | Assemble a pipeline and predict its output in a disposable virtual filesystem. |

The tools courses use diagrams, rearrangeable operations and a simulated terminal. GitHub is a subject of study. No account, external repository, live command shell or cloud build is required.

---

# Inside the four extended courses

Each subsection below budgets eight short lessons, including a challenge. A full course deliberately revisits earlier ideas in later subsections. The order is a recommendation. An experienced learner can open a later challenge directly and follow a link back if a prerequisite is unfamiliar.

## 17 · Distributed Systems · 12 subsections, 96 lessons

**Central question** · What can machines agree on when messages take time and failures are ambiguous?

| Subsection | Progression | A lesson you can manipulate |
|---|---|---|
| 1 · Partial failure | Processes → links → timeouts → ambiguous outcomes → retry safety | Drop the reply after a successful operation and distinguish what the server did from what the client knows. |
| 2 · Time and causality | Clock skew → happens-before → logical clocks → vector clocks → concurrent events | Rearrange events that have no causal dependency while preserving every sent message. |
| 3 · Replication and stale reads | Leaders and followers → propagation → read-your-writes → monotonic reads → lag | Pause replication, save a value and choose a replica that can safely answer. |
| 4 · Consistency models | Histories → linearizability → sequential consistency → causal consistency → eventual convergence | Slide operations within their invocation and response intervals to test a candidate ordering. |
| 5 · Partitioning data | Range and hash partitioning → skew → hotspots → rebalancing → consistent hashing | Add a node, count moved keys and identify the remaining hot key. |
| 6 · Quorums and partitions | Read and write sets → overlap → version choice → partition behavior → CAP under stated conditions | Split a five-replica cluster and mark which requests the two sides can complete under a particular policy. |
| 7 · Consensus | Terms → votes → leader election → replicated logs → commit rules → recovery | Partition a simulated Raft leader and predict which log entries survive. |
| 8 · Distributed transactions | Atomic commit → two-phase commit → coordinator failure → blocking → compensation | Crash the coordinator after prepare and identify which participants are allowed to decide. |
| 9 · Messaging and streams | Delivery semantics → duplicates → idempotence → ordering → offsets → backpressure | Replay a batch after a consumer restart without double-applying its effects. |
| 10 · Concurrent updates | Lost updates → version vectors → conflict policies → mergeable data types → convergence | Edit a set in two disconnected replicas and inspect the result of different merge rules. |
| 11 · Operating a distributed service | Tail latency → overload → retry storms → backoff → observability → incident diagnosis | Compare the same trace with and without synchronized retries. |
| 12 · Final design challenge | Specify a guarantee → choose a design → inject failures → recover → explain residual risk | Maintain session guarantees under lag, a network split and a lost acknowledgment. Explain when returning “temporarily unavailable” is necessary. |

**Advanced thread** · Distinguish safety from liveness, a concrete counterexample from a universal claim, and quorum intersection from a complete consistency protocol. Optional deeper reading includes [MIT's distributed systems sequence](https://pdos.csail.mit.edu/6.824/schedule.html) and [the Raft paper](https://raft.github.io/raft.pdf).

## 03 · DSA to Pass Interviews · 11 subsections, 88 lessons

**Central question** · What property of the input allows me to discard work without discarding a correct answer?

| Subsection | Progression | A lesson you can manipulate |
|---|---|---|
| 1 · Reading the question | Clarify assumptions → work examples → brute force → estimate cost → Big O | Change the input limit and compare the operation budgets of three strategies. |
| 2 · Arrays, strings and maps | Counting → membership → prefix sums → grouping → frequency differences | Replace a repeated scan with one remembered fact per value. |
| 3 · Pointers and windows | Opposing pointers → same-direction pointers → fixed windows → variable windows | Introduce a negative number that breaks a simple sum-window rule. |
| 4 · Binary search and boundaries | Exact search → lower bound → duplicates → monotone predicates → answer-space search | Move one boundary until the interval stops shrinking, then repair it. |
| 5 · Stacks, queues and linked structures | Parsing → monotonic stacks → deque → pointer updates → cycles | Rearrange links without losing reachability, then locate a cycle visually. |
| 6 · Trees and recursion | Base cases → return values → traversal → subtree information → ancestry | Decide what a recursive call must return to its parent to compute a diameter. |
| 7 · Heaps, intervals and greedy choices | Top k → merging → overlaps → scheduling → proof sketches | Break a tempting interval rule with three well-chosen inputs. |
| 8 · Graphs and grids | BFS → DFS → components → topological order → union-find → weighted paths | Add one edge that invalidates the original scheduling order. |
| 9 · Backtracking | Decision trees → constraints → pruning → restoring state → duplicate choices | Mark branches that can be skipped and justify why they cannot contain a solution. |
| 10 · Dynamic programming | Subproblem → recurrence → base case → evaluation order → space reduction → reconstruction | Build a table one dependency at a time and recover the choices behind the best value. |
| 11 · Mixed interview rounds | Unlabeled prompts → clarify → select → defend → test → handle follow-ups | Solve an unfamiliar problem, then respond to “What if the input arrives as a stream?” |

**Code policy** · Start with diagrams and movable operations. Selected lessons add a ready-to-run Python solution after an attempt. Change one line, inspect a failing input and compare the trace. Blank editors, timed rankings and competition scoring are outside this course.

## 24 · Machine Learning · 11 subsections, 88 lessons

**Central question** · What did the model learn, and under which conditions should we trust it?

| Subsection | Progression | A lesson you can manipulate |
|---|---|---|
| 1 · Problem formulation | Features → labels → supervised vs. unsupervised learning → objective | Change the target definition and see which predictions become useless. |
| 2 · Data and leakage | Sampling → train, validation and test splits → preprocessing → leakage | Remove a future-only feature and watch a suspiciously good score fall. |
| 3 · Regression | Residuals → squared and absolute loss → fitting → outliers | Drag an outlier and compare two fitted lines. |
| 4 · Optimization | Slope → gradient → step size → batches → convergence | Select a step size that converges on one surface and oscillates on a steeper one. |
| 5 · Classification | Scores → probabilities → thresholds → decision boundaries → costs | Move a threshold and count which decisions change. |
| 6 · Generalization | Capacity → bias and variance → cross-validation → regularization | Resample a dataset and compare the stability of simple and flexible models. |
| 7 · Trees and ensembles | Splits → impurity → pruning → bagging → boosting | Compare averaging unstable trees with fitting a sequence of corrections. |
| 8 · Neighbors and margins | Distance → scaling → nearest neighbors → margins → feature maps | Change a feature's units and see which points become neighbors. |
| 9 · Unsupervised learning | Clusters → initialization → distance assumptions → PCA → projection loss | Rotate a projection until two distinct groups become indistinguishable. |
| 10 · Evaluation | Precision and recall → ROC and PR curves → calibration → subgroup evaluation | Pick an operating point under an explicit cost for missed and false alerts. |
| 11 · ML in changing conditions | Drift → monitoring → retraining choices → uncertainty → final review | Explain why a formerly reliable decision rule fails after the population changes. |

**Advanced thread** · Use geometric and statistical reasoning to connect regularization, stability, optimization and evaluation. Make optional derivations inspectable one step at a time. [Stanford CS229](https://cs229.stanford.edu/) is a useful depth reference.

## 27 · Large Language Models · 10 subsections, 80 lessons

**Central question** · How does a sequence of text become a distribution over the next token, and what can go wrong along the way?

| Subsection | Progression | A lesson you can manipulate |
|---|---|---|
| 1 · Tokens | Text → bytes → subwords → vocabulary → context budget | Apply successive merges to a tiny corpus and compare sequence lengths. |
| 2 · Embeddings and position | Lookup → similarity → context → positional information | Swap two tokens and investigate what the representation remembers about order. |
| 3 · Attention | Queries, keys and values → scores → causal masking → softmax → weighted values | Remove a mask and catch a future token influencing an earlier position. |
| 4 · Transformer blocks | Multiple heads → residual paths → normalization → feed-forward layers → stacked blocks | Trace two parallel information paths and inspect the vectors where they recombine. |
| 5 · Pretraining | Prediction targets → cross-entropy → batches → optimization → data mix and scale | Compare the penalty for a confident wrong prediction with an uncertain one. |
| 6 · Post-training | Instruction examples → preferences → reward signals → optimization → limitations | Observe how a scoring rule can reward verbosity over correctness. |
| 7 · Decoding | Logits → temperature → top-k → nucleus sampling → stopping | Hold the random draw fixed and compare outcomes as the distribution changes. |
| 8 · Efficient inference | Prefill → decoding → KV cache → batching → quantization → memory cost | Trade context length for batch size within a fixed memory budget. |
| 9 · Retrieval and tools | Missing knowledge → retrieval → context construction → tool selection → evidence | Move one relevant document outside the retrieved set and diagnose the resulting answer. |
| 10 · Evaluation and limits | Factuality → robustness → long context → benchmarks → failure analysis | Inspect the path from text to output and decide which intervention a specific failure warrants. |

**Advanced thread** · Work with small explicit matrices before exploring multiple heads, KV-cache size and inference trade-offs. Teach a decoder-only example and identify which choices differ across architectures. See [Attention Is All You Need](https://arxiv.org/abs/1706.03762) for the original transformer architecture and [Stanford CS336](https://cs336.stanford.edu/) for deeper language modeling topics.

## Where specific topics live

These should open directly from search, even if you have never started the parent course. Where a term has several meanings, search shows the context next to it.

| Search for | Main home | Related view |
|---|---|---|
| Big O, asymptotic cost | 02 Algorithms | 03 interview time and space trade-offs |
| Recursion | 02 Algorithms | 03 subtree returns, backtracking and the call stack |
| Counting, probability, statistics, number theory | 05 and 06 | 23 and 24 for ML applications |
| Floating-point arithmetic | 08 Computer Architecture | 27 precision and quantization |
| DNS, TCP, UDP, HTTP, GET, POST | 14 Internet Fundamentals | 15 transport behavior and 20 web state |
| Caching | 18 Scalability, Security and Reliability | 08 CPU cache, 14 HTTP cache, 17 stale replicas and 27 KV cache |
| Git and GitHub | 32 Version Control | 31 CI/CD |
| Transformers | 27 Large Language Models | 25 neural network components and 26 language tasks |
| RAG, MCP, ADK, OpenClaw | 28 New Tech | 27 model behavior and 13 permission boundaries |

## Course 28 should be easy to update

Treat product names as replaceable case studies inside a stable conceptual course. List the date and version used by each case study when it is authored. Split the 24 lessons across six four-lesson units.

1. **RAG.** Break a document into passages, retrieve candidates, rerank them and decide which answer is grounded in the evidence. [Original RAG paper](https://arxiv.org/abs/2005.11401)
2. **Tools and context.** Match a request to a tool description, identify missing inputs, inspect the result and choose a safe response to failure.
3. **MCP.** Place the host, client and server on a diagram, distinguish resources from tools, discover capabilities and trace a mock exchange. [MCP architecture](https://modelcontextprotocol.io/docs/learn/architecture)
4. **Agent workflows.** Compare a fixed sequence with an agent deciding what to do next. Set a stopping condition and a boundary for actions that require approval.
5. **ADK.** Use Google's Agent Development Kit as the example framework. Arrange agents, tools and session state, then interpret an evaluation trace. [ADK documentation](https://adk.dev/)
6. **OpenClaw.** Trace a synthetic message through a gateway and session, inspect routing choices and flag which actions need confirmation. [OpenClaw gateway architecture](https://docs.openclaw.ai/concepts/architecture)

All exercises can use authored examples, local datasets and mock responses. No agent installation, connected inbox, developer account or external model service is part of taking the course.

## Suggested paths through the library

| Goal | Suggested sequence |
|---|---|
| Prepare for a DSA interview | Open 03 first → use 01 and 02 for targeted refreshers → return to mixed prompts in 03 |
| Prepare for a systems interview | 14 → 16 → 17 → 18 → 19, with 07 for short verbal questions |
| Strengthen university CS | 05 → 01 → 02 → 04, then 08 → 09 → 10 → 11 |
| Understand modern AI deeply | 06 → 23 → 24 → 25 → 26 → 27 → 28. Visit 22 for search, planning and decision-making. |
| Understand what happens behind a web application | 14 → 15 → 20 → 16 → 13 → 18 |
| Improve engineering workflow | 33 → 32 → 31, with 29 and 30 for interface design |

**Recommendation for the first collection.** Pilot one eight-lesson subsection each from 17, 03 and 27. This tests three quite different forms of visual reasoning. Then complete Distributed Systems first. Keep the rest of this long-term menu out of the learner-facing catalog until a playable unit exists.
