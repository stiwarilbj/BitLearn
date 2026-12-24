import { hands, sim, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  1089: [
    hands(
      'Someone takes the lowest',
      'Each box at the bottom is the end of a game. You choose at the top, and your opponent chooses in the row below. Tap an ending to change its value.',
      sim(
        'branches',
        { leaves: [3, 9, 8, 2, 4, 6, 7, 5, 1], second: 'them' },
        'Change the endings so that you’re sure to get at least 5 points.',
        'value>=5',
      ),
    ),
    hands(
      'The last match loses',
      'Two players take 1, 2 or 3 matches in turn, and whoever takes the last one loses. The program plays through every possible game and tells you whether you can win.',
      python(
        `matches = 9  # try 10

def can_win(left):
    # Nothing left: the other one took the last match.
    if left == 0:
        return True
    # I win if some move leaves them without a way to win.
    return any(not can_win(left - take)
               for take in (1, 2, 3) if take <= left)

if can_win(matches):
    for take in (1, 2, 3):
        if take <= matches and not can_win(matches - take):
            print("take", take, "and you win")
else:
    print("lost, if the other one plays well")`,
        'Put `10` matches on the table.',
        'matches = 9 ~> matches = 10',
        'take 1 and you win',
      ),
    ),
  ],
  1090: [
    hands(
      'Skip what doesn’t matter',
      'The program now cuts. Gray endings were never looked at, because nothing in them could change the result.',
      sim(
        'branches',
        { leaves: [3, 9, 8, 2, 4, 6, 7, 5, 1], second: 'them', cut: true },
        'Change the endings so that it can skip at least four of them.',
        'skipped>=4',
      ),
    ),
    hands(
      'Count the work',
      'The same tree with 729 endings, once with cutting and once without. Watch both the result and the number of positions it looks at.',
      python(
        `import random
random.seed(2)
cut, looked = False, 0  # try cut = True

def value(depth, my_turn, alpha, beta):
    global looked
    if depth == 0:
        looked += 1
        return random.randrange(100)
    best = -1 if my_turn else 100
    for move in range(3):
        v = value(depth - 1, not my_turn, alpha, beta)
        if my_turn:
            best = max(best, v)
            alpha = max(alpha, v)   # what I have for sure
        else:
            best = min(best, v)
            beta = min(beta, v)     # what they allow
        if cut and alpha >= beta:
            break
    return best
print("value", value(6, True, -1, 100), " looked at", looked)`,
        'Switch the cutting on.',
        'cut, looked = False, 0 ~> cut, looked = True, 0',
        '/looked at [1-4]?\\d\\d$/',
      ),
    ),
  ],
  1091: [
    hands(
      'Put the best one first',
      'The endings are in an unlucky order, so almost nothing can be skipped. The button “Best moves first” sorts the moves.',
      sim(
        'branches',
        { leaves: [1, 2, 3, 4, 5, 6, 7, 8, 9], second: 'them', cut: true },
        'Get it to look at five endings or fewer, with the same nine numbers.',
        'seen<=5 value=7',
      ),
    ),
    hands(
      'The board on a sticky note',
      'Matches again, but with a table for what’s been worked out. Without it, the program solves the same small games over and over.',
      js(
        `const useTable = false // try true
const table = {}
let solved = 0

const canWin = (left) => {
  if (left === 0) return true
  if (useTable && left in table) return table[left] // look it up
  solved++
  let win = false
  for (const take of [1, 2, 3])
    if (take <= left && !canWin(left - take)) win = true
  table[left] = win
  return win
}

console.log('20 matches:', canWin(20) ? 'you can win' : 'lost')
console.log('games solved:', solved.toLocaleString())`,
        'Switch the table on: `true`.',
        'const useTable = false ~> const useTable = true',
        'games solved: 20',
      ),
    ),
  ],
  1092: [
    hands(
      'Rate the board',
      'Each letter is a piece: big ones are yours, small ones theirs. The formula adds up what they’re worth. The program likes the trade. Do you?',
      python(
        `worth = {"p": 1, "n": 3, "b": 3, "r": 5, "q": 9}
# try "r": 4

def rate(pieces):
    points = 0
    for piece in pieces:
        value = worth[piece.lower()]
        # Mine count for me, theirs against me.
        points += value if piece.isupper() else -value
    return points

now = "QRRPPP" + "qrrppp"
after = "RRPPP" + "qppp"  # my queen for both their rooks
print("now:  ", rate(now))
print("after:", rate(after))
if rate(after) > rate(now):
    print("trades the queen for two rooks")
else:
    print("keeps the queen")`,
        'Say that a rook is only worth `4`.',
        '"r": 5 ~> "r": 4',
        'keeps the queen',
      ),
    ),
    hands(
      'The network decides what it’s worth',
      'A small network judges a position by two features: how much material you have, and how safe your king is. Blue is good, orange is bad. Change its weights yourself, or let it learn.',
      sim(
        'net',
        { data: 'moons', layers: [3], trained: 0 },
        'Teach it to judge at least 90% of the positions correctly.',
        'accuracy>=90',
      ),
    ),
  ],
  1093: [
    hands(
      'Four against two',
      'Drop your pieces into the columns. The program only looks two moves ahead, and that’s its weak spot: it doesn’t see a trap with two threats at once.',
      sim(
        'four',
        { depth: 2 },
        'Beat it. “Move for me” looks six moves ahead if you’d like some help.',
        'won=1',
      ),
    ),
    hands(
      'Out of sight',
      'A company’s account for the next years. The planner compares two options, but only up to its horizon. Everything after that doesn’t exist for it.',
      js(
        `const horizon = 2 // years, try 5

// Money at the end of each year, in thousands
const options = {
  'skip the repair': [20, 25, -10, -80, -90],
  'fix the roof': [-15, 0, 15, 30, 45],
}

let best = null
for (const [name, years] of Object.entries(options)) {
  // It judges by the last year that it can see.
  const seen = years[horizon - 1]
  console.log(name + ': ' + seen)
  if (best === null || seen > options[best][horizon - 1]) best = name
}
chart(options, 'What really happens')
console.log('It chooses to ' + best)`,
        'Let it look `5` years ahead.',
        'const horizon = 2 ~> const horizon = 5',
        'It chooses to fix the roof',
      ),
    ),
  ],
  1094: [
    hands(
      'Swap the opponent for dice',
      'The same tree as before, but now nobody works against you in the second row. A roll of the dice decides, and each branch counts by its average.',
      sim(
        'branches',
        { leaves: [3, 9, 8, 2, 4, 6, 7, 5, 1], second: 'them' },
        'Let the dice decide, and find out which value the tree has then.',
        'value>=6',
      ),
    ),
    hands(
      'Two dice, one decision',
      'You need a 9 or more to win 10 points. Or you take 4 points now. The program goes through all 36 rolls instead of hoping.',
      python(
        `need = 9  # try 7
win, safe = 10, 4

good = 0
for one in range(1, 7):
    for two in range(1, 7):
        if one + two >= need:
            good += 1

chance = good / 36
average = chance * win   # what a roll is worth
print("good rolls:", good, "of 36")
print("rolling brings", round(average, 1), "on average")
print("roll" if average > safe else "take the 4 points")`,
        'It’s enough to roll a `7`.',
        'need = 9 ~> need = 7',
        '/\\nroll$/',
      ),
    ),
  ],
  1095: [
    hands(
      'It plays at random and wins',
      'This opponent knows nothing about Connect Four, apart from the rules. For each column, it plays random games to the end and picks the one with the most wins.',
      sim(
        'four',
        { mind: 'random', plays: 5, show: true },
        'Make a few moves. Then give it at least 200 random games per column.',
        'plays>=200 moves>=2',
      ),
    ),
    hands(
      'Which box of chocolates?',
      'A move is like a box with good and bad chocolates. You can’t look inside, but you can try. The formula decides which box gets the next try.',
      js(
        `const curiosity = 0 // try 1
let seed = 5
const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const real = { A: 0.4, B: 0.7, C: 0.5 } // unknown to the program

const tries = { A: 1, B: 1, C: 1 }, wins = { A: 1, B: 0, C: 0 }
for (let n = 3; n < 500; n++) {
  // Its record, plus a bonus for what's rarely been tried
  const score = (m) => wins[m] / tries[m]
    + curiosity * Math.sqrt(Math.log(n) / tries[m])
  const next = Object.keys(real).sort((a, b) => score(b) - score(a))[0]
  tries[next]++
  if (roll() < real[next]) wins[next]++
}
chart(tries, 'How often it tried each one')
const best = Object.keys(tries).sort((a, b) => tries[b] - tries[a])[0]
console.log('It plays', best)`,
        'Make it curious: `1`.',
        'const curiosity = 0 ~> const curiosity = 1',
        'It plays B',
      ),
    ),
  ],
  1096: [
    hands(
      'Tune the level',
      'You’re the player on the train, and the client is watching. How many moves ahead should the bot look, so that it’s still fun?',
      sim(
        'four',
        { depth: 1 },
        'Set it to three moves ahead or more and play at least four moves.',
        'depth>=3 moves>=4',
      ),
    ),
    hands(
      'Adjust it on the go',
      'After each round of ten games, the app looks at the wins and changes the depth. The target is what the client wants to know most about.',
      js(
        `const target = 9 // wins in 10 games, try 5

// How many games an average player wins at each depth
const winsAt = { 1: 9, 2: 7, 3: 5, 4: 3, 5: 1 }
let depth = 1
const curve = []
for (let week = 1; week <= 8; week++) {
  const wins = winsAt[depth]
  curve.push(wins)
  if (wins > target + 1 && depth < 5) depth++ // too easy
  if (wins < target - 1 && depth > 1) depth-- // too hard
}
chart({ wins: curve }, 'Wins in 10 games, week by week')
console.log('settles at depth', depth)`,
        'Aim for `5` wins in ten games.',
        'const target = 9 ~> const target = 5',
        'settles at depth 3',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
