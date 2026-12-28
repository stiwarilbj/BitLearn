import { money, n0, nice, per, type Case } from '../interview/model.ts'
import {
  cheat,
  code,
  columns,
  jobs,
  past,
  sheets,
  shifts,
  sim,
  strip,
  table,
  term,
  trays,
  wire,
} from '../read/model.ts'

const round = (x: number) => (x < 10 ? x.toFixed(1).replace('.0', '') : n0(x))
const hours = (h: number) => (h < 1 ? round(h * 60) + ' min' : round(h) + ' h')

// Six interviews of 45 minutes, two for each unit. Every step adds parts to the plan and a new sketch.
const all: Case[] = [
  {
    title: 'Which of the eleven finals?',
    brief:
      'We’re 14 people at an institute, and we measure how quickly glaciers melt. Everything’s on a shared drive: tables, scripts, the text of our papers. Now a journal wants us to repeat figure 3, and nobody can. There are eleven files called “final”, and each of them gives a slightly different number. How do we get out of this? We’re not programmers.',
    aim: 'Can you introduce a tool to people who didn’t ask for it? And do you know what doesn’t belong in it?',
    asks: [
      [
        'Who made figure 3, and with what?',
        'Ida, two years ago, with a script. Ida has left. The script is still there, four times.',
        'So the script has versions, too, and I need the right pair: this script with that data.',
      ],
      [
        'What kinds of files are these, and how large?',
        'Scripts and texts, maybe 20 MB all together. And the raw data from the stations, 900 GB. Nobody ever changes that.',
        'Two different worlds. What’s small and changes goes into Git. What’s huge and never changes doesn’t.',
      ],
      [
        'How do you write a paper together?',
        'Somebody sends it around, and everybody sends it back with changes in red. Then one of us puts it all together.',
        'That’s a merge by hand. This person will be glad about my idea.',
      ],
      [
        'Does anybody here know Git?',
        'Two of us do. The others have heard that it’s terribly complicated.',
        'Then these two are my most important helpers, and the others get as few commands as possible.',
      ],
    ],
    dials: [
      { name: 'People', min: 2, max: 60, step: 1, start: 14 },
      { name: 'Copies that each one makes per month', min: 1, max: 20, step: 1, start: 6 },
      { name: 'Minutes to find the right one', min: 1, max: 60, step: 1, start: 12 },
      { name: 'Days until somebody can use Git', min: 0.5, max: 5, step: 0.5, start: 2 },
    ],
    math: ([people, copies, minutes, days]) => {
      const search = (people * copies * minutes) / 60,
        learn = people * days * 8
      return [
        ['Copies after one year', n0(people * copies * 12)],
        ['Searching, per month', hours(search)],
        ['Learning, once', n0(learn) + ' h'],
        [
          'Made up for after',
          n0(Math.max(1, learn / search)) + (learn / search < 1.5 ? ' month' : ' months'),
        ],
      ]
    },
    say: ([people, copies, minutes, days]) => {
      const months = (people * days * 8) / ((people * copies * minutes) / 60)
      return months > 18
        ? `From the time saved alone, it takes ${n0(months)} months. I wouldn’t sell it that way. The real reason is the letter from the journal: today, nobody here can prove where a number comes from.`
        : months > 6
          ? `After about ${n0(months)} months, the lost days are back. That’s all right, but it isn’t why I’d do it. I’d do it because then you can answer the journal.`
          : 'That pays off quickly, even if you leave out the journal. Still, I’d begin with one group and not with everybody.'
    },
    plan: wire(
      'People:0:0|Repository:1:0|Server:2:0|Station data:0:1|One script:1:1|Figure:2:1|Tag:3:0',
      '0>1 text and scripts|1>2 every evening|3>4 only to read|1>4 which version|4>5 one command|2>6 what was sent in|6>5 the same number',
      [1, 6],
    ),
    steps: [
      [
        'First the paper, not the whole drive',
        'I’d take one paper that’s being written right now, with the four people who work on it. Its text and scripts go into a repository. They learn five commands, or they use a program with buttons. The eleven finals stay on the drive, locked, and nobody has to decide today which one is right.',
        3,
        2,
      ],
      [
        'The data stays where it is',
        'The 900 GB don’t go in. In the repository, there’s only a small list: which file, how large, and its fingerprint. The script looks at that list and refuses if a file has changed. So we notice if somebody has corrected something, and Git stays quick.',
        5,
        4,
      ],
      [
        'A figure is something you make',
        'Nobody saves a figure by hand anymore. One command reads the data, calculates, and draws all the figures of the paper. If a reviewer wants a different color, that’s one line, and the numbers can’t get mixed up along the way.',
        6,
        5,
      ],
      [
        'A tag for what left the building',
        'On the day the paper goes to the journal, it gets a tag, for example `glaciers-submitted`. In two years, somebody who doesn’t know any of us goes to that tag, runs the command, and gets the same figure 3. That’s my test for the whole thing, and I’d try it once with a colleague from next door.',
        7,
        7,
      ],
    ],
    looks: [
      table(
        'On the drive,In the repository/paper_final_v7_IDA,the text/fig3_new2.py,one script/paper_final_v8,a commit with a reason',
      ),
      code(
        'station-04.csv   18.2 GB   e5d1c0…\nstation-07.csv   21.7 GB   77ab3f…\nstation-09.csv   20.4 GB   c91e04…',
        [],
        'The list in the repository. The files stay on the drive',
      ),
      jobs(
        'data+|calculate+<data|figure 1<calculate|figure 3<calculate|paper<figure 1,figure 3',
        'One command, from left to right',
      ),
      past(
        'main:0A Start,1A Script,2A Text,3A Sent in,4A Reviewer’s wishes',
        'main*@4|#submitted@3',
        'Work goes on, and the tag stays with what the journal has',
      ),
    ],
    twists: [
      {
        name: 'And figure 3?',
        ask: 'That’s all very nice for the next paper. But the journal wants figure 3 in four weeks, and it’s from two years ago.',
        weak: 'Without version control, that can’t be found out anymore.',
        strong:
          'Then let’s do some detective work. Four scripts and eleven finals are 44 pairs, and a computer can run them all overnight. I’d compare each result with the printed figure. If one fits, it gets the first tag of our new repository. If none does, we write that honestly to the journal and calculate it again. That’s embarrassing, but much less than a number that nobody can explain.',
        at: [4, 5],
        look: columns('Scripts:4|Finals:11|Pairs to try:44', '', 'One night for a computer'),
      },
      {
        name: 'It’s Word',
        ask: 'Our professor writes in Word and won’t change that. Period.',
        weak: 'Then the professor has to learn something new.',
        strong:
          'Then it stays with Word. Git can store the file, but it can’t show what’s different and can’t merge two of them. So the rule for this one text is: only one person at a time, or you use the comments in Word itself. The scripts and the data list are more important to me, because that’s where figure 3 got lost. I’d rather have half of it for everybody than all of it for two.',
        at: [0, 1],
        look: table(
          'File,Keeps versions,Shows changes,Merge/script,yes,yes,yes/plain text,yes,yes,yes/Word,yes,no!!,no!!',
        ),
      },
      {
        name: '900 GB, after all',
        ask: 'One of the two who know Git was eager and put all of the station data in. Since yesterday, the first clone has been running.',
        weak: 'Deleting the files again should help.',
        strong:
          'Unfortunately not, because the history keeps them. But it’s day two, and there are only a handful of commits. So we begin the repository again: the scripts and texts in, the data out, and a line in `.gitignore` so it doesn’t happen a third time. Everybody clones once more. In a year, this would have been a real operation, and today it takes ten minutes. I’d thank the colleague, too. Everybody does this once.',
        at: [1, 3],
        look: trays(
          'Desk:scripts=2|History:scripts=2,data=1|A new start:scripts=1',
          '',
          'Deleted from the desk, the data is still in the history',
        ),
      },
    ],
    more: [
      [
        'Which five commands would you teach?',
        '`git pull` in the morning, `git add` and `git commit` when something’s finished, `git push` in the evening, and `git status` whenever you’re unsure. Everything else is what the two helpers are for.',
      ],
      [
        'How would you notice that it isn’t working?',
        'If new files called “final” turn up on the drive. That’s not disobedience. It means that my way was too much trouble at that spot, and I’d ask what happened.',
      ],
      [
        'What if two people have changed the same paragraph?',
        'Then Git shows both versions, and they talk to each other. That’s what they do today, too, only that now they notice it on the same day and not when the paper’s printed.',
      ],
    ],
    sheet: cheat(
      'From eleven finals to one',
      'Begin: One paper, four people|In: What’s small and changes|Out: What’s huge and never changes|In its place: A list with fingerprints|Figures: Made by one command|Sent in: Gets a tag|The test: A stranger gets the same number',
    ),
    model: sim(
      'fingerprint',
      {},
      'Try to cheat: change something so that *all four* names are different, and nobody could miss it.',
      'new>=4',
    ),
  },
  {
    title: 'Friday, ten to five',
    brief:
      'It’s Friday, 4:50 p.m. A colleague is standing in your door, very pale. They wanted to tidy up, typed `git reset --hard`, and now three days of work are gone. The demo is on Monday. What do you do?',
    aim: 'Do you stay calm and ask the right thing first? And do you know what Git still has, and what it never had?',
    asks: [
      [
        'What have you typed since then?',
        'Only git status. Then I closed the laptop and came here.',
        'Perfect. The less happens now, the more is still there.',
      ],
      [
        'Was any of it committed?',
        'I think so. On Wednesday evening, and yesterday. Today, not yet.',
        'Those two are safe for weeks. Today is the difficult part.',
      ],
      [
        'Did you use git add today?',
        'Once, before lunch. I wanted to look at the changes.',
        'Then the state from before lunch is in there, too. It just has no name.',
      ],
      [
        'Is your editor still open?',
        'Yes, with all the tabs.',
        'Then please don’t close it. It knows more about this afternoon than Git does.',
      ],
    ],
    dials: [
      { name: 'Hours between two commits', min: 0.5, max: 24, step: 0.5, start: 8 },
      { name: 'Accidents per person and year', min: 1, max: 12, step: 1, start: 2 },
      { name: 'People on the team', min: 2, max: 100, step: 1, start: 12 },
      { name: 'Seconds for a commit', min: 5, max: 300, step: 5, start: 20 },
    ],
    math: ([gap, bad, people, seconds]) => [
      ['Lost each time, on average', hours(gap / 2)],
      ['Lost per year, the whole team', hours((gap / 2) * bad * people)],
      ['Commits a day, for each person', round(8 / gap)],
      ['Time for them per year, the whole team', hours((people * 220 * (8 / gap) * seconds) / 3600)],
    ],
    say: ([gap, bad, people, seconds]) => {
      const lost = (gap / 2) * bad * people,
        cost = (people * 220 * (8 / gap) * seconds) / 3600
      return cost > lost
        ? `Now committing takes longer than what it saves. That’s the other end of the scale. Somewhere in between, there’s a commit whenever something works.`
        : gap > 8
          ? `Less than one commit a day. An accident then takes a whole day or more with it, and always the newest part, which nobody has in their head twice.`
          : `${hours(lost)} a year against ${hours(cost)} for committing. It’s one of the cheapest insurances there is. It only has to be a habit before you need it.`
    },
    plan: wire(
      'Laptop:0:0|Safe copy:0:1|Reflog:1:0|Rescue branch:2:0|Loose pages:1:1|Editor:1:2|Server:3:0|Every evening:3:1',
      '0>1 first of all|0>2 where was I?|2>3 Wednesday, Thursday|0>4 before lunch|4>3 what’s missing|0>5 undo, undo|5>3 this afternoon|3>6 push|7>6 from now on',
      [2, 3],
    ),
    steps: [
      [
        'Hands off, and a copy',
        'First I’d copy the whole folder, including the hidden `.git`, onto another disk. That takes a minute, and from then on, I can’t make anything worse. I’d also say out loud that we’ll most likely get Wednesday and Thursday back. People think better when they can breathe.',
        2,
        1,
      ],
      [
        'What was committed',
        'Git keeps a diary of where `HEAD` has been. `git reflog` shows the line right before the reset, and that’s Thursday evening. I don’t jump there. I put a branch on it, called `rescue`. Then it can’t disappear anymore, and we can look at it in peace.',
        4,
        3,
      ],
      [
        'What was only added',
        'With `git add`, Git has already stored the content, only without a commit. `git fsck --lost-found` lists such loose pages. We look into each of them and take what belongs to today. For the afternoon, the editor is the best source: go back with undo in every tab, or look at its own list of old versions.',
        6,
        7,
      ],
      [
        'Out of the house, and a small habit',
        'As soon as it all runs again, `rescue` goes to the server. It’s 5:40, and the weekend can start. On Monday, after the demo, I’d show my colleague two things: commit every evening on your own branch, and push it. It may be called “not finished”. Nobody’s offended by that.',
        8,
        9,
      ],
    ],
    looks: [
      code(
        'cp -r project /Volumes/stick/project-friday',
        [],
        'Boring, and the most important command of the evening',
      ),
      past(
        'main:0A Start|:~2A<0 Wednesday,~4A Thursday',
        'main*@0|rescue@4',
        'The dashed commits are in no branch, but in the diary. Now one of them has a name again',
      ),
      term(
        'project',
        '$ git fsck --lost-found\ndangling blob 8a1f03c5d9…\ndangling blob e77b20914f…\n$ git show 8a1f03c5d9 | head -2\n// Price with discount\nexport const price = …',
        [1],
      ),
      table(
        'Where from,What comes back/diary,Wednesday and Thursday/loose pages,this morning/editor,most of the afternoon/memory,the last 20 minutes!!',
      ),
    ],
    twists: [
      {
        name: 'Never committed',
        ask: 'And if nothing had been committed in those three days, and nothing added?',
        weak: 'Git never loses anything, so we’d find it.',
        strong:
          'Then Git never knew about it, and I’d say so right away and not raise any hopes. I’d look elsewhere: many editors keep old versions of their own, then there’s the backup of the laptop, a window where the program is still running, a screenshot in the chat. And whoever wrote it on Tuesday writes it faster the second time. Three days usually become one.',
        at: [5],
        look: table(
          'State of the work,git reset --hard,git clean -f/committed,comes back,stays/added,comes back in pieces,stays/only saved,gone!!,new files are gone!!',
        ),
      },
      {
        name: 'Two months later',
        ask: 'Imagine they’d only noticed in February that something was missing.',
        weak: 'The reflog keeps everything.',
        strong:
          'It doesn’t. Commits that no branch leads to stay about 30 days, and then Git may clear them away. The rest of the diary stays 90. So I’d ask other places: is there a branch on the server, has somebody else pulled it, has a pipeline built it? Every clone is a full copy with a diary of its own. That’s why pushing in the evening matters more to me than any rescue trick.',
        at: [2, 6],
        look: shifts(
          'Diary, off every branch:0-30 stays;30-90! may be cleared|Diary, on a branch:0-90 stays|Server:0-90* as long as the branch is there',
          'd',
          '60 today',
        ),
      },
      {
        name: 'Forbid it',
        ask: 'My boss wants to forbid this command. For everybody, immediately.',
        weak: 'Good idea, it’s far too dangerous.',
        strong:
          'I can understand that, but then people use the next one. The question is what they wanted: a clean desk. For that, there’s `git stash`, which puts everything on a pile, and `git reset --keep`, which stops when something would get lost. I’d show those in ten minutes. And honestly, the command wasn’t the problem. The problem was that three days existed in only one place.',
        at: [0, 7],
        look: table(
          'You want,Take/a clean desk for a moment,git stash/go back but lose nothing,git reset --keep/throw one file away,git restore/throw it all away,git reset --hard!!',
        ),
      },
    ],
    more: [
      [
        'What’s the first sentence you say?',
        '“Don’t type anything, we’ll most likely get it back.” Both halves are true, and the second one makes the first one easier.',
      ],
      [
        'Why a branch, and not another reset to the old place?',
        'Because a branch can’t break anything. If I’m wrong about the line in the diary, I put up another one. With a second hard reset, I might throw away what’s still on the desk.',
      ],
      [
        'What if the laptop itself had been stolen?',
        'Then only what was pushed is there. That’s the honest measure for every one of us: what would I still have if this machine were gone in five minutes?',
      ],
    ],
    sheet: cheat(
      'Three days, gone?',
      'First: Hands off, and copy the folder|Committed: git reflog|Keep it: git branch rescue abc123|Only added: git fsck --lost-found|Only saved: The editor, the backup|How long: About 30 days without a branch|From now on: Push every evening',
    ),
    model: sim(
      'wrongcommand',
      {},
      'Commit only every *4 hours*, notice it after *50 days*, and still lose no more than *3* hours of work.',
      'every>=4 day>=50 lost<=3',
    ),
  },
  {
    title: 'A branch that’s three months old',
    brief:
      'We’re rebuilding the checkout of our store. Five of us have been on a branch for three months, and the other 30 have gone on working on main. On Friday, we tried to merge. 214 conflicts. After two hours, we gave up. The new checkout has to be live in four weeks. How do we get it home?',
    aim: 'Do you get the work back without stopping everybody? And do you see why there are so many conflicts?',
    asks: [
      [
        'How different are the two by now?',
        'We’ve got 900 commits and have touched about 370 files. On main, there were 2,600 commits in that time.',
        'Nobody can check that in one piece. If something’s wrong afterward, nobody will know which part it was.',
      ],
      [
        'How often have you brought main into your branch?',
        'Twice, in the first month. Then it got annoying, so we stopped.',
        'It got annoying because it was rare. The first ten conflicts have had time to become 214.',
      ],
      [
        'Where are the conflicts?',
        'Half of them are in the list of packages and in files that a tool writes. The rest is mostly prices and the cart.',
        'Then half of them aren’t real. A machine can write those files again.',
      ],
      [
        'Could parts of it go live alone?',
        'The new address form, maybe. And the shipping costs are finished. Customers wouldn’t even notice those.',
        'That’s my way out: not one merge, but ten small ones.',
      ],
    ],
    dials: [
      { name: 'Weeks without a merge', min: 1, max: 26, step: 1, start: 13 },
      { name: 'Files we change per week', min: 5, max: 100, step: 5, start: 30 },
      { name: 'Files the others change per week', min: 5, max: 300, step: 5, start: 90 },
      { name: 'Files in the project', min: 500, max: 20000, step: 500, start: 4000 },
    ],
    math: ([weeks, ours, theirs, files]) => {
      const seen = (n: number) => files * (1 - (1 - 1 / files) ** n),
        both = (seen(ours * weeks) * seen(theirs * weeks)) / files,
        week = (seen(ours) * seen(theirs)) / files
      return [
        ['Files we’ve changed', n0(seen(ours * weeks))],
        ['Files the others have changed', n0(seen(theirs * weeks))],
        ['Changed on both sides', round(both)],
        ['With a merge every week, each time', round(week)],
      ]
    },
    say: ([weeks, ours, theirs, files]) => {
      const seen = (n: number) => files * (1 - (1 - 1 / files) ** n),
        both = (seen(ours * weeks) * seen(theirs * weeks)) / files,
        sum = ((seen(ours) * seen(theirs)) / files) * weeks
      return weeks < 2
        ? 'After one week, it’s hardly worth mentioning. Every branch starts like that.'
        : `Twice as long means about four times as many, because both sides keep growing. If you’d merged every week, it would have been ${round(sum)} files all together, and not ${round(both)} at once.`
    },
    plan: wire(
      'Old branch:0:0|Made by tools:0:1|Slices:1:0|main:2:0|Switch:2:1|Customers:3:0|Each morning:1:1',
      '1>0 write them again|0>2 cut out|2>3 one request each|3>4 new checkout, off|4>5 5 of 100, then all|3>5 old checkout|6>2 bring in main',
      [2, 4],
    ),
    steps: [
      [
        'First what isn’t a conflict',
        'For all the files that a tool writes, I take the version from main and let the tool run again. After that, about 100 of the 214 are gone, and nobody has had to think. I’d do that on a copy of the branch, so that everybody can go on working.',
        2,
        1,
      ],
      [
        'Cut slices, not commits',
        'We don’t merge the branch. We take it apart. The shipping costs go first: a fresh branch from today’s main, only those files, a request, tests, in. Then the address form. Each slice is so small that somebody can really read it, and after each one, the rest of the old branch gets smaller.',
        4,
        3,
      ],
      [
        'In, but not visible',
        'The new checkout itself won’t be finished in one slice. So it lives next to the old one, behind a switch that’s off. The code is in main and runs through all the tests, and no customer sees it. On the big day, nobody merges anything. We turn the switch for 5 of 100 customers, and then for everybody.',
        6,
        6,
      ],
      [
        'And never again three months',
        'Until the last slice is in, the five of them bring main in every morning. That’s two minutes with a coffee. And for the next big rebuild, there’s no branch at all. It begins behind the switch, on the first day.',
        7,
        7,
      ],
    ],
    looks: [
      columns('On Friday:214|Without the tools’ files:107', '', 'Conflicts, before anybody has thought'),
      past(
        'main:0A,2A Shipping,4A Addresses,6A Cart|a:1K<0|b:3J<2|c:5T<4',
        'main@6',
        'Three slices. Each one starts from the newest main',
      ),
      jobs(
        'main+|old checkout+:95 of 100<main|new checkout+:5 of 100<main',
        'The switch decides, not the merge',
      ),
      shifts(
        'One big merge:0-4! everybody waits;4-6 look for mistakes|Slices:0-1 1;1-2 2;2-3 3;3-4 4;4-5* switch on',
        'weeks',
        '',
        'A rough plan for the four weeks and what comes after',
      ),
    ],
    twists: [
      {
        name: 'All at once',
        ask: 'Our architect would rather do it in one go. Everybody stops for a week, and then it’s behind us.',
        weak: 'That works, too, if everybody helps.',
        strong:
          'I’d count that out loud: 35 people for five days, that’s 175 days of work. And on Monday, there’s one merge with 370 files in which everything has changed at the same time. If the cart is broken, we look for it in all of that. The slices cost the five of them about three weeks, and the other 30 don’t notice. If it has to be quick, I’d rather make the slices parallel than bigger.',
        at: [3],
        look: columns('Everybody stops:175|Five people, three weeks:75', ' days', 'Work, all together'),
      },
      {
        name: 'No conflict, but wrong',
        ask: 'The second slice went in without a single conflict. Since then, some customers get their discount twice.',
        weak: 'Then Git has merged it wrong.',
        strong:
          'Git did what it can: it looks whether two people have changed the same lines. That one team calculates the discount in the cart now and the other in the invoice, it can’t know. First I’d take the slice back, that’s one command, since it came in as one piece. Then comes a test that buys something with a discount and checks the sum. And next time, I’d ask the people who own the prices to look at such slices.',
        at: [2, 3],
        look: sheets(
          [
            ['cart, from slice 2', ['  price = item.price', '+J price = price * 0.9']],
            ['invoice, from main', ['  sum = cart.price', '+K sum = sum * 0.9']],
          ],
          'Two files, no conflict, 19 percent off',
        ),
      },
      {
        name: 'Just rebase it',
        ask: 'A colleague says we should simply rebase the 900 commits onto main. Then the history would be nice and straight.',
        weak: 'Rebase is cleaner, so yes.',
        strong:
          'I like straight lines, too, but not here. A rebase plays all 900 commits again, one after another, and each of them can have a conflict, often the same one many times over. And there are five people on this branch. After that, everybody has commits that no longer exist for the others. If the colleague wants a clean history, the slices give us exactly that: ten commits, each with a name that means something.',
        at: [0],
        look: table(
          'Way,Questions from Git,For the five of you/one merge,once for each spot,one very long day/rebase,once for each commit!!,new names for all/slices,a few each time,a normal week',
        ),
      },
    ],
    more: [
      [
        'When is a long branch all right?',
        'When it never has to come back. An old version that only gets repairs can live for years. But a branch that’s supposed to end up in main gets more expensive every day.',
      ],
      [
        'What would you do if you had to solve the same conflict again and again?',
        'Turn on `git rerere`. It remembers how I’ve solved a conflict and does the same the next time. That helps during the weeks with a morning merge. It doesn’t replace the slices.',
      ],
      [
        'How do you explain this to the boss who wants a date?',
        'With a list of ten slices, and each one has a check mark once it’s live. The day after tomorrow, there’s already one. That’s worth more than “80 percent finished”, which it has been for a month.',
      ],
    ],
    sheet: cheat(
      'Bring an old branch home',
      'Why so many? Both sides grow, so it’s the square|First: Files from tools, written again|Then: Slices from today’s main|Unfinished: In main, behind a switch|Meanwhile: Bring in main each morning|Careful: No conflict doesn’t mean correct|Next time: Start behind the switch',
    ),
    model: sim(
      'cutrequest',
      {},
      'Cut it so that *no* request takes longer than *10 minutes*, and everything’s read by *Monday evening*.',
      'longest<=10 breaks<=3 mixed<=0',
    ),
  },
  {
    title: 'Three versions, and one hole',
    brief:
      'We make the software for ticket machines. Version 2.1 runs in the south, 2.4 nearly everywhere, and 3.0 is new. Nobody updates because we’d like them to: every update has to be approved, and that takes months. Now there’s a security hole in the card reader part, and it’s in all three. How do you organize that in Git, for today and for the next years?',
    aim: 'Do you repair it once and copy it, or three times? And do you keep the number of lines as small as possible?',
    asks: [
      [
        'How long do you have to look after an old version?',
        'Until two years after the next one. It’s in the contracts.',
        'So about three are alive at any time, and each of them has an end. That’s manageable.',
      ],
      [
        'What exactly is running in the south?',
        'Um. Version 2.1. There’s a folder on a server with the package.',
        'I need the exact commit. Otherwise I’m repairing something that isn’t out there.',
      ],
      [
        'Does the hole look the same everywhere?',
        'In 2.4 and 3.0, yes. In 2.1, that part was still written differently.',
        'Two copies, and one repair by hand. So I need a test that works in all three.',
      ],
      [
        'Do some customers get something special?',
        'A few. One city wanted its own colors, and another one a longer receipt.',
        'Those are settings. If each of them gets a branch, we’ll have 30 lines soon.',
      ],
    ],
    dials: [
      { name: 'Versions you look after', min: 1, max: 30, step: 1, start: 3 },
      { name: 'Repairs per month that all of them need', min: 1, max: 30, step: 1, start: 6 },
      { name: 'Minutes for one copy', min: 5, max: 120, step: 5, start: 40 },
      { name: 'Of 100 copies, this many are forgotten', min: 1, max: 20, step: 1, start: 4 },
    ],
    math: ([versions, repairs, minutes, forgotten]) => {
      const copies = versions * repairs
      return [
        ['Copies per month', n0(copies)],
        ['Work for them', hours((copies * minutes) / 60)],
        ['At least one is forgotten', per(100 * (1 - (1 - forgotten / 100) ** copies))],
        ['Lines to test every night', n0(versions + 1)],
      ]
    },
    say: ([versions, repairs, minutes, forgotten]) => {
      const copies = versions * repairs,
        p = 100 * (1 - (1 - forgotten / 100) ** copies)
      return (copies * minutes) / 60 > 80
        ? `${n0((copies * minutes) / 60)} hours a month, only for copying. One person does nothing else. I’d look for lines that we can end, or that are really just a setting.`
        : p > 30
          ? `In ${n0(p)} of 100 months, somebody forgets a copy, although each single one is nearly always done. So nobody should have to remember it. A robot makes a list of what’s missing.`
          : 'That’s still possible by hand and with a list. But each new version adds a line to it, and it stays for years.'
    },
    plan: wire(
      'Line 2.1:2:2|Line 2.4:2:1|Line 3.0:2:0|Tags:3:1|Repair:0:0|main:1:0|Robot:0:1',
      '0>3 v2.1.4|1>3 v2.4.9|2>3 v3.0.0|4>5 with a test|5>2 a copy|5>1 a copy|5>0 by hand|6>5 what’s missing where?',
      [5, 3],
    ),
    steps: [
      [
        'Find out what’s out there',
        'Before I repair anything, each package that runs somewhere gets a tag on the exact commit. For 2.1, I’d have to search: build the likely commits and compare the result with the package on the server. From each tag, a line begins that only ever gets repairs. Three lines, not more.',
        4,
        3,
      ],
      [
        'Repair it in main first',
        'The repair goes into main, as one single commit, with a test that shows the hole. It’s tempting to begin with 2.4, because that’s where it hurts. But then main is the copy, and copies get forgotten. In a year, the same hole would be in version 3.1.',
        6,
        4,
      ],
      [
        'Then copy it to the lines',
        '`git cherry-pick -x` puts the same change onto 3.0 and 2.4 and notes where it came from. In 2.1, it won’t fit, so somebody writes it by hand, with the same test. Then each line gets a new tag, 3.0.1, 2.4.10, and 2.1.5, and the packages for approval are built from those.',
        6,
        7,
      ],
      [
        'And a robot that asks',
        'Each night, a small script goes through all repairs in main and looks whether every line has a copy, or a note that it doesn’t need one. What’s missing is on the list in the morning. It also runs the tests of all the lines, because a line that nobody touches for months breaks without a sound.',
        7,
        8,
      ],
    ],
    looks: [
      past(
        'main:0A 2.1,1A 2.4,3A 3.0,4A main|:2A<0 repairs|:2.4K<1 repairs',
        'main*@4|#v2.1.4@2|#v2.4.9@2.4|#v3.0.0@3',
        'Three tags on what’s really out there',
      ),
      code(
        'def test_a_wrong_card_is_refused():\n    reader = CardReader()\n    assert reader.check(LONG_CARD) == "refused"',
        [2],
        'The same test for all three. In 2.1, only the inside is different',
      ),
      term(
        'line 2.4',
        '$ git switch release/2.4\n$ git cherry-pick -x 7f3a9c1\n[release/2.4 b20e5d4] Refuse cards that are too long\n$ git log -1 --format=%b\n(cherry picked from commit 7f3a9c1…)',
        [4],
      ),
      table(
        'Repair,3.0,2.4,2.1/cards that are too long,yes,yes,by hand/a wrong total,yes,missing!!,not needed/a slow start,yes,yes,not needed',
      ),
    ],
    twists: [
      {
        name: '30 cities',
        ask: 'Sales is happy to hear that you’re good with branches. They’ve promised 30 cities a version of their own.',
        weak: 'With good scripts, that’s possible.',
        strong:
          'I’d go to sales right away, with one number: 30 lines and 6 repairs are 180 copies a month. At 40 minutes each, that’s 120 hours. The cities don’t want a version, they want their colors and their receipt. So there’s one version with a file of settings for each city. If one of them needs something really special, it’s an extra part that we can plug in. All 30 get the next repair with a single build.',
        at: [0, 1, 2],
        look: columns(
          '30 branches:180|3 versions, 30 settings:18',
          '',
          'Copies per month, for the same repairs',
        ),
      },
      {
        name: 'It’s back',
        ask: 'Spring, version 3.1 is out. And the hole in the card reader is there again.',
        weak: 'Then somebody has undone the repair.',
        strong:
          'Probably nobody has. I’d look whether the repair was ever in main: `git log -S` with the name of the test tells me in seconds. My guess is that somebody was in a hurry at night, repaired 2.4, and wanted to bring it to main later. The robot would have noticed that if it also looked in the other direction, and so I’d teach it that. Then I’d repair 3.1 the normal way: main first, then the copy.',
        at: [5, 6],
        look: past(
          'main:0A 2.4,2A 3.0,4A 3.1|:1K<0 repair',
          'main*@4|#v2.4.10@1',
          'The repair exists. It has only never been in main',
        ),
      },
      {
        name: 'It must be today',
        ask: 'The hole is in the newspaper. The southern transport company would skip the approval if they had something in three hours.',
        weak: 'Then we send them 2.4, that’s already repaired.',
        strong:
          'No, not a new version in three hours, on machines that have never seen it. They get 2.1.4 plus this one change and nothing else. That’s exactly what the line is for. I’d send them the difference to read as well, it’s maybe ten lines. And because I went the short way today, main comes tomorrow morning. That goes on the list right away, with a name next to it.',
        at: [0, 3],
        look: code(
          ' v2.1.4..v2.1.5\n\n reader/check.c   | 9 ++++++---\n test/check.c     | 6 ++++++\n 2 files changed',
          [2, 3],
          'Something that a person can read in five minutes',
        ),
      },
    ],
    more: [
      [
        'Why don’t you just merge 2.4 into main?',
        'Because then everything comes along, also what only makes sense in the old version. For a single repair, a copy is more exact. If a line only ever gets repairs that main needs, too, a merge would be all right.',
      ],
      [
        'Do you need Git Flow for that?',
        'Parts of it: the release lines and the tags, since several versions live side by side here. The rest, with an extra branch for everything that’s being developed, would only be one more place where something gets forgotten. If you only have a website, you need none of it.',
      ],
      [
        'When does a line end?',
        'On the day that’s in the contract, and I’d write that date into the repository on the first day. Then the robot stops asking, the branch is deleted, and the last tag stays forever.',
      ],
    ],
    sheet: cheat(
      'Several versions, one repair',
      'First: A tag on what’s really out there|Lines: One per version, only for repairs|Order: main first, then the copies|Copy: One commit, git cherry-pick -x|Doesn’t fit: By hand, with the same test|Remember it: A robot, not a person|Special wishes: Settings, not branches',
    ),
    model: sim(
      'concert',
      {},
      'See what a *forgotten copy* looks like: bring over only *one* of the two corrections, and nothing else.',
      'fixed=1 strange<=0 clash<=0',
    ),
  },
  {
    title: 'Main looks like last Thursday',
    brief:
      'Tuesday, 9:40. Somebody has tidied up their branch and pushed it with --force. But to main. On GitHub, everything now looks like it did last Thursday, and 63 commits from nine people are gone. In the chat, everybody’s giving advice at the same time. You’re the one who knows Git. Go ahead.',
    aim: 'Do you stop the others before you start? Can you find the lost end? And what changes so that it can’t happen again?',
    asks: [
      [
        'Has anybody pulled or pushed since then?',
        'Two have pulled. One of them has already pushed something new.',
        'So now there are two truths. As long as people keep pushing, it only gets worse.',
      ],
      [
        'Who had the newest main before 9:40?',
        'Mara pulled at 9:31. Mara’s in the kitchen.',
        'Then everything that’s missing is on Mara’s laptop. I need it exactly as it is.',
      ],
      [
        'Does something run after every push?',
        'Yes, the tests. The last green run was at 9:28.',
        'The run has written down the name of its commit. With that, I can check if everything’s back.',
      ],
      [
        'Is there a rule for main?',
        'We’ve been meaning to set one up.',
        'That’s this afternoon. First we bring it back, then we lock the door.',
      ],
    ],
    dials: [
      { name: 'People who work on main', min: 2, max: 200, step: 1, start: 9 },
      { name: 'Pushes per person and day', min: 0.5, max: 10, step: 0.5, start: 3 },
      { name: 'Minutes until everybody has stopped', min: 1, max: 480, step: 1, start: 25 },
      { name: 'Minutes until it’s repaired', min: 5, max: 240, step: 5, start: 30 },
    ],
    math: ([people, pushes, stop, repair]) => [
      ['Pushes on a normal day', n0(people * pushes)],
      ['New ones on the wrong main', round((people * pushes * stop) / 480)],
      ['Waiting, all together', hours((people * repair) / 60)],
      ['At $80 an hour', money(((people * repair) / 60) * 80)],
    ],
    say: ([people, pushes, stop]) => {
      const extra = (people * pushes * stop) / 480
      return extra > 5
        ? `By the time everybody has stopped, ${round(extra)} new pushes are on the wrong main, and each of them has to be sorted by hand. Here, a clear message in the chat is worth more than any command.`
        : extra < 1
          ? 'Hardly anybody has built on it yet. Then it’s only one command to bring everything back. Quick and clear messages do that, not quick typing.'
          : `${round(extra)} new pushes to sort, and that’s done in minutes. What costs the most now is that everybody’s waiting. So say every ten minutes how it’s going.`
    },
    plan: wire(
      'Chat:0:0|Wrong main:1:0|Mara’s laptop:1:1|Rescue branch:2:1|main:2:0|Latecomers:3:1|Rule:3:0',
      '0>1 nobody pushes|2>3 as of 9:31|1>3 what came since|3>4 compare, then back|5>3 their new commits|6>4 no force, only requests',
      [3, 6],
    ),
    steps: [
      [
        'One sentence for everybody',
        '“Main is wrong, please don’t push or pull, I’m bringing it back, news at 9:55.” I write that before I type a single command. It stops the damage, and it stops the advice. Mara gets a call: please don’t touch the laptop.',
        2,
        1,
      ],
      [
        'Give the lost end a name',
        'On Mara’s laptop, `origin/main` is still the photo from 9:31. I don’t fetch, or I’d get the wrong one. I push this photo as a new branch called `rescue`. From now on, nothing can be lost, and I can check in peace: 63 commits, and the newest has the same name as the green run from 9:28 or comes after it.',
        4,
        3,
      ],
      [
        'Bring it back, with a look',
        'Whoever has pushed something since then puts their commit on top of `rescue`. Then I set main to it, and yes, that needs force one more time. I use `--force-with-lease`, so that it stops if somebody has pushed after all. The tests run, and when they’re green, I tell everybody how to continue.',
        6,
        5,
      ],
      [
        'And then lock the door',
        'Main gets a rule on the same day: no force, no deleting, changes only by request with one yes and green tests. That takes five minutes, and it would have spared us this morning. Then a short note about what happened, without a name in it.',
        7,
        6,
      ],
    ],
    looks: [
      sheets([
        [
          'In the chat, 9:44',
          [
            '=T Main is wrong. Please don’t push and don’t pull',
            'K I’ve got a script that merges everything!',
            '=T Thanks, please wait. News at 9:55',
            'J The laptop’s in the kitchen, I’m not touching it',
          ],
        ],
      ]),
      past(
        'main:0A Thursday,3S Tidied up|:~1A<0,~2A 9:31',
        'main@3|rescue@2',
        'The 63 commits belong to no branch anymore, until one gets a name again',
      ),
      term(
        'mara',
        '$ git push origin origin/main:refs/heads/rescue\n$ git fetch\n + 4d1e…7bc0 main -> origin/main  (forced update)\n$ git log --oneline origin/main..origin/rescue | wc -l\n63\n$ git push --force-with-lease origin origin/rescue:main',
        [0, 5],
      ),
      table(
        'For main,Before,From today/with force,anyone,nobody/directly,anyone,nobody/by request,if you like,one yes and green tests',
      ),
    ],
    twists: [
      {
        name: 'Mara has pulled again',
        ask: 'Too late. Mara was being helpful and has pulled in the meantime. The photo is from 9:45 now, and wrong.',
        weak: 'Then it’s gone, and each of the nine has to push again.',
        strong:
          'Annoying, but not bad. For such photos, there’s a diary as well: `git reflog show origin/main` on Mara’s laptop has the line from 9:31. If that didn’t work, we’d have the name of the commit from the green run at 9:28. GitHub keeps commits for a while even if no branch leads to them, and with the name, you can put a new branch on it. And there are eight more laptops. In Git, it’s really hard to lose something that several people have.',
        at: [2, 3],
        look: term(
          'mara',
          '$ git reflog show origin/main\n6acaa3a origin/main@{0}: fetch: forced-update\ne030afa origin/main@{1}: pull: fast-forward\n$ git push origin origin/main@{1}:refs/heads/rescue',
          [2],
        ),
      },
      {
        name: 'Who was it?',
        ask: 'The boss is standing next to you and would like to know who it was.',
        weak: 'That’s easy to find out, one moment.',
        strong:
          'I’d say: one of ten who could have done it any day, me included. The name is in GitHub’s activity list, and it isn’t interesting. What’s interesting is that one single command was enough. If we go looking for somebody now, the next one won’t speak up after a minute, but try to repair it secretly. The person has already written to me, and that’s why we’ll be done at ten.',
        at: [6],
        look: table(
          'If you ask who,If you ask how/one person is ashamed,one rule is missing/the next one keeps quiet,the next one calls at once/it can happen again,it can’t happen again',
        ),
      },
      {
        name: 'We need force',
        ask: 'Two colleagues are complaining. They rebase their branches every day, and now you’re taking --force away from them?',
        weak: 'Rules apply to everybody.',
        strong:
          'Not for their own branches. There, they can do whatever they like, and rebasing is a good habit. The rule only covers main and the release lines. I’d just ask them to always use `--force-with-lease`, and I’d show them how to make a short name for it. And there’s one setting that helps against exactly this mistake: `push.default` stays on `simple`, so a push without a name never goes to a different branch.',
        at: [4, 6],
        look: strip(
          'your own branch|shared by two|release line|main',
          [2, 3],
          'yes|ask first|never|never',
        ),
      },
    ],
    more: [
      [
        'What do the two do who have pulled the wrong main?',
        'If they have nothing of their own on it: `git fetch`, and then `git reset --hard origin/main` while on main. If they do, they first put a branch on it. I’d stay with them while they do it. One accident a day is enough.',
      ],
      [
        'How do you know that really everything’s back?',
        'By the name of the newest commit. It’s made from the whole content and everything before it. If it’s the same as in the run or on another laptop, then all 63 are there, letter for letter. I don’t have to compare anything else.',
      ],
      [
        'Would you want a backup as well?',
        'Yes, a mirror each night, at another provider. Not because of this, for this we have nine laptops. But an account can be locked, and in Git, requests and comments aren’t included.',
      ],
    ],
    sheet: cheat(
      'After a force push to main',
      'First: One sentence in the chat|Don’t: Fetch on the good laptop|Find: origin/main, reflog, the last green run|Keep: Push it as rescue|Check: The same name means the same content|Back: --force-with-lease|Then: A rule for main, and no name',
    ),
    model: sim(
      'threecopies',
      {},
      'Get *refused* at least once. In the end, all three places should still have the work of *both*.',
      'refused>=1 same>=1 both>=1',
    ),
  },
  {
    title: 'A key, on Sunday evening',
    brief:
      'It’s Sunday, 8 p.m. Your cloud provider writes that one of your keys was found in a public repository. On Friday at four, somebody on the team had made a small tool public, so that others could use it. The bill for the weekend is already almost $4,000, and usually it’s $300 a month. You’re on duty.',
    aim: 'Do you know what comes first, even if something breaks? And do you see that deleting it isn’t a repair?',
    asks: [
      [
        'What is this key allowed to do?',
        'Everything, I’m afraid. It’s from the very beginning, four years ago.',
        'Then it’s not only about the bill. I also have to look for what else somebody has done with it.',
      ],
      [
        'Where do we use it ourselves?',
        'For the nightly backup, and maybe in two other places. Nobody knows for sure.',
        'If I switch it off, something of ours will stop. That’s still better than what’s going on right now.',
      ],
      [
        'Is the key in the files, or only in the history?',
        'Only in the history. Somebody deleted it from the files in 2023.',
        'So whoever made it public has looked and found nothing. An honest mistake, and a very common one.',
      ],
      [
        'Does anybody have a copy of the repository?',
        'It has eleven stars and two forks.',
        'Then I can clean up our history as much as I want. Theirs stays the way it is.',
      ],
    ],
    dials: [
      { name: 'Hours until you notice', min: 1, max: 336, step: 1, start: 52 },
      { name: 'Damage per hour', min: 5, max: 500, step: 5, start: 75, unit: ' $' },
      { name: 'Minutes until the key is off', min: 5, max: 600, step: 5, start: 20 },
      { name: 'Hours to clean up the history', min: 1, max: 24, step: 1, start: 3 },
    ],
    math: ([notice, rate, off, clean]) => [
      ['Damage so far', money(notice * rate)],
      ['If you switch it off first', '+ ' + money((off / 60) * rate)],
      ['If you clean up first', '+ ' + money((clean + off / 60) * rate)],
      ['Had it been seen after an hour', money(rate)],
    ],
    say: ([notice, rate, off, clean]) =>
      notice < 6
        ? 'You noticed it early, and that makes the biggest difference of all. A search for keys at every push would have been even earlier, namely before it was out.'
        : off > 120
          ? `${hours(off / 60)} until the key is off. That usually means that nobody knows where the switch is. I’d write that down for all important keys, before the next Sunday.`
          : `The order decides about ${money(clean * rate)}. That sounds small next to ${money(notice * rate)}. But the money’s only the part you can see. Meanwhile, the stranger may still do everything you can do.`,
    plan: wire(
      'Old key:0:0|Cloud:1:0|New keys:0:1|Backup:1:1|Logbook:2:0|Strange machines:3:0|Repository:2:1|Doorman:3:1',
      '0>1 off, at once|2>3 one each, and small|3>1 runs again|1>4 since Friday|4>5 find and delete|6>3 no key in it|7>6 looks at every push',
      [0, 7],
    ),
    steps: [
      [
        'Switch it off. Now',
        'I don’t delete the file, I don’t write to the team first, and I don’t search for where it’s used. I switch off the key. That’s two minutes, and from then on, it doesn’t matter who has it. Our backup might not run tonight. I accept that, and I write it into the chat.',
        2,
        1,
      ],
      [
        'New keys that can do little',
        'What needed the old key now reports by itself, with errors. Each of these places gets a key of its own that may only do this one thing: the backup may write into one folder, and that’s all. Best of all would be keys that only live for an hour, then there’s nothing left that could lie around.',
        4,
        3,
      ],
      [
        'What has happened since Friday?',
        'The provider keeps a log of who did what. I look for everything with the old key since Friday at four, and also before. There are machines in a region where we’ve never been, those go. I look for new users and new keys as well, because a clever stranger builds a back door. And then I write to the provider about the bill. They often help if you’re quick and open about it.',
        6,
        5,
      ],
      [
        'Clean up, and a doorman',
        'Only on Monday comes the repository. It’s set to private again for the time being, and we decide whether rewriting the history is still worth it. The more important part is the doorman: at every push, a program looks for keys and refuses. And before anything becomes public, somebody searches the whole history and not only the files.',
        8,
        7,
      ],
    ],
    looks: [
      shifts(
        'Clean up first:0-3 history;3-3.3 off;0-3.3! the stranger works|Off first:0-0.3 off;0.3-3.3* everything else, calmly',
        'h',
        '',
        'The same work in a different order',
      ),
      table(
        'Key,May,Lives/backup,write into one folder,1 hour/website,read pictures,1 hour/old key,everything!!,four years!!',
      ),
      code(
        'fri 16:07   list all buckets       old-key   address unknown\nfri 16:09   start 40 machines      old-key   region: far away\nsat 02:30   create user "support"  old-key   address unknown',
        [2],
        'The third line is the dangerous one. It would still be there after a new key',
      ),
      term(
        'tool',
        '$ git log --all --oneline -S "band_live_"\n58cd739 Add the backup\n9d1c2e7 Take the key out\n$ git push\nremote: - Push cannot contain secrets',
        [0, 4],
      ),
    ],
    twists: [
      {
        name: 'Just until tomorrow',
        ask: 'It’s 8:30. The backup has stopped, and the head of operations asks you to turn the old key on again until tomorrow. Without a backup, they can’t sleep.',
        weak: 'If it’s only for one night, all right.',
        strong:
          'I understand the worry, but no. A night without a backup is a small risk. An open door that somebody’s walking through right now isn’t a risk anymore, it’s a fact. And whoever is inside could delete the backups as well. I’d offer something better: in ten minutes, the backup gets a new key that can only write into its own folder. Then it runs tonight, and the old one stays off.',
        at: [0, 3],
        look: table(
          'Tonight,Old key on,New small key/backup runs,yes,yes/stranger can delete it,yes!!,no/ready in,1 minute,10 minutes',
        ),
      },
      {
        name: 'Private again',
        ask: 'Somebody suggests: let’s set the repository to private, then nobody can see it anymore, and it’s settled.',
        weak: 'Yes, and that’s the quickest solution, too.',
        strong:
          'We can do that, it doesn’t hurt. But it settles nothing. The key was visible for 52 hours, and programs that search for keys need minutes. The two forks stay public, even if ours is private. So I’d count it as tidying up. The only question that decides anything is whether this key still opens a door. And since 8:02, it doesn’t.',
        at: [6, 0],
        look: strip('ours|fork 1|fork 2|the finder’s list', [1, 2, 3], 'private|public|public|unknown'),
      },
      {
        name: 'Only a test key',
        ask: 'A week later, the doorman reports another one, in a private repository. The developer says it’s only a test key, and that nobody sees it there.',
        weak: 'For test keys, that’s fine.',
        strong:
          'Our tool was private for four years, too. And a repository is on the laptop of everybody who’s ever cloned it. So I’d do the same thing with less hurry: a new key, off with the old one, and it goes into the secret store. If it’s really so unimportant, that takes five minutes. And I’d look at what the test system contains. It’s surprisingly often a copy of the real customers.',
        at: [6, 7],
        look: past(
          'main:0A 2023: private,2A key deleted,4A 2026: public',
          'main*@4',
          'Between “private” and “public”, there was one click and no search',
        ),
      },
    ],
    more: [
      [
        'Would you rewrite the history?',
        'Only if there’s something in it that can’t be switched off, such as customer data. For a key that’s dead, I’d rather leave it. Rewriting means that everybody clones again, and the forks keep it anyway.',
      ],
      [
        'Do customers have to be told?',
        'That depends on what the log shows. If somebody could have seen personal data, it’s not my decision alone, and it can’t wait: in Europe, there are 72 hours for the report. So I’d call the person responsible for data protection that same evening.',
      ],
      [
        'What do you say to the person who made the tool public?',
        'Thank you for wanting to share it. They looked at the files, and there was no key in them. You can only know that the history has to be searched if somebody has told you. That’s what the doorman is for now.',
      ],
    ],
    sheet: cheat(
      'A key got out',
      'First: Switch it off, even if something stops|Then: New keys, one each, and small|Look: What was done with it, and what was left behind|Not enough: Delete the file, or set it to private|History: Only for what can’t be switched off|Doorman: Search at every push|Before going public: Search all of the past',
    ),
    model: sim(
      'leakclock',
      {},
      'Make the key useless within *13 minutes*, and get it out of the history with no more than *two* steps.',
      'usable<=13 history>=1 steps<=2',
    ),
  },
]

export const cases: Case[] = nice(all)
