import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  race,
  parts,
  branch,
  cheat,
  wire,
  strip,
  code,
  lines,
  columns,
  waffle,
  compare,
  lengths,
  labels,
  steps,
  ruler,
} from '../../read/model.ts'

export default {
  1089: lesson(
    [
      page(
        'The board answers back',
        `Until now, the world held still while you were thinking. A maze doesn't move its walls because you're about to get out. In a game, somebody's sitting on the other side who wants the exact opposite of what you want.

So there's no longer a *way* to the goal that you could plan and walk. For every move of yours, there are several answers, and you don't get to choose among them. What you need is a plan for *every* answer.`,
        branch(
          'You move left{they block~You go around{they block~Draw;they don’t~You win};they attack~You defend}',
        ),
      ),
      page(
        'You pick the high one, they pick the low one',
        `Let's give each ending a number: high is good for you, low is good for the other one. If it's your turn, you take the highest. If it's theirs, they take the lowest. That's [[minimax]], and it's worked out from the back to the front. Follow a small tree.`,
        walk(
          'The endings=Below move A, there’s 3, 9 and 8. Below move B, there’s 2, 4 and 6.|Their turn at A=They take the smallest: A is worth 3.|Their turn at B=They take the smallest: B is worth 2, although there’s a 6.|Your turn=You take the larger one of 3 and 2: move A.|What it means=You’ll get 3, no matter how well they play. If they slip, it’s more.',
        ),
      ),
    ],
    [
      page(
        'Don’t fall for the nine',
        `Beginners look at the best thing that could happen. “If they don't see it, I'll take the queen!” Minimax assumes that they *do* see it. It's the pessimist among the methods, and that makes it hard to beat.

Is that too careful against a weak player? Sometimes. You might miss a win you'd have gotten with a cheap trick. But you'll never lose something that you could have held on to.`,
        compare(
          'Hope=Move A might bring 9. If they answer well, it’s 3.',
          'Certainty=Move A brings at least 3, whatever they do. Move B only brings 2.',
        ),
      ),
      page(
        'How big does the tree get?',
        `In principle, that solves every board game. In principle. Look at how many positions there are after a few moves. In Connect Four, you have about 7 options per turn, and in chess about 35.`,
        dial(
          'Moves ahead, both sides counted',
          [1, 10, 4],
          (n) =>
            `After {} move${n === 1 ? '' : 's'}: Connect Four about ${(7 ** n).toLocaleString('en-US')}, chess about **${(35 ** n).toLocaleString('en-US')}** positions.${n >= 8 ? ' That’s far too many for any computer.' : ''}`,
        ),
      ),
    ],
    [
      page(
        'Solved, almost solved, never solved',
        `For small games, the whole tree fits in a computer, and then the matter is settled. Tic-tac-toe is a draw. In Connect Four, whoever starts in the middle can always win, which was worked out in 1988. Checkers took until 2007: a draw, if nobody makes a mistake.

Chess and Go are too big. There, you have to stop somewhere and estimate how good a position is. The rest of this unit is about doing that cleverly.`,
        cheat(
          'Who wins with perfect play?',
          'Tic-tac-toe: Draw, every child finds out at some point|Connect Four: The first player, solved in 1988|Checkers: Draw, solved in 2007|Chess: Nobody knows',
        ),
      ),
    ],
  ),
  1090: lesson(
    [
      page(
        'That’s bad enough',
        `You're looking at two hotels. The first one is fine: three stars, clean, quiet. About the second one, the first review says: “Rats in the bathroom.” Do you read the other 200 reviews? No. It doesn't matter anymore whether the breakfast is good. The first hotel already wins.

That's how a computer can skip most of a game tree without missing anything. As soon as a move is *proven* to be worse than one it already has, it stops looking.`,
        compare(
          'Hotel one=Read completely: 3 stars. That’s what the other one has to beat.',
          'Hotel two=First review: rats. It can’t get better than 1 star, so you stop reading.',
        ),
      ),
      page(
        'Why you may stop there',
        `It works because of the other player. Your first move is worth 3. Now you look at the second move, and the first answer you find there is worth 2. Go through what follows from that.`,
        walk(
          'You have a 3=Move A is worth 3 for sure.|Look at B=Their first answer there leads to 2.|Think=At B, they choose the *lowest*. So B is worth 2 or less.|Compare=You already have 3. B can’t be better anymore, whatever comes next.|Stop=The rest of B is skipped, no matter how large it is.',
        ),
      ),
    ],
    [
      page(
        'Two numbers travel along',
        `The method is called [[alpha-beta pruning]], after two numbers it carries through the tree. *Alpha* is what you've already secured. *Beta* is what the other player will let you have at most.

If alpha reaches beta, this part of the tree is over: one of the two would never let it come to this. The nice thing is that the result is exactly the same as without cutting. It isn't an estimate. It's just less work.`,
        ruler('3:alpha, you have this|5:possible range|8:beta, they allow this', ''),
      ),
      page(
        'What does it save?',
        `In the best case, only about the square root of all positions is left. You can use that to look twice as far ahead in the same time. See what that means in chess, with 35 moves per turn.`,
        dial('Moves ahead', [2, 12, 6, 2], (n) => {
          const f = (x: number) =>
            x < 1e6
              ? Math.round(x).toLocaleString('en-US')
              : x < 1e9
                ? `${Math.round(x / 1e6)} million`
                : x < 1e12
                  ? `${Math.round(x / 1e9)} billion`
                  : `${Math.round(x / 1e12).toLocaleString('en-US')} trillion`
          return `Looking {} moves ahead: ${f(35 ** n)} positions without cutting, and about **${f(2 * 35 ** (n / 2))}** in the best case.`
        }),
      ),
    ],
    [
      page(
        'Free, and always right',
        `Many tricks in this course trade a bit of quality for speed. This one doesn't. It skips only what can't change the result, and that's why no serious chess program goes without it.

One thing it does need: it has to find a good move *early*. Without a 3 in your pocket, a 2 doesn't scare you. How to find the good ones first is what comes next.`,
        code(
          'def value(node, alpha, beta):\n    for child in node:\n        alpha = max(alpha, -value(child, -beta, -alpha))\n        if alpha >= beta:\n            break      # nobody will let it get this far\n    return alpha',
          [4, 5],
          'The heart of nearly every chess program',
        ),
      ),
    ],
  ),
  1091: lesson(
    [
      page(
        'Ask the best friend first',
        `You need someone to help you move on Saturday. You could go through your contacts from A to Z. Or you could call the friend first who always says yes. The list is the same. But in the second case, you're done after one call.

With cutting, it's just like that. If the best move comes first, everything after it is quickly ruled out. If it comes last, nothing gets skipped at all.`,
        compare(
          'Good order=The best move comes first. The other two are dropped after a single look each.',
          'Bad order=The best move comes last. Each one is better than what you had, so you have to look at all of it.',
          strip('8|2|x|x|1|x|x', [0], 'best||skip|skip||skip|skip'),
          strip('1|4|6|2|5|7|8', [6], '||||||best'),
        ),
      ),
      page(
        'How do you know what’s best?',
        `You don't. If you knew, you wouldn't have to search. But rough rules are enough to put the promising ones at the top. Look at the ones chess programs use.`,
        parts(
          'stack',
          'The best one from last time=The program has just searched one move less deep. What was best there usually still is.|Captures=Taking the queen with a pawn is worth a look before anything else.|It worked next door=A move that refuted a similar position a moment ago often works here, too.|Everything else=In the order in which it was found.',
        ),
      ),
    ],
    [
      page(
        'Shallow first, then deep',
        `Do you remember the dog on the leash? First one move ahead, then two, then three. For a single search, that looked like a detour. Here, it pays off twice.

The shallow round costs almost nothing and gives you an excellent order for the next one. With it, more gets skipped than the repetition cost in the first place. So searching several times is *faster* than searching once.`,
        steps('1 move ahead|Sort|2 moves ahead|Sort again|3 moves ahead'),
      ),
      page(
        'We’ve been here before',
        `In chess, you can often get to the same position in several ways: first the knight, then the pawn, or the other way around. Good programs keep a big table with everything they've already worked out.`,
        choose('knight, pawn|pawn, knight|knight, pawn, and it’s black’s turn', [
          'After “{}”: a new position. Work it out and **write it down**.',
          'After “{}”: the same board as before. **Look it up**, and it’s done.',
          'After “{}”: the pieces are the same, but it’s somebody else’s turn. That’s **another position**.',
        ]),
      ),
    ],
    [
      page(
        'Small habits, huge effect',
        `None of these tricks changes what the program knows about chess. They only change the order in which it thinks. Still, together they decide whether it sees six moves ahead or twelve in the same time.

That's a lesson for other areas, too. Before you buy a faster computer, ask whether you can do the most promising thing first.`,
        columns(
          'Without cutting:6|With cutting:8|Cutting, good order:11',
          'moves',
          'Roughly how far it sees in the same time',
        ),
      ),
    ],
  ),
  1092: lesson(
    [
      page(
        'A look at the board is enough',
        `Good players look at a position and say: “White is better.” They haven't worked out all the moves until the end. They see two bishops, an open file and a king in a drafty corner.

A program needs something like this too, because it has to stop somewhere in the middle of the tree. At that point, a formula says how good the position is. It's called the [[evaluation function]], and it's a guess, just like the straight line on a map.`,
        code(
          'def rate(board):\n    points = 0\n    points += 9 * queens + 5 * rooks\n    points += 3 * bishops + 3 * knights + pawns\n    points += 0.1 * squares_i_can_reach\n    points -= 0.5 * holes_around_my_king\n    return points',
          [2, 3],
          'What a simple chess program looks at',
        ),
      ),
      page(
        'What’s a queen worth?',
        `The old rule says 9 pawns for a queen and 5 for a rook. That isn't in the rulebook. People learned it from experience. Change what you'd give up for a queen and see which trades the program likes.`,
        choose('two rooks|a rook and a bishop|three bishops', [
          'A queen (9) for {} (10): the program **says yes**, by a small margin.',
          'A queen (9) for {} (8): the program **says no**.',
          'A queen (9) for {} (9): it **doesn’t care**. Now the small things decide, such as the king’s safety.',
        ]),
      ),
    ],
    [
      page(
        'Deep and simple, or shallow and clever?',
        `The formula is worked out for millions of positions, so each extra idea costs time. If it takes twice as long, you see less far ahead. For a long time, the simple and fast one won.

Deep Blue looked at 200 million positions a second in 1997. AlphaZero, twenty years later, managed about 80,000. But its formula was a neural network that had learned from playing against itself, and it knew where to look.`,
        lengths(
          'Deep Blue:200|AlphaZero:0.08',
          'million a second',
          'Fewer positions, but much better judgment',
        ),
      ),
      page(
        'Learning the numbers',
        `Where do the weights come from? People used to turn the knobs themselves, for years. Today, a program plays against itself and corrects its judgment after each game.`,
        walk(
          'Play=Two copies play a game. At move 20, the formula says: +2 for white.|Compare=White loses. So +2 was too optimistic.|Adjust=Which feature led to it? The open king counted too little. Raise it a bit.|Repeat=A few million games later, the numbers are better than any that people would have picked.',
        ),
      ),
    ],
    [
      page(
        'What a good formula needs',
        `It has to say the right thing most of the time, it has to be quick, and at the end of the game, it has to match what the rules say. If there's a checkmate, nobody's interested in bishops.

And it doesn't need to be exact. It's enough if better positions get higher numbers. A guess that's off by 2 everywhere leads to the same moves as a perfect one.`,
        cheat(
          'Judging a position',
          'Material: What’s still on the board?|Freedom: How many moves do I have?|Danger: How safe is what I can’t lose?|Speed: It’s asked millions of times|Order: Better has to be higher, the exact value doesn’t matter',
        ),
      ),
    ],
  ),
  1093: lesson(
    [
      page(
        'The credit card trick',
        `You can't pay the rent this month, so you put it on a credit card. In your account, everything looks fine. The bill comes in four weeks, and it's higher than the rent.

A program that sees four moves ahead does the same. If it's about to lose a rook, it sacrifices a pawn first, and then another one. That pushes the loss past move four. The program is happy: it can't see the problem anymore. This is the [[horizon effect]].`,
        ruler('0:now|2:pawn gone|4:end of its view|5:another pawn|7:rook gone', 'moves'),
      ),
      page(
        'Stop only when it’s quiet',
        `The estimate at the end of the view is worthless if a trade is halfway through. A queen has just taken a pawn, and the formula counts: one pawn up! The next move, which isn't looked at, is the queen being taken. The way out: look further, but only at captures.`,
        flip(
          'Stop at move 4=Queen takes pawn. Counted: +1. Great move!',
          'Look on until it’s quiet=Queen takes pawn, rook takes queen. Counted: −8. Terrible move.',
          columns('Points:1', '', 'In the middle of a trade'),
          strip('+1|−9|= −8', [2], 'pawn|queen|quiet now'),
        ),
      ),
    ],
    [
      page(
        'Deeper is nearly always better',
        `No matter how good the formula is, a move more in depth usually beats it. Each extra move costs several times as much time, though. In Connect Four, a program that looks four moves ahead has to look at about 320 boards on its first turn, and one that sees five at more than 1,100. Without cutting, it would be close to 20,000.

That's why every bit of saved work counts. It isn't about finishing sooner. The time goes straight into depth.`,
        columns('4 ahead:321|5 ahead:1130', 'boards', 'First move in Connect Four, with cutting'),
      ),
      page(
        'How the clock decides',
        `In a real game, nobody says “look six moves ahead”. There's a clock. So the program goes one level deeper each time until it runs out of time. How long does each level take, if a level takes five times as long as the one before?`,
        dial('Seconds for this move', '1|*10|60|600|3600', (n) => {
          const d = Math.floor(Math.log((n * 1e6) / 1.25) / Math.log(5))
          return `In {} second${n === 1 ? '' : 's'}, it gets **${d} moves** deep, at a million boards per second.${n >= 600 ? ' All this extra time, and just a few more moves.' : ''}`
        }),
      ),
    ],
    [
      page(
        'The horizon in everyday life',
        `Whoever plans for one quarter saves on maintenance. The numbers look great, and the roof comes down next year. That isn't stupidity. It's what you get if you judge the situation at a point that you've picked yourself.

So whenever a result looks surprisingly good, ask what happens one step after the end of the calculation.`,
        cheat(
          'When the view is limited',
          'Danger: Trouble gets pushed out of sight, not solved|Quiet first: Don’t judge in the middle of a trade|Deeper beats cleverer: Put saved time into depth|Clock: Level by level, always a move ready',
        ),
      ),
    ],
  ),
  1094: lesson(
    [
      page(
        'The dice don’t hate you',
        `In backgammon, there's a third player at the table: the dice. They aren't against you, and they aren't for you, either. Whoever plays as if the worst roll always came up never dares to do anything. Whoever counts on a double six is broke by evening.

So the tree gets a third kind of node. At yours, the highest counts, at theirs the lowest, and where the dice roll, it's the *average*.`,
        branch('Your move{safe~Always 4;risky~Roll the dice{1–4~Lose 2;5–6~Win 13}}'),
      ),
      page(
        'Work out the average',
        `How much is the risky move worth? Multiply each result by its chance and add them up. This is the [[expected value]]. Change the chance that it works out.`,
        dial('Chance of a win, in percent', [0, 100, 30, 10], (n) => {
          const v = (n * 13 - (100 - n) * 2) / 100
          return `With {}%, the risky move brings ${v.toFixed(1)} on average, and the safe one always 4. **${v > 4 ? 'Take the risk.' : v === 4 ? 'It doesn’t matter.' : 'Play it safe.'}**`
        }),
      ),
    ],
    [
      page(
        'It’s suddenly important how much better',
        `Without dice, only the *order* mattered. Whether a win is worth 10 points or 1,000, the program made the same move. With averages, that's no longer true. If you value a win a hundred times higher, it suddenly takes wild risks.

So with games of chance, the formula has to be honest. The best measure is simple: the probability of winning the game from here.`,
        compare(
          'Win counts 10=Risky: ⅓ of 10 is 3.3. Safe: 4. It plays it safe.',
          'Win counts 1,000=Risky: ⅓ of 1,000 is 333. Safe: 4. It gambles.',
        ),
      ),
      page(
        'The tree grows wider still',
        `Each roll multiplies the possibilities. Two dice have 21 different results, and each of them has its own moves. So backgammon programs rarely look further than two or three turns ahead and have an excellent formula instead.`,
        race(
          'Checkers:60|Chess:1225|Backgammon:176400',
          'positions',
          'Positions after two turns, roughly. Backgammon isn’t the deeper game, but its tree is by far the widest.',
        ),
      ),
    ],
    [
      page(
        'And if cards are hidden?',
        `Poker is harder again. It isn't only chance. You don't know what the other one is holding, and what they do tells you something about it. Whoever only bets with good cards can be read like a book.

That's why the best strategy there rolls dice itself: bluff in one out of so many cases, at random, so that nobody can figure you out. In 2019, a program beat professionals at a table with six players that way.`,
        labels(
          'grid',
          'Chess=You see everything, no luck. Highest against lowest.|Backgammon=You see everything, but dice are rolled. Take averages.|Rock, paper, scissors=Both choose at once. Be unpredictable.|Poker=Hidden cards and luck. Bluff at random.',
        ),
      ),
    ],
  ),
  1095: lesson(
    [
      page(
        'Ask a thousand drunks',
        `For Go, all of that didn't work. There are about 250 moves per turn, and nobody could write a formula that tells who's ahead. Then somebody had an idea that sounds like a joke: play the game to the end, at random, a thousand times, and count who wins.

If it's 640 out of 1,000 after one move and only 410 after another one, that says something. Random players are awful, but both sides are equally awful, and that's why it averages out.`,
        waffle('Won from here:64|Lost:36'),
      ),
      page(
        'A tree that grows where it pays off',
        `It gets really good if you don't spread the games evenly. Promising moves get more of them, and weak ones fewer. This is [[Monte Carlo tree search]]. Each round has four steps.`,
        walk(
          'Choose=Go down the known tree. Usually to where it has gone well, and sometimes to where hardly anybody has been.|Grow=At the edge, add one new position.|Play=From there, play to the end at random.|Report back=Win or loss? Every position on the way up gets a new entry in its record.',
        ),
      ),
    ],
    [
      page(
        'Good record or little known?',
        `The first step is the tricky one. A move that won 6 of 10 games looks better than one with 1 of 2. But two games are next to nothing. Maybe it was bad luck.

A good formula adds a bonus for everything that's rarely been tried. The bonus gets smaller with every visit. So in the beginning, everything has its chance, and in the end, the games go to the best ones.`,
        columns(
          '6 of 10:60|bonus:18|1 of 2:50|its bonus:40',
          '',
          'The second one gets the next game: 90 beats 78',
        ),
      ),
      page(
        'How many games do you need?',
        `Random games only give you an estimate. The more you play, the smaller the error, but it shrinks slowly. Say a move really wins half of the time.`,
        dial(
          'Random games',
          '10|*100|1000|10000|100000',
          (n) =>
            `After {} games, the estimate is usually within **±${(100 / Math.sqrt(n)).toFixed(1)}** percentage points.${n >= 10000 ? ' A hundred times the work makes it ten times as exact.' : ''}`,
        ),
      ),
    ],
    [
      page(
        'Move 37',
        `In 2016, AlphaGo played against Lee Sedol, one of the best players in the world. It used just this kind of tree, except that neural networks said which moves look promising and how good a position is.

In the second game, it put a stone where no professional would have put it. Commentators thought it was a mistake. According to AlphaGo's own estimate, one person in ten thousand would have played it. Much later, the stone turned out to be exactly where it was needed.`,
        cheat(
          'Two ways to play',
          'Tree with cutting: Few moves per turn and a good formula, like chess|Playing it out: Many moves and no formula, like Go|Both: Networks suggest, the tree checks',
        ),
      ),
    ],
  ),
  1096: lesson(
    [
      page(
        'An opponent for the subway',
        `Your client sells a phone game: Connect Four for the ride to work. They want an opponent that thinks for no more than half a second, doesn't drain the battery, and is *fun* to play against. That last point is the difficult one.

After all, a perfect opponent is no fun. In Connect Four, it wins every time it goes first. Nobody pays for losing 200 times in a row.`,
        wire(
          'Player:0:0|Game:1:0|Tree search:2:0|Level:1:1|Results:0:1',
          '0<>1 Moves|1<>2 Best moves|3>2 How deep|0>4 Wins, losses|4>3 Adjusts',
          [2],
        ),
      ),
      page(
        'How do you make a bot weaker?',
        `There are several ways, and people notice the difference right away. Compare them from the point of view of somebody who's sitting on the train.`,
        choose('random moves now and then|less depth|the second-best move sometimes', [
          'With {}: brilliant for ten moves, and then it gives the game away. It **feels like pity**.',
          'With {}: it misses the same things as a beginner. It **feels human**.',
          'With {}, but only if it’s nearly as good: it plays **differently each time**, without silly mistakes.',
        ]),
      ),
    ],
    [
      page(
        'Half a second is plenty',
        `Seven options per turn, and a phone manages a few million boards per second. With cutting and a good order, eight to ten moves ahead are possible. That beats nearly everybody.

So speed isn't the problem. For the battery, it's even enough to look only as deep as the level needs. And while the player's thinking, the phone can sleep.`,
        lines('Boards:7 44 105 321 1130 1546', 'Moves ahead', 'First turn'),
      ),
      page(
        'The right level for each person',
        `Most people enjoy a game they win a bit more than half of the time. So the app keeps track and adjusts the depth. Go through what happens in a week.`,
        walk(
          'Monday=New player. The bot looks two moves ahead.|Tuesday=Eight wins in ten games. Too easy, so now it’s three.|Wednesday=Five in ten. That’s good, leave it.|Friday=One win in ten. Maybe they’re tired. Go back to two, without saying so.|Sunday=Six in ten, and still playing. That’s the only number the client cares about.',
        ),
      ),
    ],
    [
      page(
        'What you say in the interview',
        `“Alpha-beta with a simple formula, one level deeper at a time until half a second is up. The level sets the maximum depth. I'd adjust it so that players win about 55% of the time. For variety, I choose at random among moves that are nearly equal.”

Then somebody asks how you'd test it. Let the levels play against each other, a thousand games each. The higher one should clearly win.`,
        cheat(
          'A game for the subway',
          'Goal: Fun, not perfection|Time: Half a second, one level deeper at a time|Level: Through depth, not through silly moves|Variety: Random among nearly equal moves|Test: Levels against each other, then real players',
        ),
      ),
    ],
  ),
}
