# BitLearn · Parts 1–7

[Open the website](https://stiwarilbj.github.io/BitLearn/) · [Source and Google setup](https://github.com/stiwarilbj/BitLearn) · [Browse the catalog](https://stiwarilbj.github.io/BitLearn/#courses)

BitLearn is a desktop website for short, visual computer science lessons. Each part adds one complete course. A course has units, each unit ends with a challenge, and every lesson asks you to make a prediction and then apply it to a different situation. The illustrations and problems are original to BitLearn.

## Part 1 · Machine Learning

Start by drawing a boundary between two groups. Continue from choosing a prediction target to deciding when a deployed model needs attention. There are 11 units with 8 lessons each, including the final challenge. The [course guide](../README.md) links to the first lesson in each unit.

- [Learn](https://stiwarilbj.github.io/BitLearn/#learn) resumes a saved problem. Lesson checks, hints and progress work locally.
- [Practice](https://stiwarilbj.github.io/BitLearn/#practice) collects bookmarks, completed lessons, challenges and scheduled reviews.
- [Labs](https://stiwarilbj.github.io/BitLearn/#labs) includes six experiments with replay, a tiny trainable neural network and editable MicroPython examples.
- [Concept map](https://stiwarilbj.github.io/BitLearn/#map) connects each unit to its prerequisites and follow-ups.
- [Lesson Studio](https://stiwarilbj.github.io/BitLearn/#studio) lets you assemble a local practice question around a visual experiment.
- Sign in is optional. You can transfer progress and bookmarks with a JSON backup without connecting Google. A live Drive authorization uses a private file for each browser. Lesson Studio drafts remain local.

## Part 2 · Distributed Systems

[Start Distributed Systems](https://stiwarilbj.github.io/BitLearn/#distributed-systems) with a missing reply. Work through 12 units of 8 lessons each, ending with a ticketing service under a regional outage. The [course guide](../README.md#distributed-systems) links to each unit.

Try losing a receipt in [Retry a deposit](https://stiwarilbj.github.io/BitLearn/#labs/delivery), moving a read between servers in [Replica routing](https://stiwarilbj.github.io/BitLearn/#labs/replicas) or changing the quorum in [Split a cluster](https://stiwarilbj.github.io/BitLearn/#labs/quorums). Each experiment works offline. The [practice page](https://stiwarilbj.github.io/BitLearn/#practice/distributed-systems) keeps the course’s bookmarks and review schedule separate.

Google sign-in is configured for the owner's test account. Progress and bookmarks for all seven courses can sync through the same private Drive folder.

## Part 3 · DSA to Pass Interviews

[Start DSA to Pass Interviews](https://stiwarilbj.github.io/BitLearn/#dsa-to-pass-interviews) for 11 units with 88 short lessons. Test an assumption, work with a diagram and defend the result. The last eight rounds combine patterns without naming the algorithm in advance.

Every lesson includes a worked Python solution with an experiment and three test cases. In the [interview playground](https://stiwarilbj.github.io/BitLearn/#labs/interviews), change the arguments, run a trace and step through the algorithm. Local drafts stay on this device. The [course guide](../README.md#dsa-to-pass-interviews) links to each unit.

## Part 4 · Large Language Models

[Start Large Language Models](https://stiwarilbj.github.io/BitLearn/#large-language-models) to follow a token through a transformer. The 16 units contain 128 short lessons and include a challenge in each unit. Topics progress from subword tokenization and vector geometry through attention, model training, inference, retrieval and evaluation. The [course guide](../README.md#large-language-models) links to each unit, all seven experiments and the original papers.

Inspect [a tiny decoder](https://stiwarilbj.github.io/BitLearn/#labs/decoder), try [training an attention head](https://stiwarilbj.github.io/BitLearn/#labs/copy) or [check a KV cache budget](https://stiwarilbj.github.io/BitLearn/#labs/memory). The labs compute locally with small teaching models.

## Part 5 · Operating Systems

[Start Operating Systems](https://stiwarilbj.github.io/BitLearn/#operating-systems) for 18 units with 144 interactive lessons. Inspect a running CPU, experiment with memory and storage policies, and [trace a save](https://stiwarilbj.github.io/BitLearn/#lesson/544) from keyboard interrupt to durable file contents.

Try [CPU scheduling studio](https://stiwarilbj.github.io/BitLearn/#labs/scheduler), [Deadlock detective](https://stiwarilbj.github.io/BitLearn/#labs/locks) or [Crash the filesystem](https://stiwarilbj.github.io/BitLearn/#labs/journal). The [course guide](../README.md#operating-systems) links to all eight browser simulations and every unit.

## Part 6 · Computer Architecture

[Computer Architecture](https://stiwarilbj.github.io/BitLearn/#computer-architecture) adds 20 units, 160 lessons and 11 labs. Begin with binary switches and [pack a pixel](https://stiwarilbj.github.io/BitLearn/#lesson/552). Then [run a tiny CPU](https://stiwarilbj.github.io/BitLearn/#labs/cpu), [diagnose a pipeline stall](https://stiwarilbj.github.io/BitLearn/#labs/pipeline), and [follow a shared word across two cores](https://stiwarilbj.github.io/BitLearn/#labs/coherence). The [guide](../README.md#computer-architecture) links to every unit and lab.

## Part 7 · CS Concepts for Technical Interviews

[CS Concepts for Technical Interviews](https://stiwarilbj.github.io/BitLearn/#cs-concepts-for-technical-interviews) adds 112 lessons across 14 units. Make a prediction, change the diagram or assemble a sequence, and answer a follow-up out loud before revealing the sample response. Try the [mock interview room](https://stiwarilbj.github.io/BitLearn/#labs/mock-interview) for five or eight questions, a scratchpad and a personal review list. The [course guide](../README.md#cs-concepts-for-technical-interviews) links to every unit and all six labs.

## Course order

The remaining order is open. Each new course should be fully playable before it is marked ready. Programming stays optional except where an interview skill requires it.

## Expanded course proposals

The [earlier course menu](02-Course-menu.md) describes the original 33 subjects. Terminal Commands takes the place of Terminal Use. The 17 additional courses bring the total to 50. The following examples are proposals for future releases.

| Course | Topics in order | First hands-on problem |
| --- | --- | --- |
| Low-Level Design Interviews | Requirements, responsibilities, collaborations, change requests | Design a parking garage, then add accessible spaces without changing every rule. |
| Design Patterns | Composition, strategy, observer, adapter, state | Swap the scoring rule in a recommendation engine while preserving its inputs and outputs. |
| Software Architecture | Dependencies, modules, boundaries, services, trade-offs | Move a business rule between layers and see which modules a change forces you to retest. |
| Cloud Computing | Compute, storage, identity, regions, capacity | Place a service in two regions and estimate response time after an outage. |
| Linux and Unix Internals | Processes, descriptors, pipes, permissions, scheduling | Connect two processes, then find why a reader never reaches end-of-file. |
| Docker and Kubernetes · Short | Images, containers, pods, services, rollout | Replace a container while keeping one healthy replica reachable. |
| Terminal Commands · Short | Paths, globbing, redirection, pipelines | Arrange a simulated pipeline to count matching rows without changing any real files. |
| GPU Architecture and Parallel Computing | Threads, warps, memory access, reductions | Rearrange adjacent memory reads to reduce the number of transactions. |
| Information Retrieval and Search Engines | Indexing, lexical ranking, relevance, evaluation | Change a query and explain why an uncommon word changes the result order. |
| Computer Vision | Pixels, kernels, features, localization | Slide an edge detector over a small image and predict its brightest response. |
| Recommendation Systems | Similarity, collaborative filtering, cold start, diversity | Build a useful shortlist for a viewer with only two ratings. |
| Reinforcement Learning | States, actions, rewards, exploration, value | Compare two policies on a grid after changing the delay before a reward. |
| AI Agents and Agentic Systems | Tools, planning, state, permission, evaluation | Give a simulated scheduling assistant just enough information to resolve a conflict. |
| Vector Databases | Embeddings, distance, indexing, filtering, recall | Compare exact neighbors with a limited search and find which result was missed. |
| API Design | Resources, methods, pagination, retries, versioning | Retry an order after a lost reply without creating a duplicate. |
| Software Testing | Boundaries, partitions, state, integration, regression | Find the smallest test set that catches three distinct scheduling mistakes. |
| Data Engineering | Ingestion, schemas, batch and stream processing, late events | Recompute hourly totals after duplicate and late records arrive. |
| Cloud-Native Architecture · Short | Service discovery, health, elastic capacity, resilience | Keep a request queue stable during a burst while one instance recovers. |

The [initial feature notes](04-Decisions.md) remain a design reference. This update replaces their proposed working name, multi-course pilot, phone target and shared editing plan. Personal progress across computers takes priority. SQL and network timelines belong with their future courses.
