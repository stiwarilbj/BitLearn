import { n0, nice, per, type Case, type Dial } from '../interview/model.ts'
import {
  cheat,
  chips,
  code,
  columns,
  lanes,
  lines,
  logs,
  racks,
  ring,
  shifts,
  sim,
  table,
  venn,
  wire,
} from '../read/model.ts'

const dial = (name: string, min: number, max: number, step: number, start: number): Dial => ({
  name,
  min,
  max,
  step,
  start,
})
const round = (x: number) => (x < 10 ? x.toFixed(1).replace('.0', '') : n0(x))
// Bytes as people say them, from gigabytes
const size = (gb: number) =>
  gb < 1 ? n0(gb * 1000) + ' MB' : gb < 1000 ? round(gb) + ' GB' : round(gb / 1000) + ' TB'
const time = (s: number) =>
  s < 1
    ? n0(s * 1000) + ' ms'
    : s < 90
      ? round(s) + ' s'
      : s < 5400
        ? round(s / 60) + ' min'
        : round(s / 3600) + ' h'
// How likely it is that at least k of n buildings are there
const pick = (n: number, k: number): number => (k === 0 ? 1 : (pick(n, k - 1) * (n - k + 1)) / k)
const enough = (n: number, k: number, up: number) => {
  let sum = 0
  for (let i = k; i <= n; i++) sum += pick(n, i) * up ** i * (1 - up) ** (n - i)
  return Math.min(1, sum)
}

// Fourteen interviews of 45 minutes, one for each unit. Every step adds parts to the plan and a new sketch.
const all: Case[] = [
  {
    title: 'Did the door open?',
    brief:
      'We rent out 30,000 vacation apartments. There’s no key anymore, only our app and a lock with a small radio in it. At 11 pm, a family’s standing at the door in the rain, and the app says, “Something went wrong. Please try again.” They tried again eight times. The door had opened the first time. It was only stuck a bit. What can we do better?',
    aim: 'Do you know what a missing answer means, and what it doesn’t mean?',
    asks: [
      [
        'What does the app do when you press “Open”?',
        'It asks our server, the server asks the lock, and the lock answers. If there’s no answer after five seconds, the app says that it didn’t work.',
        'There’s the mistake. After five seconds, nobody knows whether it worked. The app claims something it can’t know.',
      ],
      [
        'What happens if the lock gets “Open” twice?',
        'It opens for ten seconds, each time from the beginning. For the front door, that’s fine. For the garage, the same button closes it again.',
        'Opening twice is harmless. The garage isn’t. So I need a number for each press of the button.',
      ],
      [
        'What if there’s no internet in the apartment?',
        'Then the lock’s offline. That happens in about 40 apartments a day.',
        'Then there has to be a way in without our server. A family in the rain can’t wait for a router.',
      ],
      [
        'Who else opens the doors?',
        'Cleaning, janitors, sometimes the fire department. And we have to be able to say who was in there.',
        'So the lock keeps its own diary and sends it when it can.',
      ],
    ],
    dials: [
      dial('Locks', 1000, 200000, 1000, 30000),
      dial('Commands per lock and day', 1, 30, 1, 6),
      dial('Without an answer, in percent', 0.1, 10, 0.1, 1),
      dial('Seconds until an app asks again', 1, 60, 1, 5),
    ],
    math: ([locks, per, lost, wait]) => [
      ['Commands per second, on average', round((locks * per) / 86400)],
      ['Without an answer, per day', n0((locks * per * lost) / 100)],
      ['Of these, about half did open', n0((locks * per * lost) / 200)],
      ['Questions per second after an outage', n0(locks / wait)],
    ],
    say: ([locks, per, lost, wait]) =>
      locks / wait > 10000
        ? `If our server’s gone for a minute, ${n0(locks)} locks ask again every ${wait} seconds. That’s ${n0(locks / wait)} questions a second, and it’d go down again right away. So they have to wait longer each time, and not all for the same time.`
        : `About ${n0((locks * per * lost) / 100)} commands a day get no answer, and in roughly half of these cases, the door’s open anyway. So “no answer” isn’t a rare special case. It happens every ${time(8640000 / (locks * per * lost))}, and the app needs a sentence for it.`,
    plan: wire(
      'App:0:0|Server:1:0|Lock:2:0|Lock’s diary:3:0|Commands:1:1|Code for the keypad:2:1|Who was there?:3:1',
      '0>1 open, number 88|1>2 open, number 88|2>3 what I did|1>4 what do we know?|5>2 works without us|3>6 as soon as it can',
      [1, 2],
    ),
    steps: [
      [
        'Three answers and not two',
        'The app gets a third sentence: “I don’t know yet. I’m asking the lock.” Then it doesn’t send a new command, it asks what became of number 88. Each press of the button gets its own number, on the phone, before anything’s sent.',
        3,
        2,
      ],
      [
        'The lock remembers',
        'The lock keeps the last hundred numbers with the result. If 88 comes a second time, it doesn’t move anything, it just says, “Did that at 23:04.” So the garage door doesn’t close again, and we may repeat a question as often as we like.',
        5,
        4,
      ],
      [
        'A way in without us',
        'Each booking comes with a code of six digits for the keypad. The lock can check it by itself, because it depends on a secret in the lock and on the date. It’s in the confirmation email from the beginning. So even if our server, the router, and the phone are all gone, the family gets in.',
        6,
        5,
      ],
      [
        'And afterward, the truth',
        'The lock sends its diary when it has a connection. Only then does our list say for sure who was there and when. Until then, there’s “probably” next to it. For the fire department, that’s an important difference.',
        7,
        6,
      ],
    ],
    looks: [
      lanes('App|Server|Lock', '0>1 open, 88|1>2 open, 88|2 opens|2>1x yes|1>0 don’t know yet'),
      table('Number,Comes,The lock/88,23:04,opens/88 again,23:05,did that at 23:04!!/89,23:09,opens'),
      table(
        'Broken,Still gets in?/Our server,yes with the code/The router,yes with the code/The phone,yes with the code/The battery,no!!',
      ),
      logs('Lock 12:86 87 88 89+ 90+:3 we know up to here', 'The diary in the lock is the truth'),
    ],
    twists: [
      {
        name: 'Everybody at once',
        ask: 'Our server was gone for four minutes. When it came back, it went down again right away. Five times in a row.',
        weak: 'We need a second server.',
        strong:
          'With the same behavior, that one would go down, too. 30,000 locks and all the open apps were waiting, and they all asked in the same second. So each one waits a bit longer after each try: 1, 2, 4, 8 seconds, up to a minute, and always a random time *up to* that. And the server says no quickly once it has too much to do. A quick no costs almost nothing, and a slow yes that nobody’s waiting for anymore costs a lot.',
        at: [1, 2],
        look: lines(
          'At the same time:30 2 30 2 30 2 30|By chance:8 7 6 4 3 2 1',
          'Seconds',
          'Thousand questions',
        ),
      },
      {
        name: 'It says open, and it isn’t',
        ask: 'The lock reports “open”, but the bolt is jammed. The app shows a green check mark, and the family’s still outside.',
        weak: 'That’s a problem with the hardware.',
        strong:
          'It’s one more missing answer, only one step further back. The motor reports that it’s turned, and nobody’s looked at the door. If there’s a sensor in the frame, I’d only show green when the door’s really been opened. If there isn’t one, the app honestly says, “The lock has turned. Is the door stuck? Pull a bit.” The one who knows best is the person in front of it, so I’d give them a button for that.',
        at: [0, 2],
        look: table(
          'Who says so,What it knows/Server,I sent it/Lock,the motor turned/Sensor,the door is open!!',
        ),
      },
      {
        name: 'The guest from last week',
        ask: 'Last week’s guest stands in the living room. The booking had ended, but the lock hadn’t heard about it.',
        weak: 'Then we have to tell the lock faster.',
        strong:
          'If it’s offline, I can’t tell it anything. So permission has to end by itself: a code is only good until Saturday, 11 am, and the lock knows the date. If somebody cancels early, there’s a gap until the lock’s heard about it, and I’d show that in the list: “Lock 12 doesn’t know yet.” Then somebody can go there. You can’t promise that a message arrives, but you can promise that a permission runs out.',
        at: [2, 5],
        look: shifts(
          'Code for last week:0-7 good;7-14! refused|Code for this week:7-14 good',
          '',
          '7 Saturday',
          'Days. Nobody has to tell the lock',
        ),
      },
    ],
    more: [
      [
        'Why not simply wait longer than five seconds?',
        'Then I’d know a bit more often, and people would be standing in the rain for longer. No matter how long I wait, some answers never come. So I need a plan for that case anyway.',
      ],
      [
        'How would you test this?',
        'I’d throw away every tenth answer on purpose, for a week, with our own office doors. If nobody complains, it’s good.',
      ],
      [
        'What does “exactly once” mean here?',
        'The command may arrive several times, and its effect happens once. The network can’t do that alone. It takes the number and the lock’s memory.',
      ],
    ],
    sheet: cheat(
      'No answer isn’t a no',
      'After five seconds: “I don’t know yet”, and ask about it|Each press: Has its own number|The lock: Remembers the last hundred|Without us: A code that it can check alone|After an outage: Wait longer each time, by chance|Permission: Runs out by itself',
    ),
    model: sim(
      'storm',
      { clients: 1000, able: 100, wait: 'double' },
      'The server’s back, and *1,000 locks* are asking at once. Get an answer to everyone within *60 seconds* and with fewer than *3,000 calls*.',
      'finished<=60 calls<=3000',
    ),
  },
  {
    title: 'It was over before it began',
    brief:
      'Three weeks ago, the power went out in half the country. We have the logs of 14 control systems, 40 million lines. The commission wants to know what came first. But according to our logs, a power line in the north was switched off 1.2 seconds *before* the storm hit it. And two of the systems think it’s 1970. Can you put that in order?',
    aim: 'Do you know what a clock can prove, and what it can’t?',
    asks: [
      [
        'How are the clocks set?',
        'Differently. Nine of them ask a time server, three were set by hand last spring, and two have no battery.',
        'Then there are three groups. For the first, I can say by how much they’re off. For the others, only messages help.',
      ],
      [
        'Do the systems talk to each other?',
        'Yes, all the time. They send measurements and commands. Each message has a number.',
        'Wonderful! A message can’t arrive before it’s been sent. That gives me fixed points between two logs, without any clock.',
      ],
      [
        'How exact does it have to be?',
        'The protection reacts in 80 milliseconds. So we’d like to know it to about ten.',
        'A normal time server over the internet manages between 5 and 50. For what’s passed, I’ll have to live with that. For the future, we can do better.',
      ],
      [
        'What will the commission do with it?',
        'In the end, it’s about who was at fault. So about a lot of money.',
        'Then “we don’t know” has to be allowed as an answer. I’d rather show a gap than a wrong order.',
      ],
    ],
    dials: [
      dial('Systems', 2, 60, 1, 14),
      dial('Events per second, all together', 1, 2000, 1, 50),
      dial('The clocks are off by up to, in ms', 1, 2000, 1, 1200),
      dial('Messages per second between them', 1, 500, 1, 20),
    ],
    math: ([n, events, off, msgs]) => [
      ['Time between two events', time(1 / events)],
      ['Events that a clock can’t sort around each one', n0((2 * off * events) / 1000)],
      ['Numbers in a vector clock', n0(n)],
      ['Extra bytes per hour for that', size((msgs * n * 8 * 3600) / 1e9)],
    ],
    say: ([n, events, off]) => {
      const mixed = (2 * off * events) / 1000
      return mixed < 1
        ? `If the clocks are only off by ${n0(off)} ms, the order by time is almost always right. That’s worth a few hundred dollars for a good clock in each station.`
        : n > 40
          ? `A list with ${n} numbers in every message is getting long. I’d use a hybrid clock for that: the time and one counter. It says less, but it’s always the same size.`
          : `Around each event, there are about ${n0(mixed)} others that might’ve come before or after it. So I won’t sort by time. I’d use the messages first, and the clock only where it’s clearly enough.`
    },
    plan: wire(
      'Logs of 14 systems:0:0|Pairs of messages:1:0|How far off?:2:0|One order with gaps:3:0|Commission:3:1|From now on, two clocks:1:1|Exact time, in each house:0:1',
      '0>1 sent and received|1>2 it can’t be earlier|2>3 what’s certain|3>4 with question marks|6>5 to a millisecond|5>1 next time, it’s easy',
      [1, 3],
    ),
    steps: [
      [
        'First, what’s certain',
        'Within one system, the order of the lines is right, whatever its clock says. Between two systems, I look for messages: “sent” in one log and “received” in the other. Sent always comes first. In 40 million lines, there are hundreds of thousands of such pairs.',
        2,
        1,
      ],
      [
        'Then measure the clocks',
        'Those pairs also tell me how far the clocks are off. If a message seems to arrive 1.2 seconds before it was sent, its clock is at least 1.2 seconds slow. With messages in both directions, I can narrow it down to a few milliseconds. The two from 1970 are easy: they’re off by 56 years and otherwise fine.',
        3,
        2,
      ],
      [
        'An order with gaps',
        'Now I write down what came for sure before what. Where neither a message nor the corrected clock decides it, it says “at the same time, as far as we know”. The storm and the power line are connected by a chain of three messages. So it’s clear: the storm came first.',
        5,
        4,
      ],
      [
        'So it’s easier next time',
        'Every station gets a receiver for satellite time, that’s about a thousand dollars. And each message carries two things: the time, and a counter that never goes backward. Then an order comes with it for free, even if a clock stands still.',
        7,
        6,
      ],
    ],
    looks: [
      lanes(
        'North|Center',
        '0 storm hits the line|0>1 line’s down, 311|1 1.2 s too early?|1>0 switch off',
      ),
      columns('Center:1200|South:40|West:15', ' ms', 'How far off the clocks were'),
      table(
        'First,Then,Because/storm,line down,same log/line down,switched off,message 311/west,south,nobody knows!!',
      ),
      code('time   16:04:11.302\ncount  7\nfrom   north', [1], 'What each message carries from now on'),
    ],
    twists: [
      {
        name: 'A clock that jumps',
        ask: 'In the middle of the outage, one of the systems asked the time server and set its clock back by 900 milliseconds.',
        weak: 'We subtract 900 from all the lines.',
        strong:
          'Only from those before the jump, and first I have to find it. In the log, it looks like this: the lines go forward, but the time goes back once. There, I cut the log in two and measure both parts separately. For the future: never set a clock back. It should run a bit slower until it’s right again. And for measuring how long something takes, you don’t use the clock on the wall at all but a counter that only goes forward.',
        at: [0, 2],
        look: lines(
          'Clock on the wall:1 2 3 2.1 3.1 4.1|Counter:1 2 3 4 5 6',
          'Lines in the log',
          'Time',
        ),
      },
      {
        name: 'The other side’s expert',
        ask: 'The network operator’s expert says, “According to our clock, we were the last ones.” And that clock is exact to the microsecond.',
        weak: 'Then their clock must be right.',
        strong:
          'Their clock may be excellent. But “last” is a comparison, and for that, both clocks have to be right. Ours was off by 1.2 seconds that day. So I’d ask about messages: did anything go from us to them that they reacted to? If yes, that’s an order that no clock can change. If not, both of us have to write, “We can’t tell.” I’d say that openly, before somebody else does.',
        at: [3, 4],
        look: table(
          'Clock,Off by,Enough for “last”?/Theirs,a microsecond,no!!/Ours,1.2 s,no!!/A message,has no clock,yes',
        ),
      },
      {
        name: 'Same time, same number',
        ask: 'With your new clocks, two events in different places have exactly the same time. Which one was first?',
        weak: 'That practically never happens.',
        strong:
          'With 50 events a second, it does now and then. If there’s a message between them, the counter decides. If there isn’t, then neither could’ve caused the other, and for the commission, that’s the whole answer. Programs sometimes need an order anyway, so they don’t each choose their own. Then the name of the station decides. That’s fair enough, but it’s only a rule. It isn’t the truth, and it should say so.',
        at: [3, 5],
        look: table('Time,Count,Station/16:04:11.302,7,north/16:04:11.302,7,south!!'),
      },
    ],
    more: [
      [
        'What’s the difference between “at the same time” and “we don’t know”?',
        'For the commission, none. Two events are concurrent if neither could’ve known about the other. Whether one of them was three milliseconds earlier doesn’t matter to anybody then.',
      ],
      [
        'Would a vector clock have helped?',
        'Yes. Each message would carry a list with 14 numbers, and for any two events, I could say at once whether one came before the other. For 14 systems, that’s only 112 bytes.',
      ],
      [
        'How would you sort 40 million lines?',
        'It’s about 8 GB, so one laptop is enough. The order inside each log already exists, and I only need to merge 14 logs. It’s the pairs that take work.',
      ],
    ],
    sheet: cheat(
      'What came first?',
      'Always right: The order within one log|Always right: Sent comes before received|Clocks: Say by how much they may be off|No connection: “We can’t tell” is an answer|Never: Set a clock back|From now on: Time and a counter in each message',
    ),
    model: sim(
      'clocks',
      { kind: 'vector', start: 'A A B B B' },
      'Send a message from A to B, and then one back to A. Afterward, look at the lists. Which events were certainly earlier?',
      'sends>=2',
    ),
  },
  {
    title: 'I changed it, and it’s back',
    brief:
      'We’re a pharmacy that sends out medicine. People change their address in the app, and it says “Saved.” Then they look again, and the old one’s back. So they change it again. Last week, a package with insulin went to an apartment that somebody moved out of a year ago. The database people say everything’s fine. We have one leader and three followers.',
    aim: 'Can you find out what a reader saw, and choose the cheapest promise that helps?',
    asks: [
      [
        'Where does the app read from?',
        'From one of the three followers. The leader only does the writing, so it’s got some peace.',
        'And right after saving, the app asks a follower that hasn’t heard about it yet. That’s the ghost.',
      ],
      [
        'How far are the followers behind?',
        'Usually, two seconds. When the monthly report runs, it can be a few minutes.',
        'It isn’t a bug then, it’s how it was built. Only nobody told the app.',
      ],
      [
        'And the package with the insulin?',
        'The program that prints the labels also reads from a follower.',
        'That’s another matter. For the label, old is wrong. It has to read where the truth is.',
      ],
      [
        'What happens if the leader breaks?',
        'Then a person makes one of the followers the leader. That was in March.',
        'Whatever hadn’t arrived at that follower by then is gone. I’d like to know if anybody’s ever counted that.',
      ],
    ],
    dials: [
      dial('Changes per day', 1000, 1000000, 1000, 90000),
      dial('Followers are behind by, in seconds', 0.1, 60, 0.1, 2),
      dial('Seconds until people look again', 0.5, 30, 0.5, 3),
      dial('Reads per second', 100, 50000, 100, 4000),
    ],
    math: ([changes, lag, look, reads]) => [
      ['People who see their old address, per day', n0(changes * Math.exp(-look / lag))],
      ['Changes that are only on the leader', round((changes / 86400) * lag)],
      ['Extra reads for the leader, if it’s for a minute', round((changes / 86400) * 5) + '/s'],
      ['And if everybody always asked it', n0(reads) + '/s'],
    ],
    say: ([changes, lag, look, reads]) => {
      const old = changes * Math.exp(-look / lag)
      return old < 50
        ? `Hardly anybody notices it now, about ${n0(old)} a day. But the label program doesn’t care how quick people are. It reads whenever it likes, so that part still has to change.`
        : lag > 20
          ? `${round(lag)} seconds behind isn’t normal. Something’s blocking the followers, and I’d bet on the monthly report. It should get a copy of its own before we change any code.`
          : `About ${n0(old)} people a day see their old address. If they read from the leader for a minute after a change, that’s only ${round((changes / 86400) * 5)} more reads a second for it. I wouldn’t send all ${n0(reads)} there.`
    },
    plan: wire(
      'App:0:0|Door:1:0|Leader:2:0|Follower 1:3:0|Followers 2 and 3:3:1|Labels:2:1|Report’s copy:4:0',
      '0>1 with my last change|1>2 writes, and just after|2>3 waits for this one|2>4 when they can|2>5 the address, for sure|3>6 at night',
      [1, 2],
    ),
    steps: [
      [
        'You see your own changes',
        'With each “Saved”, the app gets a number: “You’re at 8,812.” It sends that along with the next question. The door looks for a follower that’s got at least this far. If there isn’t one, it asks the leader. So you always see your own change, and everybody else may see it two seconds later.',
        4,
        3,
      ],
      [
        'And never back in time',
        'The number helps with the second ghost, too. Without it, you’d see the new address from follower 1 and, one click later, the old one from follower 2. That’s even more confusing than just waiting. With the number, it only ever goes forward.',
        5,
        4,
      ],
      [
        'Labels ask the leader',
        'The label program doesn’t need speed, it needs the truth. It prints 60,000 labels a day, that’s less than one a second. So it asks the leader, right before printing. With insulin, I wouldn’t discuss it.',
        6,
        5,
      ],
      [
        'One follower has to know',
        'A change only counts as saved when the leader *and* follower 1 have it. That takes about a millisecond more. If the leader breaks, follower 1 takes over, and nothing that was confirmed is missing. The report moves to a copy of its own, so it doesn’t hold anybody up.',
        7,
        6,
      ],
    ],
    looks: [
      lanes(
        'App|Leader|Follower',
        '0>1 new address|1>0 saved, 8812|0>2 I’m at 8812|2 only has 8809|0>1 then you',
      ),
      logs(
        'Leader:s09 s10 s11 s12|Follower 1:s09 s10 s11 s12+|Follower 2:s09 s10+ s11+ s12+',
        'Three clicks, three different states',
      ),
      table(
        'Who’s asking?,May it be old?/App for browsing,a few seconds/The person who changed it,no!!/Label,no!!/Report,a day',
      ),
      columns('Without waiting:1|With follower 1:2', ' ms', 'Until it says “Saved”'),
    ],
    twists: [
      {
        name: 'Follower 1 is gone',
        ask: 'Your follower 1 has a broken network card. Now every “Saved” is waiting for it, and nobody can change anything.',
        weak: 'Then we wait for all of them, that’s safer.',
        strong:
          'That’d be even worse, because then any of the three could block everything. I’d wait for *any one* of the three. Whichever’s first counts, and one may always be missing. In return, when the leader breaks, I have to look at who’s got the most. The one with the highest number takes over. A program should decide that, at 4 am, and not somebody who’s just woken up.',
        at: [2, 3, 4],
        look: table('Follower,Has/1,8809/2,8812!!/3,8811'),
      },
      {
        name: 'Two leaders',
        ask: 'The old leader wasn’t dead at all. It was just unreachable for a while. Now it’s back and still accepts new addresses.',
        weak: 'We turn it off as soon as we notice.',
        strong:
          'By then, some people have saved something that nobody’s going to see. Each leader needs a number for its term, and that has to go up with each change. The followers don’t accept anything from a lower one. Then the old leader can’t get a single confirmation anymore, so it can’t say “Saved” either. That’s the nice side effect of waiting for a follower: a leader without followers is harmless.',
        at: [2, 3],
        look: lanes(
          'Old leader|Follower|New leader',
          '2>1 term 8, new street|0>1 term 7, old street|1>0 no, we’re at 8',
        ),
      },
      {
        name: 'We’re expanding to Australia',
        ask: 'We’re going to have customers in Australia. The leader’s in Ireland. Everything takes 280 milliseconds there.',
        weak: 'We put a second leader in Australia.',
        strong:
          'Then both could change the same address, and I’d have to sort that out. I’d start with a follower in Sydney. Browsing’s quick then. Only saving takes 280 milliseconds, and that happens once a year per person. I’d just show a small wheel. Your own changes work with the same number as before. Two leaders are worth it if people *write* a lot in both places, and nobody changes their address ten times a day.',
        at: [1, 2],
        look: columns('Browsing before:280|Browsing after:15|Saving:280', ' ms', 'In Australia'),
      },
    ],
    more: [
      [
        'Why not simply read everything from the leader?',
        'At 4,000 reads a second, that’d even work, for now. But then you’ve got three followers standing around, and one machine that everything depends on. The number in the app is about a day’s work.',
      ],
      [
        'What’s this promise called?',
        '“Read your own writes”, and the second one is “monotonic reads”. They’re much weaker than “everybody always sees the newest”, and much cheaper. For most apps, they’re exactly what people expect.',
      ],
      [
        'How would you have found it if nobody had told you?',
        'I’d write a small test person that changes its address once a minute, looks again right away, and counts how often the old one’s there.',
      ],
    ],
    sheet: cheat(
      'The address that comes back',
      'The ghost: Reading from a follower right after saving|The number: “I’m at 8,812”, sent along with each question|Two promises: See your own changes, and never go back|Labels: Always ask the leader|Saved: When any one follower has it, too|Old leader: Gets no confirmation anymore',
    ),
    model: sim(
      'quorum',
      { n: 3, w: 1, r: 1 },
      'Play the ghost: write once and read the *old* value. Then let the copies catch up and read *again*.',
      'old>=1 reads>=2 old<=1',
    ),
  },
  {
    title: 'One goal, three scoreboards',
    brief:
      'We do the results for a big handball tournament: 48 halls, three million people following along. Yesterday, the board in the hall said 24 to 23, the app said 23 to 23, and television said that the game was over. All at the same moment. The federation’s president called. “Can’t you just make it the same everywhere?”',
    aim: 'Can you say what “the same everywhere” would cost, and what people actually need?',
    asks: [
      [
        'Who decides what the score is?',
        'The table at the edge of the field. Two people with one device. They sometimes correct it, too.',
        'One place that writes. That makes a lot of things easy. In each game, there’s exactly one truth.',
      ],
      [
        'What really hurts?',
        'If the app shows the final score and then the game goes on. Or when the comments say “What a goal!” and there’s no goal.',
        'So the problem isn’t that it’s late, but that it goes backward or gets mixed up.',
      ],
      [
        'How late may the app be?',
        'Television is about six seconds behind anyway. Up to five would be fine.',
        'That’s a lot of time. With five seconds, I can do nearly everything with copies.',
      ],
      [
        'Is there anybody who isn’t allowed to be late?',
        'The betting companies. They pay for it. And the referee, for the decision at the end.',
        'Two readers with a different promise. I’ll give them another door.',
      ],
    ],
    dials: [
      dial('People following along, in millions', 0.1, 20, 0.1, 3),
      dial('An app asks every … seconds', 1, 60, 1, 5),
      dial('Copies of the results', 1, 200, 1, 40),
      dial('Changes per minute, in all halls', 10, 1000, 10, 150),
    ],
    math: ([people, every, copies, changes]) => [
      ['Questions per second', n0((people * 1e6) / every)],
      ['For each copy', n0((people * 1e6) / every / copies)],
      ['Changes per second', round(changes / 60)],
      ['Questions for one change', n0((people * 1e6 * 60) / every / changes)],
    ],
    say: ([people, every, copies]) => {
      const each = (people * 1e6) / every / copies
      return each > 50000
        ? `${n0(each)} questions a second for each copy is too much. More copies would help, and so would having the app ask only about the one game that’s on the screen.`
        : `${n0((people * 1e6) / every)} questions a second, and nearly all of them get the same answer. So I’d answer from ${copies} copies, ${n0(each)} each. If all of these had to agree before each answer, we’d get nothing done. That’s the price of “the same everywhere”.`
    },
    plan: wire(
      'Table in the hall:0:0|One log per game:1:0|Board in the hall:0:1|Copies:2:0|Apps:3:0|Comments:2:1|Betting, referee:1:1',
      '0>2 a cable|0>1 goal 47, with its number|1>3 in order|3>4 up to 5 s late|5>3 belongs after goal 47|1>6 the newest, for sure',
      [1, 3],
    ),
    steps: [
      [
        'One truth per game',
        'Each game has a log, and only the table in that hall writes into it: “Entry 47: goal for Norway.” The board hangs on the same cable, so it’s right even without internet. The score is calculated from the log and never stored by itself. So it can’t contradict it.',
        3,
        2,
      ],
      [
        'Copies that only go forward',
        'Forty copies read along, each at its own pace. The app remembers the highest entry it’s seen. If a copy only has 45 and I’ve already seen 47, it doesn’t show me that. So the score can be late, but it never goes backward. For most people, that’s “the same everywhere”.',
        5,
        4,
      ],
      [
        'First the goal, then the cheering',
        'Each comment says what it belongs to: “after entry 47”. A copy only shows it once it has 47 itself. So there’s never a “What a goal!” without a goal. Comments that don’t have anything to do with each other may be mixed up as they like.',
        6,
        5,
      ],
      [
        'Another door for two readers',
        'The betting companies and the referee ask the log itself, and that’s on three machines that vote. They get the newest entry, guaranteed. That takes 20 milliseconds longer, and if two of the machines are gone, there’s no answer. For them, no answer is better than an old one. For three million fans, it’s the other way around.',
        7,
        6,
      ],
    ],
    looks: [
      logs('Game 12:n45 s46 n47:2 24 to 23', 'The score is what comes out when you read the log'),
      table('Copy says,I’ve seen,Shown/47,45,47/45,47,still 47!!/48,47,48'),
      table(
        'Comment,Belongs after,Shown when/What a goal!,entry 47,47 is there/Nice hat,nothing,right away',
      ),
      table('Reader,Gets,Two of three gone/Fans,never backward,go on/Betting,the newest,no answer!!'),
    ],
    twists: [
      {
        name: 'The goal didn’t count',
        ask: 'The referee takes back a goal. The people at the table press “undo”. In the app, it goes from 24 back to 23.',
        weak: 'But you said that it never goes backward.',
        strong:
          'The *log* never goes backward. The score may. Nothing’s erased, there’s a new entry: “48: goal 47 doesn’t count.” Anyone who’s seen 48 will never see 47 as the last one again. And because it’s an entry of its own, the app can write “Goal withdrawn” next to it. If we just changed the number, people would think it’s one of those errors again.',
        at: [1, 4],
        look: logs('Game 12:n45 s46 n47~ x48:3 23 to 23', 'Entry 48 takes 47 back'),
      },
      {
        name: 'The cable to hall 9',
        ask: 'Hall 9 has no internet for eleven minutes. The game goes on. What do three million people see?',
        weak: 'An error message.',
        strong:
          'The last score and, next to it, “as of 19:42, no connection to the hall”. That’s honest, and most people understand it. In the hall, everything works, because the board’s on the cable. The table keeps writing in its own device. When the line’s back, eleven minutes come in order. I’d play them quickly and not only show the end, since the comments belong to the goals. And the betting companies get “no answer” during that time. They have to stop the bets.',
        at: [0, 3, 6],
        look: shifts(
          'In the hall:0-20 goes on|App:0-6 live;6-17? as of 19:42;17-20 catches up',
          '',
          '',
          'Minutes',
        ),
      },
      {
        name: 'The president insists',
        ask: 'The president says, “I want everybody to see it at the same moment. Everybody. I don’t care what it costs.”',
        weak: 'That’s technically impossible.',
        strong:
          'I’d ask what for, because there’s something behind it. If it’s about cheering at the same time in the city square: that works. We show everything ten seconds later on purpose, with a time on each entry: “Show at 19:42:30.” Then nearly everyone switches at the same moment. What doesn’t work is *now* and the same everywhere, because news needs time to travel, and some phones are in the subway. So it’s either right away or together.',
        at: [3, 4],
        look: shifts(
          'Goal:0-1 now|Copies:1-6 they all get it|Everybody:10-20* shown together',
          '',
          '10 19:42:30',
          'Seconds',
        ),
      },
    ],
    more: [
      [
        'What’s the strongest promise called?',
        'Linearizable. It means that it behaves as if there were only one copy, and as soon as one person’s seen something new, nobody sees anything old. The betting door has that, and it costs a vote.',
      ],
      [
        'And what do the fans get?',
        'Everyone gets the entries in the right order, maybe late, never backward. And what belongs together comes together. That’s causal order. It works even if a part is cut off.',
      ],
      [
        'How would you test it?',
        'I’d let a thousand robots look and write down what they saw and when. Then a program looks for a single order that fits all of them. If there isn’t one, we’ve found a mistake.',
      ],
    ],
    sheet: cheat(
      'The same everywhere?',
      'One writer: The table at the edge of the field|Fans: May be late, and never go backward|Comments: Only after what they belong to|Betting: The newest or nothing|Undo: A new entry, and nothing’s erased|All at once: Works, if it’s ten seconds late',
    ),
    model: sim(
      'anystory',
      {},
      'Nobody sees the oldest value, *6.2*, anymore. Still, these readers can’t all be right. Find an order of answers where there’s *no story* that fits.',
      'fits<=0 old<=0',
    ),
  },
  {
    title: 'The customer who’s bigger than all the others',
    brief:
      'We make software for tradespeople: appointments, invoices, photos of construction sites. We have 8,000 companies with it, on ten servers, and each company is on one of them. It was going great. Then we won a chain with 11,000 plumbers. Since then, server 4’s been at 100 percent, and the other nine are bored. And 700 small companies are on server 4, too.',
    aim: 'Can you divide data so that no one gets too much, without tearing apart what belongs together?',
    asks: [
      [
        'Why is each company on one server?',
        'Because then everything’s in one place. An invoice needs the customer, the appointment, and the hours.',
        'That’s a good reason. For 7,999 of them, I wouldn’t change anything.',
      ],
      [
        'How large is the big one?',
        'It’s got 40 percent of all the data, and about half of all the requests.',
        'That’s more than a whole server can do. Moving it to a server of its own won’t be enough in the long run.',
      ],
      [
        'Does the big one always need all of its data at once?',
        'No. Each of its 300 branches works on its own. Only the head office looks at everything, at the end of the month.',
        'There’s the seam: company *and* branch. That’s where it can be cut.',
      ],
      [
        'How do you find out which server a company’s on?',
        'The number of the company, divided by ten, and the remainder.',
        'Then with an eleventh server, almost everybody would have to move. That’s got to go, too.',
      ],
    ],
    dials: [
      dial('Servers', 2, 60, 1, 10),
      dial('All the data, in TB', 1, 200, 1, 30),
      dial('Share of the biggest customer, in percent', 1, 80, 1, 40),
      dial('Pieces the biggest one is cut into', 1, 300, 1, 1),
    ],
    math: ([servers, tb, share, pieces]) => {
      const fair = tb / servers,
        rest = (tb * (100 - share)) / 100 / servers,
        big = ((tb * share) / 100 / pieces) * Math.ceil(pieces / servers)
      return [
        ['A fair share', round(fair) + ' TB'],
        ['The fullest server', round(rest + big) + ' TB'],
        ['That’s this many times as much', round((rest + big) / fair)],
        ['With one more server, this much moves', round(tb / (servers + 1)) + ' TB'],
      ]
    },
    say: ([servers, tb, share, pieces]) => {
      const fair = tb / servers,
        rest = (tb * (100 - share)) / 100 / servers,
        big = ((tb * share) / 100 / pieces) * Math.ceil(pieces / servers),
        times = (rest + big) / fair
      return times > 2
        ? `The fullest server has ${round(times)} times its share. More servers don’t help, because one customer can’t be on two of them. First I’d have to be able to cut it.`
        : times > 1.3
          ? `${round(times)} times its share. That’s much better. With even more pieces, it’d be smoother, but each question for the whole company then has to go to more places.`
          : `Now it’s almost even. And I’d only do that for the few big ones. A company with three people stays in one place, and nothing changes for it.`
    },
    plan: wire(
      'App:0:0|Door:1:0|Who’s where?:1:1|Servers 1 to 10:2:0|300 branches:3:0|Mover:2:1|Server 11:3:1|Head office:4:0',
      '0>1 company, branch|2>1 a small table|1>3 one place|4>3 spread over all ten|5>3 one piece at a time|5>6 only what has to move|4>7 a copy, at night',
      [2, 4],
    ),
    steps: [
      [
        'A table in place of a remainder',
        'I’d put a small table in between: company to server. 8,000 lines fit into every door’s memory. At first, it says exactly what’s true today. So nobody notices anything, but from now on, I can move a single company without touching the others.',
        4,
        3,
      ],
      [
        'Cut the big one at its seam',
        'For the big one, the table has 300 lines, one per branch. So its key is “company and branch”, and the branches are spread over all ten servers. An invoice still finds everything it needs in one place, because customers and hours belong to a branch, too.',
        5,
        4,
      ],
      [
        'Move it quietly',
        'A mover takes one branch at a time. It copies, then catches up on what’s changed in the meantime, stops the writing for a second, and changes the line in the table. A branch has 40 GB, that’s about ten minutes. If something goes wrong, one branch is affected and not 11,000 plumbers.',
        6,
        5,
      ],
      [
        'And the head office?',
        'Its report would now have to ask all ten servers. It’s only once a month and may be a day old, so every night, everything’s copied to a place for reports. New servers get their share the same way as before: a few pieces at a time, and only what really has to move.',
        8,
        7,
      ],
    ],
    looks: [
      table('Company,Server/Miller,4/Rossi,7/Big Pipe Inc.,4!!/Novak,1'),
      table(
        'Company,Branch,Server/Big Pipe Inc.,north 1,2/Big Pipe Inc.,north 2,9/Big Pipe Inc.,north 3,5/Rossi,all,7',
      ),
      shifts(
        'Branch 17:0-8 copy;8-10 catch up;10-11* switch|Branch 18:11-19 copy;19-21 catch up;21-22* switch',
        '',
        '',
        'Minutes, one after the other',
      ),
      ring('A@5|B@30|New@42|C@55|D@80', 'piece@36', 'The new one only takes a slice from its neighbor'),
    ],
    twists: [
      {
        name: 'Friday, 4 pm',
        ask: 'Everybody at the big one writes down their hours on Friday at 4 pm. 11,000 people in ten minutes.',
        weak: 'Then we make the servers larger for Friday.',
        strong:
          'Let’s calculate: 11,000 people with five entries in ten minutes are about 90 a second. Spread over ten servers, that’s nine each. That’s nothing. Before, all of it was on server 4, together with everybody else’s photos. If there’s one branch that’s still too hot, I can see that in the numbers for each piece, and I can move that one piece to a quieter server. That’s what I like about small pieces.',
        at: [3, 4],
        look: columns('Before:92|After:9', '', 'Entries per second on server 4'),
      },
      {
        name: 'An employee in two branches',
        ask: 'A plumber works in branch 17 and helps out in branch 18. Where are their hours?',
        weak: 'We save them in both branches.',
        strong:
          'Then they’re there twice, and sooner or later, they’ll differ. The hours belong to the branch where the work was done, so each entry has exactly one place. For the payslip, somebody has to ask two places. The door does that at the same time, and it takes as long as the slower one. If it were all of them that worked everywhere, I’d have chosen the wrong seam. That’s why I’d count first how often it happens.',
        at: [1, 4],
        look: table('Entry,Branch,Server/Monday 8 h,17,5/Tuesday 6 h,18,9/Payslip,both,5 and 9!!'),
      },
      {
        name: 'They want to be alone',
        ask: 'The big one’s lawyer says, “Our data may not be on the same servers as our competitors’.”',
        weak: 'That doesn’t fit with our design.',
        strong:
          'It does, thanks to the table. I give them four servers that only have their pieces on them, and move the branches one at a time. For the program, nothing changes at all. The price has to change, though: four servers that nobody else uses, and two of those are there in case one breaks. I’d tell sales about it before they say yes.',
        at: [2, 5, 6],
        look: racks(
          'Everybody=S1:a b c,S2:d e,S3:f g|Only the big one=S11:p1 p2,S12:p3 p4',
          'The same program and another table',
        ),
      },
    ],
    more: [
      [
        'Why not cut every company into branches?',
        'Because most of them have only one. Small companies would gain nothing, and their reports would suddenly have to ask several servers.',
      ],
      [
        'What if the table with the places is lost?',
        'Then nobody finds anything. So it’s in three copies that vote, and each door remembers the last version. It changes a few times a day, so an old one’s nearly always still right. If it isn’t, the server says, “Not here anymore,” and the door asks again.',
      ],
      [
        'When would you use a ring and no table?',
        'If there are millions of small things that are all about the same size, like carts or sessions. There, nobody wants to move a single one by hand.',
      ],
    ],
    sheet: cheat(
      'One customer, 40 percent',
      'First: A small table, who’s where|The seam: Company and branch, only for the big one|Test: Does one invoice still need only one server?|Moving: One piece at a time, a second of silence|Reports: A copy, once a night|Too hot: Move this one piece',
    ),
    model: sim(
      'ring',
      { servers: 4, copies: 1 },
      'Four servers, and one of them has far too much. Cut the data into more pieces until the busiest one has at most *31%*.',
      'most<=31 servers>=4',
    ),
  },
  {
    title: 'Five buildings and one fire',
    brief:
      'We’re the land registry of a small country. Who owns which piece of land is written in one database, in the basement of this building. In spring, there was a fire two houses down. Since then, the minister hasn’t been sleeping well. We’ve been given money for five buildings. How many copies do we need, and what do we do when a building’s gone?',
    aim: 'Can you count votes, and explain why more copies don’t automatically mean more safety?',
    asks: [
      [
        'What’s the worst thing that could happen?',
        'That the same house belongs to two people. That we can’t work for a day would be embarrassing, nothing more.',
        'That’s a clear order. If in doubt, stand still. I’ll never accept two halves that both go on writing.',
      ],
      [
        'How much happens there?',
        'About 3,000 entries on a workday. And 200,000 people look something up.',
        'Tiny. So I can afford to ask several buildings for each entry.',
      ],
      [
        'Where are the five buildings?',
        'Three in the capital and two in the port city, 200 miles away.',
        'Careful: if something happens to the capital, three of five are gone. Then the other two have no majority.',
      ],
      [
        'Would paper still work?',
        'For a day, yes. We used to do that for 140 years.',
        'Good to know. Then “no majority” isn’t a catastrophe.',
      ],
    ],
    dials: [
      dial('Buildings', 1, 9, 1, 5),
      dial('A write waits for', 1, 9, 1, 3),
      dial('A read asks', 1, 9, 1, 3),
      dial('Days a year that a building is gone', 0.5, 40, 0.5, 4),
    ],
    math: ([n, w0, r0, days]) => {
      const w = Math.min(n, w0),
        r = Math.min(n, r0),
        up = 1 - days / 365
      return [
        ['May be gone while writing', n0(n - w)],
        ['May be gone while reading', n0(n - r)],
        ['A read always meets the last write?', w + r > n ? 'yes' : 'no!'],
        ['Hours per year without writing', round((1 - enough(n, w, up)) * 8760)],
      ]
    },
    say: ([n, w0, r0, days]) => {
      const w = Math.min(n, w0),
        r = Math.min(n, r0),
        up = 1 - days / 365
      return w + r <= n
        ? `${w} and ${r} are only ${w + r} of ${n}. So a read can ask ${r === 1 ? 'one building' : r + ' buildings'} that missed the last entry. For a land registry, that’s not an option.`
        : w * 2 <= n
          ? `Two groups of ${w} could both write without knowing about each other. Then one house has two owners. Writes need more than half, so at least ${Math.floor(n / 2) + 1}.`
          : n - w < 1
            ? `Every building has to be there for a write. More buildings make it worse here: ${round((1 - enough(n, w, up)) * 8760)} hours a year. That’s the mistake people make when they mean it well.`
            : `${n - w} may be gone, and we still go on. That leaves about ${round((1 - enough(n, w, up)) * 8760)} hours a year without writing, as long as they don’t fail for the same reason. And that’s where I’d look next.`
    },
    plan: wire(
      'Offices:0:0|Door:1:0|Capital, 2 copies:2:0|Port city, 2 copies:3:0|Mountain, 1 copy:2:1|Everyone who looks up:0:1|Paper and film:3:1',
      '0>1 a new owner|1>2 yes?|1>4 yes?|2>3 yes?|5>1 who owns it?|3>6 once a week',
      [2, 3, 4],
    ),
    steps: [
      [
        'Not three in one city',
        'First, I’d change the places. Two in the capital, two in the port city, and one in a third place, say in the mountains. That one can be tiny. Now I can lose any city, and there are still three left. With three in the capital, that’s exactly what wouldn’t work.',
        5,
        1,
      ],
      [
        'Three of five have to say yes',
        'An entry only counts if three buildings have written it down. Two halves can never both have three. So one house can’t get two owners, no matter which cable’s been cut. Waiting for the third building takes about five milliseconds. Nobody at the counter will notice that.',
        5,
        4,
      ],
      [
        'Looking up',
        'A person who just wants to look something up gets it from the nearest building, and it says, “As of 14:02.” Whoever *sells* a house gets the real state: the door asks three buildings and takes the newest. Three and three are more than five, so at least one of them knows about the last entry.',
        6,
        5,
      ],
      [
        'Something that isn’t a copy',
        'Copies protect against fire. They don’t protect against our own mistakes, because those are copied just as carefully. So once a week, everything goes onto film, into the old salt mine. It’s slow, and you can’t change it later. That’s exactly what it’s for.',
        7,
        6,
      ],
    ],
    looks: [
      racks(
        'Capital!=S1:c,S2:c|Port city=S3:c,S4:c|Mountain=S5:c',
        'A whole city’s gone, and three are left',
      ),
      venn('3 wrote it', '1 or more', '3 are asked', 'b'),
      table(
        'Question,Asks,Takes/Who lives there?,the nearest one,1 ms/May I sell it?,three of five,5 ms',
      ),
      table('What happens,Do copies help?/Fire,yes/A cable is cut,yes/A wrong program deletes it,no!!'),
    ],
    twists: [
      {
        name: 'The cable to the port',
        ask: 'A ship pulls the cable to the port city out of the seabed. Now there are two groups: 3 and 2. What happens in the port?',
        weak: 'Both sides keep working, and we compare them later.',
        strong:
          'That’s how you get a house with two owners. The three with a majority go on normally. In the port, you can look things up, with “as of 14:02” next to it. You can’t enter anything, and the program says so right away: “No connection to the majority. Please use the paper form.” In the evening, somebody types these in. It’s annoying, and you told me that this is allowed.',
        at: [3, 5],
        look: table(
          'Side,Votes,Look up,Enter/Capital and mountain,3,yes,yes/Port city,2,old state,no!!',
        ),
      },
      {
        name: 'Why not seven?',
        ask: 'The minister asks, “If five are good, aren’t seven better? The money’s there.”',
        weak: 'Yes, the more, the safer.',
        strong:
          'With seven, three may be gone and not only two. That sounds good. But a write now waits for four, and there are more buildings that can be broken, more people with a key, and more updates. What really takes down such systems is hardly ever three fires at the same time. It’s one wrong setting that’s sent to all of them. Seven don’t help against that. I’d put the money into a second kind of software for the check, and into practicing.',
        at: [2, 3, 4],
        look: table('Buildings,A write needs,May be gone/3,2,1/4,3,1!!/5,3,2/7,4,3'),
      },
      {
        name: 'Two are gone, for a month',
        ask: 'After a flood, the port city is gone for at least a month. We’re running with three of five. One more, and everything stops.',
        weak: 'That still works, so we leave it.',
        strong:
          'Three of five means that nobody may be missing anymore. I’d change the group: two new machines, in another city, take the place of the two that are gone. That’s an entry in the log like any other, and the *old* majority has to agree to it. First remove one of the two that are gone, then add a new one and let it catch up, and only then the next pair. If you change everything at once, there can be two majorities for a moment. That’s the only thing I’m really afraid of here.',
        at: [2, 3, 4],
        look: table(
          'Step,Group,A majority is/Now,5 with 2 gone,3/Remove one,4 with 1 gone,3/Add one,5 with 1 gone,3/The same again,5,3',
        ),
      },
    ],
    more: [
      [
        'Is four worse than five?',
        'Four is even worse than three. With four, a majority is three, so only one may be gone, just like with three. And there’s one more that can break. That’s why it’s almost always an odd number.',
      ],
      [
        'Are the counters slower now?',
        'By about five milliseconds, for the trip to the port city and back. The printer takes four seconds.',
      ],
      [
        'What’s the difference between this and a backup?',
        'A copy is as new as possible, so it also has the newest mistake. A backup is old on purpose. You need both.',
      ],
    ],
    sheet: cheat(
      'Five buildings',
      'Worst case: One house, two owners. If in doubt, stop|Places: No city may have the majority|Writing: Three of five|Selling: Asks three, and takes the newest|Cut off: Look up yes, enter no|Changing the group: One at a time',
    ),
    model: sim(
      'quorum',
      { n: 5, w: 2, r: 2 },
      'The five buildings only wait for two. Change that until *three writes* and *three reads* go by without an *old* answer.',
      'n=5 writes>=3 reads>=3 old=0',
    ),
  },
  {
    title: 'A new boss every evening',
    brief:
      'We run the switchboard for 200 taxi companies. The table with all the cars is on five servers with Raft. Every evening, at about six, they choose a new leader. Sometimes three times in ten minutes. Each time, orders get stuck, and people hang up. The provider says that the network’s perfect. We’ve been searching for two weeks.',
    aim: 'Can you find a mistake step by step when you know how it’s supposed to work?',
    asks: [
      [
        'When does a server ask for an election?',
        'If it hasn’t heard anything from the leader for 300 milliseconds. We’ve left it as it was.',
        'So for 300 milliseconds, nobody hears anything. Either the message doesn’t get through, or the leader doesn’t send one.',
      ],
      [
        'What happens at six?',
        'The evening rush. And the backup starts, but that’s only reading.',
        '“Only reading” isn’t free. The backup and Raft share a disk.',
      ],
      [
        'Is it always the same server that loses?',
        'No, it’s always the one that’s the leader at that moment.',
        'Then it isn’t a broken machine. Whoever’s the leader has something to do that the others don’t.',
      ],
      [
        'What does the leader write in its log right before?',
        'Moment. “Writing to disk took 740 ms.” Oh.',
        'There it is, probably. I’d still like to prove it before we change anything.',
      ],
    ],
    dials: [
      dial('A pulse every … ms', 10, 500, 10, 50),
      dial('Patience, in ms', 100, 5000, 50, 300),
      dial('The longest pause, in ms', 50, 3000, 10, 740),
      dial('Orders per second', 1, 2000, 1, 120),
    ],
    math: ([pulse, wait, pause, orders]) => {
      const gone = (wait * 1.5 + 40) / 1000
      return [
        ['Pulses that may be missing', n0(Math.max(0, Math.floor(wait / pulse) - 1))],
        ['Does this pause cause an election?', pause > wait ? 'yes' : 'no'],
        ['Without a leader, for about', time(gone)],
        ['Orders that wait during that time', n0(orders * gone)],
      ]
    },
    say: ([pulse, wait, pause, orders]) =>
      wait < pulse * 3
        ? `If only ${n0(Math.max(1, Math.floor(wait / pulse) - 1))} ${Math.floor(wait / pulse) - 1 > 1 ? 'pulses' : 'pulse'} may be missing, one lost packet is enough for an election. The patience should be at least five to ten times as long as the pulse.`
        : pause > wait
          ? `The pause is ${n0(pause - wait)} ms longer than the patience. That explains it. I could raise the patience to ${n0(Math.ceil(pause / 500) * 1000)} ms, but then a real crash also takes longer. First I’d like to get rid of the pause.`
          : `Now the group survives the pause. In return, a real crash takes about ${time((wait * 1.5 + 40) / 1000)}, and ${n0((orders * (wait * 1.5 + 40)) / 1000)} orders wait. If a leader only dies once a month, that’s a good trade.`,
    plan: wire(
      'Orders:0:0|Leader:1:0|Raft’s disk:1:1|On the wall:0:1|Four others:2:0|Backup:3:0|Practice, monthly:2:1',
      '0>1 a taxi, please|1>2 first written down|2>3 how long did it take?|4>5 from the slowest one|1>4 a pulse, and new entries|6>4 switch one off',
      [1, 2],
    ),
    steps: [
      [
        'Prove it first',
        'I’d put two lines on top of each other: how long writing to the disk takes, and when there are elections. If each peak is right before an election, we’ve got it. Then the counterproof: on Tuesday, the backup starts at 9 pm. If the elections move to 9 pm as well, nobody has to argue anymore.',
        4,
        3,
      ],
      [
        'Get rid of the pause',
        'Raft has to write every entry to the disk before it says yes. While the backup reads 200 GB, that takes 740 milliseconds and not 2. So the backup moves to a follower, and always to the one that’s furthest behind anyway. And Raft’s log gets a small disk of its own that nobody else is allowed to touch.',
        6,
        4,
      ],
      [
        'Then the patience',
        'Only now would I change the numbers: 100 ms for the pulse, and a second of patience, plus a random part. A server that’s been away for a moment first asks quietly, “Would you vote for me?” If the others can still hear their leader, it doesn’t start an election. In Raft, that’s called a pre-vote, and it’s usually just a switch.',
        6,
        5,
      ],
      [
        'Watch it, and practice',
        'On the wall: how long the disk takes, how many elections there were this week, and who’s how far behind. An election isn’t a mistake, but five in one evening are. And once a month, at a quiet time, we switch off the leader on purpose. If it takes longer than two seconds, we know it before the taxis do.',
        7,
        6,
      ],
    ],
    looks: [
      lines(
        'Disk in ms:2 3 2 740 5 690 3|Patience:300 300 300 300 300 300 300',
        'Minutes after six',
        'Milliseconds',
      ),
      shifts(
        'Before:0-1 2 ms;1-8! waits for the backup|After:0-1 2 ms;1-2 2 ms',
        '',
        '4 patience is over',
        'One write on the leader’s disk',
      ),
      lanes(
        'Was away|Two others',
        '0>1 would you vote for me?|1>0 no, we hear our leader|0 stays quiet',
      ),
      table(
        'On the wall,Good,Call somebody/Disk,2 ms,over 50 ms/Elections,1 a week,3 an hour!!/Furthest behind,10 entries,10000',
      ),
    ],
    twists: [
      {
        name: 'Two leaders at once',
        ask: 'For four seconds, two servers thought they were the leader. We’ve got it in the logs. Is our table broken now?',
        weak: 'Then Raft has a bug.',
        strong:
          'Not at all, that’s allowed. The old one just doesn’t know yet that there’s a new one. It can *think* it’s the leader, but it can’t decide anything: for each entry, it needs three votes, and these three have already moved on to a higher term. So nothing’s been written twice. There’s one thing to check, though: did it answer *reads* during that time, from its own memory? Those could’ve been old. The leader should ask the others quickly before it answers: “Am I still the one?”',
        at: [1, 4],
        look: lanes(
          'Old, term 7|Follower|New, term 8',
          '2>1 entry 91, term 8|0>1 entry 91, term 7|1>0 no, it’s 8 by now',
        ),
      },
      {
        name: 'Five become four',
        ask: 'One of the servers is getting old. The new one’s supposed to replace it on Thursday. How do we do that without an evening like this?',
        weak: 'We switch off the old one and put the new one in.',
        strong:
          'Then we’d have four for a while, with one that knows nothing. I’d do it the other way around. First, the new one comes along as a listener without a vote. It gets the whole table, 4 GB, that’s about a minute. Once it’s caught up, it gets a vote, and only then do we take away the old one’s. Each of these changes is an entry in the log that a majority has to confirm. And if the old one happens to be the leader, it hands over first, on purpose. That takes a few milliseconds and not a second.',
        at: [4],
        look: table(
          'Step,Votes,A majority is/New one listens,5,3 of 5/New one gets a vote,6,4 of 6!!/Old one loses its vote,5,3 of 5',
        ),
      },
      {
        name: 'The provider’s maintenance',
        ask: 'On Sunday, the provider moves our machines one at a time. Each one stands still for about eight seconds.',
        weak: 'Then we raise the patience to ten seconds.',
        strong:
          'Then a real crash would take ten seconds, too, all year long. If a follower stands still, nobody notices, since four are enough. It’s only bad if it hits the leader. So I’d ask the provider for the order, and before each move, the leader hands over to one that’s already been moved. That’s two elections on a Sunday morning, on purpose, and each takes a few milliseconds.',
        at: [1, 4],
        look: shifts(
          'Server 1:0-1 leader;1-3? moved|Server 2:1-10 leader|Server 3:3-5? moved|Server 4:5-7? moved',
          '',
          '',
          'Server 2 was moved first',
        ),
      },
    ],
    more: [
      [
        'Would nine servers be better?',
        'No. The leader has to send everything to eight others then, and a write waits for five. For taxis, five is already generous. More servers wouldn’t have changed the pause.',
      ],
      [
        'Why does Raft have to write to the disk at all?',
        'Because a yes has to survive a power cut. If a server forgets that it’s voted, it can vote twice, and then there really can be two leaders with a majority.',
      ],
      [
        'What if it hadn’t been the disk?',
        'Then I’d have gone on down the list: pauses in the program while it’s cleaning up memory, a CPU that’s shared with others, then the network. Each of these can be measured the same way: how long was the leader silent?',
      ],
    ],
    sheet: cheat(
      'Too many elections',
      'Question: Who was silent, and for how long?|Proof: Move the backup, and see if it moves, too|First: Remove the pause, then change the patience|Patience: Ten times the pulse, and a random part|Two leaders: Only one can get a majority|Moving servers: Hand over first, on purpose',
    ),
    model: sim(
      'raft',
      { nodes: 5, ready: true },
      'Cut the network and watch what the two evenings had in common: at some point, there are *two leaders*. Which one can still decide something?',
      'leaders>=2',
    ),
  },
  {
    title: 'A wedding in one click',
    brief:
      'With us, you can book a whole wedding: the castle, the band, the cake, flowers, a photographer, and a carriage. That’s six companies, and each has its own system. On the page, there’s one button: “Book everything.” In May, a couple had a castle, a cake, and a carriage, but no band, because it was already taken. They’d paid for everything. What should the button do?',
    aim: 'Can you do “all or nothing” when the parts belong to other people?',
    asks: [
      [
        'Can the six companies hold a date without a real booking?',
        'Four can, for one to three days. The band can’t, it’s a person with a calendar. And the castle says that it’s never done that.',
        'That’s worth a lot. Holding is a promise with a date on which it ends. I’ll use it wherever I can.',
      ],
      [
        'What does canceling cost?',
        'The castle keeps 30 percent. The others let you cancel for free for 14 days.',
        'Then the castle comes last. What’s expensive to undo is only done when everything else is certain.',
      ],
      [
        'How long do they take to answer?',
        'Their systems, a few seconds. The band, half a day.',
        'So nobody can stand in front of a wheel and wait. “We’re asking everybody, you’ll hear from us by tomorrow” is honest.',
      ],
      [
        'What if one of them says no?',
        'Couples would often take another band. Another castle, never.',
        'So not every no is the end. For the important parts it is, and for the others, we’ll ask.',
      ],
    ],
    dials: [
      dial('Companies per wedding', 2, 12, 1, 6),
      dial('Each one says yes, in percent', 50, 99, 1, 92),
      dial('Hours until the slowest one answers', 0.5, 72, 0.5, 12),
      dial('Weddings per week', 10, 2000, 10, 300),
    ],
    math: ([n, yes, hours, week]) => {
      const p = yes / 100
      let undo = 0
      for (let k = 1; k <= n; k++) undo += p ** (k - 1) * (1 - p) * (k - 1)
      return [
        ['All of them say yes', per(100 * p ** n)],
        ['Weddings that have to be undone, per week', n0(week * (1 - p ** n))],
        ['Cancellations for that, one after the other', n0(week * undo)],
        ['Held dates while we wait', n0(((week * hours) / 168) * (n - 1))],
      ]
    },
    say: ([n, yes, hours, week]) => {
      const p = yes / 100
      return p ** n < 0.5
        ? `Each of them says yes ${yes} percent of the time, and still, only ${per(100 * p ** n)} of the weddings go through. So a no is the normal case here. I’d build the way back first, and then the way there.`
        : hours > 24
          ? `If the slowest one takes ${round(hours)} hours, five companies are holding a date for that long. They won’t do that for free. I’d ask the slowest one first and the quick ones only after that.`
          : `${per(100 * (1 - p ** n))} of the weddings lose at least one part. That’s ${n0(week * (1 - p ** n))} a week that somebody has to undo. Nobody should do that by hand, and above all, nobody should forget it.`
    },
    plan: wire(
      'Couple:0:0|Planner:1:0|Four that can hold:2:0|Band:2:1|Castle:3:0|Diary:1:1|A person:0:1',
      '0>1 book everything|1>2 hold it for 2 days|1>3 are you free?|2>4 last of all|1>5 what I’m about to do|5>6 if it’s stuck',
      [1, 5],
    ),
    steps: [
      [
        'First hold, then book',
        'The button doesn’t book anything yet. The planner asks the four that can to *hold* the date, all at the same time. That costs nothing, and it ends by itself after two days. The couple sees: “Flowers held. Cake held. Waiting for the band.”',
        3,
        2,
      ],
      [
        'The band, and then the castle',
        'The band can’t hold anything, so it gets a real request. Everything depends on that answer. Only when it says yes do we confirm the four, and at the very end, the castle, since that’s the only one that costs something if we go back.',
        5,
        4,
      ],
      [
        'The way back',
        'If the band says no, the planner reads its diary: what’s been held or booked? For each of those, there’s one step back. Before that, it asks the couple: “Another band? We’ve got three that are free.” A no at one place doesn’t have to be a no to the wedding.',
        6,
        5,
      ],
      [
        'And if it stops in the middle?',
        'Before each step, the planner writes down what it’s about to do. If it crashes, it reads that after starting again and asks the company, “Did you get number 88-3?” If a step back doesn’t work for a day, it lands on a person’s table. “Somewhere, there’s still a carriage booked” isn’t allowed to happen.',
        7,
        6,
      ],
    ],
    looks: [
      shifts(
        'Flowers:0-1 ask;1-20? held|Cake:0-2 ask;2-20? held|Photos:0-1 ask;1-20? held|Band:0-12 thinking',
        '',
        '',
        'Hours. The holds end by themselves',
      ),
      chips('hold four|ask the band|confirm four|book the castle', [3]),
      table(
        'Done,Step back,Costs/Flowers held,let go,nothing/Band booked,cancel,nothing/Castle booked,cancel,30%!!',
      ),
      code(
        '88-1  hold flowers   done\n88-2  ask the band   done\n88-3  book castle    ?',
        [2],
        'After a crash, only this line is unclear',
      ),
    ],
    twists: [
      {
        name: 'Couldn’t they all vote?',
        ask: 'A colleague says, “There’s two-phase commit. Everybody says ‘ready’, and then we say ‘go’. That’s all or nothing.”',
        weak: 'Yes, that’d be the clean solution.',
        strong:
          'Between databases in one building, yes. Here, the florist would have to say “ready” and then keep the date blocked until we say something. If our server crashes right then, six companies are waiting, and nobody’s allowed to let go. No florist would sign that. My holds are almost the same thing, with one difference: they run out. So everybody can go on by themselves. In exchange, I need the way back, for the case that somebody’s hold runs out too early.',
        at: [1, 2],
        look: lanes('We|Florist', '0>1 ready?|1>0 ready|0 crashes|1 waits and waits'),
      },
      {
        name: 'A hold has run out',
        ask: 'The band took 50 hours. Now it says yes, but the flowers were only held for 48. And they’re gone.',
        weak: 'We hold them longer.',
        strong:
          'Then it’s 60 hours next time. I’d watch the clocks: after 40 hours, the planner asks the florist for more time. If that doesn’t work, it asks the couple before the band says yes. And if it does happen, we’re in the middle, with a band and without flowers. That’s a normal “no” from the florist: look for others, ask the couple. Flowers can be replaced. With a band or a castle, that’s harder, so I’d watch those clocks most closely.',
        at: [2, 3],
        look: shifts(
          'Flowers:0-48? held;48-60! gone|Band:0-50 thinking;50-60 yes',
          '',
          '40 ask for more',
          'Hours',
        ),
      },
      {
        name: 'Two couples, one castle',
        ask: 'Two couples want the same castle on the same Saturday. Both have pressed the button, and both are waiting for a band.',
        weak: 'First come, first served.',
        strong:
          'By my plan, neither has the castle yet, because it’s asked last. That’d be a nasty surprise for one of them. So I’d talk to the castle again. It should hold dates, too, right at the beginning. Then the second couple hears about it immediately: “Someone else is just deciding. We’ll let you know on Friday.” Holding is free, only the *booking* costs 30 percent. I had that mixed up in my order: hold the rarest first, and pay for the most expensive last.',
        at: [0, 4],
        look: table('Castle on 12 June,State/Couple A,held until Friday/Couple B,on the waiting list!!'),
      },
    ],
    more: [
      [
        'What does the couple see in the meantime?',
        'The truth: a list with six lines and what’s going on in each. “All or nothing” doesn’t mean that nobody may see the middle.',
      ],
      [
        'What if the step back fails, too?',
        'Then it’s tried again, with the same number, for as long as it takes. A step back has to work at some point. That’s why it may only be things that can always be done: letting go, paying back, canceling.',
      ],
      [
        'What do you call this pattern?',
        'A saga: a chain of small steps, each with its own way back. It doesn’t give you isolation, so others can see half a wedding. The holds are what makes up for that.',
      ],
    ],
    sheet: cheat(
      'All or nothing, with six strangers',
      'First: Hold everything, with an end date|Rare things: Hold them first|Expensive to undo: Book them last|A no: Ask the couple, then go back|The diary: Written before each step|A step back: Has to work at some point',
    ),
    model: sim(
      'stepfour',
      {},
      'Test this with another chain of steps: let each one say no once, all *4 failures*. *Nothing* may be left behind.',
      'tried>=4 worst<=0',
    ),
  },
  {
    title: 'The same email eleven times',
    brief:
      'We remind people of their dentist appointments, for 6,000 practices. 400,000 emails and texts a day. Last Thursday, about 2,000 people got the same reminder over and over, and one of them eleven times. That person has now changed dentists. The day before, 340 reminders weren’t sent at all. How can both happen?',
    aim: 'Do you know why a message can come several times, and what “exactly once” really means?',
    asks: [
      [
        'How do the reminders get out?',
        'A program puts them into a queue in the morning. Twenty helpers take them out, send them to the email provider, and check them off.',
        'Send first, then check off. If anything happens in between, it comes again. That’s where the eleven are from.',
      ],
      [
        'What was different on Thursday?',
        'The email provider was slow. It took up to 40 seconds. Our helpers give up after 30.',
        'So the email went out, the helper thought it had failed, and the queue handed it out again. Ten times.',
      ],
      [
        'And the 340 the day before?',
        'We’d restarted the helpers. After that, these were checked off but never sent.',
        'So there’s also a place where it’s the other way around: first checked off, then sent.',
      ],
      [
        'What’s worse for a practice?',
        'If nothing comes. Then the chair’s empty, that’s $180. Twice is embarrassing. Eleven times is a disaster.',
        'So: in doubt, send again, but never without noticing.',
      ],
    ],
    dials: [
      dial('Reminders per day, in thousands', 10, 5000, 10, 400),
      dial('The provider takes too long, in percent', 0, 5, 0.1, 0.5),
      dial('Tries at most', 1, 20, 1, 11),
      dial('Days we remember the numbers', 1, 60, 1, 7),
    ],
    math: ([k, slow, tries, days]) => [
      ['Reminders per second, from 7 to 9 am', n0((k * 1000) / 7200)],
      ['Sent although nobody knows it, per day', n0((k * 1000 * slow) / 100)],
      ['The worst case for one person', n0(tries) + ' times'],
      ['Memory for the numbers', size((k * 1000 * days * 40) / 1e9)],
    ],
    say: ([k, slow, tries, days]) =>
      slow === 0
        ? 'Without any slow answers, everything looks fine. That was the situation for three years, and that’s why nobody noticed. I’d build it as if it happened every day.'
        : tries < 3
          ? `With only ${tries === 1 ? 'one try' : tries + ' tries'}, nobody gets eleven emails. But every short hiccup now means an empty chair. The number of tries is the wrong screw here.`
          : `${n0((k * 1000 * slow) / 100)} reminders a day are sent without us knowing. To recognize them, I need a number for each one, for ${days} days. That’s ${size((k * 1000 * days * 40) / 1e9)}. It’s hardly worth talking about.`,
    plan: wire(
      'Appointments:0:0|Outbox:1:0|Queue:2:0|Helpers:3:0|Sent, with number:3:1|Email provider:4:0|Doesn’t work:2:1|Morning count:0:1',
      '0>1 in one step|1>2 every one, until it’s confirmed|2>3 one at a time|3>4 already sent?|3>5 with its number|2>6 after 5 tries|1>7 how many?',
      [3, 4],
    ),
    steps: [
      [
        'Nothing gets lost',
        'The appointment and the reminder are saved in the same step, in the same database. That’s the outbox. A small program passes on what’s in it and only checks it off when the queue has confirmed. If anything crashes, it does it again. So a reminder can come twice into the queue, but it can’t be missing.',
        3,
        2,
      ],
      [
        'Each one has a number',
        'The number is made from the appointment and the kind: “4711, one day before”. It’s always the same, no matter how often it’s tried. Before sending, a helper looks in the list: is 4711 already there? And it sends the number along, because many email providers recognize it and don’t deliver it a second time.',
        5,
        4,
      ],
      [
        'First send, then check off',
        'The helper sends, writes it into the list, and only then tells the queue that it’s done. If it crashes in between, the email comes again, once. That’s the gap that I can’t close as long as the provider doesn’t help. But it’s one email and not eleven, and it’s once a month and not 2,000 times a day.',
        6,
        5,
      ],
      [
        'What doesn’t work goes aside',
        'After five tries, a reminder goes to a separate pile that a person looks at. Usually, it’s an address with a typo. Without that, it’d hold up all the others. And every morning at nine, there’s a count: so many appointments, so many sent, so many put aside. If it doesn’t add up, we know before the first chair’s empty.',
        8,
        7,
      ],
    ],
    looks: [
      code('begin\n  save appointment 4711\n  save reminder 4711\ncommit', [2], 'Both or neither'),
      table(
        'Number,In the list?,Helper/4711 day before,no,sends it/4711 day before,yes,leaves it!!/4711 hour before,no,sends it',
      ),
      lanes('Helper|Provider|Queue', '0>1 send 4711|1>0 sent|0 writes it down|0>2 done'),
      columns('Appointments:400|Sent:399|Put aside:1', '', 'Thousands. It has to add up'),
    ],
    twists: [
      {
        name: 'The appointment’s been moved',
        ask: 'At 7:00, the reminder for 10 o’clock goes into the queue. At 7:01, the practice moves the appointment to 3 pm. A second reminder. The second one arrives first.',
        weak: 'The queue has to keep the order.',
        strong:
          'With one line, it’d keep it. With 20 helpers, it doesn’t, because one of them is just faster. I could always give a practice’s reminders to the same helper. But there’s something simpler: the reminder doesn’t contain the time. It only says “appointment 4711”, and the helper looks it up right before sending. Then it’s always the current time, and the second one finds, “Already sent for 3 pm.” The order doesn’t matter anymore.',
        at: [0, 3],
        look: table(
          'In the message,Problem?/at 10 o’clock,may be old by now!!/appointment 4711,no. It’s looked up fresh',
        ),
      },
      {
        name: 'The provider’s gone',
        ask: 'The email provider is down for two hours. 400,000 reminders are waiting. What happens when it’s back?',
        weak: 'Then they all go out at once.',
        strong:
          'Then it’s down again, or it blocks us because we look like spam. The helpers slowly speed up again. And I’d look at what’s still useful: a reminder for an appointment at 9 am is no use at 11. Each one gets a date on which it expires. The ones for today go first, then those for tomorrow. For the most urgent ones, there’s a second provider, but it needs the same numbers, or we’ll have the next eleven.',
        at: [2, 3, 5],
        look: shifts(
          'Provider:0-2! down;2-6 back|For today:2-3* first|For tomorrow:3-6 later|Too late:2-6? thrown away',
          '',
          '',
          'Hours',
        ),
      },
      {
        name: 'Somebody deletes the list',
        ask: 'A colleague sees a table with three million numbers, thinks it’s garbage, and empties it. On Friday, at 8 am.',
        weak: 'Then we don’t give them the rights to do that.',
        strong:
          'That, too. But what would happen? The helpers don’t recognize anything anymore. Only what comes a second time is a problem, though, and that’s only the few that are being tried again just then: maybe 50. If somebody fills the queue again from the beginning at the same time, it’s all of them. So the list says what it’s for in its name, and the tool for filling the queue again asks first: “The list is empty. Are you sure?”',
        at: [4],
        look: columns(
          'Tried again just then:50|If the queue is refilled:400000',
          '',
          'Emails that people get twice',
        ),
      },
    ],
    more: [
      [
        'Isn’t there a queue that delivers exactly once?',
        'Inside the queue, some can do that. But an email to the outside isn’t part of it. Between “sent” and “noted down”, there’s always a gap, and only the receiver can close it, with the number.',
      ],
      [
        'Why wait for only 30 seconds?',
        'That’s not the problem, any limit can be too short. But I’d raise it to 60, since we know that they sometimes take 40. It gets rid of most of the doubles, and the number takes care of the rest.',
      ],
      [
        'What would you do today, before all of this?',
        'Limit the tries to three, and write down each number that’s been sent. That’s an afternoon, and nobody gets eleven emails anymore.',
      ],
    ],
    sheet: cheat(
      'Eleven times and not at all',
      'Not lost: Appointment and reminder in one step|The number: Appointment and kind, always the same|Order: Send, note it down, check it off|The gap: Once too often, and never eleven times|In the message: Only the number, look up the rest|After 5 tries: Aside, for a person',
    ),
    model: sim(
      'ringonce',
      {},
      'Another bell, the same problem. *Nothing* may ring twice, and no alarm waits for more than *1 second*, even though there’s a crash now and then.',
      'twice<=0 wait<=1 every>=10',
    ),
  },
  {
    title: 'A packing list for thirty scouts',
    brief:
      'We make an app for hiking groups. Thirty scouts have one packing list together: who brings the tent, who brings the stove. In the mountains, nobody has a signal, but the phones can talk to each other when they’re close. In the evening, all the lists have to be the same. Last summer, they had four tents afterward and no can opener.',
    aim: 'Can you build something where everybody may write at any time, and it still ends up the same for all of them?',
    asks: [
      [
        'What do they do with the list?',
        'Add things, check them off, delete them. And next to each thing, there’s a number: “6 bottles of water”.',
        'Three kinds of data that behave differently: a set, a check mark, and a number. Each needs its own rule.',
      ],
      [
        'How did the can opener get lost?',
        'Mia had added it. On Jon’s phone, it wasn’t there yet. Jon’s list was newer, so it won.',
        '“The newer list wins” throws away everything that the other one had. That’s the core of it.',
      ],
      [
        'Is there a server?',
        'At home, yes. For five days up there, no.',
        'Then no phone may be the boss. Each one has to be able to merge with each other one, in any order.',
      ],
      [
        'What should happen if one deletes and another changes the same thing?',
        'Rather keep it. Something too much is better than something missing.',
        'That’s a decision that I can’t make for you, and now it’s clear. Adding beats deleting.',
      ],
    ],
    dials: [
      dial('Scouts', 2, 200, 1, 30),
      dial('Hours without meeting', 1, 120, 1, 8),
      dial('Changes per scout and hour', 0.5, 20, 0.5, 2),
      dial('Things on the list', 10, 1000, 10, 120),
    ],
    math: ([n, hours, rate, things]) => {
      const changes = n * hours * rate,
        hit = things * (1 - Math.exp(-changes / things))
      return [
        ['Changes that meet in the evening', n0(changes)],
        ['If the newest list wins, that many are gone', n0(changes * (1 - 1 / n))],
        ['If the newest value wins, for each thing', n0(changes - hit)],
        ['Memory for all the name tags', n0(Math.max(1, (changes * 60) / 1000)) + ' KB'],
      ]
    },
    say: ([n, hours, rate, things]) => {
      const changes = n * hours * rate
      return changes > 20000
        ? `${n0(changes)} changes. It still works, but the name tags pile up. Once a day, when everybody’s together, I’d clean up what all of them have seen.`
        : changes / things < 1
          ? `Most things are only changed by one person. Then even a simple rule works surprisingly well. I’d still build it properly, because the one time that it doesn’t, it’s the can opener.`
          : `If the newest list wins, ${n0(changes * (1 - 1 / n))} of ${n0(changes)} changes disappear, and nobody gets a message about it. So I won’t merge lists. I’ll merge *changes*.`
    },
    plan: wire(
      'Mia’s phone:0:0|Set with name tags:1:0|Jon’s phone:2:0|Counters:1:1|Check marks:2:1|Server at home:3:0|Shown to people:0:1',
      '0>1 add, delete|2>1 when they meet|2>3 bottles, per phone|2>4 newest wins|2>5 after five days|3>6 this was changed twice',
      [1, 3],
    ),
    steps: [
      [
        'Every addition has a name tag',
        'When Mia adds a tent, it gets a tag: “Mia, 7”. When Jon deletes the tent, Jon deletes exactly those tags that Jon’s phone knows. If somebody else has added a tent at the same time, that has another tag and stays. So adding beats deleting, and nothing disappears in silence.',
        3,
        2,
      ],
      [
        'Numbers are added up',
        'For “6 bottles”, each phone keeps its own count: Mia plus 2, Jon plus 4. The total’s the sum. When two phones meet, each takes the higher count for each name. That gives the same total, no matter who meets whom, and how often. If two people just wrote “6”, one of them would overwrite the other.',
        4,
        3,
      ],
      [
        'For a check mark, the newest is enough',
        '“Tent packed: yes.” Here, the newest wins, with a counter next to the time, because phones in the mountains have wrong clocks. If it goes wrong once, somebody sees it and taps again. Not everything has to be clever.',
        5,
        4,
      ],
      [
        'Show it, and clean up at home',
        'After merging, the app says in one line what’s happened: “The tent’s on here twice. Is that right?” Machines can merge lists, but only people know how many tents they need. At home, the server gets everything and throws away the tags that all thirty phones have seen.',
        7,
        6,
      ],
    ],
    looks: [
      table(
        'Phone,Adds,Deletes/Mia,tent (Mia 7),none/Jon,tent (Jon 3),(Mia 7)/Together,tent (Jon 3)!!,none',
      ),
      table('Counter,Mia,Jon,Total/Mia’s phone,2,0,2/Jon’s phone,0,4,4/Both after meeting,2,4,6!!'),
      venn('Mia’s changes', 'same list', 'Jon’s changes', 'lbr'),
      code(
        'tent         2 ×   is that right?\ncan opener   Mia   packed\nwater        6     Mia 2, Jon 4',
        [0],
        'What people see in the evening',
      ),
    ],
    twists: [
      {
        name: 'Four tents',
        ask: 'So now nothing gets lost. But four scouts have each added a tent, without knowing about each other. And there are four tents again!',
        weak: 'We could delete duplicates automatically.',
        strong:
          'Maybe they really need four, with thirty people. A program can’t know that. What I *can* do: the app has suggestions, and whoever taps “tent” means the same thing with the same number and doesn’t type a new word. Then it’s one tent, and next to it are four names: “Mia, Jon, Ana, and Lee want to bring it.” That isn’t a mistake in merging. It’s a question to the group, and a very useful one.',
        at: [1, 6],
        look: chips('tent: Mia, Jon, Ana, Lee|stove: Kim|can opener: nobody', [0]),
      },
      {
        name: 'Only eight bottles',
        ask: 'There’s a rule: at most eight bottles, or the backpack’s too heavy. Two phones each add four to four. Now there are twelve.',
        weak: 'The app has to check that before adding.',
        strong:
          'Each one did check, and for each, it was fine: four and four is eight. That’s the limit of this approach: a rule about the *total* can’t be kept if nobody asks the others. There are two ways out. Either each phone gets a share in the morning, say two bottles for each of four people. Or we allow it and say in the evening, “That’s four too many.” For water, I’d take the second. For money, I’d never do it like this.',
        at: [3, 6],
        look: table('Phone,Before,Adds,Thinks/Mia,4,4,8 fine/Jon,4,4,8 fine/Together,4,8,12!!'),
      },
      {
        name: 'A phone from last summer',
        ask: 'A scout finds a phone from last summer and joins in. Suddenly, there are 200 things on the list that were deleted a year ago.',
        weak: 'Then old phones aren’t allowed anymore.',
        strong:
          'The others have already thrown away the tags of deleted things, so to them, last year’s sleeping bag looks new. So we have to remember up to where we’ve cleaned up. If a phone comes along that’s older than that, it doesn’t merge. It gets the current list as a whole, and its own new changes since then are shown to the person: “Do you want to add these?” After 60 days, a phone counts as old. Until then, we keep the notes.',
        at: [1, 5],
        look: shifts(
          'Notes on deleted things:0-60? kept|Phone from last summer:0-1 last seen;300-310! comes back',
          '',
          '60 cleaned up',
          'Days',
        ),
      },
    ],
    more: [
      [
        'What do you call these structures?',
        'CRDTs. They’re data where you can merge any two copies, in any order, as often as you like, and always get the same result.',
      ],
      [
        'Why not simply save all changes in order?',
        'Which order? There’s no common one without a server. That’s why the rules have to give the same result in *every* order.',
      ],
      [
        'How would you test it?',
        'Thirty pretend phones, a thousand random changes, and they meet by chance. In the end, everybody meets everybody. Then all thirty lists have to be the same, and nothing that was added may be missing.',
      ],
    ],
    sheet: cheat(
      'Thirty lists become one',
      'Never: The newer list wins|A set: Each addition has a name tag|A number: One count per phone, then the sum|A check mark: The newest is fine|A rule about the total: Not possible without asking|People: Decide how many tents',
    ),
    model: sim(
      'merge',
      { kind: 'set' },
      'Remove the milk on the left. On the right, *remove* it and add it *again*. Then let the two meet. Who wins?',
      'changes>=3 merges>=1',
    ),
  },
  {
    title: 'Five thousand servers, and who’s still there?',
    brief:
      'We rent out servers for online games: 5,000 of them, in 30 places around the world. One program asks each of them every ten seconds, “Are you still there?” Last month, the machine with this program had a network problem. It thought that all 5,000 were dead, and it started 5,000 new ones. That cost us $90,000, and half of the players got kicked out. Is there another way?',
    aim: 'Can you find out who’s missing without making one place the judge over everything?',
    asks: [
      [
        'How quickly do you have to notice that a server’s dead?',
        'After about 15 seconds. The players are staring at a frozen picture until then.',
        'That isn’t very quick. There’s time to ask a second time and to ask others.',
      ],
      [
        'What’s worse: noticing it too late, or being wrong?',
        'Being wrong. Then we kick 40 people out of a game that was running fine.',
        'So nobody’s declared dead because of one missing answer, and never by just one observer.',
      ],
      [
        'How often does a server really die?',
        'About four a day. Network trouble in one of the places, twice a week.',
        'Network trouble hits hundreds at once, and a real death hits one. I can tell those apart.',
      ],
      [
        'Who needs the list?',
        'Each server needs its neighbors in the same place. And the program that starts new ones needs all of them.',
        'So most of them don’t need a perfect list, and one does. That can be two different things.',
      ],
    ],
    dials: [
      dial('Servers', 10, 20000, 10, 5000),
      dial('Each one asks every … seconds', 0.5, 10, 0.5, 1),
      dial('Messages that get lost, in percent', 0, 20, 0.5, 2),
      dial('Seconds between suspicion and death', 0, 30, 1, 5),
    ],
    math: ([n, every, lost, wait]) => {
      const l = lost / 100,
        round1 = 1 - (1 - l) ** 2,
        round2 = 1 - (1 - l) ** 4
      const steps = Math.ceil(Math.log2(n))
      return [
        ['If everybody asked everybody', n0((n * (n - 1)) / every) + '/s'],
        ['If each one asks only one', n0((n * 2) / every) + '/s'],
        ['Wrong suspicions a day, with 3 helpers', n0(((n * 86400) / every) * round1 * round2 ** 3)],
        ['A death is known everywhere after', time(every + wait + steps * 0.2)],
      ]
    },
    say: ([n, every, lost, wait]) => {
      const l = lost / 100,
        false1 = ((n * 86400) / every) * (1 - (1 - l) ** 2) * (1 - (1 - l) ** 4) ** 3
      return wait === 0
        ? `Without any time to object, each of the ${n0(false1)} wrong suspicions a day would be an execution. A server has to get the chance to say, “I’m still here!”`
        : false1 > 1e6
          ? `With ${lost} percent lost, there are ${n0(false1)} wrong suspicions a day. Most of them clear up, but that’s a lot of noise. I’d look at the network first.`
          : `If each one asks one other, that’s ${n0((n * 2) / every)} messages a second in the whole world, and it’s the same small amount for each server, however many there are. That’s the trick: the work grows with the servers and not with their square.`
    },
    plan: wire(
      'Server A:0:0|Server B:1:0|Three helpers:0:1|Rumors:2:0|Five that vote:3:0|Starter:3:1|Per place:2:1',
      '0>1 are you there?|2>1 B, are you there?|1>3 C seems to be gone|3>4 what most people say|4>5 start one new one|6>3 is a whole place gone?',
      [0, 3],
    ),
    steps: [
      [
        'Everybody asks one other',
        'Every second, each server picks one by chance and asks, “Are you there?” If there’s no answer, it asks three others: “Can you try?” Only if none of those get an answer either is it suspected. So a single bad cable never decides anything.',
        3,
        2,
      ],
      [
        'It spreads like a rumor',
        'Each message also carries the latest news: “C is suspected.” In 13 rounds, all 5,000 know. C hears it, too, and has five seconds to object: “I’m alive!” Only after that is it considered dead. Nobody’s in charge, and nobody can fall over and take everything down with it.',
        4,
        3,
      ],
      [
        'One small group decides about money',
        'Starting new servers costs money, so I don’t leave that to a rumor. Five machines in five places vote. They hear the same rumors and only act if three of them agree. And they’ve got a limit: at most 20 new ones a minute. If it’s more, a person has to say yes. That sentence alone would’ve saved you $90,000.',
        6,
        5,
      ],
      [
        'One dead, or a whole place cut off?',
        'If 170 servers in one place disappear in the same second, they haven’t all died. The line’s gone. So the news is collected per place. Then no new ones are started, but new games simply go somewhere else. In Singapore, the players are probably still happily playing with each other.',
        7,
        6,
      ],
    ],
    looks: [
      lanes('A|B|Helper', '0>1x there?|0>2 can you try?|2>1 there?|1>2 yes!|2>0 B is fine'),
      lines('Know it:1 2 4 8 16 32 64 128 256 512 1024 2048 5000', 'Rounds', 'Servers'),
      table(
        'Missing,What it says,What we do/1,probably dead,start one/20 a minute,strange,start slowly/5000,can’t be!!,ask a person',
      ),
      columns('Singapore:170|Tokyo:0|Paris:1', '', 'Servers that disappeared in the same second'),
    ],
    twists: [
      {
        name: 'It’s back again',
        ask: 'A server was declared dead, but it was only stuck for a minute. Now it’s back, and 40 people are still playing on it. A new one’s been running since then.',
        weak: 'We turn the old one off.',
        strong:
          'I’d first ask what’s really there twice. The server itself isn’t the problem. The *game* is: two servers think that they’re running game 881. So each game has a number that goes up with every start. The place where the results are saved only accepts the higher one. The old server notices that and ends its game politely. And it joins the group again under a new number, so that the old rumor about its death doesn’t hit it again.',
        at: [1, 5],
        look: table('Server,Number of 881,Result/old,3,refused!!/new,4,accepted'),
      },
      {
        name: 'It lives, but it’s slow',
        ask: 'One server always answers “I’m here”, on time. But the game on it runs at two pictures a second.',
        weak: 'If it answers, it’s fine.',
        strong:
          'It’s neither dead nor well, and those are the nastiest ones. “Are you there?” is the wrong question then. The answer should also say how things are: “I’m here, and the last picture took 480 milliseconds.” And I’d ask the players’ programs, since they notice it first. If a server’s worse than 99 of 100 others for a minute, it doesn’t get any new games. Nobody’s kicked out, and once it’s empty, it’s started again.',
        at: [1, 6],
        look: columns('Usual:16|This one:480', ' ms', 'Time for one picture'),
      },
      {
        name: 'Two halves of the world',
        ask: 'For ten minutes, the lines between America and the rest of the world are cut. Each half thinks the other one’s dead.',
        weak: 'Then the larger half wins.',
        strong:
          'For the rumors, that’s what happens on both sides: “2,500 are gone.” For the players, it doesn’t matter at first, because each game’s only on one server. The five that vote decide about new ones. Three of them are on one side, so only that side may start any, and at most 20 a minute. The other side can’t do anything for ten minutes, and that’s good. When the line’s back, the lists are merged. That takes a few seconds, because each pair that meets compares what it knows.',
        at: [3, 4],
        look: racks(
          'America=S1:v1,S2:v2|Rest of the world=S3:v3,S4:v4,S5:v5',
          'Three of the five votes are on one side',
        ),
      },
    ],
    more: [
      [
        'Why ask by chance and not in a circle?',
        'In a fixed circle, a dead neighbor always hits the same one, and a whole group can go missing without anybody asking. By chance, everybody’s asked about once a second, by somebody different each time.',
      ],
      [
        'How large is the list for each server?',
        '5,000 lines with 60 bytes, that’s 300 KB. It fits anywhere. With a million servers, I’d only keep a part of it.',
      ],
      [
        'What would you do tomorrow?',
        'The limit. At most 20 new servers a minute, and otherwise ask a person. That’s an hour of work. The rest can take a few weeks.',
      ],
    ],
    sheet: cheat(
      'Who’s still there?',
      'Asking: Each one asks one other, by chance|No answer: Three helpers try, too|Suspicion: Five seconds to object|Spreading: 13 rounds for 5,000 servers|Starting new ones: Five vote, at most 20 a minute|170 at once: It’s the line, not the servers',
    ),
    model: sim(
      'watcherround',
      {},
      'With *1,000 servers*: at most *10 messages* a second from each, at most *one* false alarm a day, and a real death is known within *12 s*.',
      'servers>=1000 sends<=10 alarms<=1 notice<=12',
    ),
  },
  {
    title: 'Eight countries and one lake of fish',
    brief:
      'Eight countries fish in the same sea. Each has a quota. Every boat reports its catch, and the report goes to its own country. At the end of the year, each country says that it kept to its quota, and there are still no fish left. Nobody trusts anybody. We’d like one list that all eight believe. A consultant has offered us a blockchain. Do we need one?',
    aim: 'Do you know what changes when some of the participants lie?',
    asks: [
      [
        'What are they afraid of, exactly?',
        'That a country reports a catch and later says it never did. Or that it tells one country this and another one that.',
        'Those are two lies with different answers: signatures help against the first, and voting against the second.',
      ],
      [
        'How many countries might cheat at the same time?',
        'One, sure. Two, maybe. If it’s four, we don’t need a list, we need new treaties.',
        'Two of eight. For two liars, it takes at least seven, so it just works out.',
      ],
      [
        'Who’s allowed to take part?',
        'Only those eight. New ones need a contract.',
        'That’s the question that decides about the blockchain. If everybody’s known, nobody has to dig for numbers.',
      ],
      [
        'How do you know that a boat reports the truth?',
        'We don’t. There are inspectors in the ports, for about five percent of the boats.',
        'Then I have to say it clearly: the list can prove who said *what* and when. It can’t count fish.',
      ],
    ],
    dials: [
      dial('Countries', 4, 40, 1, 8),
      dial('Liars we want to survive', 1, 10, 1, 2),
      dial('Reports per day', 100, 100000, 100, 2400),
      dial('Milliseconds between two countries', 10, 300, 10, 120),
    ],
    math: ([n, f, reports, ms]) => {
      const votes = Math.floor((n + f) / 2) + 1
      return [
        ['Countries needed for that', n0(3 * f + 1)],
        ['Votes for each entry', n0(Math.min(n, votes))],
        ['Messages per entry', n0(2 * n * (n - 1))],
        ['An entry is final after about', time((3 * ms) / 1000)],
        ['Messages per second, on average', round((reports * 2 * n * (n - 1)) / 86400)],
      ]
    },
    say: ([n, f, reports, ms]) => {
      const votes = Math.floor((n + f) / 2) + 1
      return n < 3 * f + 1
        ? `${n} countries aren’t enough for ${f} liars. It’d take ${3 * f + 1}. Otherwise, the liars could tell two groups two different things, and both groups would believe they’re the majority.`
        : n > 25
          ? `With ${n} countries, each entry already costs ${n0(2 * n * (n - 1))} messages. It grows with the square. I’d collect the reports and vote on a bundle once a minute.`
          : `${votes} of ${n} have to agree, and it’s final after ${time((3 * ms) / 1000)}. With ${n0(reports)} reports a day, that’s ${round((reports * 2 * n * (n - 1)) / 86400)} messages a second. Any laptop can do that. The hard part of this project isn’t the computers.`
    },
    plan: wire(
      'Boat:0:0|Its country:1:0|Another country:1:1|Eight servers:2:0|One list, eight copies:3:0|Newspaper:3:1|Inspectors:2:1',
      '0>1 signed catch|0>2 the same report|1>3 six must agree|3>4 each has the one before in it|4>5 one number a day|6>3 also signed',
      [3, 4],
    ),
    steps: [
      [
        'Each report is signed',
        'The boat signs its report with a key that only this device has. It sends it to its own country *and* to a second one, chosen by chance. So a country can’t make a report disappear without somebody else having it. And the boat can’t say later that it was never sent.',
        3,
        2,
      ],
      [
        'Six of eight have to agree',
        'Each country runs one server. A report only gets into the list if six of them have signed that they’ve seen the same thing, in the same place. Any two groups of six have at least four in common, and at most two of those are liars. So there’s always an honest one that would notice if there were two versions.',
        5,
        4,
      ],
      [
        'Nobody can change it later',
        'Each page contains the fingerprint of the page before. If somebody changes a catch from March, all the fingerprints after that are wrong. Every day at noon, the last fingerprint’s printed in two newspapers. That’s 64 characters. After that, even all eight together can’t rewrite March in secret.',
        6,
        5,
      ],
      [
        'And the fish?',
        'The list only says what was reported. So the inspectors write into it as well, with their own keys. If boat 88 reports 2 tons and the inspector counts 5, both numbers are next to each other forever. A program picks out the boats that should be looked at next. For me, that’s the actual value of the whole thing.',
        7,
        6,
      ],
    ],
    looks: [
      code(
        'boat 88   2 May   2.1 t cod\nsigned    boat 88\nsent to   Norway, Spain',
        [2],
        'Two countries have it',
      ),
      venn('6 of 8 agree', '4 or more', '6 of 8 agree', 'b'),
      logs(
        'List:p1 p2 p3 p4 p5:4 in the newspaper today',
        'Each page has the fingerprint of the one before',
      ),
      table('Boat,It says,Inspector says/88,2.1 t,5.0 t!!/91,1.4 t,1.4 t/93,3.0 t,not checked'),
    ],
    twists: [
      {
        name: 'The consultant’s blockchain',
        ask: 'The consultant says, “With a public blockchain, you don’t need to trust anybody. That’s the state of the art.”',
        weak: 'Yes, that’s safer than eight servers.',
        strong:
          'A public chain solves something you don’t have: anyone can join, and nobody knows how many people are behind it. For that, it uses digging or money as a vote, it takes minutes, and it costs something for each entry. You’ve got eight names on a contract. There, a vote of six of eight is enough, and it’s final after half a second. The chain of fingerprints is the good idea in it, and I’ve kept that. I’d ask the consultant which of the two lies their system catches and mine doesn’t.',
        at: [3, 4],
        look: table(
          'Question,Open chain,Eight servers/Who may vote?,anybody,eight/Final after,minutes,0.4 s/Per entry,costs something,almost nothing',
        ),
      },
      {
        name: 'One country drops out',
        ask: 'One of the countries leaves the agreement, out of anger, and switches off its server. A second one’s been offline for days.',
        weak: 'Six are left, so everything’s fine.',
        strong:
          'Just barely. We need six votes, and there are exactly six. As soon as one of them doesn’t want to or can’t, nothing goes into the list anymore. Nothing gets *wrong*, it just stops. The reports wait with the boats and in two countries each. The others can decide to make it a group of seven, by a vote of six of the old eight. Then five votes are enough, and it still survives two liars. That rule belongs in the contract, and before anybody’s angry.',
        at: [3],
        look: table('Group,Votes needed,Survives/8,6,2 liars/7,5,2 liars/6,4,1 liar!!'),
      },
      {
        name: 'Everybody can see everything',
        ask: 'The fishermen don’t want their best places to be in a list that seven other countries can read.',
        weak: 'Then we leave out the places.',
        strong:
          'Then nobody can check if they were in a protected area. In the list, there’s only a fingerprint of the place, together with a random number so that nobody can guess it. The place itself stays with the boat and its country. If the inspectors ask, the boat has to show it, and anybody can check that it fits the fingerprint. So it’s hidden, but it can’t be changed afterward. After two years, all places are opened. By then, the fish have moved on anyway.',
        at: [0, 4],
        look: table('In the list,With the boat/2.1 t cod,2.1 t cod/place: 9f3a…,58.2 N 3.1 E and 771!!'),
      },
    ],
    more: [
      [
        'Why three times plus one?',
        'With two liars, two honest ones might also just be slow, and I can’t tell them apart. So I may only wait for n minus 2. Among those, the honest ones have to be more than the liars, even if two of the answers are lies. That works from seven on.',
      ],
      [
        'What if crashes were all we had to fear?',
        'Then five servers would be enough for two failures, with Raft and three votes. Lies cost two more servers and many more messages. So the first question is always who we’re afraid of.',
      ],
      [
        'What’s the weakest point now?',
        'The scale on the boat. Everything after it is protected with mathematics, and before it, there’s a person with cold fingers. So I’d put money into inspectors.',
      ],
    ],
    sheet: cheat(
      'Eight who don’t trust each other',
      'Which lie?: Taking it back, or telling two stories|Signatures: Nobody can take it back|Six of eight: Nobody can tell two stories|Fingerprints: Nobody can change it later|Liars: Two of them need seven or more|The limit: It proves reports, and not fish',
    ),
    model: sim(
      'overlapgroups',
      {},
      '*Two liars*, and it’s still *impossible* to get two results, and it *never gets stuck*. With as few servers as possible.',
      'liars>=2 safe>=1 live>=1 servers<=7',
    ),
  },
  {
    title: 'Slow, but only on Mondays at nine',
    brief:
      'Our site sells hiking trips. To show one trip, we ask 60 small services: weather, beds in the huts, buses, reviews. Each of them says that it’s fast: “99 percent within 40 milliseconds!” Still, almost every second page takes over two seconds. And on Mondays at nine, when people are bored at work, it all falls over. Who’s lying?',
    aim: 'Can you calculate with rare events, and see how a system makes itself sick?',
    asks: [
      [
        'What about the one percent?',
        'Yes, well, that takes two seconds sometimes. But that’s really only one percent.',
        'For a page that asks 60 of them, one percent isn’t rare. It hits almost half of the pages. Nobody’s lying.',
      ],
      [
        'Does the page need all 60 answers?',
        'Beds and price, yes. The weather and the reviews would only be nice.',
        'So there are perhaps six I have to wait for and 54 that I can do without.',
      ],
      [
        'What does a service do if it doesn’t get an answer?',
        'Asks again. Up to three times. Each of them does that, we’ve got a library for it.',
        'And if they’re stacked three deep, one click becomes 27 questions. That’s Monday at nine.',
      ],
      [
        'What do you see when it falls over?',
        'All the lights are red. Then we restart everything, and after ten minutes, it works again.',
        'I need a picture of a single request: where did it go, and where did it wait?',
      ],
    ],
    dials: [
      dial('Services asked per page', 1, 200, 1, 60),
      dial('Slow answers, in percent', 0.1, 10, 0.1, 1),
      dial('Pages per second', 1, 2000, 1, 150),
      dial('Tries at each of 3 levels', 1, 4, 1, 3),
    ],
    math: ([n, slow, pages, tries]) => {
      const s = slow / 100
      return [
        ['Pages with at least one slow answer', per(100 * (1 - (1 - s) ** n))],
        ['With a second question after 45 ms', per(100 * (1 - (1 - s * s) ** n))],
        ['Questions per second', n0(n * pages)],
        ['If it breaks at the bottom, one becomes', n0(tries ** 3)],
      ]
    },
    say: ([n, slow, pages, tries]) => {
      const s = slow / 100
      return tries > 3
        ? `${tries} tries at three levels make ${tries ** 3} questions out of one. A service that’s just a bit tired gets ${tries ** 3} times the work. That’s how a cough becomes pneumonia.`
        : 1 - (1 - s) ** n < 0.1
          ? `Only ${per(100 * (1 - (1 - s) ** n))} of the pages are slow. With so few services per page, you hardly notice the one percent. That’s also a solution: ask fewer.`
          : `${per(100 * (1 - (1 - s) ** n))} of the pages hit at least one slow answer. If I ask a second copy after 45 milliseconds, both have to be slow, and then it’s ${per(100 * (1 - (1 - s * s) ** n))}. That costs about ${round(Math.max(1, slow))} percent more questions.`
    },
    plan: wire(
      'Visitor:0:0|Page:1:0|One request, one picture:0:1|Six that matter:2:0|54 nice ones:2:1|Second copy:3:0|Brake:1:1',
      '0>1 time left: 800 ms|1>2 who waited for whom|1>3 time left: 700 ms|1>4 at most 100 ms|3>5 after 45 ms|6>1 at most 10% extra tries',
      [1, 6],
    ),
    steps: [
      [
        'First, a picture of one request',
        'Each request gets a number that travels along through all the services. Then I can draw a single slow page: 60 bars, and one of them is long. After looking at twenty of those, I usually know more than from all the red lights. My guess is that it’s often the same three services.',
        3,
        2,
      ],
      [
        'What’s nice may be missing',
        'The weather and reviews get 100 milliseconds. If they’re not there by then, the page comes without them, and they appear later or not at all. Now only six answers can hold up the page. From 45 percent, we get down to 6.',
        5,
        4,
      ],
      [
        'Ask a second copy',
        'For the six that matter: if one of them hasn’t answered after 45 milliseconds, the page asks a second copy and takes whichever’s faster. That costs one percent more questions. Both of them being slow is a hundred times rarer. It only works for questions, though, not for bookings.',
        6,
        5,
      ],
      [
        'A brake for Mondays',
        'Only the topmost level may try again, and all together, at most ten percent extra. If a service is overloaded, it says no right away, and doesn’t let people wait. And each question says how much time is left. If that’s over, nobody has to work on it anymore, because nobody’s waiting for the answer.',
        7,
        6,
      ],
    ],
    looks: [
      shifts(
        'Huts:0-3 30 ms|Buses:0-4 40 ms|Price:4-7 30 ms|Reviews:0-20! 2 s',
        '',
        '',
        'One request, and who held it up',
      ),
      columns('All 60:45|Only six:6|Six with a second copy:0.1', '%', 'Pages that are slow'),
      lanes('Page|Copy 1|Copy 2', '0>1 beds?|1 takes forever|0>2 beds?|2>0 12 are free'),
      table('Level,Tries before,Tries now/Page,3,2/Trip,3,1/Beds,3,1/Together,27!!,2'),
    ],
    twists: [
      {
        name: 'It doesn’t get up again',
        ask: 'On Monday, there were too many people for only two minutes. But after that, it stayed broken for 40 minutes, although the visitors had long gone.',
        weak: 'Then something else must’ve been broken, too.',
        strong:
          'I don’t think so. It made itself sick. For two minutes, there was too much, the lines got long, and answers came after ten seconds. By then, everybody had already asked again. So the services were busy with questions that nobody was waiting for, and that created new ones. That keeps going even without any visitors. Ways out: throw away old questions, serve the newest first, and turn off trying again. Your restart did all three at once, by accident.',
        at: [3, 6],
        look: lines(
          'Visitors:1 5 5 1 1 1 1 1|Questions:1 6 14 13 13 13 12 12',
          'Minutes',
          'Compared to normal',
        ),
      },
      {
        name: 'The average is wonderful',
        ask: 'The boss shows a slide: “Average response time 60 milliseconds.” And asks why we’re even talking about this.',
        weak: 'Then it isn’t that bad after all.',
        strong:
          'The average’s true, and it hides exactly what hurts. If 99 answers take 40 milliseconds and one takes two seconds, the average is 60. Nobody has ever had 60. I’d show three numbers: half of all people are faster than this, 95 of 100, and 99 of 100. And then the one sentence for the boss: “A visitor looks at 20 pages. So practically everybody has a slow one, every time.”',
        at: [0, 2],
        look: columns(
          'Half are under:40|95 of 100:48|99 of 100:2000',
          ' ms',
          'The average is 60, and nobody has 60',
        ),
      },
      {
        name: 'Let’s add more servers',
        ask: 'Purchasing says, “We’ll just double all the servers. Then it’s fixed by Friday.”',
        weak: 'That can’t hurt.',
        strong:
          'Against the line on Mondays, it helps a bit: at 90 percent load, people wait ten times as long as at zero, and at 45 percent, not even twice. But one percent of slow answers stays one percent, on 100 servers or on 200. And 27 questions from one click use up twice the servers in no time. I’d first switch off the trying again on the two lower levels. That’s one line in the settings, and I’d like to look at next Monday after that.',
        at: [3, 5],
        look: table(
          'Measure,Pages at rest,Monday/Twice the servers,no change!!,helps/Only six answers,helps,helps/Fewer tries,no change,helps a lot',
        ),
      },
    ],
    more: [
      [
        'Why are some answers slow at all?',
        'Lots of small reasons: a program cleaning up its memory, a neighbor on the same machine, a full line at that moment. You can make them rarer, but you’ll never get rid of them. So the page has to be able to live with it.',
      ],
      [
        'What if people ask how fast it should be?',
        'I’d agree on something like: “95 of 100 pages within 800 milliseconds, measured at the visitor, over four weeks.” Then you know when to stop improving, too.',
      ],
      [
        'Would you merge the 60 services?',
        'Some of them. If two of them are always asked together, and the same team looks after both, I’d ask why there are two.',
      ],
    ],
    sheet: cheat(
      'Slow on Mondays',
      'One percent slow: With 60 questions, that’s 45 percent|Nice to have: 100 ms, or the page goes without it|Important: Ask a second copy after 45 ms|Trying again: Only at the top, at most 10 percent|Time left: Travels along with each question|The average: Hides what hurts',
    ),
    model: sim(
      'fortyasked',
      {},
      'With at least *40 machines*: even the slowest of 100 visitors waits at most *150 ms*, and *99.9 percent* of the answers are there.',
      'machines>=40 slow<=150 whole>=99.9',
    ),
  },
  {
    title: 'A wallet for nine million people',
    brief:
      'In our country, there are nine million people and 400 bank branches. Almost everybody has a simple phone. We want people to be able to send each other money by text message: to their mother in the village, or for a chicken at the market. There are 60,000 kiosks where you can pay cash in and out. You’ve got 45 minutes. How would you build it?',
    aim: 'Can you put it all together: copies, time, failures, and a promise that’s never broken?',
    asks: [
      [
        'What must never happen?',
        'That money’s created or disappears. The central bank checks that every evening. If it’s off by a single cent, we’re closed.',
        'That’s the sentence that everything else hangs on. The sum of all accounts always has to be the same.',
      ],
      [
        'How much is sent?',
        'We’re expecting one and a half payments per person and day. On payday, six times as much in the evening.',
        'About 160 a second on average, and a thousand in the rush. That’s not much. So I don’t have to risk anything for speed.',
      ],
      [
        'What does somebody see who’s sent money?',
        'A text: “You’ve sent 40 to Ama. You have 112 left.” The other one gets a text, too.',
        'Texts can come late, twice, or not at all. So the text is a message *about* the payment. It isn’t the payment.',
      ],
      [
        'What if the network’s gone in a region?',
        'Then you can’t pay there. People know that. But afterward, everything has to be right.',
        'That’s a gift. I’m allowed to say “not now”. I’m not allowed to say something wrong.',
      ],
    ],
    dials: [
      dial('People, in millions', 0.5, 100, 0.5, 9),
      dial('Payments per person and day', 0.1, 10, 0.1, 1.5),
      dial('On payday, this many times as many', 1, 20, 1, 6),
      dial('Payments a group can do per second', 100, 5000, 100, 1500),
    ],
    math: ([people, perDay, rush, able]) => {
      const avg = (people * 1e6 * perDay) / 86400,
        year = people * 1e6 * perDay * 365
      return [
        ['Payments per second, on average', n0(avg)],
        ['In the evening on payday', n0(avg * rush)],
        ['Groups of servers for that', n0(Math.ceil((avg * rush) / able))],
        ['The book after a year, with three copies', size((year * 2 * 100 * 3) / 1e9)],
      ]
    },
    say: ([people, perDay, rush, able]) => {
      const avg = (people * 1e6 * perDay) / 86400,
        groups = Math.ceil((avg * rush) / able)
      return groups === 1
        ? `${n0(avg * rush)} payments a second in the rush. A single group of three servers can do that. So I’d start without dividing anything, because then every payment is one simple transaction. That’s worth more than any speed.`
        : groups < 8
          ? `It takes ${groups} groups now. Then most payments touch two of them, and I need a safe way in between. I’d build that from the start, but only divide once the numbers are really there.`
          : `${groups} groups. Now nearly every payment goes from one group to another. I’d look at which people often pay each other and put them together, by region for example.`
    },
    plan: wire(
      'Phone:0:0|Door:1:0|The book:2:0|Kiosk:0:1|Two more copies:3:0|Outbox:2:1|Text messages:1:1|Evening check:3:1',
      '0>1 40 to Ama, number 7|1>2 one transaction|3>1 cash in, cash out|2>4 a majority has it|2>5 same transaction|5>6 until they’ve arrived|4>7 is the sum still right?',
      [2, 5],
    ),
    steps: [
      [
        'A book, not a balance',
        'Each payment is one entry with two lines: 40 away from Kofi, 40 to Ama. Both or neither. Nothing’s ever changed or erased, and a mistake is fixed with a new entry. The balance is the sum of all the lines. So money can’t be created: each entry adds up to zero.',
        3,
        2,
      ],
      [
        'A yes means yes',
        'The book’s on three servers in three cities. A payment counts when two of them have written it down. If one burns down, nothing’s missing. If two are gone, we stand still. And each payment has a number from the phone. If somebody sends the same text three times because there’s no answer, it’s only paid once.',
        5,
        4,
      ],
      [
        'The text comes afterward',
        'The message to both is saved in the same transaction as the payment. Then a program sends it for as long as it takes. If it’s lost, you can ask, “What’s my balance?” For the chicken at the market, what counts isn’t the text on the buyer’s phone. It’s the one on the seller’s.',
        7,
        6,
      ],
      [
        'Every evening, a sum',
        'At midnight, a program takes a copy of the book, up to a certain entry, and adds everything up: all accounts, all kiosks, all the money at the bank. It has to be zero. It’s a different program, written by different people. If it’s off by one cent, somebody’s called, and then we know it’s one of today’s entries and not one from three years ago.',
        8,
        7,
      ],
    ],
    looks: [
      table('Entry 881,Account,Amount/line 1,Kofi,– 40/line 2,Ama,+ 40/together,both,0!!'),
      lanes(
        'Phone|Door',
        '0>1 40 to Ama, number 7|1 pays|1>0x done|0>1 40 to Ama, number 7|1>0 done already',
      ),
      table('Text says,Money is there?/Nothing yet,maybe/“You’ve sent 40”,yes/A forged one,no!!'),
      columns(
        'People:880|Kiosks:120|At the bank:1000',
        '',
        'Millions. The two on the left have to equal the right',
      ),
    ],
    twists: [
      {
        name: 'It’s getting too much for one',
        ask: 'Three years later, there are 40 million people and two neighboring countries. One group of servers isn’t enough anymore.',
        weak: 'Then we divide the accounts over several groups.',
        strong:
          'Yes, by account number. Now Kofi’s in group 1 and Ama’s in group 4, and a payment isn’t *one* transaction anymore. So it goes over a stop in between: group 1 books 40 from Kofi to “on its way to Ama”. Then that’s sent to group 4, with its number, until it’s confirmed. There, 40 go from “on its way” to Ama. At no point is money missing: it’s with Kofi, on its way, or with Ama. And the evening sum counts what’s on its way.',
        at: [2, 7],
        look: table('Moment,Kofi,On its way,Ama/before,152,0,10/in between,112,40!!,10/after,112,0,50'),
      },
      {
        name: 'The kiosk has no signal',
        ask: 'In the village, a kiosk’s network is down. Somebody needs 20 in cash for the doctor. The owner knows them well.',
        weak: 'The kiosk could just pay it out and enter it later.',
        strong:
          'If the owner does that with their own money, that’s a loan between two people, and it’s none of our business. The system can’t say yes, because the 20 might’ve been spent somewhere else already. What I can offer: anyone can set aside a small amount beforehand, say 20, as a code for exactly this kiosk. That’s already been taken off the account, so it can be paid out without a signal, but only here and only once. It’s the same idea as cash.',
        at: [3],
        look: table(
          'Set aside,Where,Works without a signal?/20 as a code,this kiosk,yes but once/20 as a code,another kiosk,no!!',
        ),
      },
      {
        name: 'One cent is missing',
        ask: 'It’s 0:14 am. The evening sum’s off by one cent. What do you do?',
        weak: 'We correct it with an entry over one cent.',
        strong:
          'No! That would be the end of the check. The payments may go on, but nobody goes home. I know that it was right yesterday, so it’s one of 13 million entries. The program divides them: is the first half zero? Then it’s in the second. After 24 steps, I have the one entry. Most likely it’s a rounding, for example a fee of 1.5 percent that was rounded up on one side and down on the other. That’s why each entry should be checked for zero before it’s even written.',
        at: [2, 7],
        look: columns('Entries of today:13500000|Steps to find it:24', ''),
      },
    ],
    more: [
      [
        'Why not a blockchain?',
        'Because there’s someone everybody has to trust anyway: the central bank supervises you. The good idea in it, a book that nobody can secretly change, we’ve got, too. Each page has the fingerprint of the one before.',
      ],
      [
        'What do you do about lost phones?',
        'The money’s in the book and not in the phone. A new SIM card, an ID at the kiosk, a day of waiting, and everything’s back. The day of waiting is because of thieves.',
      ],
      [
        'What would you build first?',
        'The book, the evening sum, and one kiosk in our own building. Then 200 employees for a month. Texts to millions of people come much later.',
      ],
    ],
    sheet: cheat(
      'Nine million wallets',
      'The one sentence: The sum always stays the same|The book: Two lines per payment, never erased|A yes: Two of three cities have it|Sent three times: Same number, paid once|The text: Only tells you about it|Every evening: Add everything up, with another program',
    ),
    model: sim(
      'coinphoto',
      {},
      'Add up the money *while* it’s moving: the photos are at least *30 ms* apart, some coins are *on their way*, and still, there are exactly *300*.',
      'apart>=30 way>=1 off<=0',
    ),
  },
]
export const cases = nice(all)
