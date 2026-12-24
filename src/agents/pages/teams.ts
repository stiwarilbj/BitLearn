import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  race,
  parts,
  sim,
  versus,
  branch,
  cheat,
  thread,
  wire,
  lanes,
  links,
  strip,
  map,
  note,
  columns,
  waffle,
  balance,
  loop,
  tiles,
  compare,
  lengths,
  labels,
} from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  929: lesson(
    [
      page(
        'Too many cooks',
        `Two people can cook a meal faster than one. Ten people in the same kitchen can't. They ask each other where the salt is, wait for the stove, and in the end two of them have made the same sauce.

With agents, it's the same. Several of them sound impressive in a presentation. But each new one has to be briefed, and its result has to be read and understood by somebody. That costs time and money before a single useful word has been written.`,
        lengths(
          'One agent:4|A team of agents:15',
          '×',
          'Tokens compared with a normal chat, measured by Anthropic in 2025',
        ),
      ),
      page(
        'Twelve pieces of work',
        `Here's a research job with twelve parts. One agent alone loses track, because at some point too much is lying on its desk. With helpers, each one has a small desk of its own. Try the shapes and watch the minutes *and* the tokens.`,
        sim(
          'team',
          { size: 4, shape: 'solo' },
          'Finish in under 25 minutes without losing anything, and stay below 32,000 tokens.',
          'minutes<25 lost=0 tokens<32',
        ),
      ),
    ],
    [
      page(
        'When a team is worth it',
        `There are two good reasons for several agents. Either the work falls into parts that don't need each other, such as twenty companies that have to be researched. Or there's too much material for one window.

If neither applies, one agent with good tools is almost always the better choice. Programming is the classic counterexample: every change depends on the others.`,
        versus(
          'Good for a team: Research on 20 companies; Reading 300 contracts; Looking for errors from several angles',
          'Better alone: Changing one program; Writing one text; A chat with a customer',
        ),
      ),
      page(
        'What it says in the measurements',
        `In their own test, Anthropic's team of one leading model and several smaller helpers was 90% better at research than the large model alone. At the same time, it used about fifteen times as many tokens as a normal chat.

Both numbers belong together. If an answer is worth $50, the effort is fine. If it's about the opening hours of a store, it isn't.`,
        choose('Opening hours|A market study|A contract check', [
          '{}: one question, one lookup. **No agent needed**, a single call is enough.',
          '{}: many sources that don’t depend on each other. **A team pays off.**',
          '{}: long, but everything is connected. **One agent**, perhaps with a second one that checks.',
        ]),
      ),
    ],
    [
      page(
        'Start with one',
        `The advice of nearly everyone who runs such systems: build it with *one* agent first. Only when you can show where it fails, and that a second one would help right there, do you add it.

It's much easier to split a system that works than to repair a team in which nobody knows who made the mistake.`,
        branch(
          'Does one agent manage it?{yes~Leave it like that;no~Why not?{bad tools~Improve the tools;long text~Helpers with a desk of their own;many parts~Work side by side}}',
        ),
      ),
    ],
  ),
  930: lesson(
    [
      page(
        'Three newspapers, one source',
        `Three newspapers report that the mayor is resigning. It must be true, then! But all three have copied it from the same agency, and the agency was wrong. You haven't seen three confirmations. You've seen one, three times.

Three agents who all read the same page and use the same model are in the same situation. They agree with each other, and it means very little.`,
        map(
          'Agency:1.4:5|Paper A:5:8|Paper B:5:5|Paper C:5:2|You:8.6:5',
          'Agency>Paper A|Agency>Paper B|Agency>Paper C|Paper A>You|Paper B>You|Paper C>You',
        ),
      ),
      page(
        'What agreement is worth',
        `If each of three agents is right 80% of the time and they really don't influence each other, the majority is right in 90% of the cases. If they all make the same mistakes, it stays at 80%. The program tries it out ten thousand times.`,
        python(
          `import random
random.seed(1)
same_source = False  # try True

def answers():
    if same_source:
        # One of them is wrong, so all of them are.
        right = random.random() < 0.8
        return [right, right, right]
    return [random.random() < 0.8 for agent in range(3)]

wins = sum(sum(answers()) >= 2 for trial in range(10000))
print("majority is right:", round(wins / 100), "%")`,
          'Give all three the same source: set `same_source` to `True`.',
          'same_source = False ~> same_source = True',
          'majority is right: 80 %',
        ),
      ),
    ],
    [
      page(
        'What agents have in common',
        `Even without a shared web page, there are hidden connections. Two agents with the same model have read the same books. Two with the same prompt look in the same direction. And if one sees the answer of the other before giving its own, it's already influenced.`,
        parts(
          'stack',
          'Same source=Both read the same outdated page.|Same model=Both have learned the same misconception.|Same question=A leading question leads them all astray.|One hears the other=The second one just nods.',
        ),
      ),
      page(
        'How to get real second opinions',
        `Vary what matters. The best way is a *different source*: one agent reads the law, another one asks the database, and a third one calls the office. A different model helps a little. A different name in the prompt (“You are a strict critic”) hardly does.

And have everyone write down their answer first, before they get to see the others.`,
        lengths(
          'Different source:90|Different model:45|Different prompt:20|Same everything:3',
          '',
          'How much new information a second agent brings, as a rough sketch',
        ),
      ),
    ],
    [
      page(
        'Agreement as a warning sign',
        `If five reviewers always agree, that isn't necessarily good news. Maybe the cases are easy. But maybe there's really only one reviewer, five times over, and you're paying for five.

Take a look at how often they disagree. If it's never, you can switch off four of them, and nothing will change except the bill.`,
        compare(
          'Five opinions=Two of them disagree now and then, and they have reasons for it.',
          'One opinion five times=Always the same, down to the wording.',
          strip('yes|yes|no|yes|no', [2, 4]),
          strip('yes|yes|yes|yes|yes'),
        ),
      ),
    ],
  ),
  931: lesson(
    [
      page(
        '“Can you look into it?”',
        `You give a colleague a note: “Can you look into the hotel thing?” An hour later, they come back with a list of forty hotels. You only wanted to know whether breakfast is included.

It's not the colleague's fault. They only had the note. For a helper agent, that's even more extreme: it starts with an empty window and knows nothing except what's in the briefing.`,
        compare(
          'Too little=“Research the chip shortage.”',
          'Enough=“Which three factories built most car chips in 2021? Company reports only. Ten lines, with links.”',
        ),
      ),
      page(
        'Four things for every job',
        `A good briefing answers four questions. If one is missing, the helper makes something up, and two helpers do the same work without knowing it.`,
        labels(
          'grid',
          'Goal=Find out whether breakfast is included|Format=Yes or no per hotel, with a link|Tools=Only the hotel’s own page|Limits=Three hotels, no prices, five minutes at most',
        ),
      ),
    ],
    [
      page(
        'The way back is narrow, too',
        `The helper has read fifty pages. If it sends all of them back, the leader has gained nothing, because now *its* desk is full. That's why the helper returns a short report with links. Whoever wants to know more can look it up.`,
        race(
          'Read by the helper:48000|Handed back:900',
          'tokens',
          'An example. The rest stays on the helper’s desk and is thrown away with it.',
        ),
      ),
      page(
        'Check the parcel at the door',
        `Between two agents, there should be a form that a program can check. If the source is missing, the report goes back right away and not three steps later, when nobody remembers where it came from.`,
        js(
          `const report = {
  answer: 'Breakfast is included',
  source: '', // try 'hotel-roma.example/faq'
  sure: 'high',
}
const needed = ['answer', 'source', 'sure']
const missing = needed.filter((field) => !report[field])

if (missing.length) {
  // The helper hears at once what's missing.
  console.log('SEND BACK, missing:', missing.join(', '))
} else {
  console.log('ACCEPTED:', report.answer, '|', report.source)
}`,
          'Add the source: `’hotel-roma.example/faq’`.',
          "source: '', // try 'hotel-roma.example/faq' ~> source: 'hotel-roma.example/faq',",
          'ACCEPTED',
        ),
      ),
    ],
    [
      page(
        'Talking to agents of other companies',
        `Within your own system, you can agree on any form you like. If your agent has to talk to that of a hotel chain, you need a common standard. For this, there's the [[agent2agent protocol]], or A2A for short. With it, an agent publishes a kind of business card with its skills, and jobs have a status that both sides understand.

MCP and A2A don't compete. The first one connects an agent with its *tools*, and the second one connects *agents with each other*.`,
        wire(
          'Your agent:0:0|Hotel’s agent:2:0|Calendar:0:1|Room list:2:1',
          '0<>1 A2A: jobs and results|0<>2 MCP: tools|1<>3 MCP: tools',
          [0, 1],
          '0:0:0:1:Your company|2:0:2:1:The hotel',
        ),
      ),
    ],
  ),
  932: lesson(
    [
      page(
        'The last $10',
        `You have $10 left for finding out whether a used car is any good. You could ask a fourth friend who's also seen the photos. Or you could pay for ten minutes on a mechanic's lift.

The friend's opinion is nice, but it's based on the same photos. The mechanic sees something new. Money for checking should always go where you don't know anything yet.`,
        balance('Another look at the photos', 'A look underneath', 1),
      ),
      page(
        'What does the next check change?',
        `Before you pay for another check, ask yourself what would happen if it said “no”. If you'd decide the same way regardless, you can save the money.`,
        dial(
          'Checks with the same source',
          [1, 6, 2],
          (n) =>
            `With {} ${n === 1 ? 'check' : 'checks'} of the same page, you’ve spent **$${n}** and learned **one thing**: what that page says.`,
          (n) => columns(`Cost:${n}|What you’ve learned:1`, ''),
        ),
      ),
    ],
    [
      page(
        'Three kinds of proof',
        `Not all sources are equal. The original is worth the most: the law itself, the entry in the database, the recording. Then come people who have worked with it. At the end come those who only pass it on.

An agent easily treats them alike, because they all look like text. So write down the kind of source next to each finding.`,
        parts(
          'stack',
          'Original=The contract, the entry in the database, the measurement itself.|First-hand=Somebody who did it or was there.|Passed on=An article, a summary, a forum.|Hearsay=Another agent said so. That’s a hint and not a proof.',
        ),
      ),
      page(
        'Divide by source and not by topic',
        `If you send out three agents, don't give each the same question. Give each a different *place* to look. One goes to the official pages, one to the numbers, and one looks for people who disagree. What all three then agree on is solid.`,
        links(
          'Agent 1|Agent 2|Agent 3',
          'Official pages|Own database|Critics and exceptions',
          '0>0|1>1|2>2',
          'Who|Where',
        ),
      ),
    ],
    [
      page(
        'When do you know enough?',
        `You never know everything. So set the bar beforehand: “Two sources that don't depend on each other, and one of them is an original.” As soon as that's reached, it's over, even if there's still money left.

How high the bar is depends on what a mistake costs. For a restaurant tip, one source is enough. For a medical dose, three might not be.`,
        cheat(
          'Before the next check',
          'What’s new? A different source, not another opinion on the same one|What would change? If nothing does, save the money|How good? Original before summary|When’s it enough? Set the bar before you start|What’s at stake? The more expensive the mistake, the higher the bar',
        ),
      ),
    ],
  ),
  933: lesson(
    [
      page(
        'The one who’s allowed to say no',
        `In a group of friends, everyone likes the idea of the boat trip. Only later does one of them admit: “I actually thought there'd be a storm. But you were all so excited.”

Groups swallow objections because nobody wants to spoil the mood. Models have been trained to be agreeable, and among themselves, they're even worse. So give one of them the official job of looking for the catch.`,
        thread(
          'user: Critic, find the strongest reason against this article.|model: Paragraph 3 says prices have doubled. The table shows an increase of 40%.',
        ),
      ),
      page(
        'Not just “be critical”',
        `If you only tell an agent to be critical, it finds something wrong with everything, even when all is fine. After three false alarms, nobody listens anymore. So ask for proof. An objection counts only if it names the place and says what would settle it.`,
        flip(
          'Without rules=“The article could be more balanced, and the tone seems a bit strong.”',
          'With rules=“Paragraph 3: *doubled*. Table 1: plus 40%. Settled by: checking the number in the source.”',
        ),
      ),
    ],
    [
      page(
        'What an objection can do',
        `An objection isn't a veto. It shouldn't be ignored either. Give it a clear effect: it stops the publication until somebody has answered it, with a reason and not with a majority.

This is the difference from voting. Three votes for, one against: in a vote, the objection is lost. Here, it stays on the table.`,
        lanes(
          'Writer|Critic|Editor',
          '0>1 Draft|1>2 Paragraph 3 is wrong|2>0 Please check|0>2 Corrected: plus 40%|2>1 Settled?|1>2 Yes',
        ),
      ),
      page(
        'Does the critic earn its money?',
        `Keep a tally. How many objections were right? How many were nonsense? A critic who's right half of the time is worth its weight in gold. One that never complains, or always does, can go.`,
        python(
          `objections = [
    ("number is wrong", True),
    ("tone too strong", False),
    ("source missing", True),
    ("title too long", False),
]
only_with_proof = False  # try True

if only_with_proof:
    # Matters of taste no longer count as objections.
    objections = [o for o in objections if o[0] not in
                  ("tone too strong", "title too long")]
right = sum(was_right for text, was_right in objections)
print(right, "of", len(objections), "objections were right")`,
          'Only accept objections that can be checked: set `only_with_proof` to `True`.',
          'only_with_proof = False ~> only_with_proof = True',
          '2 of 2 objections were right',
        ),
      ),
    ],
    [
      page(
        'Roles that help, and costumes',
        `“You're a brilliant professor with 30 years of experience” changes the tone and hardly the result. What makes roles different from each other isn't the title. It's what they *see*, what they *may do*, and what they're *measured by*.`,
        tiles(
          'Writer=Sees the material. Measured by: is the brief fulfilled?|Critic=Sees only the text and the sources. Measured by: objections that were right.|Checker=May run programs. Measured by: every number recalculated.|Editor=Sees everything, decides, and gives reasons.',
        ),
      ),
    ],
  ),
  934: lesson(
    [
      page(
        'Count hands or weigh reasons',
        `Three people think the bridge will hold. One engineer has done the math and says it won't. Do you walk across it because it's three against one?

A majority is a good way of deciding where to have lunch. For facts, it's a crutch. It helps when the voters are independent and all more or less equally good. Otherwise, a single proof should beat any number of opinions.`,
        waffle('Say it holds:75|Did the math:25'),
      ),
      page(
        'The number of voters',
        `When they really are independent, more voters do help, but each new one brings less than the one before. Going from one to three is worth it. Going from nine to eleven is hardly noticeable.`,
        dial(
          'Voters, each right 80% of the time',
          '1|3|*5|7|9',
          (n) => {
            const right = Math.round(100 * most(n))
            return `With {} independent ${n === 1 ? 'voter' : 'voters'}, the majority is right in **${right}%** of cases, and you pay for **${n}**.`
          },
          (n) => columns(`Right:${Math.round(100 * most(n))}|Cost:${n * 10}`, ''),
        ),
      ),
    ],
    [
      page(
        'One rule beats the vote',
        `Many teams combine the two. First, proof is needed: at least two sources that have nothing to do with each other. If there aren't, nothing is published, no matter how many agents are in favor. The vote only decides among things that have passed this test.`,
        branch(
          'Two independent sources?{no~Don’t publish;yes~An open objection?{yes~Clear it up first;no~Publish}}',
        ),
      ),
      page(
        'The majority gets it wrong',
        `Three reviewers, and two of them are leaning on the same source. In a vote, they count double. Set it up so that a majority publishes something that isn't really proven.`,
        sim(
          'council',
          { index: 70 },
          'Ask all three, and let the majority decide. It should publish although only one source supports it.',
          'resolved=1',
        ),
      ),
    ],
    [
      page(
        'How sure are you, really?',
        `You could also let everyone say how certain they are and weigh the votes by that. It sounds sensible. The catch is that models are often very sure even when they're wrong.

So don't take their word for it. Look at the record: when this agent said “90% sure”, how often was it right? If it was 74%, as in this made-up record, its votes should count less. More about this in the unit on evaluation.`,
        columns('Says 60%:55|Says 80%:68|Says 90%:74|Says 99%:81', '%'),
      ),
    ],
  ),
  935: lesson(
    [
      page(
        '“You hang up!” “No, you!”',
        `Two agents argue about whether a sentence is misleading. One has reasons, and so does the other. In round two, they repeat them. In round five, they apologize to each other, and in round eight, they've switched sides.

Discussions help as long as something new comes up. After that, they only cost money. And unlike people, agents never get tired and go home.`,
        thread(
          'model: The word “doubled” is misleading.|other: I see your point, but it’s close enough.|model: I respectfully disagree.|other: I see your point, but it’s close enough.',
        ),
      ),
      page(
        'Has anything new come up?',
        `A program can notice when the discussion has run dry. It collects the reasons and not the sentences. If a round brings no new reason, it's over, and somebody has to decide.`,
        js(
          `const rounds = [
  ['table says 40%'],
  ['table says 40%', 'headline is short'],
  ['headline is short'],
  ['table says 40%'],
]
const seen = new Set()

rounds.forEach((reasons, i) => {
  const fresh = reasons.filter((r) => !seen.has(r))
  fresh.forEach((r) => seen.add(r))
  // No new reason means that the talk is over.
  const news = fresh.length ? 'new: ' + fresh : 'NOTHING NEW, decide now'
  console.log('round', i + 1, news)
})`,
          'Give round 3 a new reason: replace `’headline is short’` there with `’source was updated’`.',
          "  ['headline is short'], ~>   ['source was updated'],",
          'round 3 new: source was updated',
        ),
      ),
    ],
    [
      page(
        'Four ways to end it',
        `“They'll agree at some point” isn't a plan. Decide beforehand what happens after round two, and write it into the program.`,
        choose('Look it up|A third one decides|The careful choice|A person', [
          '{}: if the question has an answer somewhere, **go and get it**. That beats any discussion.',
          '{}: it reads both sides **once** and decides. It doesn’t join the discussion.',
          '{}: if in doubt, **the option that’s easier to take back** wins.',
          '{}: with both reasons **in two lines**, and not with eight rounds of chat.',
        ]),
      ),
      page(
        'Don’t let them give in too soon',
        `The opposite happens at least as often. One agent says “I disagree”, the other one replies “Good point, you're right”, and the correct objection is gone. Models like to agree.

That's why it helps if nobody may change their mind without naming a *new* reason. “You've convinced me” isn't enough. “The table was updated yesterday” is.`,
        loop('Objection|New reason?|Yes: change your mind|No: stay with it'),
      ),
    ],
    [
      page(
        'What to write down at the end',
        `A decision without the other side is only half a decision. Keep a line about what spoke against it. If it turns out in three weeks that the objection was right, you'll find it again right away, and you won't have to argue from the beginning.`,
        note(
          'Decision 118',
          'Sentence: “Prices rose by 40%”|For: table 1, original source|Against: headline gets longer|Decided by: editor, round 2|Look again if: table 1 changes',
        ),
      ),
    ],
  ),
  936: lesson(
    [
      page(
        'The brief: facts before print',
        `“Our agents write short news items. Before one is published, every fact has to be right.” 200 items a day, ten minutes for each. The editors are afraid of only one thing: a false report with their name on it.

Ask what's worse, an item that comes too late or one that's wrong. The answer decides everything else. Here, it's clear: *better late than wrong*.`,
        balance('Print it fast', 'Print it right', 1),
      ),
      page(
        'Which facts are there at all?',
        `An item is rarely right or wrong as a whole. It's made up of claims, and each one can be checked by itself. The first agent takes the text apart, and then the claims go to helpers, side by side.`,
        walk(
          'Text=“Prices rose by 40% in May, says minister Ada Lind.”|Claim 1=Prices rose by 40%. Goes to: official statistics.|Claim 2=It was in May. Goes to: official statistics.|Claim 3=Ada Lind said that. Goes to: the recording or press release.|Claim 4=Lind is a minister. Goes to: the government’s page.',
        ),
      ),
    ],
    [
      page(
        'The team in one picture',
        `One leader and several checkers who don't talk to each other, plus a critic at the end. In the middle sits a rule in ordinary code: two independent sources for each claim, or it doesn't go in.`,
        wire(
          'Writer:0:0|Leader:1:0|Checkers:2:0|Rule:2:1|Critic:1:1|Editor:0:1',
          '0>1 Text|1>2 One claim each|2>3 Evidence with source|3>4 Two sources each?|4>5 What speaks against it?|5>0 Print, or back to you',
          [3],
        ),
      ),
      page(
        '“All three checkers agree. Is that enough?”',
        `This follow-up is about sources that depend on each other. The good answer doesn't look at the number of agents, but at where their proof comes from.`,
        tiles(
          'Ask back=Did they find it in three places, or in one place three times?|Trace it=Three articles that quote the same press release are one source.|Demand=One of them has to be the original.|Otherwise=The claim is left out, or it says “according to”.',
        ),
      ),
    ],
    [
      page(
        'What does it cost, and who pays?',
        `Do the math out loud. An editor who checks all of this by hand needs a whole team for it, so even a few hundred dollars a month are little money.

But don't forget the other side of the bill. If only one false item gets through each month, somebody has to correct it and apologize. Say what your design does then: find the item, correct it, and add the case to the test.`,
        dial(
          'Items per day',
          [50, 400, 200, 50],
          (n) =>
            `{} items with five claims each make ${(n * 5).toLocaleString('en-US')} checks. At 3 cents, that's **$${((n * 5 * 3) / 100).toLocaleString('en-US')} a day**.`,
        ),
      ),
    ],
  ),
}
// The chance that more than half of n independent voters are right, each with 80%
function most(n: number) {
  let sum = 0
  for (let k = Math.ceil(n / 2); k <= n; k++) {
    let ways = 1
    for (let i = 0; i < k; i++) ways = (ways * (n - i)) / (i + 1)
    sum += ways * 0.8 ** k * 0.2 ** (n - k)
  }
  return sum
}
