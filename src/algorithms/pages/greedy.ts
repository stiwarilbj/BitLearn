import {
  balance,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  formula,
  labels,
  lesson,
  page,
  steps,
  table,
  tiles,
  walk,
} from '../../read/model.ts'
import { bars, row, shape, spans, tree, web } from '../../structures/draw.ts'

export default {
  3070: lesson(
    [
      page(
        'How does a cashier do it?',
        `You get 38 cents back. Nobody thinks about all the ways to do that. The hand goes to the 20, then the 10, the 5, the 2, the 1. Always the largest coin that still fits. Done, and it’s the fewest coins possible.

A method that takes the best piece *right now*, and never takes it back, is called [[greedy]]. Greedy programs are short and very fast. There’s only one problem: most of them are wrong. So in this unit, you’ll learn to tell when you can trust them.`,
        shape(
          row('20* 10* 5* 2* 1*', '', { from: false, name: '38 cents' }),
          'Five coins, and nobody can do it with four',
        ),
      ),
      page(
        'In another country',
        `Here, there are coins for 1, 3 and 4, and you have to pay 6. Do what the cashier does, step by step. It starts well, and then it goes wrong.`,
        walk(
          'The largest=The 4 fits. Take it. 2 are left.|And now?=The 4 and the 3 are too large for what’s left. Only the 1 fits.|Done=4 + 1 + 1. That’s three coins.|But=3 + 3 would’ve been two coins. The first step looked best, and it was the mistake.',
          (i) =>
            shape(
              row(['4* 3- 1-', '4* 1*', '4! 1! 1!', '3= 3='][i], '', { from: false }),
              ['2 are left', '1 is left', 'Three coins', 'Two coins'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Why does it work with our coins?',
        `Look at 1, 2, 5, 10, 20, 50. Nobody would ever pay with two 5s, because there’s a 10. And never with five 2s, for the same reason. So below the 10, a perfect payment can never be worth more than 9.

That means: if you have to pay 10 or more, a 10 or something larger *has to* be in it. Taking the largest coin isn’t a guess. It’s the only way. With 4, 3 and 1, there’s no such reason. Two 3s are worth 6, and no coin replaces them.`,
        balance('5 + 5', '10', 0),
      ),
    ],
    [
      page(
        'Good, bad, or unclear?',
        `Some greedy ideas are proven. Others are nice rules of thumb, and some are simply wrong. From the outside, they all sound equally convincing.`,
        choose('always the nearest shop|always the largest coin|always the cheapest rope', [
          'For a trip through ten shops, {} sounds good, but you can end up with a long way home.',
          'For change, {} is right with our coins, and wrong with others.',
          'For connecting lamps, {} that doesn’t close a circle is right. Always, and you’ll see the proof.',
        ]),
      ),
      page(
        'Two things to check',
        `If both are true, a greedy method gives you the best result. This is what the next lessons look for.`,
        compare(
          ':check: The first step is safe=There’s a perfect solution that begins with exactly this step. You never have to regret it.',
          ':loop: The rest is the same problem=After the step, a smaller problem of the same kind is left. So you can do it again.',
        ),
      ),
    ],
  ),
  3071: lesson(
    [
      page(
        'Everybody wants to perform',
        `Ten acts would like to be on stage tonight. Each has a fixed start and a fixed end, and only one can be on stage at a time. Vesna wants *as many acts as possible*. How do you choose?

It’s not about filling the evening. A long act and a short one count the same: one. So you’re looking for a rule that says who comes first. And the surprising thing is that there are several rules that sound perfectly sensible.`,
        shape(
          spans('A:0-13!|B:1-5=|C:3-7|E:6-10=|F:9-12|G:11-15=|J:16-20=', 20, 'quarter hours'),
          'The red one blocks nearly everything. The green ones fit together',
        ),
      ),
      page(
        'Three rules that sound right',
        `Each of them fails sooner or later. To show that, you don’t need a long proof. One single evening where it goes wrong is enough.`,
        walk(
          'Starts first=Somebody begins early and then doesn’t stop. One act instead of three.|Is the shortest=A short one lies right between two others, and overlaps both. One instead of two.|Overlaps the fewest=Better, but there are evenings where this one fails, too. You need eleven acts or so to show it.',
          (i) =>
            shape(
              spans(
                [
                  'A:0-12!|Others:1-4= 5-8= 9-11=',
                  'A:5-7!|Others:0-6= 6-12=',
                  'In the middle:5-7!|Others:0-3= 3-6= 6-9= 9-12=|Three more:2-4 8-10|And:2-4 8-10|And:2-4 8-10',
                ][i],
                12,
                'quarter hours',
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Who leaves the most time?',
        `What does an act take away from you? The time until it’s over. What happened *before* that doesn’t matter anymore. So the best first act is the one that *ends first*. It leaves the longest evening for all the others.

Then forget everything that overlaps with it, and ask the same question again. Sort by the end, walk through once, and take whatever still fits. That’s n · log n for sorting, and the rest is a single loop.`,
        shape(
          spans('B:1-5*|Still possible:5-20=', 20, 'quarter hours', { line: 5 }),
          'Everything on the right of the line is still free',
        ),
      ),
    ],
    [
      page(
        'What if the question changes?',
        `A small change in the question can be the end of a greedy method. So read carefully what’s wanted, and never take a rule along just because it worked last time.`,
        choose('as many acts as possible|as few stages as possible|as much money as possible', [
          'For {}, take whoever ends first.',
          'For {}, everybody gets a turn, and you go through them by their start. You’ve seen that with the rehearsal rooms.',
          'For {}, no simple rule works. One act may pay more than three others together. That needs the method from unit 14.',
        ]),
      ),
      page(
        'Where it’s used',
        `Whenever something can only do one thing at a time, and you want to get as much as possible done.`,
        tiles(
          ':satellite: Antennas=One dish, many satellites. Each can only be heard for a few minutes.|:calendar: Meeting rooms=The smallest room, and far too many requests for it.|:camera: Festivals=See as many films as you can in one day.',
        ),
      ),
    ],
  ),
  3072: lesson(
    [
      page(
        'Show me a better plan',
        `“Ends first is best,” says Timo. Oskar doesn’t believe it. “I’ve got a plan with four acts. I bet it’s perfect, and yours isn’t.” How do you answer something like that, without knowing Oskar’s plan?

Take the plan and change it. Replace its first act by the one that ends first of all. Does that break anything? No, because the new one ends *earlier* or at the same time. So whatever came next still fits. And it’s still four acts.`,
        shape(
          spans('Timo:0-3=|Oskar:1-5* 5-8 8-12 12-16', 16, 'quarter hours'),
          'The green one ends before the yellow one. So they can be swapped',
        ),
      ),
      page(
        'One after the other',
        `After the first swap, both plans begin the same way. So look at the second act, and do it again.`,
        walk(
          'First act=Swapped. There’s even a small gap now.|Second act=Timo’s ends earlier here as well, because Timo always takes the first one to end.|Third act=The same argument.|Fourth act=Now Oskar’s plan *is* Timo’s plan, and it still has four acts.',
          (i) =>
            shape(
              spans(
                [
                  'Oskar:0-3= 5-8* 8-12* 12-16*',
                  'Oskar:0-3= 4-6= 8-12* 12-16*',
                  'Oskar:0-3= 4-6= 6-9= 12-16*',
                  'Oskar:0-3= 4-6= 6-9= 10-14=',
                ][i],
                16,
                'quarter hours',
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'What did that prove?',
        `Look at what just happened. We took *any* perfect plan and turned it into Timo’s, step by step, and it never got worse. So Timo’s plan is as good as a perfect one. That means it’s perfect, too.

We never had to know what the perfect plan looks like. This is called an [[exchange argument]], and it’s the most important tool for greedy methods. If you can’t find such a swap, be suspicious. Often, the place where it fails shows you a counterexample.`,
        steps(
          'Take any perfect plan|Find the first place where yours is different|Swap, and show that nothing gets worse|Repeat until they’re the same',
        ),
      ),
    ],
    [
      page(
        'Does this swap work?',
        `Try the same with other rules. For each, somebody brings a perfect plan, and you want to put your favorite in.`,
        choose('ends first|is the shortest|is the largest coin', [
          'If your first act {}, it takes the place of *one* other act, and nothing else gets in the way.',
          'If your first act {}, it might overlap with *two* acts of the plan. You’d put one in and take two out. The swap fails.',
          'If your first coin {}, you have to take out coins with the same value. Can you? With 4, 3 and 1, a 4 can’t replace anything in 3 + 3.',
        ]),
      ),
      page(
        'Believe it, or prove it?',
        `What should you do with a new greedy idea? Here’s an order that saves time, because most ideas already fail in the first row.`,
        table(
          'First|Then\nLook for a small counterexample|3 or 4 pieces are often enough\nTest it on random cases|against trying everything\nLook for a swap|only now try to prove it',
        ),
      ),
    ],
  ),
  3073: lesson(
    [
      page(
        'The sewing machine is the bottleneck',
        `Six costumes have to be sewn, and there’s one machine. Each costume has a deadline. It won’t be possible to finish all of them in time. So what would be fair?

Ines says: “Nobody should have to wait *very* long.” So you look at the one that’s late the most, and you want this delay to be as small as possible. In which order would you sew? By length? By what’s most urgent? By how little time is left to start?`,
        shape(
          spans('Cape:0-3|by 6:5.9-6.1!|Coat:3-7|by 9:8.9-9.1!', 10, 'hours'),
          'How long each takes, and when it should be done',
        ),
      ),
      page(
        'Small cases first',
        `With only two jobs, you can see right away what goes wrong. The orange line is the deadline of the long job.`,
        flip(
          'Shortest first=One job takes 1 hour and is due in 20. The other one takes 9 and is due in 9. The short one goes first, and the long one is late.',
          'Deadline first=The one that’s due at 9 goes first. Done at 9. Then the short one, done at 10, and it had until 20. Nobody’s late.',
          shape(spans('Short:0-1=|Long:1-10!', 20, 'hours', { line: 9 })),
          shape(spans('Long:0-9=|Short:9-10=', 20, 'hours', { line: 9 })),
        ),
      ),
    ],
    [
      page(
        'Swap two neighbors',
        `The rule is simple: *the earliest deadline first*. How long a job takes doesn’t matter at all. That sounds wrong, doesn’t it?

Here’s why it works. Take any order where two neighbors are the wrong way around: the later deadline comes first. Swap them. The one that moves forward gets better. The other one now ends where its neighbor ended before. But its deadline is later, so it’s *less* late than its neighbor was. The worst delay can’t go up. Do this until nothing’s the wrong way around.`,
        shape(
          [spans('Before:0-4* 4-7!', 9, 'hours'), spans('After:0-3= 3-7*', 9, 'hours')],
          'Red had to be done first. After the swap, yellow ends where red ended before',
        ),
      ),
    ],
    [
      page(
        'The best order for what?',
        `“Best” can mean many things, and each one has a different rule. So before you sort anything, ask what’s supposed to get small.`,
        choose('the worst delay|the average waiting time|the number of late jobs', [
          'If you want to keep {} small, sort by deadline.',
          'If you want to keep {} small, take the shortest first. A short job makes only a short wait for everybody behind it.',
          'If you want to keep {} small, go by deadline, but when something’s late, throw out the longest job so far.',
        ]),
      ),
      page(
        'A queue at the counter',
        `Why does “shortest first” help the average? Three people need 1, 3 and 8 minutes. Look at how long each one is there.`,
        columns('Shortest first:17|Longest first:31', 'min', 'Added up: 1 + 4 + 12, or 8 + 11 + 12'),
      ),
    ],
  ),
  3074: lesson(
    [
      page(
        'Power for seven lamps',
        `Seven lamps in the garden, and each should be connected to all the others, directly or through other lamps. Rope with wires costs money, per meter. What’s the cheapest net?

It can’t have a circle. If it did, you could take away one rope of that circle, and everything would still be connected. So it’s a tree, and with seven lamps, it always has six ropes. Such a net is called a [[minimum spanning tree]]. Otakar Borůvka looked for one in 1926, to bring power to towns in Moravia.`,
        shape(
          web(
            'A:0:1 B:1:0 C:1:2 D:2:1 E:3:0 F:3:2 G:4:1',
            'A-B:4= A-C:3= C-D:2= D-F:3= D-E:4= E-G:5= B-D:5~ B-C:6~ C-F:6~ F-G:6~ B-E:7~ E-F:8~',
            '',
            210,
          ),
          '21 meters, and no net is cheaper',
        ),
      ),
      page(
        'From short to long',
        `Sort all ropes by length. Then go through them, and ask one question each time: does this rope connect two lamps that weren’t connected before?`,
        walk(
          '2 m=C–D, the shortest one of all. Take it.|3 m=A–C and D–F both connect something new. Take them.|4 m=The same for A–B and D–E.|5 m=The ends of B–D are connected already, through A and C. Skip it!|5 m again=E–G. And G was alone, so take it. Six ropes, and that’s enough.',
          (i) =>
            shape(
              web(
                'A:0:1 B:1:0 C:1:2 D:2:1 E:3:0 F:3:2 G:4:1',
                [
                  'C-D:2* A-C:3~ D-F:3~ A-B:4~ D-E:4~ B-D:5~ E-G:5~',
                  'C-D:2= A-C:3* D-F:3* A-B:4~ D-E:4~ B-D:5~ E-G:5~',
                  'C-D:2= A-C:3= D-F:3= A-B:4* D-E:4* B-D:5~ E-G:5~',
                  'C-D:2= A-C:3= D-F:3= A-B:4= D-E:4= B-D:5! E-G:5~',
                  'C-D:2= A-C:3= D-F:3= A-B:4= D-E:4= B-D:5~ E-G:5*',
                ][i],
                '',
                190,
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Are they connected already?',
        `The only hard question is whether both ends belong to the same group. You could search each time, but there’s something better. Every group has a *leader*. To find out if two lamps are in the same group, ask both for their leader.

If you take a rope, one leader gets a new boss: the other leader. That’s a structure you may know as [[union–find]]. With two small tricks, every question takes practically no time at all. So sorting the ropes is what takes the longest.`,
        shape(
          tree('(C= (A B) D (F))', '', { name: 'Who follows whom' }),
          'B follows A, and A follows C. So the leader of B is C',
        ),
      ),
    ],
    [
      page(
        'Why is the cheapest one safe?',
        `Somebody has a perfect net, but your cheapest rope isn’t in it. Just add it to the net, and look at what happens then.`,
        choose('now there’s a circle|now it’s disconnected', [
          'You say: {}. Right! In this circle, there’s another rope, and it’s not shorter than yours. Take that one out. The net is as good as before, and your rope is in it.',
          'You say: {}. It can’t be, because you only added something. Nothing was taken away.',
        ]),
      ),
      page(
        'More than cables',
        `A cheap net also tells you which things belong together. Stop a little before it’s finished, and you get groups of neighbors.`,
        labels(
          'stack',
          ':network: Cables and pipes=The obvious one: connect every house, with as little as possible.|:users: Groups=Leave out the longest ropes, and the tree falls apart into natural clusters.|:split: Mazes=Give random lengths to all walls, build the tree, and you have a maze with exactly one way between any two places.',
        ),
      ),
    ],
  ),
  3075: lesson(
    [
      page(
        'Like frost on a window',
        `The last method picked ropes from all over the garden, and the pieces grew together in the end. There’s another one, which feels more natural. Begin with a single lamp. Then always connect the lamp that’s *closest to the net*.

The net grows from one point outward, like frost on a window. At every moment, it’s one connected piece. This method is called [[Prim’s algorithm|prim’s algorithm]], and it always ends up with the same total length as the one before.`,
        shape(
          web(
            'A:0:1= B:1:0= C:1:2= D:2:1* E:3:0 F:3:2',
            'A-B:4= A-C:3= C-D:2* B-D:5~ D-E:4~ D-F:3~ C-F:6~ B-E:7~',
            '',
            200,
          ),
          'Three lamps are in. D is only 2 meters from the net',
        ),
      ),
      page(
        'To the net, not to the start',
        `It looks a lot like the search for the quickest way, and the programs are nearly the same. But one little thing is different.`,
        flip(
          'Cheapest net=How far is E from the *net*? Only the last rope counts: 4 meters.',
          'Quickest way=How far is E from the *start*? Everything counts: 3 + 2 + 4, so 9 meters.',
          shape(web('A:0:0= C:1:0= D:2:0= E:3:0*', 'A-C:3 C-D:2 D-E:4*', '', 70)),
          shape(web('A:0:0= C:1:0= D:2:0= E:3:0*', 'A-C:3* C-D:2* D-E:4*', '', 70)),
        ),
      ),
    ],
    [
      page(
        'One argument for both of them',
        `Draw a line through the garden, so that some lamps are on the left and some on the right. Something has to connect the two sides. Which rope should it be? The shortest one that crosses the line. Any other one could be swapped for it.

That’s all. Both methods only ever take ropes like that. The one from before draws the line around one *group*. This one draws it around everything that’s connected already. Two algorithms, and one reason why they’re right.`,
        shape(
          web(
            'A:0:1= B:1:0= C:1:2= D:2.4:1 E:3.4:0 F:3.4:2',
            'A-B A-C C-D:2* B-D:5 C-F:6 B-E:7 D-E D-F',
            '',
            190,
          ),
          'Four ropes cross from green to blue. The one with 2 meters is safe',
        ),
      ),
    ],
    [
      page(
        'Which one would you take?',
        `Both give the same result, but they like different gardens. Which one is faster depends on how many ropes there are to choose from.`,
        choose('few ropes|a rope between any two|ropes that are sorted already', [
          'With {}, sort them and go from short to long. Simple, and you hardly need anything.',
          'With {}, let it grow from one lamp. Sorting half a million ropes for a thousand lamps would take longer.',
          'With {}, going from short to long is nearly free. There’s only the question about the groups left.',
        ]),
      ),
      page(
        'What the cheapest net isn’t',
        `It saves rope, and nothing else. It’s easy to expect more from it than that, so here’s what it can do and what it can’t.`,
        compare(
          ':check: It is=The least rope in total. And between any two lamps, it avoids long ropes wherever that’s possible.',
          ':x: It isn’t=The shortest way between two lamps. And if one rope breaks, something goes dark.',
        ),
      ),
    ],
  ),
  3076: lesson(
    [
      page(
        'A lamp that says everything',
        `During a show, nobody may shout. So Vesna gives signs with a small lamp: short and long flashes, like zeros and ones. There are six calls. With three flashes each, you have enough codes for eight.

But “light” comes thirty times per evening, and “bell” only three times. Shouldn’t “light” be shorter? In the code of Samuel Morse, the letter E is just a single dot, and Q is four signs long. What you say often should be short.`,
        columns(
          'light:30|song:14|drop:12|fog:7|rain:5|bell:3',
          '',
          'How often each call comes in one evening',
        ),
      ),
      page(
        'Where does one end?',
        `Short codes have a catch. If “light” is 0 and “song” is 01, what does 001 mean? You need codes that nobody can mix up.`,
        flip(
          'Mixed up=light = 0, song = 01, drop = 1. Then 01 is either “song”, or “light, drop”. Nobody can tell.',
          'Clear=light = 0, song = 10, drop = 11. No code is the beginning of another one. As soon as a code is complete, you know it.',
          shape(row('0/light? 1/drop?', '', { from: false })),
          shape(tree('(·- light* (·- song= drop=))', '', { name: 'Left is 0, right is 1' })),
        ),
      ),
    ],
    [
      page(
        'From the bottom up',
        `Put all calls at the ends of a tree. Left is 0, right is 1. Then no code can ever be the beginning of another. But which tree is the best?

In 1951, a student named David Huffman had to write a paper about this. The idea: in the best tree, the two *rarest* calls sit at the very bottom, side by side. So join them, and treat them as one call from now on. Then do the same again. That’s [[Huffman coding|huffman coding]], and nobody can build a better tree.`,
        shape(
          tree('(8* rain bell)', '', { name: 'The first step' }),
          '5 and 3 become a group of 8. Now the rarest two are 7 and 8',
        ),
      ),
    ],
    [
      page(
        'How much does it save?',
        `It depends on how uneven things are. Say there are four signs, and one of them makes up most of the text.`,
        dial(
          'How common is the most common one?',
          [25, 97, 70, 3],
          (n) => {
            const rest = (100 - n) / 3,
              flat = n <= 2 * rest
            return flat
              ? `It makes up {} percent. All four are about equally common, so two flashes for each are best. Nothing to save.`
              : `It makes up {} percent. Now it gets a code with one flash, and on average you need **${((n + 2 * rest + 6 * rest) / 100).toFixed(2)}** instead of 2.`
          },
          (n) => {
            const rest = (100 - n) / 3
            return shape(
              bars(
                `A:${n}* B:${Math.round(rest)} C:${Math.round(rest)} D:${Math.round(rest)}`,
                undefined,
                100,
              ),
            )
          },
        ),
      ),
      page(
        'You use it every day',
        `You rarely meet it alone. It’s often the last step of something larger, after other tricks have removed the repetitions.`,
        tiles(
          ':archive: Zip files=First, repeated pieces get replaced. Then Huffman makes the common ones short.|:camera: Pictures=A JPEG stores many zeros, and they get very short codes.|:globe: Web pages=Headers and compressed pages travel with such codes, billions of times a day.',
        ),
      ),
    ],
  ),
  3077: lesson(
    [
      page(
        'Ten kilos, and not one more',
        `The train allows one bag with ten kilos. In the prop room, there’s a cape, a mask, a sword, a wig and a fan. Each has a weight and a value. What do you take?

Greedy says: the best value per kilo first. That’s the cape, with $5 per kilo. Then there’s no room for the mask or the sword, so you fill up with the wig and the fan. $41 in total. But the mask and the sword together are worth *$47*. This is the [[knapsack problem]].`,
        shape(
          [spans('Greedy:0-6! 6-9! 9-10!', 10, 'kilos'), spans('Best:0-5= 5-10=', 10, 'kilos')],
          'Both bags are full, but one is worth $6 more',
        ),
      ),
      page(
        'With scissors, it works',
        `Why does the best value per kilo fail here? Because of the gap that’s left at the end. What if you could cut things into pieces?`,
        flip(
          'Cut it=Take the cape, and then four fifths of the mask. The bag is full to the last gram, and every gram is the best you could get. $49.20.',
          'All or nothing=Half a cape is useless. So a good piece can leave a gap, and the gap is filled with something bad.',
          shape(spans('Cape:0-6=|Mask:6-10=', 12, 'kilos', { line: 10 })),
          shape(spans('Cape:0-6=|Wig:6-9!|Fan:9-10!', 12, 'kilos', { line: 10 })),
        ),
      ),
    ],
    [
      page(
        'Where the swap gets stuck',
        `Try the argument from before. Somebody has a perfect bag: mask and sword. You’d like to put your cape in, which weighs six kilos. So six kilos have to come out. But the mask weighs five. You have to take *both* out, and lose $47 for $30.

With gold dust, you’d take out exactly six kilos of the worse stuff, and it’d be fine. So that’s the difference between the two problems: whether you can swap the *same amount*. The proof tells you exactly where greedy ends.`,
        formula('30:the cape|<|24 + 23:what has to go'),
      ),
    ],
    [
      page(
        'Wrong, but still useful?',
        `Even if greedy isn’t perfect, it’s quick, and that’s often worth a lot. But you should know how far off it can be.`,
        choose('a bag|a trip through many towns|covering a city with antennas', [
          'For {}, take the better one of two: the greedy bag, or the single most valuable thing that fits. That’s always at least half of the best.',
          'For {}, going to the nearest town each time is usually about a quarter too long. Sometimes it’s much worse.',
          'For {}, always take the spot that covers the most new people. You won’t be perfect, but there’s a proof of how bad it can get.',
        ]),
      ),
      page(
        'When may you be greedy?',
        `All examples of this unit in one place. Notice how small the difference between right and wrong can be. Often it’s just one word.`,
        table(
          'Problem|Take first|Right?\nOur coins|the largest|yes\nAny coins|the largest|no\nMost acts|ends first|yes\nWorst delay|earliest deadline|yes\nCheapest net|the shortest rope|yes\nShort codes|join the rarest|yes\nThings you can cut|best per kilo|yes\nWhole things|best per kilo|no',
        ),
      ),
    ],
  ),
}
