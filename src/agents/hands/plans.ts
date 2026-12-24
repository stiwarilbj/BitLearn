import { hands, lab, sim, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  897: [
    hands(
      'What can start right now?',
      'Three things have nothing to do with each other, so they can all start at once. The comparison has to wait for them.',
      python(
        `needs = {
    "flight": [],
    "hotel": [],  # try ["flight"]
    "policy": [],
    "compare": ["flight", "hotel", "policy"],
}

done, rounds = [], 0
while len(done) < len(needs):
    # Everything that isn't waiting for something can start.
    ready = [t for t in needs if t not in done
             and all(n in done for n in needs[t])]
    rounds += 1
    print("round", rounds, "- together:", ", ".join(ready))
    done += ready

print("rounds:", rounds)`,
        'Let the hotel wait for the flight: `["flight"]`.',
        '"hotel": [] ~> "hotel": ["flight"]',
        'rounds: 3',
      ),
    ),
    hands(
      'A plan that never starts',
      'Tap two jobs, and you connect them. Tap them again, and the arrow is gone. Now do something silly on purpose: let the first job wait for the last one.',
      sim('plan', { plan: 'trip', workers: 2 }, 'Build a circle in which nobody can start.', 'stuck=1'),
    ),
  ],
  898: [
    hands(
      'Two searches at the same time',
      'This program really waits. First for the flight and then for the hotel, or for both at once.',
      js(
        `const together = false // try true
const wait = (ms) => new Promise((done) => setTimeout(done, ms))
const start = Date.now()
const now = () => ((Date.now() - start) / 1000).toFixed(1) + ' s'

async function search(name, ms) {
  await wait(ms)
  console.log(now(), name, 'is here')
}

if (together) {
  // Start both, then wait until the slower one is done.
  await Promise.all([search('flight', 600), search('hotel', 300)])
} else {
  await search('flight', 600)
  await search('hotel', 300)
}
console.log(now(), 'now compare them')`,
        'Start both at once: set `together` to `true`.',
        'together = false ~> together = true',
        '/hotel is here[\\s\\S]*flight is here/',
      ),
    ),
    hands(
      'One more pair of hands',
      'A release with five jobs. One worker needs 19 minutes for it. Add workers and see when it stops getting faster.',
      sim(
        'plan',
        { plan: 'release', workers: 1 },
        'Reach 15 minutes with as few workers as possible.',
        'minutes<=15 workers<=2',
      ),
    ),
  ],
  899: [
    hands(
      'Who is everyone waiting for?',
      'If everything runs at the same time, only the slowest one counts. Making any of the others faster doesn’t get you anything.',
      python(
        `minutes = {"flight": 4, "hotel": 3, "policy": 2}  # flight: try 2
compare = 1  # once all three are there

chart(minutes, "Minutes, all at the same time")
slowest = max(minutes, key=minutes.get)
print("everyone waits for:", slowest)
print("finished after", minutes[slowest] + compare)

# Which one is worth making faster?
for name in minutes:
    faster = dict(minutes)
    faster[name] -= 1
    print("with a faster", name + ":", max(faster.values()) + compare)`,
        'Make the flight faster: `2` minutes.',
        '"flight": 4 ~> "flight": 2',
        'everyone waits for: hotel',
      ),
    ),
    hands(
      'Shorten the right job',
      'Dinner takes 19 minutes. You may change how long the jobs take, but only the ones on the red chain make a difference. The oven isn’t one of them.',
      sim(
        'plan',
        { plan: 'dinner', workers: 2, edit: true },
        'Serve dinner after 15 minutes at the latest.',
        'minutes<=15',
      ),
    ),
  ],
  900: [
    hands(
      'Look it up once, use it a hundred times',
      'Everybody asks about the same policy. One lookup is enough, as long as the version is the same. The version belongs in the name.',
      python(
        `version = 1  # of the travel policy, try 2
cache = {("policy", 1): "hotels up to 150"}
fetched = 0

def policy():
    global fetched
    key = ("policy", version)  # the version is part of the name
    if key not in cache:
        fetched += 1  # takes two minutes
        cache[key] = "hotels up to 120"
    return cache[key]

for person in ("Ann", "Ben", "Cy"):
    print(person + ":", policy())
# With only "policy" as the name, everyone would get the old one.
print("fetched:", fetched)`,
        'There’s a new policy: `version = 2`.',
        'version = 1 ~> version = 2',
        'hotels up to 120',
      ),
    ),
    hands(
      'Save the two minutes',
      'The policy hasn’t changed since the last time. You don’t have to fetch it again.',
      lab('With one worker and a valid copy, need eight minutes of work.'),
    ),
  ],
  901: [
    hands(
      'Don’t start all over again',
      'After three minutes, the flight search says it needs longer. The hotel and the policy are done already. What’s done stays done.',
      python(
        `keep = False  # try True
minutes = {"flight": 7, "hotel": 3, "policy": 2}  # flight: was 4
now = 3
done = ["hotel", "policy"]

ends = []
for task, needed in minutes.items():
    if not keep:
        ends.append(now + needed)  # everything once more
        print(task, "starts again")
    elif task in done:
        print(task, "is done")
    else:
        # It has been running since minute 0.
        ends.append(needed)
        print(task, "needs until minute", needed)

print("finished after", max(ends) + 1, "minutes")`,
        'Keep what’s finished: set `keep` to `True`.',
        'keep = False ~> keep = True',
        'finished after 8',
      ),
    ),
    hands(
      'A new plan for a slow day',
      'The flight search is slow, and you can’t change that. But you can change everything else.',
      lab('Keep the delay, and finish by minute eight with two workers and a valid copy.'),
    ),
  ],
  902: [
    hands(
      'Say what you have, and what’s missing',
      'The hotel is there, the flight isn’t. A first number already helps, as long as nobody takes it for the final one.',
      python(
        `minute = 3  # try 7
ready_at = {"hotel": 3, "policy": 5, "flight": 7}
price = {"hotel": 240, "policy": 0, "flight": 310}

ready = [t for t in ready_at if ready_at[t] <= minute]
missing = [t for t in ready_at if t not in ready]
amount = sum(price[t] for t in ready)

print("minute", minute, "- ready:", ", ".join(ready))
# Useful already, but never call it final.
if missing:
    print("so far:", amount, "dollars")
    print("still missing:", ", ".join(missing))
else:
    print("total:", amount, "dollars")`,
        'Go on to minute `7`.',
        'minute = 3 ~> minute = 7',
        'total: 550',
      ),
    ),
    hands(
      'Use the waiting time',
      'While one worker is waiting for the slow flight search, the other can get two things done.',
      lab('With the delay and live data, finish in eight minutes with two workers.'),
    ),
  ],
  903: [
    hands(
      'Six ways to do the same work',
      'Two workers, three tasks. This program tries every possible order and shows how long each of them takes.',
      python(
        `from itertools import permutations
workers = 2  # try 3
minutes = {"flight": 4, "hotel": 3, "policy": 2}

def finish(order):
    free_at = [0] * workers
    for task in order:
        # Whoever is free first takes the next task.
        free_at[free_at.index(min(free_at))] += minutes[task]
    return max(free_at)

ends = {" ".join(o): finish(o) for o in permutations(minutes)}
chart(ends, "Minutes for each order")

best, worst = min(ends.values()), max(ends.values())
print("best:", best, "worst:", worst)
print("the order matters" if best < worst
      else "the order doesn't matter")`,
        'Take a third worker: `workers = 3`.',
        'workers = 2 ~> workers = 3',
        "the order doesn't matter",
      ),
    ),
    hands(
      'The wrong one first',
      'It’s the same work and the same two workers, and it still takes a minute longer.',
      lab('With two workers, start with the policy and need seven minutes.'),
    ),
  ],
  904: [
    hands(
      'Fast enough, and affordable',
      'A plan has two limits: when it’s done, and how much work it takes. With two workers, you can be on time and still use too much.',
      python(
        `policy_from = "live"  # try "cache"
deadline, allowed_work = 8, 11  # minutes
flight, hotel = 7, 3
policy = 0 if policy_from == "cache" else 2
compare = 1

# One worker takes the flight, the other one does the rest.
finish = max(flight, hotel + policy) + compare
work = flight + hotel + policy + compare

print("finished after", finish, "of", deadline)
print("work", work, "of", allowed_work)
print("the plan works" if finish <= deadline and work <= allowed_work
      else "too late" if finish > deadline else "too much work")`,
        'Take the policy from the cache: `"cache"`.',
        'policy_from = "live" ~> policy_from = "cache"',
        'the plan works',
      ),
    ),
    hands(
      'Slow, but on budget',
      'The flight search is slow, the data has to be valid, and the work is limited. All three at once.',
      lab('With the delay and two workers, finish by minute eight with eleven minutes of work.'),
    ),
  ],
} as Record<number, [Page, Page]>
