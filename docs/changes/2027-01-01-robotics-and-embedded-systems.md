# Part 38 · Robotics and Embedded Systems

[Open Robotics and Embedded Systems](https://stiwarilbj.github.io/BitLearn/#robotics-and-embedded-systems) · [Robot lab](https://stiwarilbj.github.io/BitLearn/#labs/sim-robotStudio) · [Concept map](https://stiwarilbj.github.io/BitLearn/#map/robotics-and-embedded-systems)

Follow a pulse from a microcontroller to a moving robot. Test sampling, timing and packet loss before steering a rover, solving for arm angles, tuning feedback and planning a return route. Each unit ends with a design exercise in the interview guide.

The 88 lessons contain 264 illustrated explanations, 176 guided interactions and 176 hands-on pages. Each lesson includes editable Python and a response map. The eleven tools have expandable state views and the eleven interviews each include two changes to the brief. Learners can move past any activity.

| Lesson IDs | Start a unit | Interview |
| --- | --- | --- |
| 2773–2780 | [A microcontroller wakes up](https://stiwarilbj.github.io/BitLearn/#lesson/2773) | [The invisible parcel](https://stiwarilbj.github.io/BitLearn/#labs/robot-0) |
| 2781–2788 | [From voltage to observation](https://stiwarilbj.github.io/BitLearn/#lesson/2781) | [The phantom vibration](https://stiwarilbj.github.io/BitLearn/#labs/robot-1) |
| 2789–2796 | [Moving bytes off the board](https://stiwarilbj.github.io/BitLearn/#lesson/2789) | [The vanishing first byte](https://stiwarilbj.github.io/BitLearn/#labs/robot-2) |
| 2797–2804 | [Deadlines and concurrent firmware](https://stiwarilbj.github.io/BitLearn/#lesson/2797) | [The missing control deadline](https://stiwarilbj.github.io/BitLearn/#labs/robot-3) |
| 2805–2812 | [A rover on two wheels](https://stiwarilbj.github.io/BitLearn/#lesson/2805) | [A rover cuts every corner](https://stiwarilbj.github.io/BitLearn/#labs/robot-4) |
| 2813–2820 | [Frames and articulated arms](https://stiwarilbj.github.io/BitLearn/#lesson/2813) | [The unreachable tray](https://stiwarilbj.github.io/BitLearn/#labs/robot-5) |
| 2821–2828 | [Closing the feedback loop](https://stiwarilbj.github.io/BitLearn/#lesson/2821) | [The gripper jumps on release](https://stiwarilbj.github.io/BitLearn/#labs/robot-6) |
| 2829–2836 | [Estimating a moving state](https://stiwarilbj.github.io/BitLearn/#lesson/2829) | [A confident estimate in the wrong aisle](https://stiwarilbj.github.io/BitLearn/#labs/robot-7) |
| 2837–2844 | [Building a map and finding yourself](https://stiwarilbj.github.io/BitLearn/#lesson/2837) | [Two identical loading bays](https://stiwarilbj.github.io/BitLearn/#labs/robot-8) |
| 2845–2852 | [Planning around obstacles](https://stiwarilbj.github.io/BitLearn/#lesson/2845) | [A planner that prefers a blocked aisle](https://stiwarilbj.github.io/BitLearn/#labs/robot-9) |
| 2853–2860 | [Shipping a reliable robot](https://stiwarilbj.github.io/BitLearn/#lesson/2853) | [One more inspection or home](https://stiwarilbj.github.io/BitLearn/#labs/robot-10) |

## Implementation

The course lives in `src/robot`. Its teaching text and Python programs come from `lessons.txt`. The generator `scripts/robot-lessons.py` writes the outline and precomputed comparisons. `Bench.tsx`, `Frame.tsx` and `models.ts` render the experiments. `briefs.ts` holds the interview scenarios. Lesson IDs 2773–2860 use the existing progress and offline formats.

## Verification

The production build and 1,462 automated tests passed. All 7,128 map values agreed with runs in the Python editor to the stored precision. The browser checks covered 616 pages, 88 goals, eleven interviews, skip and resume, practice, bookmarks and the concept map. Chromium and WebKit completed the course offline. WebKit logged a preload timing warning for the entry script, which loaded and ran. Progress tests used simulated Google identity and Drive responses.
