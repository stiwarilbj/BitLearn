import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  137: [
    hands(
      'From follower to candidate',
      'A follower waits for the leader’s pulse. When it stays away too long, the follower raises the term, votes for itself and asks the others.',
      python(
        `silence = 400  # ms without a pulse, try 120
patience = 250
term, role = 6, "follower"

if silence > patience:
    term += 1  # a new round gets a new number
    role = "candidate"
    print("term", term, "and I vote for myself")
    print("asking everyone else for a vote")
else:
    print("the leader is alive")
print("still a" if role == "follower" else "now a", role)`,
        'The pulse comes back in time: set `silence` to `120`.',
        'silence = 400 ~> silence = 120',
        'still a follower',
      ),
    ),
    hands(
      'Win an election in five lines',
      'Three servers, one candidate. It needs two votes, and its own is the first. One friendly answer is enough.',
      js(
        `const everyone = 3
const reachable = ['B', 'C'] // try []
let votes = 1 // its own

for (const server of reachable) {
  if (votes > everyone / 2) break // enough, no need to ask more
  votes++
  console.log(server, 'votes yes ->', votes, 'of', everyone)
}
const won = votes > everyone / 2
console.log(won ? 'A is the leader now' : 'A stays a candidate')`,
        'Cut the candidate off: set `reachable` to `[]`.',
        "const reachable = ['B', 'C'] ~> const reachable = []",
        'stays a candidate',
      ),
    ),
  ],
  138: [
    hands(
      'A restart must not erase the vote',
      'A server votes for B and restarts. If it forgets, it may vote again in the same term, and two leaders could win.',
      python(
        `save_vote = False  # try True
disk = {}
voted_for = None

def ask(candidate):
    global voted_for
    if voted_for in (None, candidate):
        voted_for = candidate
        if save_vote:
            disk["vote"] = candidate
        return "yes"
    return "no"

print("B hears:", ask("B"))
voted_for = disk.get("vote")  # the server restarts here
print("C hears:", ask("C"))`,
        'Write the vote to disk: set `save_vote` to `True`.',
        'save_vote = False ~> save_vote = True',
        'C hears: no',
      ),
    ),
    hands(
      'Who can still vote for B?',
      'B asks for votes in term 9. Some have already given theirs away in this term. Votes from older terms don’t count anymore.',
      python(
        `term = 9  # try 10
# server: (term of its last vote, who got it)
voters = {"A": (9, "C"), "C": (9, "C"), "D": (8, "A"), "E": (9, "B")}

votes = 0
for server, (voted_in, choice) in voters.items():
    # A new term gives everyone a fresh ballot.
    free = voted_in < term
    if free or choice == "B":
        votes += 1
        print(server, "votes for B")
print("votes for B:", votes)`,
        'Start a new term: set `term` to `10`.',
        'term = 9 ~> term = 10',
        'votes for B: 4',
      ),
    ),
  ],
  139: [
    hands(
      'Compare two logs',
      'Voters check whose log is more recent. The term of the last entry decides. Only when it’s equal does the length count.',
      python(
        `# (term of the last entry, length of the log)
logs = {"A": (5, 9), "B": (6, 7), "C": (4, 20)}  # try 6 for C

# Pairs compare like words: the first part counts first.
order = sorted(logs, key=lambda name: logs[name], reverse=True)
for name in order:
    term, length = logs[name]
    print(name, "last term", term, "length", length)
print("first:", order[0])`,
        'Make C’s log newer: change its last term to `6`.',
        '"C": (4, 20) ~> "C": (6, 20)',
        'first: C',
      ),
    ),
    hands(
      'Would you vote for this one?',
      'You’re the voter, and your own log ends in term 6 at position 8. Anyone who is behind you gets a no.',
      js(
        `const mine = [6, 8] // [last term, length], try [6, 5]
const candidates = { A: [7, 3], B: [6, 7], C: [6, 8], D: [5, 30] }

for (const [name, [term, length]] of Object.entries(candidates)) {
  const newer = term > mine[0]
  const longEnough = term === mine[0] && length >= mine[1]
  // A long log from an old term doesn't help.
  console.log(name, newer || longEnough ? 'yes' : 'no')
}`,
        'Shorten your own log: set `mine` to `[6, 5]`.',
        'const mine = [6, 8] ~> const mine = [6, 5]',
        'B yes',
      ),
    ),
  ],
  140: [
    hands(
      'A tie, and what comes next',
      'Four servers, two candidates, two votes each. Nobody wins, so the term ends without a leader and a new one begins.',
      python(
        `voters = "AABB"  # who each server votes for, try "AABBA"
term = 3
needed = len(voters) // 2 + 1

for candidate in "AB":
    votes = voters.count(candidate)
    print(candidate, "has", votes, "of", needed, "votes")
    if votes >= needed:
        print(candidate, "leads in term", term)
        break
else:
    # No one reached a majority. The next term gets a new chance.
    print("nobody leads, on to term", term + 1)`,
        'Add a fifth voter who prefers A: set `voters` to `"AABBA"`.',
        'voters = "AABB" ~> voters = "AABBA"',
        'A leads in term 3',
      ),
    ),
    hands(
      'How many votes with seven?',
      'Seven servers, one vote each. The winner needs more than half, and their own vote counts.',
      lab('Set the smallest number of votes that wins.'),
    ),
  ],
  141: [
    hands(
      'Find the page where we agree',
      'The leader sends the entry before the new ones along. If the follower’s entry at that place doesn’t match, it says no, and the leader goes one page back.',
      python(
        `leader = ["a1", "a2", "b3", "b4", "b5"]
follower = ["a1", "a2", "x3", "x4"]  # try "b3" in third place

page = len(follower)
while page > 0 and follower[page - 1] != leader[page - 1]:
    print("page", page, "differs:", follower[page - 1])
    page -= 1  # go back one page and compare again
print("agreed up to page", page)

# From here on, the leader's version counts.
follower = follower[:page] + leader[page:]
print("follower now:", follower)`,
        'Let the follower match: change its third entry to `"b3"`.',
        'follower = ["a1", "a2", "x3", "x4"] ~> follower = ["a1", "a2", "b3", "x4"]',
        'agreed up to page 3',
      ),
    ),
    hands(
      'Repair in three steps',
      'Find the last shared entry, drop what comes after it, and copy the rest. Do it twice, and nothing changes the second time.',
      js(
        `const leader = ['1a', '1b', '4c', '4d']
let follower = ['1a', '1b', '2x', '3y', '3z']

let shared = 0
while (follower[shared] === leader[shared]) shared++
console.log('shared entries:', shared)

follower = follower.slice(0, shared) // drop the rest
follower.push(...leader.slice(shared)) // copy the leader's

console.log(follower.join(' '))
const same = follower.join() === leader.join()
console.log(same ? 'same log' : 'not the same')`,
        'Forget to drop: comment out the line with `slice`.',
        'follower = follower.slice(0, shared) ~> // follower = follower.slice(0, shared)',
        'not the same',
      ),
    ),
  ],
  142: [
    hands(
      'When is an entry final?',
      'The leader counts how many servers have stored its entry. More than half, itself included, and it’s final.',
      python(
        `servers = 5  # try 7
stored = 0

while True:
    stored += 1  # the leader is the first one
    print("stored on", stored)
    if stored > servers / 2:
        print("final after", stored, "of", servers)
        break`,
        'Use `7` servers. How many have to store it now?',
        'servers = 5 ~> servers = 7',
        'final after 4',
      ),
    ),
    hands(
      'Count the entry in a table',
      'Each server reports how far its log goes. The leader wants to know which entry a majority already has.',
      sql(
        `-- Five servers. An entry is final once three of them have it.
SELECT COUNT(*) AS stored_on,
       CASE WHEN COUNT(*) >= 3 THEN 'final'
            ELSE 'not yet' END AS state
FROM servers
WHERE log_length >= 12; -- try 9`,
        'Ask about entry `9` instead of 12.',
        'log_length >= 12 ~> log_length >= 9',
        '4 | final',
        'servers(name, log_length): A, 14; B, 12; C, 11; D, 9; E, 4',
      ),
    ),
  ],
  143: [
    hands(
      'Counting isn’t enough here',
      'An entry from term 5 sits on most servers. The leader is in term 7. It may not call the old entry final just by counting. It needs one of its own on a majority first.',
      python(
        `servers = 5
old_entry_on = 3  # from term 5
own_entry_on = 1  # from the leader's term 7, try 3

own_final = own_entry_on > servers / 2
print("old entry is on", old_entry_on, "of", servers)
print("own entry is on", own_entry_on, "of", servers)

# A final entry makes everything before it final, too.
print("old entry:", "final" if own_final else "could still be lost")`,
        'Store an entry of its own: set `own_entry_on` to `3`.',
        'own_entry_on = 1 ~> own_entry_on = 3',
        'old entry: final',
      ),
    ),
    hands(
      'An empty entry brings clarity',
      'A new leader doesn’t wait for a client. It writes an entry that does nothing. As soon as that one is final, so is everything before it.',
      python(
        `write_empty = True  # try False
log = ["t4 x=1", "t5 y=2", "t5 z=3"]  # old entries
final_up_to = 2  # the last one known to be final
term = 7

if write_empty:
    log.append("t7 (nothing)")
    print("sent to everyone, a majority has it")
    final_up_to = len(log)
print("final up to:", final_up_to, "of", len(log))
print("clients can" if final_up_to == len(log) else "clients can't",
      "read safely")`,
        'Skip it: set `write_empty` to `False`.',
        'write_empty = True ~> write_empty = False',
        'final up to: 2',
      ),
    ),
  ],
  144: [
    hands(
      'Two sides of a split',
      'Five servers split into two and three. Both sides have a leader who accepts entries. Only one side can make them final.',
      python(
        `sides = {"old": 2, "new": 3}  # try 3 and 2
servers = sum(sides.values())

for leader, size in sides.items():
    if size > servers / 2:
        print(leader, "leader: entry is final")
    else:
        # It writes and waits, but the answers never come.
        print(leader, "leader: entry stays open")

print("After the split, open entries give way to final ones.")`,
        'Move a server to the old leader: use `{"old": 3, "new": 2}`.',
        '{"old": 2, "new": 3} ~> {"old": 3, "new": 2}',
        'old leader: entry is final',
      ),
    ),
    hands(
      'May the lonely leader answer reads?',
      'It still thinks it’s in charge. If it answers from memory, the answer may be old. A quick round of “do you still follow me?” protects against that.',
      js(
        `const askFirst = false // try true
const oldLeader = { x: 'old', followers: 1 }
const newLeader = { x: 'new', followers: 2 }

function read(leader) {
  const group = leader.followers + 1
  // Without a majority behind you, someone else may be in charge.
  if (askFirst && group <= 5 / 2) return 'no answer, I may be alone'
  return leader.x
}
console.log('ask the old leader:', read(oldLeader))
console.log('ask the new leader:', read(newLeader))`,
        'Turn the check on: set `askFirst` to `true`.',
        'const askFirst = false ~> const askFirst = true',
        'I may be alone',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
