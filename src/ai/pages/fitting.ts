import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  versus,
  branch,
  cheat,
  wire,
  links,
  strip,
  map,
  code,
  formula,
  lines,
  columns,
  tiles,
  story,
  lengths,
  steps,
  ruler,
} from '../../read/model.ts'

export default {
  1097: lesson(
    [
      page(
        'Everything has to fit at once',
        `Sudoku, a class schedule, the seating plan at a wedding, the shifts in a hospital: they have nothing to do with each other, and yet they're the same problem. There are blanks to fill in, choices for each blank, and rules that say what doesn't go together.

This is called a [[constraint satisfaction problem]]. That's a clumsy name for something very handy. Once you've written a problem down like this, a finished program can solve it, and you never have to think about the *way* there.`,
        tiles(
          'Sudoku=Blank: a cell. Choices: 1 to 9. Rule: nothing twice in a row, column or box.|Schedule=Blank: a class. Choices: hour and room. Rule: nobody in two places at once.|Seating plan=Blank: a guest. Choices: a table. Rule: Uncle Ray far away from the bar.',
        ),
      ),
      page(
        'Three lists, that’s all',
        `Take a map where neighboring regions shouldn't have the same color. Written down as three lists, it looks like this.`,
        parts(
          'stack',
          'Variables=The blanks. Here, one for each region: West, North, East, South.|Domains=What each blank can be. Here, blue, green and yellow for all of them.|Constraints=The rules. Here: West isn’t North, North isn’t East, East isn’t South, and so on.',
        ),
      ),
    ],
    [
      page(
        'Draw a line for each rule',
        `It helps to draw the blanks as dots, and a line between two dots for each rule that concerns both. You see at once who has to watch out for whom, and who's got nothing to do with the others.

If the drawing falls into two separate parts, you can solve them one by one. Two small problems are much easier than one that's twice as big.`,
        map(
          'West:1:5|North:4:8.4|South:4:1.6|East:7:5|Island:9.4:8.6',
          'West>North|West>South|North>South|North>East|South>East',
        ),
      ),
      page(
        'Every rule saves work',
        `Rules sound like a nuisance. For a computer, they're a gift, because each of them rules something out. In a row of regions, every neighbor has to be different. Compare that with having no rules at all.`,
        dial(
          'Regions in a row, three colors',
          [2, 12, 5],
          (n) =>
            `For {} regions, there are ${(3 ** n).toLocaleString('en-US')} ways to color them. Only **${(3 * 2 ** (n - 1)).toLocaleString('en-US')}** of them stick to the rule.`,
        ),
      ),
    ],
    [
      page(
        'Say what, not how',
        `The appealing part of this approach is how the work is divided up. You describe *what* a good result looks like. A solver finds it. If there's a new rule tomorrow, you add a line, and the program stays the same.

Nurses' shifts, gate assignments at airports and the schedule of whole sports leagues are done like this. The skill lies in asking the right questions: what's really a rule, and what's only a habit?`,
        cheat(
          'Writing it down',
          'Blanks: What has to be decided?|Choices: What’s possible for each one?|Rules: What doesn’t go together?|Separate parts? Solve them one at a time',
        ),
      ),
    ],
  ),
  1098: lesson(
    [
      page(
        'Fill it in with a pencil',
        `How do people solve a crossword? They write in a word, go on, and at some point, it doesn't fit. Then the eraser comes out. They don't erase the whole puzzle, just the last word, and try another one.

This is [[backtracking]]: fill in one blank after another, check the rules right away, and take back the last step if nothing fits anymore. It's a dive like in the second unit, except that it turns around as soon as something's wrong.`,
        story(
          'Fill in=West is blue. Fine.|Fill in=North is green. Fine.|Stuck=South has blue and green next to it, and yellow is used up.|Go back=Erase North and try yellow there.',
        ),
      ),
      page(
        'Check early, not at the end',
        `You could also fill in everything first and check afterward. It'd be the same rules, but a completely different amount of work. If the first two regions already clash, everything after that is a waste.`,
        flip(
          'Check at the end=All 243 colorings are written out completely. 48 of them are fine.',
          'Check each time=Each clash in the second region drops 27 colorings in one go.',
          columns('Tried:243|Fine:48', '', 'Five regions in a row'),
          columns('Tried:138|Fine:48', '', 'Five regions in a row'),
        ),
      ),
    ],
    [
      page(
        'The same tree, pruned',
        `Picture all attempts as a tree. In the first row, there's a branch for each color of the first region, below that for the second one, and so on. Each rule that's broken cuts off a branch with everything on it.

The earlier the cut, the more falls off. That's why the most important question in the next lessons is: how can you notice *earlier* that something won't work?`,
        branch('West{blue~North{blue~Clash;green~South};green~North}'),
      ),
      page(
        'The same mistake over and over',
        `Plain backtracking has a silly habit. It always changes the *last* blank, even if that one isn't to blame. Go through an example with ten regions.`,
        walk(
          'Region 1=Blue. That was the mistake, but nobody knows it yet.|Regions 2 to 9=Each of them gets a color. Everything fits.|Region 10=It borders on 1, 3 and 7. All three colors are taken.|Go back=Change region 9. That doesn’t help, since 9 isn’t next to 10.|Again and again=8, 7, 6 … hundreds of attempts, until it finally gets to a region that matters.',
        ),
      ),
    ],
    [
      page(
        'A complete method',
        `As stubborn as it is, there's a promise behind it. If there's a solution, backtracking finds it. If there isn't, it says so, and it's right, because it's tried everything that could have worked.

That's how it was shown in 2012 that a sudoku needs at least 17 clues. With 16, there's never exactly one solution. It took a lot of computers and a lot of patience.`,
        code(
          'def fill(blanks):\n    if not blanks: return True       # all done\n    for choice in choices[blanks[0]]:\n        if fits(blanks[0], choice):\n            write(blanks[0], choice)\n            if fill(blanks[1:]): return True\n            erase(blanks[0])         # one step back\n    return False',
          [6, 7],
          'Backtracking, complete',
        ),
      ),
    ],
  ),
  1099: lesson(
    [
      page(
        'Little numbers in the corner',
        `Anyone who plays sudoku regularly writes small numbers in the corner of the cells: what's still possible here. If you enter a 7, you cross out the 7 in the whole row, column and box.

Sometimes a cell suddenly has nothing left. Then you know *right away* that something was wrong, and not twenty cells later. Computers do the same, and call it [[forward checking]].`,
        strip('1 3 7|7|3 7|2 7 9', [1], 'cell A|enter 7|cell B|cell C'),
      ),
      page(
        'Follow the crossing out',
        `Three regions that all touch, and three colors. Watch the list of each one while the first two are being colored in.`,
        walk(
          'Start=West, North and South each have: blue, green, yellow.|West is blue=Cross out blue next door. North and South still have green and yellow.|North is green=Cross out green in South. Only yellow is left there.|South=Just one choice left, so there’s nothing to decide. Yellow.|What if=With only two colors, South would be empty now, and you’d know it before you even got there.',
        ),
      ),
    ],
    [
      page(
        'Writing it down costs something, too',
        `Each entry now takes a bit more work. The lists of all neighbors have to be updated, and if you take a step back, restored as well. Is that worth it?

Nearly always. On the map in the next simulator, the plain version makes 1,341 attempts. With crossing out, it's 93. Each attempt is perhaps twice as expensive, and that still leaves a good deal to spare.`,
        lengths('Just try:1341|With crossing out:93', 'attempts', 'The same map, the same three colors'),
      ),
      page(
        'What’s left after one entry?',
        `You enter one number in an empty sudoku. How many other cells lose a choice because of it? Change the size and count.`,
        dial('Size of the sudoku', '4|*9|16|25', (n) => {
          const b = Math.sqrt(n),
            k = 2 * (n - 1) + (b - 1) ** 2
          return `In a sudoku with {} by ${n} cells, one entry crosses out a number in **${k}** other cells: ${n - 1} in the row, ${n - 1} in the column and ${(b - 1) ** 2} more in the box.`
        }),
      ),
    ],
    [
      page(
        'The best news is an empty list',
        `It sounds odd, but the most valuable moment is when a list runs empty. It saves you from exploring a whole dead branch.

Remember that for your own plans. If you're planning a trip with five people, don't start with the restaurant. Write down for each day who can come at all. If a day turns up with nobody left, you've just saved yourself ten phone calls.`,
        cheat(
          'Forward checking',
          'After each entry: Cross it out for all neighbors|One choice left: It’s decided|No choice left: Go back right away|Going back: Undo the crossing out, too',
        ),
      ),
    ],
  ),
  1100: lesson(
    [
      page(
        'Pack the suitcase first',
        `When you're loading a car, the big suitcase goes in first, and then the bags, and the socks go wherever there's a gap. The other way around, you'd be standing there in the end with a suitcase and lots of small gaps.

With blanks, it's the same. Fill in the one that has the *fewest choices* first. If it isn't going to work, you'll find out right away, and not after an hour.`,
        versus(
          'Hardest first: Suitcase, box, bags, socks; Trouble shows up early; Few attempts',
          'In any order: Socks, bags, box, suitcase; Trouble shows up at the end; Start all over',
        ),
      ),
      page(
        'Which one is next?',
        `The rule has a sober name: [[fewest options first]]. Four blanks are open. See which one gets its turn, depending on what's left on their lists.`,
        choose(
          'Monday 2, Tuesday 5, Wednesday 3|Monday 2, Tuesday 1, Wednesday 3|Monday 2, Tuesday 5, Wednesday 0',
          [
            'With {} choices left: take **Monday**, since it’s the tightest.',
            'With {}: take **Tuesday**. There’s nothing to decide there anyway.',
            'With {}: **stop and go back**. Wednesday can’t be filled anymore.',
          ],
        ),
      ),
    ],
    [
      page(
        'And if it’s a tie?',
        `In the beginning, all lists are equally long. Then take the blank with the *most neighbors*. It's the one that gets the most in everybody's way, and as long as everything's open, it's still easy to place.

On a map of the United States, that would be Tennessee or Missouri with eight neighbors each, and not Maine with one.`,
        columns(
          'Missouri:8|Kentucky:7|Texas:4|Maine:1',
          '',
          'Number of neighbors: who gets a color first?',
        ),
      ),
      page(
        'Blanks and choices, the other way around',
        `Now you know which *blank* comes first. For the *choice* that goes in, the opposite holds. It's worth seeing why.`,
        flip(
          'Which blank?=The one with the *fewest* options. You have to fill them all anyway, so start where it can fail.',
          'Which choice?=The one that takes *the least* away from the others. One that works is enough, so take the one with the best chances.',
          strip('2 left|4 left|3 left', [0], 'this one||'),
          strip('blocks 5|blocks 1|blocks 3', [1], '|this one|'),
        ),
      ),
    ],
    [
      page(
        'One line of code',
        `Of all the improvements in this unit, this one is the cheapest. Instead of the next blank, you pick the one with the shortest list. On our map, that takes the attempts from 1,341 down to 25. Together with crossing out, it's 11, one for each region. Nothing had to be taken back.

It works outside of computers, too. When you plan a week, start with the person who only has time on Thursdays.`,
        lines('Attempts:1341 93 25 11', 'Just try, cross out, fewest first, both', ''),
      ),
    ],
  ),
  1101: lesson(
    [
      page(
        'If she can’t come, neither can he',
        `Ana can only come on Tuesday or Wednesday. Ben has to come *after* Ana. So Ben can't come on Tuesday, although nobody has decided anything yet. And if Cy needs to come after Ben, then for Cy, Wednesday is out as well.

Crossing something out at one place can lead to crossing out at the next one. Forward checking stops after the first step. You can also let the news travel until nobody learns anything new.`,
        links(
          'Ana|Ben|Cy',
          'Tuesday|Wednesday|Thursday|Friday',
          '0>0|0>1|1>1|1>2|2>2|2>3',
          'Who',
          [1, 2],
        ),
      ),
      page(
        'Two neighbors ask each other',
        `The rule behind it is simple. For each choice on my list, there has to be at least one matching choice on my neighbor's list. If there isn't, cross it out. This is [[arc consistency]]. Follow A < B < C, all with the numbers 1 to 3.`,
        walk(
          'Start=A, B and C each have 1, 2 and 3.|A asks B=For A = 3, B would need a number above 3. Cross out 3.|B asks A=For B = 1, A would need one below 1. Cross out 1.|B asks C=For B = 3, C would need one above 3. Cross out 3. Now B is 2.|The news travels=A must be below 2, so it’s 1. C must be above 2, so it’s 3.|Done=Solved, and nobody ever had to guess.',
        ),
      ),
    ],
    [
      page(
        'How far should the news travel?',
        `More thinking per step means fewer steps. But thinking isn't free. Too much of it, and you spend more time on the lists than you save on attempts.

For most problems, it's worth letting the news travel to the end. On our second map with only three colors, plain trying needs 174 attempts until it's clear that it can't work. If the news is passed on, it's 9.`,
        lengths(
          'Just try:174|Tell the neighbors:45|Pass it on:9',
          'attempts',
          'Until it’s clear that three colors won’t do',
        ),
      ),
      page(
        'Where asking around doesn’t help',
        `Pairs of neighbors don't see everything. Three regions that all touch, with only two colors: each pair says it's fine. Look at why that still can't work.`,
        choose('two of them|all three', [
          'If you ask {}: blue and green, no problem. **Everyone still has two choices** on the list.',
          'If you look at {}: three regions, two colors. **It’s impossible**, but no pair notices.',
        ]),
      ),
    ],
    [
      page(
        'Easy sudokus solve themselves',
        `Letting the news travel is enough for every easy sudoku from the newspaper. The program enters the clues, and the rest falls into place like dominoes. It never has to guess. With hard ones, it gets stuck halfway, tries something, and lets the news travel again.

That's the usual recipe today: *think* as far as you can, *try* only where you have to.`,
        steps('Enter the clues|Pass on the news|Stuck?|Try the tightest cell|Pass on the news'),
      ),
    ],
  ),
  1102: lesson(
    [
      page(
        'Start with a mess',
        `Up to now, we've been careful and never entered anything that breaks a rule. Here's the opposite. Fill in *everything* at once, no matter how. Of course there'll be trouble all over the place. Then pick a blank that's causing trouble and change it so that it causes less.

You already know this from climbing hills. The height is the number of clashes, only that you want to go down, to zero. The method is called [[min-conflicts]].`,
        lines('Clashes:9 7 6 4 4 2 1 0', 'Changes', ''),
      ),
      page(
        'One move, step by step',
        `Eight queens on a chessboard, one in each column, and none of them may attack another. Watch one of them move.`,
        walk(
          'Mess=All queens stand somewhere in their column. There are 5 attacks.|Pick one=The queen in column 4 is under attack. Take that one.|Count=If it stood in row 1, there’d be 3 attacks. Row 2: 2. Row 3: 0. Row 4: 1.|Move=Off to row 3. If there’s a tie, roll the dice.|Repeat=Take the next queen that’s under attack, until there’s none.',
        ),
      ),
    ],
    [
      page(
        'A telescope’s calendar',
        `The most famous success was in space. Astronomers all over the world want to use the Hubble telescope, and each observation has its rules: when the target is visible, where the sun is, how long it takes to turn.

With the careful method, planning one week took about three weeks. With repairing, it was around ten minutes. For many big schedules, repairing is far ahead, as long as there are enough solutions.`,
        lengths('Before:30240|With repairs:10', 'minutes', 'Planning one week of observations'),
      ),
      page(
        'Perfect for changes',
        `A teacher gets sick on Monday morning. What happens to the schedule? With this method, you don't start from scratch. You begin with the old plan.`,
        flip(
          'From scratch=The new plan is fine, but it looks completely different. All 900 students have to learn it again.',
          'Repair=Only the teacher’s five classes clash. Six changes later, it fits. Hardly anyone notices.',
          columns('Classes moved:140', '', 'A new plan'),
          columns('Classes moved:6', '', 'A repaired plan'),
        ),
      ),
    ],
    [
      page(
        'What it can’t do',
        `If there's no solution, it'll never find out. It swaps and swaps, always hoping. Backtracking would tell you at some point: it's impossible.

It can also get stuck on a small hill, where every single change makes things worse. The remedies are the same as in the unit about climbing: accept a bad step now and then, or start again with another mess.`,
        cheat(
          'Careful or messy?',
          'Backtracking: Finds everything, can prove it’s impossible|Repairing: Very fast if there are many solutions|Changes during the day: Repair|A few tricky blanks: Backtracking with crossing out',
        ),
      ),
    ],
  ),
  1103: lesson(
    [
      page(
        'Must and would be nice',
        `“No one can be in two rooms at once.” That's a rule. “I'd rather not teach before nine.” That's a wish. If you treat them the same, you won't find any plan at all, because there are always too many wishes.

So split them up. [[Hard constraints]] have to hold, otherwise the plan is worthless. [[Soft constraints]] each get a price, and the plan with the lowest total wins.`,
        versus(
          'Must: Nobody in two rooms; Room is big enough; Break after six hours',
          'Would be nice: Not before nine; Two days off in a row; Same room as last week',
        ),
      ),
      page(
        'What’s a wish worth?',
        `The prices decide what the plan will look like. Here, two people want Sunday off, and only one can have it. Ana's wish costs 5 points if it isn't met. Change the price of Ben's.`,
        dial('Points for Ben’s wish', [1, 10, 3], (n) =>
          n < 5
            ? 'Ben’s wish is worth {} points and Ana’s is worth 5. **Ana gets Sunday off.**'
            : n === 5
              ? 'Both wishes are worth {} points. **It’s a coin toss**, and somebody will ask why.'
              : 'Ben’s wish is worth {} points and Ana’s is worth 5. **Ben gets Sunday off.**',
        ),
      ),
    ],
    [
      page(
        'Give up as soon as it’s worse',
        `To find the *best* plan, you can't stop at the first one that fits. But you don't have to try them all, either. Suppose you already have a plan that costs 12. Now you're filling in another one, and halfway through it's at 13. Stop! It isn't going to get cheaper.

This is [[branch and bound]]. You know the idea from the hotel with the rats: once something's proven to be worse, stop looking.`,
        ruler('0:empty plan|7:half full|12:best so far|13:give up here', 'points'),
      ),
      page(
        'When it really can’t be done',
        `Sometimes, not even the hard rules fit. Then “no solution” is a correct answer, but not a helpful one. Look at what helps the person who has to make the schedule.`,
        parts(
          'stack',
          'Which rules are to blame?=Find the smallest group that contradicts itself: “These three exams share students, and there are two slots.”|What would it cost to give in?=“With one more slot, it works.” Or: “If Kim switches, it works.”|What’s the best you can get?=Show the plan with the fewest clashes, and mark them in red.',
        ),
      ),
    ],
    [
      page(
        'Fair to everybody?',
        `Adding up all points sounds fair. But a sum doesn't care who pays. A plan may cost only 10 points in total, and all ten are Ben's, who works every weekend.

If you want to avoid that, put it in the formula: let the second unmet wish of the same person cost more than the first. Or look at who's got the worst deal, and improve that first. Which one's right isn't a question for the computer.`,
        columns('Ana:0|Ben:10|Cy:0', 'points', 'Total 10, and all of it is Ben’s'),
      ),
    ],
  ),
  1104: lesson(
    [
      page(
        'Four hundred exams, two weeks',
        `A university has 400 exams, 9,000 students and ten days with three slots each. Nobody can write two exams at once. The big halls are limited. And nobody wants three exams in a row.

You're supposed to say how you'd do it. The good news: this is exactly the kind of problem from this unit. Blanks, choices, rules. Start by writing those down before you say anything about algorithms.`,
        wire(
          'Sign-ups:0:0|Clash map:1:0|Solver:2:0|Halls:0:1|Wishes:1:1|Plan:2:1',
          '0>1 Who shares students|1>2 Rules|3>2 Seats|4>2 Prices|2>5 400 slots',
          [2],
        ),
      ),
      page(
        'From sign-ups to rules',
        `Nobody types in the clashes by hand. They come from the list of sign-ups: two exams clash if at least one student has signed up for both. Go through how that turns into a problem that a solver understands.`,
        walk(
          'Blanks=400 exams.|Choices=30 slots for each exam.|Hard=Exams with shared students need different slots. Seats per slot are limited.|Soft=Two in a row costs 5 points per student, and an exam on Saturday costs 1.|Start=The exams with the most clashes first, usually the big ones from the first year.',
        ),
      ),
    ],
    [
      page(
        'Can it work at all?',
        `Before you start, a quick look at the hardest spot. If there are 12 exams where each pair shares students, you need at least 12 slots, no matter how clever the program is. Such a group is easy to find, and it tells you right away if somebody has promised too much.

In the same way, count the seats: 9,000 students with five exams each make 45,000 seats in 30 slots, so 1,500 per slot. Do the halls have that many?`,
        formula('s:9,000 students|×|e:5 exams|÷|k:30 slots|=|c:1,500 seats per slot'),
      ),
      page(
        'Building it and changing it',
        `Two methods, one after the other: first, a careful one finds a plan without clashes. Then, a messy one improves it, for as long as you like. What's left is the question of what happens afterward.`,
        choose('a week before it’s published|a day after it’s published', [
          'A new sign-up {}: **plan again**. Nobody has seen the old one yet.',
          'A new sign-up {}: **repair it**, and move as few exams as possible. People have booked their trains.',
        ]),
      ),
    ],
    [
      page(
        'In front of the committee',
        `“Clashes between exams are hard rules, and wishes have prices. The exams with the most clashes go first. After that, I improve the plan until Sunday evening. If somebody signs up later, I only repair it.” Then show how many students still have two exams in a row.

In this unit, rules only said what doesn't go together. They can do more than that. You can draw *conclusions* from them, and that's what comes next.`,
        cheat(
          'Exams without clashes',
          'Hard: No shared students in one slot, enough seats|Soft: Two in a row, Saturdays|First: The exams with the most clashes|Then: Improve, as long as there’s time|Later: Repair, don’t plan again',
        ),
      ),
    ],
  ),
}
