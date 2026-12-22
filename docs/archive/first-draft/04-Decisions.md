# Design the platform together

**Start with the first eight.** The other questions are a menu for later conversations. Feel free to disagree with every suggestion, mix options, use your own wording or say “decide later.” Your topic list can be as short as “Algorithms, Operating Systems, Recursion@, Git@.”

## Round one · What would make this worth building?

| # | Question | Directions to consider | My provisional pick |
|---|---|---|---|
| 1 | Who is the first person you want to delight? | A curious teen, a complete beginner, a university CS student, a self-taught developer, an interview candidate, a professional engineer, a teacher | Beginners and early CS students, with challenge shortcuts |
| 2 | What should that person be able to do after a month? | Explain unfamiliar systems, write small programs, pass a class, solve interviews, build a project, explore for fun | Explain and fix a small program or system they haven't seen before |
| 3 | Which broad subjects and which standalone topics are must-haves? | Use names or [course IDs](02-Course-menu.md). Put @ after each standalone topic. Pick as many as you like. | Start with programming, algorithms and concurrency |
| 4 | Which three courses should open first? | One shared story, a continuous coding path, a systems deep dive or your own set | F1 How Programs Think, A1 Search Without Guessing, C1 The Last Ticket |
| 5 | How much actual coding should a beginner encounter? | Visual only, optional code after each puzzle, mandatory short edits, full programs from lesson one | Optional Python after the visual puzzle, with required coding in language courses |
| 6 | What should the site feel like? | Curious science museum, playful adventure, elegant technical notebook, professional engineering console | Welcoming science museum with a calm workspace |
| 7 | Which one feature should someone show a friend? | Rewind and branch, live code changing a diagram, two-player mysteries, build-your-own labs, personal AI tutor | Rewind and branch |
| 8 | What do you ultimately want to own? | A personal learning project, free public resource, subscription business, school platform, open-source community | A free public pilot while we learn which direction fits |

### Quick reply sheet

- **First learner and age range** —
- **One-month outcome** —
- **Broad subjects** —
- **Standalone topics ending in @** —
- **First three courses** —
- **Code preference and language** —
- **Visual feel and signature feature** —
- **Long-term goal and any firm constraints** —

## Round two · What belongs in the curriculum?

9. If someone finishes the first collection, should the next recommendation deepen the same discipline or show how it connects to another area?
10. Should there be a systematic “CS degree foundations” route, goal-based paths such as “Build an app,” or both? Which route deserves the most editorial attention?
11. Which topics do you wish someone had taught you visually? Which topic do you personally find hard to explain with words?
12. Would you make programming languages separate tracks, or teach each concept once with switchable examples in Python, JavaScript, C++, Java or Rust?
13. For algorithms, do you want intuition, correctness proofs, implementation, interview patterns or competitive programming under constraints? Rank your top two.
14. How much mathematical notation feels appropriate on the main path? Would an expandable derivation satisfy learners who want more rigor?
15. Should mathematical prerequisites get their own courses, short just-in-time refreshers, or both?
16. How deep should AI go, from visual intuition through training small models to implementing pieces of a transformer?
17. Would you prioritize classic CS subjects or emerging areas such as model evaluation, edge AI and GPU programming when two ideas compete for time?
18. Are there courses you definitely want to exclude, even if they are popular?
19. Should courses map to a particular school syllabus, college sequence, interview curriculum or professional role?
20. Should learners see all courses immediately, receive recommendations with optional shortcuts, or demonstrate prerequisites first?

## Round three · How should a lesson feel?

21. Which sample would you try first, catching the 101st guest, finding a pass in five looks or double-booking C7?
22. Should a learner normally discover the rule, see a short worked example first or choose either approach?
23. Is a typical session closer to a five-minute phone break, fifteen minutes at a desk or a full project hour?
24. Do you like the shared concert setting? Would you prefer a space station, a little city, real engineering incidents or independent mini-worlds for each idea?
25. Would you enjoy a recurring guide, a direct human teaching voice, learner-controlled narration or very little story?
26. How should a learner respond when asked “why,” by choosing an explanation, marking a relevant event, drawing an example, writing a sentence or recording an explanation?
27. Should learners ever have to type an answer on a phone? Which activities absolutely must work one-handed?
28. Where should the code appear, beside the diagram, in a switchable tab or after the visual solution?
29. Would you rather debug a broken system, build from an empty workspace or optimize a working one? How often should we change formats?
30. Should asking for a solution reveal the whole answer immediately, reveal a smaller example first or let learners choose?
31. Should each course end with a new puzzle, a creative project, a mixed assessment or a project plus a short explanation?
32. Would you want advanced challenges to include a timer as an optional mode? Is accessibility without time pressure a firm requirement for normal lessons?

## Round four · Progress, identity and community

33. What should count as completing a course, finishing lessons, passing a fresh challenge, demonstrating the skills later or some combination?
34. Should the home screen prioritize continuing, practicing weak skills or a daily mystery?
35. Which reward would bring you back, a collection of working projects, a personal skill map, a streak, XP, badges or none?
36. Would you prefer adjustable weekly learning goals, a daily schedule or completely self-directed exploration?
37. What should a learner see after an extended break, a recap, an easy warm-up or the exact paused step?
38. How soon should an account be requested? Which sign-in choices matter, email, Google, GitHub or a school account?
39. Should learners share a clean challenge, a solution replay, a private project link or a public portfolio? Which should remain private?
40. Would you want private study groups, asynchronous peer challenges, live pair work or public discussion? Who could moderate them?
41. Do teachers, parents or organizations need a separate view? What evidence should they be able to see?
42. Should the first release support more than one language? If so, which languages, and should technical terms appear in English alongside the translation?

## Round five · Technology and integration choices

Mark each **first**, **later**, **skip** or **tell me more**. The questions are about what learners should be able to do. The suggested tools are candidates for a future implementation. The links go to the relevant technical references.

| # | Would you want this experience? | How it could work | My pick and the main trade-off |
|---|---|---|---|
| 43 | **Rewind and branch** · Can learners jump back three events and compare a different decision? | Use explicit state transitions, potentially [XState](https://stately.ai/docs/xstate), plus our own saved history and comparison views. | **First.** Design the replay rules before adding elaborate animation. XState itself is optional. |
| 44 | **Live code** · Should changing a line of Python change what the scanner does? | A [CodeMirror](https://github.com/codemirror/dev) editor and [Pyodide in a worker](https://pyodide.org/en/stable/usage/webworker.html) can run Python in a browser. We'd connect a defined set of outputs to the simulator. | **First coding course.** Budget for loading, interruption, isolation and [package limitations](https://pyodide.org/en/stable/usage/wasm-constraints.html). A general-purpose visual debugger is additional work. |
| 45 | **Real SQL** · Can a learner run a query on the ticket ledger, change rows and reset the exercise? | [PGlite](https://pglite.dev/) brings a WebAssembly build of Postgres into the lesson. Use synthetic data and a fresh database per exercise. | **With B1.** Use it for queries and constraints. Keep the two-buyer concurrency lesson in a controlled simulator. |
| 46 | **Wire a system** · Could learners connect routers, circuits or nodes, then watch a signal travel? | Use [SVG](https://developer.mozilla.org/en-US/docs/Web/SVG) for focused diagrams and consider [React Flow](https://reactflow.dev/) for editable graphs. | **SVG first.** Add free editing when a course needs it. Budget for [keyboard controls](https://reactflow.dev/learn/advanced-use/accessibility) and an equivalent list view. |
| 47 | **See syntax grow** · Would a changing syntax tree help explain compilers? | [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) can update a concrete syntax tree as a learner edits an expression. | **With L2.** Show only relevant nodes at first. Explaining meaning and executing the program require separate lesson logic. |
| 48 | **Train or inspect a model** · Should a learner run an actual small model on their device? | Use a transparent toy model for training. Consider [Transformers.js](https://huggingface.co/docs/transformers.js/en/index) for inference and [WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API) when available. | **Later.** Offer small examples or recorded outputs where model downloads, device power or browser support get in the way. |
| 49 | **Two-player debugging** · Could one person play each buyer, then swap roles? | [Yjs](https://docs.yjs.dev/) could synchronize the shared workspace. A separate referee orders game actions and validates the run. | **Later.** First test turn-taking on one device. Rooms introduce access control, reconnection and moderation work. |
| 50 | **AI hints** · Would you want a tutor to answer “Why did my attempt fail?” using the current diagram? | Start with authored feedback. Trial an opt-in tutor that receives only the problem, selected state and approved explanation. | **Later.** Compare it against written hints on fresh problem success, errors, privacy and cost. Decide if model requests may leave the device. |
| 51 | **Full web projects** · Should a learner run a small Node app in the lesson? | [WebContainers](https://webcontainers.io/guides/introduction) is a candidate for browser-based project execution. | **With advanced web courses.** Check [browser and isolation requirements](https://webcontainers.io/guides/browser-support), current commercial terms and a fallback before committing. |
| 52 | **GitHub projects** · Should finishers be able to keep building outside the site? | Offer a [template repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template) and optionally [Codespaces](https://docs.github.com/en/codespaces/developing-in-a-codespace/creating-a-codespace-from-a-template). | **Later.** Templates provide a starting point. Exporting personal progress needs a separate explicit step. Keep account and usage costs visible. |
| 53 | **Offline lessons** · Should a learner download a chapter for a commute? | Use [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) for progress and [service workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API) for selected assets. | **Local resume first.** Offline chapters add version management, storage limits and sync conflicts. |
| 54 | **Hear an algorithm** · Would you try listening to swaps, CPU scheduling or a sampled waveform? | [Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) could sonify events alongside a visual timeline. | **Optional experiment.** Start muted and preserve an equivalent visual and text experience. |
| 55 | **Physical computing** · Could a real sensor or board drive a lesson? | Try a simulated device first. [Web Serial](https://developer.mozilla.org/en-US/docs/Web/API/Web_Serial_API) could later connect supported devices with permission. | **With R1 if requested.** Hardware access and browser compatibility constrain the audience. |
| 56 | **School integrations** · Should instructors be able to assign lessons inside a learning management system? | Pilot simple links, then investigate [1EdTech LTI Advantage](https://www.1edtech.org/standards/lti) with a partner institution. | **Later.** Confirm which systems, grade exchange expectations, policies and administrator support actually exist. |
| 57 | **Character animation** · Would you want an illustrated guide that responds to learner actions? | [Rive's web runtime](https://rive.app/docs/runtimes/web/web-js) could support purpose-built animated states. | **Later.** Worth testing only if reactions teach or clarify. Allow reduced motion and account for illustration time. |
| 58 | **Cross-device sync** · Should a learner pause mid-experiment on a phone and resume on a laptop? | A candidate is [Supabase](https://supabase.com/docs) for accounts and Postgres, with [per-user access policies](https://supabase.com/docs/guides/database/postgres/row-level-security) and our own conflict handling. | **Opening release if needed.** Local progress is enough for the first test. Sync adds data handling and recovery work. |

**If you want me to choose the engineering starting point later** · I would shortlist TypeScript, React and the [Next.js App Router](https://nextjs.org/docs/app) for a public catalog and interactive lesson pages, native controls and SVG for the first labs, a small versioned content library, local progress, and [Playwright](https://playwright.dev/docs/intro) for repeatable browser checks. I would test the hardest interaction on a lower-powered phone before committing to that combination. Existing team experience could change the choice.

## Round six · Real-world constraints

59. Is there a team, budget range, target date or existing stack to plan around? Which is least flexible?
60. Are you primarily the curriculum author, designer, developer, product owner or a learner helping choose topics? What work would you like to do yourself?
61. Who can check the technical accuracy of advanced lessons? Would it help to invite instructors or subject specialists?
62. Do authors need a visual course editor early, or would a well-structured writing template and preview suffice?
63. Is there an existing name, domain, brand, logo or visual reference beyond Brilliant? Which part of Brilliant should we particularly preserve or avoid?
64. What is the least powerful device or slowest connection we should design around? Are school Chromebooks or shared computers important?
65. Which countries and age ranges are you considering? Could minors, classrooms or public sharing be part of the first release?
66. Which features would you feel comfortable charging for? Would you keep all core lessons free, offer a subscription or sell to schools?
67. What limits should we set on AI usage, third-party data sharing, accounts, telemetry and monthly operating costs?
68. What result would make you want to invest in the next ten courses? What result would tell you to change direction?

**A compact example answer** · “College beginners. Help them debug. Algorithms, computer architecture, databases, Recursion@ and Git@. Start F1, D1 and A1. Python optional. A technical notebook with rewind. Free pilot for phones and laptops. Try 43 and 44 first, 45 and 52 later, skip AI for now.”

Back to [the platform plan](01-Platform-plan.md) · [Browse topics](02-Course-menu.md) · [Read the worked lessons](03-Opening-collection.md)
