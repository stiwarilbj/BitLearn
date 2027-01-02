# Programs that were stopped say so

**Date:** 2027-01-02

## What was wrong

While a program runs in the code editor, the Run button turns into Stop. A program that was stopped before it printed anything ended with “It ran, but it didn’t print anything.” That wasn’t true.

It also happened by accident. A double-click on Run started the program and stopped it right away, and so did a press on Run directly after “Change it for me”.

## What changed

Both changes are in `src/run/Runner.tsx`, so they apply to every course.

- The editor remembers that a run was stopped and says “You stopped it.” Output from before the stop stays, and the next run starts fresh.
- Stop ignores presses in the first 500 milliseconds after the start, which is how long most systems wait for the second click of a double-click. After that, it works as before, so an endless loop can still be stopped.

## Checked

- `npm run test:runner` has two new checks. One stops programs before and after their first output. The other double-clicks Run, presses Run right after “Change it for me”, and stops an endless loop that began with a double-click. Both fail on the version before this change.
- The check for endless loops now waits 700 milliseconds before it presses Stop, and looks for the new text in Python, JavaScript and C.
- `npm test`, `npm run build` and `npm run test:browser` pass.
