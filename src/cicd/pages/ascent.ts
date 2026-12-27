import {
  branch,
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  fleet,
  flip,
  jobs,
  lesson,
  links,
  page,
  parts,
  race,
  ride,
  shifts,
  story,
  strip,
  table,
  talk,
  tiles,
  waffle,
  walk,
} from '../../read/model.ts'

export default {
  1965: lesson(
    [
      page(
        'Two words that sound the same',
        `“We’re releasing on Thursday.” In most teams, this means that two things happen in the same second: the new code gets onto the servers, and the guests see something new. So if anything goes wrong, it goes wrong in front of everybody.

It helps to take this apart. A [[deployment]] brings the cabin up. A [[release]] opens its doors. The first one is a technical thing, and it may happen ten times a day without anybody noticing. The second one is a decision, and it needs no technology at all.`,
        ride(
          'Valley:built and tested|Summit:it hangs there, closed',
          '0.3 blue 41|0.62 blue 41|0.88 mint 42, empty',
          'Version 42 has arrived. Nobody rides in it yet.',
        ),
      ),
      page(
        'One step or two',
        `The new snow report should be there when the winter season opens, on Saturday at eight. Look at both plans and ask yourself: when would you find out that something’s wrong?`,
        flip(
          'All in one=On Saturday at eight, the new version goes up. At 8:01, you know whether it works. So do two thousand guests.',
          'First up, then open=On Tuesday, it goes up with closed doors. Until Friday, you test it at the summit, with the real database. On Saturday, somebody turns a switch.',
          shifts('Up there:4-5!|Visible:4-5!', 'day', '4 Sat'),
          shifts('Up there:1-5|You test:1-4|Visible:4-5*', 'day', '4 Sat'),
        ),
      ),
    ],
    [
      page(
        'Work, but don’t show it',
        `You can go one step further and let the new code work without showing its results. For every guest, the old code answers as usual. The new one gets the same question, and its answer is only written down. This is called a [[dark launch]].

Facebook did this in 2008, before its chat had a single button. For weeks, the pages of its users secretly connected to the new chat servers and sent practice messages. When the chat became visible, the servers had long gotten used to the crowd.`,
        jobs(
          'a guest asks+|old code+:the guest’s price<a guest asks|new code~:only a note<a guest asks|compare?<old code,new code',
          'Two answers, and only one of them counts',
        ),
      ),
      page(
        'What mustn’t happen twice',
        `If the new code really runs, it really does things. For a calculation, that’s harmless. For others, it isn’t. Tap what the new code would like to do.`,
        parts(
          'grid',
          'Work out a price=No problem. It doesn’t change anything, and you can compare the results.|Read the table=Fine, but it’s twice the work for the database. Begin with a few percent.|Send a mail=Stop. The guest would get two. Replace the mailbox with one that only writes down what it would have sent.|Charge the card=Under no circumstances. Use the test entrance of the payment company.|Save the ticket=Only into a table of its own, one that nobody else reads.',
        ),
      ),
    ],
    [
      page(
        'What the dark shows, and what it hides',
        `Real guests are strange. They buy tickets for 31 people, they’re called O’Neill, and they press the button four times. No test in the valley would have thought of all that. In the dark, you get those questions for free.

But you only find out whether the answers are right, and whether the servers can cope. Whether people like the new page, or even find the button, you’ll only see in the light. For that, you need a few real guests. We’ll get to them.`,
        table(
          'Question,Tests in the valley,In the dark,With guests/Does it calculate correctly?,the cases you know,the real ones,the real ones/Can it take the load?,guessed,yes,yes/Do people understand it?,no,no,yes/Who has trouble if it’s wrong?,nobody,nobody,somebody',
        ),
      ),
    ],
  ),
  1966: lesson(
    [
      page(
        'The cable keeps running',
        `Twelve cabins hang on the cable, and all of them should be replaced. You could close for an hour. In the past, many did it like that, at night, with a sign on the door.

Or you take one cabin off at the back, hang up a new one, check the doors, and then take the next one. After a while, all twelve are new, and nobody had to wait. For servers, this is called a [[rolling update]]. Kubernetes and most clouds do it like this if you don’t say anything else.`,
        fleet(
          'Start:v1 v1 v1 v1 v1 v1:all old|A bit later:v2 v2 v1 v1 v1 v1:mixed|Even later:v2 v2 v2 v2 v2~ v1:mixed|Done:v2 v2 v2 v2 v2 v2:all new',
          'One after the other, and the page is always open',
        ),
      ),
      page(
        'How many at once?',
        `The more cabins you swap at the same time, the quicker you’re done. But those cabins are missing on the cable while you’re at it.`,
        dial(
          'Cabins at once',
          [1, 6, 1],
          (n) =>
            `With {} at a time, you need ${Math.ceil(12 / n)} rounds, and **${12 - n} of 12** keep running. ${n === 1 ? 'Slow and very calm.' : n < 4 ? 'A good middle, as long as the others can take all the guests.' : 'On a busy Saturday, there’d be a line. Unless you hang up spare ones first.'}`,
          (n) => columns(`Running:${12 - n}|Being swapped:${n}|Rounds:${Math.ceil(12 / n)}`),
        ),
      ),
    ],
    [
      page(
        'Old and new on the same cable',
        `For a few minutes, both versions are in use, and the guests don’t stay with one of them. Ada buys a ticket, and version 2 answers. A second later, Ada opens it, and that request ends up with version 1. If version 2 has invented a new kind of ticket, version 1 doesn’t know what that is.

So there’s a rule for everything that they share, for tables, messages and links: the new version has to understand what the old one writes, and the other way around. A new thing is first understood everywhere, and only in the next release does somebody begin to write it.`,
        links(
          'Ada buys a ticket|Ada opens the ticket',
          'version 2: here’s your QR ticket|version 1: QR? Never heard of it',
          '0>0|1>1',
          'What Ada does|Who answers',
          [1],
        ),
      ),
      page(
        'Do the doors open?',
        `How does the cable know when to go on with the next cabin? It knocks. A new cabin only gets guests after it has answered. This is called a readiness check, and it’s one small page, for example \`/ready\`.`,
        walk(
          'It has started=The program is running, but it’s still loading the map. If it got guests now, they’d see an error.|It answers=The page \`/ready\` says yes, so the database is reachable and the map is there. Now it gets guests.|The old one goes=Not a second earlier. The old cabin finishes its last ride before it’s taken off.|It never answers=Then the swap stops right here. One cabin is new and empty, eleven are old and work. That’s the whole damage.',
          (i) =>
            fleet(
              [
                'Cable:v2~ v1 v1 v1:v2 is loading',
                'Cable:v2 v1 v1 v1:v2 is ready',
                'Cable:v2 v2~ v1 v1:the next one',
                'Cable:v2! v1 v1 v1:stopped',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Sent isn’t the same as arrived',
        `Many recipes end with the command that starts the swap. It returns at once, and the light turns green. But at that moment, not a single cabin has been replaced. So let the robot wait, look, and turn red if it doesn’t work out.

How expensive this can get was shown on August 1, 2012. At Knight Capital, a trading firm, new code was copied to eight servers, but one was forgotten. Nobody checked. On that one, very old code woke up and bought and sold shares for 45 minutes. It cost the firm more than 460 million dollars.`,
        fleet(
          'Servers:v2 v2 v2 v2 v2 v2 v2 v1!:one of eight',
          'Seven of eight were right. Nobody had compared them',
        ),
      ),
    ],
  ),
  1967: lesson(
    [
      page(
        'A second cable next to it',
        `Swapping cabins one by one has a weak spot. If you notice in the middle of it that version 2 is bad, you have to swap all of them back, one by one.

With two complete cables, it’s easier. The guests ride the blue one. In the meantime, you build up the green one, with the new version and all twelve cabins, and test it in peace. Then you pull a lever, and everybody rides green. This is called a [[blue-green deployment]].`,
        fleet(
          'Blue:v1 v1 v1 v1:all the guests|Green:v2 v2 v2 v2:nobody yet',
          'The green cable is finished and waits for the lever',
        ),
      ),
      page(
        'From blue to green and back',
        `It’s only a few steps, and at each of them, you can stop. The lever is usually a [[load balancer]]: the one spot where all requests come by.`,
        walk(
          'Build it up=The green cable is there, with version 2. The guests don’t notice it.|Test ride=The robot opens the green page under an address of its own and buys a ticket.|Pull the lever=From now on, all new requests go to green. Whoever is still in a blue cabin finishes the ride.|Wait=Blue stays up, empty and running, for an hour or a day. If anything’s wrong: lever back.|Tidy up=Now blue can go. Next time, it’ll be the one with the new version.',
          (i) =>
            fleet(
              [
                'Blue:v1 v1 v1:all the guests|Green:v2~ v2~ v2~:being built',
                'Blue:v1 v1 v1:all the guests|Green:v2 v2 v2:the robot tests',
                'Blue:v1 v1 v1:the last ones|Green:v2 v2 v2:all new guests',
                'Blue:v1 v1 v1:ready to help|Green:v2 v2 v2:all the guests',
                'Blue:- - -:free|Green:v2 v2 v2:all the guests',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The best part is the way back',
        `If version 2 turns out to be sick, you pull the lever again. No build, no pipeline, no swap: version 1 is still running, warm and complete. The guests have had trouble for one or two minutes.

You pay for it. For as long as both cables hang there, you have twice as many machines. If you rent them by the hour, that’s often only a few euros per release. If you’ve bought them, it’s a second mountain railway that mostly stands around.`,
        shifts(
          'Blue:0-9 the guests;9-12? waits|Green:4-7~ build and test;7-9? waits;9-14* the guests',
          'h',
          '9 lever',
          'For a few hours, you pay for both',
        ),
      ),
      page(
        'What about those who are in the middle of it?',
        `Bo has put three tickets into the cart. Then somebody pulls the lever. Where’s Bo’s cart now? It depends on where the app keeps such things.`,
        flip(
          'In the cabin itself=The cart was in the memory of a blue server. The green one doesn’t know Bo. The cart is empty, and Bo is annoyed.',
          'In a shared store=The cart is in a database that both cables use. Bo doesn’t even notice that something has changed.',
          jobs('Bo+|blue!:3 tickets<Bo|green-:0 tickets<Bo'),
          jobs('Bo+|blue+<Bo|green+<Bo|store+:3 tickets<blue,green'),
        ),
      ),
    ],
    [
      page(
        'All or nothing',
        `The lever has a downside: it’s for everybody. If the mistake only shows up under full load, then the test ride doesn’t find it, and all two thousand guests do. In the next lesson, you’ll begin with a few of them.

And one thing doesn’t exist twice: the database. Both cables use the same one, so both versions have to get along with its tables. That one gets a lesson of its own.`,
        table(
          'Question,One cabin at a time,Two cables/Who sees a mistake first?,a few guests,all of them/How long is the way back?,minutes: swap again,seconds: lever/What does it cost?,nearly nothing,twice the machines for a while/Two versions at once?,yes,only during the lever',
        ),
      ),
    ],
  ),
  1968: lesson(
    [
      page(
        'The bird in the mine',
        `Miners used to take a canary underground. It’s small and breathes quickly, so it noticed bad air before the people did. A [[canary release]] works the same way, only that nobody gets hurt: a small part of the guests gets the new version first, and you watch closely.

If it goes well, more follow. If not, it was 40 people and not two thousand. The question is just: when do you know that it goes well?`,
        waffle('Old cabins:95|The new one:5'),
      ),
      page(
        'Nothing has happened. So?',
        `Let’s say that the new version goes wrong for one guest in a hundred. You let a few of them ride and look at whether anything happens at all.`,
        dial(
          'Guests',
          '2|20|*100|300|1000',
          (n) => {
            const p = Math.round((1 - 0.99 ** n) * 100)
            return `After {} guests, you’ve seen at least one problem in **${p} of 100** cases. ${p < 5 ? 'Two happy guests say nothing at all.' : p < 30 ? 'Mostly it looks fine, and it isn’t.' : p < 80 ? 'Better, but in one of three cases, you’d still be wrong.' : 'If it’s still quiet now, that means something.'}`
          },
          (n) => {
            const p = Math.round((1 - 0.99 ** n) * 100)
            return waffle(`You notice it:${p}|It looks fine:${100 - p}`)
          },
        ),
      ),
    ],
    [
      page(
        'Compare with whom?',
        `Eight guests in the new cabin had trouble this morning. Is that a lot? Yesterday, it was three. But yesterday, it wasn’t snowing, and fewer people were here.

So don’t compare with yesterday. Compare with the others: the guests who ride in the old cabins at the same time, in the same weather. And compare shares, not numbers, since the new cabin has far fewer guests. If both groups were picked by chance, the version is the only difference between them.`,
        table(
          'Between 9 and 10,Old cabins,New cabin/Guests,1900,100/Trouble with the ticket,10,4!!/Of 1000 guests,5,40!!',
        ),
      ),
      page(
        'Step by step to a hundred',
        `Nobody jumps from 5 to 100 percent. After each step, there’s a break. Only if the numbers are good does it go on.`,
        walk(
          '1 percent=Finds what goes wrong for nearly everybody: it doesn’t start, no ticket works. A few minutes are enough.|10 percent=Finds mistakes that hit one guest in a hundred. Give it half an hour.|50 percent=Now the machines feel it. Is it slower under load? Does the memory fill up?|100 percent=And still keep an eye on it. Some things only happen at midnight, or on the first day of the month.',
          (i) =>
            waffle(
              [
                'Version 1:99|Version 2:1',
                'Version 1:90|Version 2:10',
                'Version 1:50|Version 2:50',
                'Version 1:0|Version 2:100',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Who counts, and who pulls the brake?',
        `A person who stares at a chart sees what they hope for. So write down beforehand what you count and where the limit is: errors, how long a page takes, and how many tickets are sold. The last one is the most honest. A page can be quick, without any error, and still have no “Buy” button.

Then let the robot count. And don’t leave out this step for “only a setting”. In July 2019 and in July 2024, a small file went to everybody at once. The first one took down a large part of the web for 27 minutes, the second one more than eight million Windows computers.`,
        cheat(
          'The first cabin',
          'Who: Picked by chance, a few percent|Against whom: The others, at the same time|Count: Errors, waiting time, sold tickets|Limit: Written down before the ride|How long: Until there are enough guests, not until it feels right|Brake: The robot pulls it',
        ),
      ),
    ],
  ),
  1969: lesson(
    [
      page(
        'An if with a remote control',
        `So far, a new feature needed a new cabin. There’s another way. Both the old and the new snow report are in the code, and between them, there’s an \`if\`. Which one the guests see is a setting that you can change while everything is running.

That’s a [[feature flag]]. Switching something on is a click now, and switching it off, too. And half-finished things can go into the main line every day without anybody seeing them. That’s how small cabins become possible at all.`,
        code(
          'if is_on("new snow report", guest):\n    show_new_report()\nelse:\n    show_old_report()',
          [0],
          'Both are in the cabin. A switch decides',
        ),
      ),
      page(
        'Not all switches are the same',
        `They look alike in the code, but each kind is there for another reason and lives for a different time. Tap one to see how long.`,
        parts(
          'grid',
          'For the launch=Hides something until it’s finished. After that, it goes. It lives for a few weeks.|For an experiment=Half of the guests get a green button, the others a blue one. It lives until you know which one is better.|For an emergency=Turns off the live camera if the servers are at their limit. It may stay for years, and somebody should try it out now and then.|For certain guests=Whoever has a season pass gets the fast lane. That’s a rule of the business and not a temporary switch.',
        ),
      ),
    ],
    [
      page(
        'Ten percent, but always the same ones',
        `“On for ten percent” is easy to say. If the app rolls dice at each visit, Ada sees the new page, then the old one, then the new one again. That’s worse than either of them.

So the app calculates. From the name of the guest and the name of the feature, a function makes a number between 0 and 99. It looks random, but for the same names, it’s always the same. If it’s below 10, the switch is on. Want 20 percent? Then the limit moves, and everybody who had it keeps it.`,
        strip('Fay 3|Ada 8|Gus 17|Bo 42|Eli 66|Cleo 91', [0, 1], 'on|on|off|off|off|off'),
      ),
      page(
        'Move the limit',
        `Here are ten guests with the numbers that belong to their names. The switch is on for everybody whose number is below the limit, so move it and see who joins.`,
        dial(
          'Limit',
          '10|*20|50|100',
          (n) => {
            const on = [3, 8, 17, 28, 36, 42, 55, 66, 79, 91].filter((x) => x < n).length
            return `With a limit of {}, **${on} of 10** have the new snow report. ${n === 10 ? 'Fay and Ada try it out.' : n === 20 ? 'Gus has joined them. Fay and Ada don’t notice anything.' : n === 50 ? 'Half of the way. If something’s wrong, one click takes it back to zero.' : 'Everybody has it. Now the switch can be taken out of the code.'}`
          },
          (n) =>
            strip(
              'Fay 3|Ada 8|Gus 17|Hana 28|Ivo 36|Bo 42|Dina 55|Eli 66|Kim 79|Cleo 91',
              [3, 8, 17, 28, 36, 42, 55, 66, 79, 91].flatMap((x, i) => (x < n ? [i] : [])),
            ),
        ),
      ),
    ],
    [
      page(
        'Switches that nobody dares to touch',
        `Each switch doubles the number of possible apps. With ten of them, there are 1,024 combinations, and nobody has tested all of those.

And they get old. Remember Knight Capital and the server that had been forgotten? The new code used a switch again that had once turned on something completely different. On seven servers, it meant the new thing. On the eighth one, it woke up code that hadn’t been used for years.

So a switch gets a date when it’s born. When all the guests have the new version, the \`if\` goes, and the old code with it. And a used name is never used again.`,
        cheat(
          'A good switch',
          'Name: Says what it does, and it’s never used twice|Owner: Somebody who still works here|Date: When it has to go|Default: If the switch can’t be read, the old thing is shown|Test: Both sides, and the combination that comes next|End: Take out the if and the old code',
        ),
      ),
    ],
  ),
  1970: lesson(
    [
      page(
        'Yesterday’s code, today’s data',
        `Code is easy to turn back. The cabin of yesterday is on the shelf, and one minute later, it’s in use again. With the database, it’s different. Since the release, 300 guests have bought tickets, and all of them are in the new shape.

If you put back yesterday’s copy, those 300 tickets are gone. If you leave the table as it is, the old code may not understand it. So changes to a table, called [[migrations|migration]], need more care than anything else in this course.`,
        shifts(
          'Code:0-4 v1;4-7! v2;7-10 v1|Table:0-4 old shape;4-7? new shape;7-10? new shape',
          'h',
          '7 back?',
          'The code goes back. The table stays where it is',
        ),
      ),
      page(
        'A new name in five small steps',
        `The column \`name\` should be called \`full_name\`. In one step, that would be a single line, and a bad evening. In five steps, spread over several releases, nobody notices it. It’s called [[expand and contract]].`,
        walk(
          'Add=The new column is there, and it’s empty. Nobody uses it, so nothing can break.|Write both=New code writes each name into both columns. It still reads the old one.|Copy=A small program fills in the older rows, a few hundred at a time, so that the table stays usable.|Read the new one=Now the code reads \`full_name\`. It still writes both, and that’s what keeps the way back open.|Take away=Some releases later, nobody needs \`name\` anymore. First stop writing it, then drop it.',
          (i) =>
            table(
              [
                'name,full_name/Ada Berg,/Bo Lind,',
                'name,full_name/Ada Berg,/Bo Lind,/Cleo Vos,Cleo Vos',
                'name,full_name/Ada Berg,Ada Berg!!/Bo Lind,Bo Lind!!/Cleo Vos,Cleo Vos',
                'name,full_name/Ada Berg,Ada Berg/Bo Lind,Bo Lind/Dina Orr,Dina Orr',
                'full_name/Ada Berg/Bo Lind/Cleo Vos/Dina Orr',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The table goes first',
        `While cabins are being swapped, old and new code use the same table. So after each step, the table has to work for two versions: the one that’s up there and the one that’s on its way.

From this follows a simple order. If you add something, the table goes first and the code second. If you take something away, it’s the other way around: first no code uses it anymore, and only then does it leave the table. And never both in one ride, because then you can’t take one of them back without the other.`,
        ride(
          'Valley:in this order|Summit:one after the other',
          '0.16 coral drop the old one|0.4 blue code reads new|0.64 blue code writes both|0.87 sun new column',
          'Four rides, and after each of them, everything works',
        ),
      ),
      page(
        'Which of these is dangerous?',
        `Not every change to a table needs five steps. The question is always the same: what does the code that’s still riding say about it?`,
        choose(
          'Add a column|Make a column required|Rename a column|Drop a column',
          [
            '{}: **harmless**. Old code doesn’t ask for it and doesn’t notice it. Just don’t make it required right away.',
            '{}: **careful**. Old code doesn’t fill it in, and from that second on, it can’t save anything.',
            '{}: **dangerous**. It’s adding and dropping in the same second. Old code asks for a name that doesn’t exist anymore.',
            '{}: **final**. Even if no code needs it, the data is gone. Wait for some releases, and make a copy first.',
          ],
          (i) =>
            table(
              [
                'Version on the cable,Works?/version 1,yes/version 2,yes',
                'Version on the cable,Works?/version 1,can’t save!!/version 2,yes',
                'Version on the cable,Works?/version 1,no!!/version 2,yes',
                'Version on the cable,Works?/version 1,no!!/version 2,only if it’s unused',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'In the pipeline, like everything else',
        `Nobody should type such changes by hand at the summit. Each one is a small numbered file in the repository, and the robot runs them in order, each exactly once. A table in the database remembers which ones are done.

Two things are worth a test beforehand. How long does it take? On the practice table with 50 rows, everything is quick. With 20 million rows, some commands lock the table for minutes, and all guests wait. And does the previous version still work afterward? A robot can check this: old code, new table, all tests.`,
        jobs(
          'build+|old tests+:new table<build|migrate~:0042.sql<old tests|swap?<migrate',
          'First the table, and the old code has to pass, too',
        ),
      ),
    ],
  ),
  1971: lesson(
    [
      page(
        'First the guests, then the riddle',
        `The bell rings. Since the last release, no ticket works. In everybody’s head, the same thing happens: what could it be? Somebody opens the code, somebody the log, and a third person already has a theory.

In the meantime, 800 people stand at the turnstile. They don’t care about the reason. So there’s one question that comes before all the others: can we go back? This is called a [[rollback]]. The opposite, a quick repair that rides up as a new version, is a [[roll forward]].`,
        branch(
          'Trouble after a release{can we go back?~Go back{now~Look for the reason};we can’t~Switch it off{no switch~Repair, small}}',
        ),
      ),
      page(
        'Which one is quicker?',
        `Going back means: notice it, decide, put up yesterday’s cabin. Repairing means: notice it, understand it, change it, test it, and ride up.`,
        race(
          'Go back:6|Repair it:65',
          'min',
          'And the 65 minutes are a guess. You only know how long it takes to find a mistake after you’ve found it.',
        ),
      ),
    ],
    [
      page(
        'What has changed?',
        `Things rarely break by themselves. At Google, about 70 percent of all outages came from a change that somebody had made to a running system. So the best first question isn’t “what’s broken?”, but “what’s new?”.

For that, you need a list: which version came up when, which setting was changed, which switch was turned. If the bell rings at 14:07 and something went up at 14:05, you don’t need a theory. You go back, and if it gets better, you know where to look.`,
        waffle('After a change:70|For another reason:30'),
      ),
      page(
        'When there’s no way back',
        `Some things can’t be undone, no matter how good your button is. It’s worth knowing them beforehand, because they need another plan.`,
        parts(
          'grid',
          'A dropped column=The old code asks for it and crashes. That’s why it only goes some releases later.|Ten thousand mails=They’re out. All you can do is write another one. So send the first hundred, and wait.|An app on the phone=Your guests decide when they update. The old version stays out there for months. A switch that you can turn from afar is all you have.|A promise to others=Another company uses your new address since this morning. If you go back, you break their app.',
        ),
      ),
    ],
    [
      page(
        'The way down is a road, not an exit',
        `A way back that’s never used doesn’t work when you need it. The recipe is old, somebody’s rights are missing, and the package has been deleted.

So use the same recipe for both directions: “bring version X up”. Then it’s tried out every day. Keep the last ten packages. Everybody on duty may press the button, without asking anybody. And practice it now and then on a quiet Tuesday. Going back isn’t a defeat. Afterward, you have all the time in the world to look for the mistake.`,
        cheat(
          'A bad release',
          '1. Look: Is it since the last change?|2. Go back: Without a discussion, whoever sees it first|3. Check: Is it better? Then tell everybody|4. Understand: Now, in peace, with the log|5. Repair: A small change, with a test that would have caught it|6. Note: What would have shown it sooner?',
        ),
      ),
    ],
  ),
  1972: lesson(
    [
      page(
        'Ten to four',
        `Friday afternoon. The new ticket page is ready, and Jonna’s finger is above the button. Wim comes in and says: “Not on a Friday.” In many teams, that’s a law.

It has a good reason. If something goes wrong at five, somebody will sit here until nine. But listen to what the rule really says: we don’t trust our releases, and we don’t trust our way back. That’s just as true on a Tuesday. On a Friday, it only hurts more.`,
        talk(
          'Wim: Not on a Friday.|Jonna: What are you afraid of?|Wim: That it breaks, and nobody’s here.|Jonna: And if it came back down by itself?',
        ),
      ),
      page(
        'What does the rule do?',
        `Forbidding Fridays looks like the careful choice, and nobody ever got into trouble for it. But the changes don’t disappear. They wait.`,
        flip(
          'No rides on Fridays=On Monday, everything from Friday and Monday goes up together. That’s three times as much at once, and if it breaks, there are three times as many suspects.',
          'A ride every day=Each one is small, and each one has a way back. If your tests and your first cabin are good, a Friday is a day like any other.',
          columns('Mon:6|Tue:2|Wed:2|Thu:2|Fri:0', 'changes'),
          columns('Mon:2|Tue:2|Wed:2|Thu:2|Fri:2', 'changes'),
        ),
      ),
    ],
    [
      page(
        'Who may, when, and from where?',
        `Some rules are still a good idea, and the robot can keep them better than a note on the wall. On GitHub, they belong to an [[environment]], and your recipe only has to name it.

You can say that only the main line may go to the summit. That somebody has to press OK first. That it waits for ten minutes, in case somebody shouts “stop!”. And the key for the summit is handed out only to jobs that have passed all of this. In the emergency, there’s still the side door with a bell, from unit 3.`,
        code(
          'jobs:\n  summit:\n    environment: production\n    concurrency: summit\n    runs-on: ubuntu-latest\n    steps:\n      - run: ./up.sh ${{ github.sha }}',
          [2, 3],
          'One word brings all the rules along. The next line: only one ride at a time',
        ),
      ),
      page(
        'Not everything rides the same way',
        `How careful do you have to be? It depends on what’s on board. Tap the first word to change it.`,
        choose(
          'A typo|A new ticket page|A new way to pay|A column that goes',
          [
            '{}: one cabin at a time, and off you go. The tests are enough, **even at ten to four**.',
            '{}: behind a switch, for the team first, then for 10 percent. If it annoys people, one click.',
            '{}: in the dark for a week, then the first cabin with a few guests, and the robot counts. **On a morning**, when everybody’s here.',
            '{}: only if no version has used it for some releases, with a copy first. There’s no way back, so take your time.',
          ],
          (i) =>
            jobs(
              [
                'tests+|summit+<tests',
                'tests+|team+<tests|10%~<team|all?<10%',
                'tests+|in the dark+<tests|5%~<in the dark|all?<5%',
                'unused?+|copy+<unused?|drop!<copy',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Your toolbox for the way up',
        `You now know six ways to bring something new to people, and most teams mix them. A cabin rides up with closed doors, one after the other, a few guests get in first, a robot counts, and a switch is in reach. Then there’s hardly anything left that could ruin a weekend.

So how do you know whether all of this helps? Whether your mountain is really getting better, or only busier? In the last unit, you’ll look down from the summit, and you’ll need surprisingly few numbers for it.`,
        table(
          'Way,Good for,The way back/closed doors,finding rare cases,nobody notices/one at a time,every day,swap again: minutes/two cables,big jumps,lever: seconds/first cabin,mistakes under real use,only a few guests/switch,features and experiments,one click/expand and contract,tables,open until the last step',
        ),
      ),
    ],
  ),
}
