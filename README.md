# BitLearn

[Open BitLearn](https://stiwarilbj.github.io/BitLearn/) · [Start Machine Learning](https://stiwarilbj.github.io/BitLearn/#lesson/1) · [Start Distributed Systems](https://stiwarilbj.github.io/BitLearn/#distributed-systems) · [Start DSA to Pass Interviews](https://stiwarilbj.github.io/BitLearn/#dsa-to-pass-interviews) · [Explore Labs](https://stiwarilbj.github.io/BitLearn/#labs)

A desktop learning website for computer science. Study **Machine Learning** in 88 lessons, **Distributed Systems** in 96 lessons and **DSA to Pass Interviews** in 88 lessons. Make a prediction, check your reasoning, then try a related experiment or challenge. The other 47 courses in the catalog are proposals for future parts.

Each unit contains seven lessons and a challenge. Start anywhere, bookmark an exercise, or resume from Learn. Practice brings completed lessons back after one day when you needed help and three days on the first unaided pass. Further unaided reviews increase the interval up to 30 days.

## DSA to Pass Interviews

[Start with a pair of equal values](https://stiwarilbj.github.io/BitLearn/#lesson/185) or [explore the concept map](https://stiwarilbj.github.io/BitLearn/#map/dsa-to-pass-interviews). Predict what happens, then select nodes, trace a route, mark a range or adjust a budget. Each unit ends with an interview challenge.

| Unit | First lesson | What you will explore |
| --- | --- | --- |
| 1 | [Reading the Question](https://stiwarilbj.github.io/BitLearn/#lesson/185) | Constraints, edge cases, brute force, Big O and invariants |
| 2 | [Arrays, Strings and Maps](https://stiwarilbj.github.io/BitLearn/#lesson/193) | Counts, prefix sums, anagrams and consecutive runs |
| 3 | [Pointers and Windows](https://stiwarilbj.github.io/BitLearn/#lesson/201) | Two pointers, in-place updates and sliding windows |
| 4 | [Binary Search and Boundaries](https://stiwarilbj.github.io/BitLearn/#lesson/209) | Bounds, rotations, local peaks and monotone feasibility |
| 5 | [Stacks, Queues and Linked Structures](https://stiwarilbj.github.io/BitLearn/#lesson/217) | Nesting, monotone structures, reversals and cycles |
| 6 | [Trees and Recursion](https://stiwarilbj.github.io/BitLearn/#lesson/225) | Traversals, inherited bounds, ancestry and diameter |
| 7 | [Heaps, Intervals and Greedy Choices](https://stiwarilbj.github.io/BitLearn/#lesson/233) | Top k, merging, rooms and exchange arguments |
| 8 | [Graphs and Grids](https://stiwarilbj.github.io/BitLearn/#lesson/241) | BFS, DFS, topological sort, union-find and Dijkstra |
| 9 | [Backtracking](https://stiwarilbj.github.io/BitLearn/#lesson/249) | Pruning, restoring state, deduplication and queens |
| 10 | [Dynamic Programming](https://stiwarilbj.github.io/BitLearn/#lesson/257) | Recurrences, evaluation order, space and reconstruction |
| 11 | [Mixed Interview Rounds](https://stiwarilbj.github.io/BitLearn/#lesson/265) | Eight scenarios from request streams to weighted scheduling |

Open **Explore Python** in any lesson or choose one of 88 examples in the [interview playground](https://stiwarilbj.github.io/BitLearn/#labs/interviews). Each example includes a suggested change and a complexity estimate for the original algorithm, excluding visualization overhead. **Run Python** uses the current arguments. Step, play or scrub through the values recorded by `trace(values, indices, note)`. Traces show at most 48 frames and the first 20 cells per frame. **Run tests** checks your edited function against three fixed inputs, including boundary cases. **Reset** restores the original function and arguments.

The editor uses the local MicroPython runtime with a five-second limit. Try small inputs that meet the stated assumptions. Large recursive examples can run out of stack or memory. Edits stay in this browser and are excluded from backups and Drive sync. The editor only runs code when you request a run or test. Lesson credit depends on the two interactive answers.

## Distributed Systems

[Start with a missing reply](https://stiwarilbj.github.io/BitLearn/#lesson/89) or [explore the concept map](https://stiwarilbj.github.io/BitLearn/#map/distributed-systems). Each lesson pairs a visual scenario with a second exercise. You can replay the scenario, reorder events, change a parameter, select machines or route reads. All twelve units work offline without a code editor.

| Unit | First lesson | What you will explore |
| --- | --- | --- |
| 1 | [Partial Failure](https://stiwarilbj.github.io/BitLearn/#lesson/89) | Lost replies, timeouts, idempotence and backoff |
| 2 | [Time and Causality](https://stiwarilbj.github.io/BitLearn/#lesson/97) | Clock skew, happens-before, Lamport clocks and vector clocks |
| 3 | [Replication and Stale Reads](https://stiwarilbj.github.io/BitLearn/#lesson/105) | Apply lag, read-your-writes and monotonic reads |
| 4 | [Consistency Models](https://stiwarilbj.github.io/BitLearn/#lesson/113) | Operation intervals, linearizability, causality and convergence |
| 5 | [Partitioning Data](https://stiwarilbj.github.io/BitLearn/#lesson/121) | Range and hash placement, hot keys and live migration |
| 6 | [Quorums and Partitions](https://stiwarilbj.github.io/BitLearn/#lesson/129) | Read and write sets, CAP, handoff and repair |
| 7 | [Consensus with Raft](https://stiwarilbj.github.io/BitLearn/#lesson/137) | Elections, log matching, commitment and recovery |
| 8 | [Distributed Transactions](https://stiwarilbj.github.io/BitLearn/#lesson/145) | Prepare, durable decisions, coordinator failure and sagas |
| 9 | [Messaging and Streams](https://stiwarilbj.github.io/BitLearn/#lesson/153) | Delivery semantics, partition order, replay and backpressure |
| 10 | [Concurrent Updates](https://stiwarilbj.github.io/BitLearn/#lesson/161) | Conflict detection, version vectors, mergeable sets and counters |
| 11 | [Operating a Distributed Service](https://stiwarilbj.github.io/BitLearn/#lesson/169) | Tail latency, retry storms, load shedding and tracing |
| 12 | [Final Design Challenge](https://stiwarilbj.github.io/BitLearn/#lesson/177) | Keep a ticket service correct through a lost receipt, a regional split and recovery |

Try [Retry a deposit](https://stiwarilbj.github.io/BitLearn/#labs/delivery), [Replica routing](https://stiwarilbj.github.io/BitLearn/#labs/replicas) and [Split a cluster](https://stiwarilbj.github.io/BitLearn/#labs/quorums) for open-ended practice. These simulations run locally and leave your recorded answers alone.

The course uses simplified models. Replica routing assumes one ordered version history per record. The quorum exercise counts replies in a fixed membership. The Raft lessons assume crash failures and fixed membership. For the protocol details, see the original papers on [Raft](https://raft.github.io/raft.pdf) and [Dynamo](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf).

## Machine Learning

| Unit | First lesson | What you will explore |
| --- | --- | --- |
| 1 | [Learning from Data](https://stiwarilbj.github.io/BitLearn/#lesson/1) | Features, targets, patterns and predictions |
| 2 | [Data and Leakage](https://stiwarilbj.github.io/BitLearn/#lesson/9) | Held-out examples, time, missing data and preprocessing |
| 3 | [Regression](https://stiwarilbj.github.io/BitLearn/#lesson/17) | Fitting lines, squared and absolute errors |
| 4 | [Optimization](https://stiwarilbj.github.io/BitLearn/#lesson/25) | Gradients, learning rates, momentum and early stopping |
| 5 | [Classification](https://stiwarilbj.github.io/BitLearn/#lesson/33) | Model scores, probabilities, thresholds and cost |
| 6 | [Generalization](https://stiwarilbj.github.io/BitLearn/#lesson/41) | Bias, variance, penalties and validation |
| 7 | [Trees and Ensembles](https://stiwarilbj.github.io/BitLearn/#lesson/49) | Purity, pruning, bagging and boosting |
| 8 | [Neighbors and Margins](https://stiwarilbj.github.io/BitLearn/#lesson/57) | Distance, feature scaling and support vectors |
| 9 | [Unsupervised Learning](https://stiwarilbj.github.io/BitLearn/#lesson/65) | Clustering, centroids and projection |
| 10 | [Evaluating Models](https://stiwarilbj.github.io/BitLearn/#lesson/73) | Confusion matrices, precision, recall and calibration |
| 11 | [Machine Learning in Practice](https://stiwarilbj.github.io/BitLearn/#lesson/81) | Shift, monitoring, deployment and delayed labels |

## Local use and privacy

* Visit once online and allow the service worker to install. The production build caches all three courses, artwork, fonts and labs on this browser. Reopen the same URL to study offline. Close all open BitLearn tabs and reopen online to pick up a new version. Clearing site data can remove both the cached site and your local work.
* Progress, review dates and bookmarks are saved locally. Use **Sign in → Export** for a JSON backup. **Import** merges it into another browser. Keep a copy before clearing storage. The theme and Lesson Studio drafts stay on each device.
* Machine Learning labs include six model experiments with replay, a tiny neural network trained in the browser and an optional Python playground. Its editable examples run in a fresh MicroPython worker with a five-second limit. The interpreter supports a subset of Python. Use your own code and keep private data out of examples.
* Hints and worked explanations are built into every lesson. If your browser exposes the [on-device Prompt API](https://developer.chrome.com/docs/ai/prompt-api), an optional second explanation uses your local model. The browser may need an initial model download. Generated text can be wrong and never grades your work.
* No analytics or hosted application database. Google is optional. A configured site loads Google's sign-in script when you open the account dialog. Only choosing to authorize Google allows BitLearn to sync progress.

## Google sync

The personal GitHub Pages deployment is configured for the owner’s Google test account. Google may show a testing notice. The interactive courses are available without signing in.

On each computer, use **Sign in → Continue with Google** with the same authorized account. **Sync now** checks for changes before you change devices. Keep the page open until sync succeeds. BitLearn also syncs after a short pause in activity, on reconnect and when you return to the tab during a session. Google may ask you to sign in again after a reload or when a token expires.

All three courses share the existing progress file format. Original Machine Learning lessons keep IDs 1–88. Distributed Systems uses 89–184. DSA uses 185–272. The local storage key and Drive filename prefix retain their original names for compatibility.

The app uses [Google Identity Services](https://developers.google.com/identity/oauth2/web/guides/use-token-model) and only the [Drive app data folder](https://developers.google.com/workspace/drive/api/guides/appdata) scope. It stores a separate progress file per browser. The most recently updated attempt and bookmark decisions win. Previously earned completions are retained. The access token lives in memory. Signing out ends sync for this tab and keeps local work. Use a separate browser profile for each person. Remove the connection in your Google account settings to revoke access.

### Configuration for a separate deployment

1. Create a project in [Google Cloud](https://console.cloud.google.com/) and enable the Google Drive API. Keep billing off.
2. Configure Google Auth Platform with an external audience in **Testing**. Add your Google account as a test user. Select the scope `https://www.googleapis.com/auth/drive.appdata`.
3. Create a **Web application** OAuth client. Add the exact JavaScript origin of the site, such as `https://stiwarilbj.github.io`. Omit paths and trailing slashes. Add `http://localhost:5173` separately for local development if needed.
4. Put the **public client ID** ending in `.apps.googleusercontent.com` in the repository Actions variable `VITE_GOOGLE_CLIENT_ID` and run **Publish BitLearn**. A development build can use the same variable in `.env.local`. When this variable is absent, the sign-in dialog accepts a public client ID per browser. Never enter a client secret.

## Development

Use Node 24 and npm. Run `npm ci` and `npm run dev` for local development. Run `npm test` for curriculum, numerical experiments, backup validation and simulated Drive tests. Run `npm run build` followed by `npm run preview` to serve a production build on port 4173. With the preview server running and Chrome installed, use a second terminal for browser checks.

* `npm run test:browser` completes all 88 Machine Learning lessons, runs the labs and transfers an offline backup.
* `npm run test:systems` completes all 96 Distributed Systems lessons offline and checks both course boundaries, practice, saved attempts and all three systems labs.
* `npm run test:interviews` completes 88 DSA lessons offline, plays every trace, runs 264 Python cases and checks edits, reset, search, review, the concept map and the playground.
* `npm run test:sync` uses simulated Google Identity and Drive responses in isolated profiles. It checks all three courses, automatic saves, manual sync, sign-out and import on a third browser. It never writes test progress to a Google account.

Append `-- https://stiwarilbj.github.io/BitLearn/` to any browser check to exercise the deployed build.

Pushes to main run tests, build the static website and deploy the dist directory through GitHub Pages. The service worker is generated after the build, so no server process or external CDN is needed for lessons.

See [third-party notices](public/third-party-notices.txt) for bundled software and font licenses.
