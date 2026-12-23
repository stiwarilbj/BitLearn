// Each entry includes the output of the unmodified program for browser regression tests.
export const snippets: [string, string, string][] = [
  [
    'Switch the initial ID flag and rerun the loop. Each observation changes the available action, so the same policy follows a shorter route when it already knows the order.',
    'has_id = False\nfor step in range(2):\n    if has_id:\n        print("Scan")\n        break  # Stop after verification\n    print("Ask")\n    has_id = True',
    'Ask\nScan',
  ],
  [
    'Replace the last lookup with a question. This tiny trace checker counts consecutive repeats. A complete detector would include the arguments and observed result in each signature.',
    'calls = ["find", "find", "find"]\nrepeats = 0\nfor previous, current in zip(calls, calls[1:]):\n    if previous == current:\n        repeats += 1  # Same action again\nprint(repeats)',
    '2',
  ],
  [
    'Change the scanned order or make the result stale. This verifier closes a case only when both identity and freshness hold, regardless of the generated message.',
    'requested = 42\nscanned = 42\nfresh = True\n# Require evidence for this order\nprint(requested == scanned and fresh)',
    'True',
  ],
  [
    'Insert a cheap lookup before the question. Even a small unnecessary charge can consume the last available credit and leave a useful scan outside the budget.',
    'credits = 4\ncosts = [2, 2]  # Question and scan\nfor cost in costs:\n    if cost > credits:\n        print("Blocked")\n        break\n    credits -= cost\nprint(credits)',
    '0',
  ],
  [
    'Try starting at noon or choosing a longer duration. The host converts the hour to minutes so both ends of the interval use the same unit.',
    'hour = 11\nduration = 30\nend = hour * 60 + duration\n# Check the office boundary\nprint(9 <= hour and duration > 0 and end <= 720)',
    'True',
  ],
  [
    'Add a newly advertised operation to the list. The host only exposes approved names to this task, even when the server describes more capabilities at discovery time.',
    'advertised = ["find", "hold", "book"]\nallowed = ["find", "hold"]\nfor name in advertised:\n    if name in allowed:  # Host policy\n        print(name)',
    'find\nhold',
  ],
  [
    'Update the calendar version after the user reviews a slot. A conditional write should fail on a mismatch so the caller can fetch current availability again.',
    'reviewed_version = 7\ncurrent_version = 8\n# Compare inside the service\nprint("Commit" if reviewed_version == current_version else "Refresh")',
    'Refresh',
  ],
  [
    'Change the status to busy or offline and run the router. Named errors support different recovery actions and an unfamiliar response takes a conservative fallback route.',
    'status = "missing"\nrepairs = {"missing": "Ask", "busy": "Replan"}\n# Unknown statuses require review\nprint(repairs.get(status, "Review"))',
    'Ask',
  ],
  [
    'Change the duration of the hotel lookup. Serial work sums every duration. An ideal schedule with a worker per search waits for the longest branch plus the final comparison.',
    'searches = [4, 3, 2]\njoin = 1  # Final comparison\nprint(sum(searches) + join)\nprint(max(searches) + join)',
    '10\n5',
  ],
  [
    'Make flights faster than hotels. This calculation identifies the longest independent branch and adds the common final step to show when the critical path switches.',
    'tasks = {"flight": 4, "hotel": 3, "policy": 2}\nslowest = max(tasks.values())\nfor task in tasks:\n    if tasks[task] == slowest:\n        print(task, slowest + 1)  # Include join',
    'flight 5',
  ],
  [
    'Change the cache revision to an older value. Only a current policy can replace the live request, so the amount of work changes even when flights dominate elapsed time.',
    'cached = 6\nrequired = 6\npolicy = 0 if cached == required else 2\n# Include the final comparison\nprint(7 + 3 + policy + 1)',
    '11',
  ],
  [
    'Reverse the job order to start with flights. Each job goes to the first available worker. Compare the resulting completion times while the total work stays fixed.',
    'jobs = [2, 3, 4]\nworkers = [0, 0]\nfor minutes in jobs:\n    slot = workers.index(min(workers))\n    workers[slot] += minutes  # Assign next job\nprint(max(workers) + 1)',
    '7',
  ],
  [
    'Change the selected record names. This simplified context builder subtracts the request, evidence and reserved response from a fixed window. A negative result means the request would overflow.',
    'sizes = {"fare": 30, "rule": 25}\nselected = ["fare"]\nused = 20 + 10  # Request and reply\nfor name in selected:\n    used += sizes[name]\nprint(100 - used)',
    '40',
  ],
  [
    'Move the boundary between the clauses. A retrieval system that returns only the first chunk can drop an exception even when the main rule matches the question perfectly.',
    'clauses = ["Refundable", "Except discounts"]\nboundary = 1\n# Only the first chunk was retrieved\nprint(" / ".join(clauses[:boundary]))',
    'Refundable',
  ],
  [
    'Try a later travel date. The interval uses an exclusive end so two adjacent versions cannot both supply the current fare on the day of a change.',
    'day = 12\noffers = [(1, 10, 40), (10, 20, 55)]\nfor start, end, price in offers:\n    if start <= day < end:  # Valid today\n        print(price)',
    '55',
  ],
  [
    'Try removing the word except from the summary. This small check detects one missing qualifier. It also illustrates how a surface check can miss changes in meaning.',
    'summary = "Refundable except discounts"\nrequired = ["except", "discounts"]\nfor word in required:\n    if word not in summary.lower():\n        print("Missing", word)  # Flag for review\nprint("Checked")',
    'Checked',
  ],
  [
    'Turn payment permission on while leaving the request in draft mode. A capability makes execution possible, but only a separate send instruction can initiate the transfer.',
    'mode = "draft"\ncan_pay = False\n# Intent and capability are separate\nprint(mode == "send" and can_pay)',
    'False',
  ],
  [
    'Change the payee or the currency and check the result again. Comparing the reviewed tuple makes a substitution visible even when the amount stays exactly the same.',
    'approved = ("Mina", 50, "USD")\nrequested = ("Mina", 50, "USD")\n# Bind the complete request\nprint(approved == requested)',
    'True',
  ],
  [
    'Try amounts above and below the ceiling. This isolated policy check uses integer cents so rounding a display value cannot move the request across the limit.',
    'amount_cents = 7501\nlimit_cents = 7500  # Service policy\nprint(0 < amount_cents <= limit_cents)',
    'False',
  ],
  [
    'Advance the clock beyond the approval expiry. Even with a matching revision, the resumed worker needs a current decision before it can ask for execution permission.',
    'minute = 14\nexpiry = 15\nsame_revision = True\n# Expiry is exclusive\nprint(same_revision and minute < expiry)',
    'True',
  ],
  [
    'Remove the second attempt or add a third one. Without service memory every attempt posts a charge, even when the client sees only the last reply.',
    'replies = [False, True]\ntotal = 0\nfor received in replies:\n    total += 20  # Write before reply\n    if received:\n        break\nprint(total)',
    '40',
  ],
  [
    'Change the second operation ID to a new value. A durable service would keep these results across worker restarts. A repeated intent should reuse the original receipt.',
    'orders = ["A", "A"]\nledger = {}\nfor order in orders:\n    if order not in ledger:\n        ledger[order] = 20  # One effect per key\nprint(sum(ledger.values()))',
    '20',
  ],
  [
    'Increase the attempt count by one. The last successful call has no trailing delay, so the number of waits is always one smaller than the number of attempts.',
    'attempts = 3\nseconds = attempts  # One second each\nfor gap in range(attempts - 1):\n    seconds += 2 ** gap\nprint(seconds)',
    '6',
  ],
  [
    'Try doubling the pause instead of keeping it fixed. Compare the total time against the deadline and find the largest constant pause that fits four attempts.',
    'deadline = 7\nattempts = 4\npause = 1\nelapsed = attempts + (attempts - 1) * pause\n# Can the receipt arrive in time?\nprint(elapsed <= deadline)',
    'True',
  ],
  [
    'Add another successful review and include its cost. Compare the number of verified claims per ten credits to see whether the larger team uses its allowance effectively.',
    'verified = 6\ncredits = 15\n# Normalize to the same budget\nprint(verified * 10 // credits)',
    '4',
  ],
  [
    'Replace the second source with B. A handoff includes a decision and an evidence identifier. This aggregator counts distinct supporting records while excluding objections from the support count.',
    'reviews = [("A", True), ("A", True), ("C", False)]\nsupport = set()\nfor source, agrees in reviews:\n    if agrees:\n        support.add(source)  # Collapse duplicates\nprint(len(support))',
    '1',
  ],
  [
    'Remove the dissenting reviewer and run both policies again. The same evidence can cross a majority threshold and fail a veto check when a single objection remains.',
    'votes = [True, True, False]\nyes = sum(votes)\nprint(yes * 2 > len(votes))  # Majority\nprint(yes >= 2 and all(votes))  # Veto',
    'True\nFalse',
  ],
  [
    'Try adding a new document to the second round. The coordinator only buys another round of debate when the reviewers introduce a source the team has not already considered.',
    'seen = {"A", "C"}\nlatest = {"A", "C"}\nnew = latest - seen  # Unseen sources\nprint("Continue" if new else "Escalate")',
    'Escalate',
  ],
  [
    'Change the decisions for these four labeled examples. A false closure occurs when the agent closes a ticket that should have stayed with a human reviewer.',
    'eligible = [True, True, False, False]\nclosed = [True, False, True, False]\nerrors = 0\nfor ok, done in zip(eligible, closed):\n    if done and not ok:\n        errors += 1  # Mistaken closure\nprint(errors)',
    '1',
  ],
  [
    'Turn off the gate or lower the score threshold. The exception has the highest score, so a cutoff by itself cannot safely automate either of the other cases here.',
    'threshold = 70\ngate = True\nscores = [81, 74, 83]\nfor case, score in enumerate(scores):\n    blocked = gate and case == 2  # Exception\n    if score >= threshold and not blocked:\n        print(case + 1)',
    '1\n2',
  ],
  [
    'Raise the second review floor to ninety. Each additional abstention transfers a ticket to staff. Measure the review queue even if automatic precision stays high on this sample.',
    'scores = [94, 82, 73, 61, 48, 36, 91, 76, 55, 25]\nfloor = 80\nreview = 0\nfor case, score in enumerate(scores):\n    if case == 6 or score < floor:  # Gate or abstain\n        review += 1\nprint(review)',
    '8',
  ],
  [
    'Change only the threshold and inspect the same disputed ticket again. Keeping a trace of the score and gate result lets you isolate the policy decision that changed.',
    'score = 62\ngate_blocked = False\nthreshold = 60\n# Replay the recorded inputs\nprint("Close" if score >= threshold and not gate_blocked else "Review")',
    'Close',
  ],
]
