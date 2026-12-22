> **Earlier planning draft** · See the [current BitLearn plan](05-BitLearn.md) for the chosen name, desktop website, expanded catalog and Machine Learning release.

# Decisions and the $0 technology plan

[Product brief](01-Platform-plan.md) · [Curriculum](02-Course-menu.md) · [Pilot lessons](03-Opening-collection.md)

**Constraint** · The complete learning experience should run on hardware you already own. No paid service, cloud backend, third-party runtime request, hosted model, user account or API key should be required. This plan interprets “no APIs” as no external service dependency. The application would use the device's own browser capabilities and bundled libraries internally.

The first installation needs a way to obtain the app and optional packages. These can be delivered as local files. The regular learning flow must work without internet access after setup. Avoid runtime downloads from public content delivery networks, third-party fonts, tracking scripts, remote grading and cloud-based fallbacks. External reading links are optional.

## 1 · Selected features

All 13 choices from the original technology list are retained. The order below separates decisions about scope from recommendations about which part to try first.

| ID | Selected feature | What it means in this product | First useful milestone |
|---|---|---|---|
| **T1** | AI teaching assistant | Ask a local model to explain a selected step using curated lesson material. Keep non-generative hints available independently. | Compare answers on the same three misconceptions as the pilot. |
| **T2** | Python execution | Open a ready-to-run example, edit a small part, run, stop and reset. | Two optional examples in binary search. |
| **T3** | Interactive SQL | Query a small disposable local database, inspect results and restore the original rows. | Databases and Management, joins and grouping. |
| **T4** | Live code visualization | Highlight the active line beside bounds, variable values and the simulator on supported examples. | Trace one search, then rerun a changed input. |
| **T5** | Rewindable execution | Pause, step back, branch from a past state and compare outcomes. | First distributed systems lesson. |
| **T9** | Neural network playground | Move examples and weights, change activation, train a tiny network and inspect loss. | A two-feature nonlinear classification problem. |
| **T10** | Circuit and CPU designer | Link gates and registers, pulse the clock, inspect a truth table and execute tiny instructions. | An adder, then a four-bit teaching processor. |
| **T11** | Network and distributed systems simulator | Schedule local simulated events, delay messages, inspect replicas and inject failures. | The replica timeline grows into a network lab. |
| **T15** | Knowledge graph | Navigate concepts, prerequisites and uses in other courses. | A graph of the three pilot subsections and their dependencies. |
| **T17** | Spaced review | Revisit a changed example using locally stored skill evidence. | A review queue with reasons, snooze and no penalties. |
| **T21** | Collaborative editor | Manually pair two editors for a private session on a compatible local network. | Share one prefilled Python buffer with separate Run buttons. |
| **T24** | Mobile app | Install the app on a phone, continue lessons offline and use touch controls. | Test a home-screen install on the target phone. Consider a local wrapper if needed. |
| **T25** | Visual lesson editor | Assemble steps, configure diagrams, write feedback, test outcomes and save a course locally. | Recreate a second version of a pilot lesson without editing application source. |

**Explicit exclusions** · Language courses, competitive programming, compulsory blank-editor tasks, mascots, story campaigns, XP, streaks, social feeds, public profiles, friends, billing and a hosted back office. T21 is a deliberate private utility. GitHub, MCP, ADK and OpenClaw are course topics. They do not require connected services.

## 2 · My recommended stack

| Area | Choice | Why it fits |
|---|---|---|
| Application | React, TypeScript and [Vite](https://vite.dev/guide/build) producing static files | One interactive personal app with no need for a server-rendered catalog, accounts or an application backend. |
| Local installation | A stable local address on the computer, a bundled app shell and [service workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API) for offline assets where supported | Keep the installed experience independent of paid hosting. Avoid relying on double-clicking an HTML file for advanced browser features. |
| Lesson content | Versioned local course bundles, typed activity settings, illustrations and reference cases | The same bundle feeds the lesson player, editor, map and review queue. |
| Personal data | [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) plus exportable backup files | Keep history and authored work under personal control. Browser storage can be [evicted or cleared](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria). |
| Drawing and motion | Semantic controls, SVG, CSS transitions and Canvas for dense plots. Consider [React Flow](https://reactflow.dev/) only for editable diagrams. | Most lessons involve a handful of labeled objects. Keep large rendering packages off the normal path. |
| Computation | Small deterministic simulators, [web workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers) for expensive work, optional WebAssembly packages | Keep playback controls usable during execution or training. |
| Verification | Recorded reference runs, tests for simulator rules and [Playwright](https://playwright.dev/docs/intro) browser tests | Check both reasoning and interaction. Include a manual pass on the actual laptop and phone. |

A local file server can serve the packaged app on the same computer. It needs no remote backend or keys. Keep its origin stable so that the browser can find existing data. A fresh installation on another device imports a backup explicitly. No automatic cross-device sync is assumed.

## 3 · What “rewind” and “live code” mean

**Simulations.** Record the starting state, content edition, controlled randomness and ordered actions. A rewind restores an earlier step. Changing an action creates a second trace so the original result can remain visible. A packet's delivery and its application are separate events. The timeline states which one changed the result.

**Python.** Use [CodeMirror](https://github.com/codemirror/dev) for a small editor and [Pyodide running in a worker](https://pyodide.org/en/stable/usage/webworker.html) for selected examples. Package the interpreter locally and load it only after the learner requests code. Keep examples short and use a limited supported library set. [Pyodide compatibility details](https://pyodide.org/en/stable/usage/wasm-constraints.html)

**Visualization.** For a search example, capture the active line and selected local values. The diagram follows that recorded trace. When a user changes the example, record a new run. If an edit no longer produces the expected variables, show ordinary output with a clear message and a restore option. Recorded playback covers observed states. Rewinding an arbitrary program with external effects is outside the design.

**Run controls.** Preserve unfinished edits. Provide stop, timeout, output limits, a disposable environment and restrictions on network and personal storage access. Use a separately isolated execution context and review its boundaries before enabling arbitrary edits. A worker helps responsiveness. It still needs a separate isolation design. See [MDN on sandboxed frames](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe) and [content restrictions](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP).

**SQL.** [PGlite](https://pglite.dev/) can run Postgres in WebAssembly. Give every exercise its own synthetic tables, editable prefilled query and reset. Compare result sets while respecting whether the task requires ordering. Use the event simulator for multi-client transaction schedules so their order remains controllable.

## 4 · A tutor that runs without a service

The tutor has two independently usable parts.

1. **Always available explanations.** Every authored mistake can carry a pointer, a smaller worked example and the full explanation. A local index finds related definitions. These are deterministic lesson features. Label them “Hint” and “Show why.”
2. **Optional local AI.** Load a small, license-compatible model from a local package on supported devices. Start with [Transformers.js configured for local assets](https://huggingface.co/docs/transformers.js/en/custom_usage) and [ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/deploy.html). Disable remote model fetching and package model weights, tokenizer and runtime files together. Evaluate [WebLLM](https://webllm.mlc.ai/docs/) as an alternative on devices with suitable WebGPU support if generation speed is a problem.

**Example prompt available to the learner** · “I can see version 8. Why did it tell me my read was wrong?” The tutor can receive the selected replica, session's last write and last read, the lesson's guarantee and an approved reference explanation. It should identify the missing distinction in two or three sentences. The answer checker still comes from the simulator.

**Cost and speed rule** · Never download model weights in the background during a normal lesson. Show the package size and device requirements before installation. Initialize only on request. Allow cancel and unload. Choose an actual model only after measuring quality, memory and first-response time on the intended machine. If the machine cannot run a useful model well, keep the written explanations available and label the AI feature unavailable. No hosted fallback.

**Separate the two ML experiences.** A neural network playground needs only a tiny, inspectable local calculation. Teaching transformers can use precomputed matrices and small deterministic examples. Neither depends on installing the AI tutor.

## 5 · Private collaborative editor, without a social platform

**Proposed scope for T21** · Two devices, one ephemeral shared text buffer, local network only, entered deliberately from a coding exercise. No directory, accounts, room service, messaging or matchmaking.

- Both devices open their installed editor. One creates an offer and the other sends an answer back. Exchange the complete connection details manually by copy or local transfer. A scan option can be added if the payload and devices permit it.
- Use [WebRTC data channels](https://developer.mozilla.org/en-US/docs/Web/API/RTCDataChannel) for the peer link, with manual [signaling](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Connectivity) and no public STUN or TURN servers. Without those servers [connection attempts are limited to local peers](https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/RTCPeerConnection).
- Use [Yjs](https://docs.yjs.dev/) to merge simultaneous edits. Share only the open buffer. Each person decides whether to run a snapshot locally. A peer edit must never trigger execution automatically.
- School Wi-Fi, client isolation, browser restrictions and device firewalls can prevent pairing. Keep standalone editing usable and offer local file exchange as a fallback. This design cannot promise cross-internet live collaboration.

## 6 · Mobile without subscriptions

Start with an **installable web app** that can run offline. Use the same content and simulators on both screen sizes. A saved home-screen icon alone is insufficient. Test an offline relaunch, restoring a trace and touch input.

[Installable web apps require HTTPS or a local loopback origin](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable). A laptop's localhost refers to the laptop. A phone opening the laptop's ordinary HTTP LAN address does not get the same installation conditions. Plan either a locally trusted HTTPS setup for installation or a local device package that embeds the assets. A trusted local setup requires configuration on the user's devices.

If a web install is unsuitable, assess a [Capacitor wrapper](https://capacitorjs.com/docs) for the target operating system. Check local installation and signing requirements before committing to native packaging. App-store distribution and paid developer programs are outside the budget. The mobile delivery method depends on the phone. The design can still be tested at small sizes from the outset.

**Device handoff** · Export a portable file containing the progress records, saved experiments and content editions. On import show the changes, retain differing attempts and keep both drafts on conflict. Exclude tutor model files and transient collaboration data from normal backups.

## 7 · Visual Lesson Studio

The editor is for one author. It should make routine content changes possible without touching application code.

| Stage | Author action | Preview or validation |
|---|---|---|
| Organize | Select course and subsection, title a lesson, pick one skill and link prerequisites | Preview placement in the course and knowledge map. |
| Compose | Add a prompt, illustration, prediction, interaction, explanation and fresh check | Reorder steps and see the student view immediately. |
| Configure | Choose an existing simulation, set starting values and decide which controls are visible | Step through the exact initial state and reset it. |
| Assess | Mark accepted outcomes, reasoning checks and alternative correct cases | Run a correct attempt, a common mistake and an edge case. |
| Teach | Attach feedback and progressive hints to observed mistakes | Preview what happens after each wrong turn. |
| Adapt | Add labels, text equivalent, reduced-motion sequence, review variant and optional code | Check phone width, keyboard controls, both themes and code-free completion. |
| Save | Publish to the personal library, keep a prior edition and export a backup | Reopen from Learn, resume, then test rollback without erasing progress. |

**Example authoring test** · Duplicate “I just saved that.” Set the write floor to 14, replica versions to 15, 13 and 14, and response times to 45, 9 and 20 ms. The editor should show why the 9 ms option fails and accept 20 ms as the fastest eligible reply. A completely new interaction type still requires a new simulator. Reusing an existing one should require only content and settings.

## 8 · Proposed performance and reliability checks

These are design targets for future measurement on the actual devices. No performance claims have been tested.

| Check | Initial target |
|---|---|
| Returning to a normal installed lesson | Ready for input within 1 second on the primary laptop and 2 seconds on the target phone, with the lesson already local |
| Ordinary taps, stepping and scrubbing | Visible response within 100 ms for at least 95% of sampled actions |
| Diagram movement | Aim for 60 frames per second on the main device. Reduce decorative motion before sacrificing input responsiveness. |
| First screen | Zero model, Python, SQL, collaboration or authoring modules initialized unless the destination requires them |
| Slow optional tools | Show an immediate loading or cancel state. A cold model or interpreter can take longer. Keep the rest of the lesson available. |
| Offline check | Start with the external network disconnected. Open a lesson, run a stored lab, save, quit and restore. Inspect for zero third-party runtime requests. |
| Data durability | Export and reimport into a separate profile. Compare progress, notes, saved traces and authored lessons. Confirm a version change preserves earlier progress. |
| Input and display | Complete pilot lessons with touch and keyboard, dark and light themes, reduced motion and large text. |
| Local tutor | Test all built-in wrong turns and a correct alternative. If the model contradicts the checker or invents facts, narrow the task or disable generation for that case. |
| Shared editor | Pair supported devices on the same network, type concurrently, disconnect and recover. Verify that peer text cannot trigger a run. |

## 9 · Remaining choices

The thirty original answers are incorporated. These are useful refinements for a future conversation. None blocks the planning draft.

1. **Name.** Keep Bitflip as the working name, choose another name from the [shortlist](01-Platform-plan.md), or try a different direction?
2. **First complete course.** After the samples, should Distributed Systems, DSA to Pass Interviews, Machine Learning or Large Language Models be the first full course?
3. **Mobile target.** Which phone and browser should define the installation and speed tests? This affects T24.
4. **Private pairing.** Does T21 mean sharing a code editor with someone on the same Wi-Fi, or primarily moving your own work between devices? The latter can start with local backup transfer.
5. **Tutor priority.** Would a high-quality offline tutor on the laptop plus authored hints on the phone meet the goal if the phone cannot run the model smoothly?
