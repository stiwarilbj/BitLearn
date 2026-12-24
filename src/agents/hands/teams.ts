import { hands, lab, sim, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  929: [
    hands(
      'More people, more talking',
      'Five people get the work done faster, but each of them has to agree with every other one. That can take longer than the work itself.',
      python(
        `team = 5  # try 2
work = 60  # minutes, for one person alone

# Everyone takes a part, and every pair has to agree.
working = work / team
pairs = team * (team - 1) // 2
talking = pairs * 4

chart({"working": working, "talking": talking}, "Minutes")
print("pairs that have to agree:", pairs)
print("done after", round(working + talking), "minutes")
print("one person alone would need", work)`,
        'Take only `2`.',
        'team = 5 ~> team = 2',
        'done after 34',
      ),
    ),
    hands(
      'Ada can do it alone',
      'One reviewer is the simplest team there is. That’s where you start before you make it bigger.',
      lab('Let only Ada decide, by majority.'),
    ),
  ],
  930: [
    hands(
      'Two votes, one mistake',
      'Ada and Ben have both read file A, and it has a typo in it. So they agree with each other, and they’re both wrong.',
      python(
        `ben_reads = "file A"  # try "file B"
files = {"file A": "10 million",  # a typo!
         "file B": "12 million",
         "file C": "12 million"}

answers = {"Ada": files["file A"], "Ben": files[ben_reads],
           "Cora": files["file C"]}

votes = {}
for who, answer in answers.items():
    print(who, "says", answer)
    votes[answer] = votes.get(answer, 0) + 1

# Two votes from the same file are really just one.
print("the team says:", max(votes, key=votes.get))`,
        'Let Ben read `"file B"`.',
        'ben_reads = "file A" ~> ben_reads = "file B"',
        'the team says: 12 million',
      ),
    ),
    hands(
      'An agreement that isn’t worth much',
      'Two say yes, and both have read the same file. For a simple majority, that’s enough.',
      lab('Publish by majority with two votes from a single source.'),
    ),
  ],
  931: [
    hands(
      'Hand it over with a form',
      '“Looks good!” is not a result. The lead wants to know where it comes from, and sends back anything without a source.',
      js(
        `const answer = { verdict: 'yes' } // try adding source: 'file B'
const task = {
  claim: 'Sales went up by 12 percent',
  please_send: ['verdict', 'source'],
  minutes: 10,
}

console.log('the lead asks:', task.claim)
const missing = task.please_send.filter((name) => !(name in answer))

// Whatever is incomplete goes back and doesn't count.
if (missing.length) {
  console.log('sent back, missing:', missing.join(', '))
} else {
  console.log('counted:', answer.verdict, 'from', answer.source)
}`,
        "Name the source: add `source: 'file B'`.",
        "{ verdict: 'yes' } ~> { verdict: 'yes', source: 'file B' }",
        'counted: yes from file B',
      ),
    ),
    hands(
      'A chat with everyone in it',
      'Five agents, and everybody writes to everybody. That makes ten connections and twenty messages. Find a shape that’s faster and needs fewer words.',
      sim(
        'team',
        { size: 5, shape: 'all' },
        'Finish in 22 minutes with at most eight messages.',
        'minutes<=22 messages<=8',
      ),
    ),
  ],
  932: [
    hands(
      'The best plan for the money',
      'This program tries every combination and counts how many different sources you get for your money.',
      python(
        `from itertools import combinations
budget = 2  # try 3
jobs = {"Ada reads A": (1, "A"), "Ben reads A": (1, "A"),
        "Ben reads B": (2, "B")}  # (price, source)

best, plan = 0, ()
for size in (1, 2, 3):
    for some in combinations(jobs, size):
        price = sum(jobs[j][0] for j in some)
        # The same file twice still counts as one source.
        sources = {jobs[j][1] for j in some}
        if price <= budget and len(sources) > best:
            best, plan = len(sources), some

print("best plan:", " + ".join(plan))
print("different sources:", best)`,
        'Spend one more: `budget = 3`.',
        'budget = 2 ~> budget = 3',
        'different sources: 2',
      ),
    ),
    hands(
      'One helper too many',
      'Six agents take longer than five. The leader can only read one report at a time, and each new helper brings one more. Look for the point where it tips.',
      sim(
        'team',
        { size: 6, shape: 'lead' },
        'Finish in 22 minutes, and without losing anything.',
        'minutes<=22 lost=0',
      ),
    ),
  ],
  933: [
    hands(
      'One good reason is enough',
      'Two say yes, and one has found something. If the majority decides, nobody hears about it.',
      python(
        `rule = "majority"  # try "veto"
reviews = [("Ada", "yes", "matches the report"),
           ("Ben", "yes", "matches the report"),
           ("Cora", "no", "a newer report says 9 million")]

yes = [r for r in reviews if r[1] == "yes"]
no = [r for r in reviews if r[1] == "no"]

if rule == "veto" and no:
    # Better to take one more look than to print it wrong.
    who, _, reason = no[0]
    print("stopped by", who, "-", reason)
elif len(yes) > len(reviews) / 2:
    print("published,", len(yes), "to", len(no))
    print("nobody mentions:", no[0][2] if no else "-")`,
        'Let a single no stop it: `rule = "veto"`.',
        'rule = "majority" ~> rule = "veto"',
        'stopped by Cora',
      ),
    ),
    hands(
      'Cora says no',
      'All three have looked at it. Two are in favor and one is against, and that’s enough to wait.',
      lab('Let the veto stop it, in spite of two votes from two sources.'),
    ),
  ],
  934: [
    hands(
      'Count votes, or count sources?',
      'The votes are the same. But depending on what you count, a different claim gets published.',
      sql(
        `-- Which claims may be published?
SELECT claim,
       COUNT(*) AS votes,
       COUNT(DISTINCT source) AS sources
FROM reviews
WHERE vote = 'yes'
GROUP BY claim
HAVING votes >= 2; -- try sources >= 2`,
        'Count sources: `HAVING sources >= 2`.',
        'HAVING votes >= 2 ~> HAVING sources >= 2',
        '/(?<![\\s\\S])(?![\\s\\S]*sales went up)/',
        'reviews(claim, who, vote, source): sales went up, Ada, yes, A; sales went up, Ben, yes, A; new boss, Ada, yes, A; new boss, Cora, yes, C; new logo, Ben, no, A',
      ),
    ),
    hands(
      'The same votes, another rule',
      'Nobody has changed their mind. But now, the majority decides, and Cora’s no doesn’t stop it anymore.',
      lab('Publish by majority, with two sources and against Cora’s no.'),
    ),
  ],
  935: [
    hands(
      'Heard it all before',
      'In every round, somebody says something. The question is whether it’s something new. If not, it’s time for someone else to decide.',
      python(
        `stop = False  # try True
rounds = [["A"], ["A", "C"], ["C", "A"], ["A"], ["C"]]  # sources

known, cost = [], 0
for n, sources in enumerate(rounds, 1):
    new = [s for s in sources if s not in known]
    if stop and not new:
        # The same reasons again won't convince anybody.
        print("round", n, "- nothing new, so the editor decides")
        break
    known += new
    cost += 2
    print("round", n, "- new:", ", ".join(new) or "nothing")

print("cost:", cost)`,
        'Stop when nothing new comes up: set `stop` to `True`.',
        'stop = False ~> stop = True',
        'cost: 4',
      ),
    ),
    hands(
      'Pass it on',
      'In a chain, each agent only knows its neighbor. What the last one finds has to travel all the way back. With the same number of messages, there’s a faster shape.',
      sim(
        'team',
        { size: 4, shape: 'chain' },
        'Finish in under 25 minutes with at most six messages.',
        'minutes<25 messages<=6',
      ),
    ),
  ],
  936: [
    hands(
      'A result with a note',
      'Two independent sources are enough to publish. Still, Cora’s objection stays visible, so nobody is surprised by it later.',
      python(
        `ben = {"who": "Ben", "vote": "yes", "source": "A"}  # try "B"
reviews = [
    {"who": "Ada", "vote": "yes", "source": "A"},
    ben,
    {"who": "Cora", "vote": "no", "source": "C"},
]

sources = {r["source"] for r in reviews if r["vote"] == "yes"}
print("in favor, from:", ", ".join(sorted(sources)))
print("decision:", "publish" if len(sources) >= 2
      else "wait, that's only one source")

# An objection stays visible, whatever the decision is.
for r in reviews:
    if r["vote"] == "no":
        print("note:", r["who"], "disagrees, see source", r["source"])`,
        'Let Ben use source `"B"`.',
        '"vote": "yes", "source": "A"}  # try ~> "vote": "yes", "source": "B"}  # try',
        'decision: publish',
      ),
    ),
    hands(
      'The whole team',
      'All three work on it, and you ask for two different sources. Then it doesn’t depend on a single file.',
      lab('Use all three reviewers and publish with two different sources.'),
    ),
  ],
} as Record<number, [Page, Page]>
