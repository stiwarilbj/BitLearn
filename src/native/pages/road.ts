import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  cheat,
  columns,
  runs,
  wire,
  table,
  story,
  code,
  note,
  labels,
  waffle,
  strip,
  versus,
  loop,
  nest,
  letter,
  term,
  venn,
} from '../../read/model.ts'

export default {
  1689: lesson(
    [
      page(
        'A list on the wall',
        `How do you tell a cluster what to do? You don’t say “start one more”. You put up a list: three copies in Vienna, two in Graz, one in Linz. And there’s a caretaker who walks around all day, looks at the list, looks at the towns, and evens out the difference.

This [[control loop]] is the heart of Kubernetes. There are dozens of such caretakers in it, one for copies, one for addresses, one for disks. None of them knows the whole plan. Each has its own list and does only one thing, over and over again.`,
        loop('Look|Compare|Repair'),
      ),
      page(
        'One round, step by step',
        `The caretaker doesn’t remember anything between two rounds, and doesn’t need to. Go along for one of them, and then for the next.`,
        walk(
          'Look=The list for Vienna says 3. A walk through town: there are 2.|Compare=3 minus 2 is 1, so one’s missing. Why? The caretaker isn’t interested in that.|Repair=One more copy starts. Nobody waits for it to be ready. That’s for the next round to see.|And again=3 on the list, 3 in town. Nothing to do. That’s the most common result by far, and it’s a good one.',
          (i) =>
            columns(
              [
                'On the list:3|In town:2',
                'On the list:3|In town:2|Missing:1',
                'On the list:3|In town:3',
                'On the list:3|In town:3|Missing:0',
              ][i],
              '',
            ),
        ),
      ),
    ],
    [
      page(
        'Looking beats listening',
        `Wouldn’t it be quicker to wait for a message? “A copy in Vienna has crashed!” It would be, until the first message gets lost. Then the caretaker believes that everything’s fine, forever.

Engineers call the two ways edge-triggered and [[level-triggered]]. An edge is a moment: the doorbell rings, and if you’re in the shower, it’s over. A level is a state: the light’s on, and you’ll see it whenever you come by. Good caretakers use both. A message says “look now, and not only in ten seconds”. But what they do depends on what they see.`,
        runs('Bell:- ring - - - -|Light:- on on on on on|You:out out out in in in', [3]),
      ),
      page(
        'A caretaker for your own things',
        `The best part: you can invent lists of your own. Someone who knows databases well writes down their knowledge as a caretaker. In Kubernetes, that’s called an [[operator]].`,
        flip(
          'Without an operator=You need a database with a copy and a backup. So you follow 14 steps on a wiki page, the last of which nobody’s tried for a year.',
          'With an operator=You put up a list with four lines. The caretaker sets it up, makes backups at night, and promotes the copy if the first one fails.',
          note(
            'Database, by hand',
            'Create disks: 2 steps|Set passwords: 3 steps|Connect the copy: 6 steps|Backup: 3 steps',
          ),
          code('kind: Database\nname: orders\ncopies: 2\nbackup: every night'),
        ),
      ),
    ],
    [
      page(
        'Things that caretakers get wrong',
        `A caretaker who’s always working can also do a lot of damage in a short time. What if the list is suddenly empty, because of a mistake? Then everything in town is “too much”, and it’s cleared away carefully. So good ones have a brake: if more than a few things would go at once, they stop and call somebody.

And there may only be one caretaker for each list. If two have different opinions, one of them starts a copy, the other stops it, and they’ll go on like that until morning.`,
        cheat(
          'Look, compare, repair',
          'You write: What you want, not what to do|The round: Look, compare, repair, again|A message: A hint to look now|A lost message: Doesn’t matter|Own lists: An operator with your knowledge|Brake: Many deletions at once? Stop and ask',
        ),
      ),
    ],
  ),
  1690: lesson(
    [
      page(
        'Two weeks for “hello”',
        `The Cards team wants to try out something small. The program is written in an afternoon. Then it needs an address, a certificate, alarms, a pipeline, a scaler, access rights and a place for its logs. They copy the files from another team, which copied them from a third one, along with a mistake from 2023.

Two weeks later, the service says “hello”. The next team starts from zero. When there are thirty teams, you’re paying for the same two weeks thirty times, and you get thirty slightly different results.`,
        columns('Program:0.5|Everything around it:9', ' days', 'the first “hello” of a new service'),
      ),
      page(
        'What’s in the package?',
        `So a few people build it once, and properly: the platform team. Tap what a new service gets on its first day.`,
        parts(
          'grid',
          'Home=A repository with a small program that already runs, including a first test.|Way out=A pipeline: test, build, 5% of visitors, everybody. It works from the first minute.|Eyes=Logs, numbers and traces, connected to each other. Plus a screen with the four most important curves.|Alarms=Two, not twenty. They ring the team that owns the service.|Keys=An identity of its own, and no password in any file.|Entry=A line in the catalog: what it does, who it belongs to, who’s using it.',
        ),
      ),
    ],
    [
      page(
        'A paved road, not a wall',
        `Spotify calls this a [[golden path]]: the way that’s well-lit, paved, and looked after. You fill in a form, and a few minutes later, your service runs. The word “path” matters. You may leave it. If a team needs something special, it can build it by itself. It then also looks after it by itself.

That way, the road has to be good. If hardly anybody takes it, the reason isn’t that the teams are stubborn. It’s that the road leads to the wrong place. Spotify’s own portal for it, Backstage, has been open to everyone since 2020.`,
        nest('Everything you could do|What the platform supports|The golden path'),
      ),
      page(
        'Copy or connect?',
        `There are two ways to give out the package. On the first day, they look alike. You’ll feel the difference a year later.`,
        flip(
          'Hand out copies=Each team gets its own files and can change everything. A year later, there’s a security hole in them. Thirty teams have to be told, and nine have changed the line.',
          'Hand out answers=The team only keeps its five answers. The files are made anew each time. The hole is closed in one place, and by evening, it’s closed everywhere.',
          waffle('Fixed after a month:11|Still open:19'),
          waffle('Fixed the same day:30'),
        ),
      ),
    ],
    [
      page(
        'As few questions as possible',
        `The hard part of the form is leaving things out. Each question sounds harmless: which port, how long to wait at shutdown, how many connections? But whoever has to answer it for the first time will spend an hour on it, and then guess.

So only ask what only the team can know. For everything else, there’s a good value, and it can be changed if someone has a reason to. A useful measure: how long does it take a new colleague to get their first change to real customers? With a good road, it’s their first day.`,
        cheat(
          'One form instead of nine files',
          'Ask for: Name, team, size, who can reach it|Decide: Everything else, with good values|Included: Pipeline, alarms, rights, logs|Keep: The answers, not the files|Leaving the road: Allowed, at your own cost|Measure: Days until the first change is live',
        ),
      ),
    ],
  ),
  1691: lesson(
    [
      page(
        'Please wait for approval',
        `After the third incident, Posy introduces a rule: every change has to be approved by the platform team. At first, that’s a good feeling. Then there are 40 requests a day, and two people who read them. They have three minutes for each. They look at the first page and press “okay”.

Now changes take four days longer, and the mistakes still get through. A gate with a tired guard gives you the worst of both: it holds up everybody, and it hardly stops anything.`,
        columns('Writing the change:3|Waiting for the okay:32|Reading it:0.05', ' h'),
      ),
      page(
        'What needs a person at all?',
        `Go through what these two people look for all day. How much of it could be checked by a program instead?`,
        choose(
          'Is there a memory limit?|Is it a fixed version?|Is this a good idea?',
          [
            '{} A program sees that in a millisecond, at three in the morning as well, and it’s never in a hurry.',
            '{} That’s also a rule in one line. No one should have to look for the word “latest” with their own eyes.',
            '{} That’s what people are for! And they’ve got time for it, now that they don’t have to look for limits any longer.',
          ],
          (i) => strip('limit|version|root|copies|idea', [[0, 3], [1, 2], [4]][i], '||||a person'),
        ),
      ),
    ],
    [
      page(
        'A rail, right at the edge',
        `On a mountain road, nobody checks every car. There’s a [[guardrail]], and you only notice it when you’re about to go over the edge. In a cluster, it stands at the entrance. Everything that comes in has to pass it, whether it’s from a person, a pipeline or a caretaker.

Kubernetes has this built in: a \`ValidatingAdmissionPolicy\` with short expressions in a language called CEL. The answer comes at once, and with your own sentence in it. That sentence is half the work. “Forbidden” makes people angry. “Set replicas to 2 or more” gets it fixed in a minute.`,
        code(
          'validations:\n- expression: >\n    object.spec.replicas >= 2\n  message: >\n    Set replicas to 2 or more.',
          [2, 4],
        ),
      ),
      page(
        'Four steps to a new rule',
        `If you switch on a rule on Monday morning, you’ll stop things that have been running for years. So let it in slowly.`,
        walk(
          'Watch=The rule checks everything and stops nothing. It only writes down whom it would have stopped.|Look=There are 23 hits, and two of them are nightly jobs that really only need one copy. So the rule was wrong, not the jobs.|Tell=Now everybody who breaks it gets a hint, with a date. Most have fixed it long before.|Close=On that day, it starts to stop things. Nobody’s surprised, and the phone stays quiet.',
          (i) =>
            columns(
              ['Hits:23|Stopped:0', 'Hits:21|Stopped:0', 'Hits:4|Stopped:0', 'Hits:0|Stopped:0'][i],
              '',
            ),
        ),
      ),
    ],
    [
      page(
        'Exceptions are part of it',
        `There will be a service that can’t follow your rule, and for a good reason. If there’s no way to get an exception, people will find a way around you, and you’ll never hear about it. So make exceptions official: written down in a file, with a name, a reason and a date when they end.

And count them. If half of all teams have an exception, it’s not the teams that are the exception. Then it’s time to throw the rule out, or to put what it asks for into the form, so that nobody has to think about it anymore.`,
        cheat(
          'Guardrails, not gates',
          'A gate: Everybody waits for a person|A guardrail: A program checks, at once|The hint: Says how to fix it|New rule: Watch, look, tell, close|Exception: Name, reason, end date|Best rule: The form does it right by itself',
        ),
      ),
    ],
  ),
  1692: lesson(
    [
      page(
        'Everything under one roof',
        `One big cluster is convenient. There’s one place to look after, one place to update, and spare machines are shared by all. For years, that goes well. Then one evening, a wrong setting takes down the network inside. Not in one service, but in all of them, and in the tests, too.

How far a single mistake can reach is called the [[blast radius]]. With one house, it’s the whole company. That’s the question behind “how many clusters do we need?”. It’s about who’s in the dark when a light goes out, and not about how much room there is.`,
        nest('The whole company|One region|One cluster|One service'),
      ),
      page(
        'Where do you draw the line?',
        `If you want several houses, you can fill them in two ways. It looks like a detail, and it’s everything.`,
        choose(
          'By service|By customer|By purpose',
          [
            '{}: the shop in one house, payment in the next. An order needs both, so now there are two houses that can stop it.',
            '{}: each house has everything, for a few cities. If one goes dark, it’s only those cities. That’s often called a cell.',
            '{}: one for tests, one for customers. Always do that, even if you’re small. Tests are allowed to break things.',
          ],
          (i) =>
            wire(
              [
                'Shop:0:0|Payment:1:0|Vienna:0:1|Graz:1:1',
                'Vienna:0:0|All for Vienna:1:0|Graz:0:1|All for Graz:1:1',
                'Team:0:0|Tests:1:0|Customers:0:1|Shop:1:1',
              ][i],
              ['2>0 order|0>1 pay|3>0 order', '0>1 order|2>3 order', '0>1 try|2>3 order'][i],
              [[0, 1], [1], [1]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What does one more cost?',
        `Every house needs a foundation: the control plane, a few machines in reserve, monitoring, certificates, and someone who installs updates every few months. If you do it by hand, three clusters are the limit, and each is a little different from the others.

So it depends less on money than on how you build. If clusters come from a recipe, like the services in the last lesson, the tenth is hardly any work. If they’re built by hand, the second one is already too many. First the recipe, then the street.`,
        columns('By hand, 1:9|By hand, 4:36|Recipe, 4:14', ' h', 'work per month, as an example'),
      ),
      page(
        'Not everybody at once',
        `Several houses have another advantage, and many people only discover it later: you can try things out in one of them first.`,
        dial(
          'Houses in the first wave',
          [1, 8, 8],
          (n) =>
            `${n === 1 ? 'You update {} house of eight first' : 'You update {} of eight houses first'}. If it goes wrong, **${Math.round((100 * n) / 8)}%** of your customers notice. ${n === 1 ? 'And if that’s the one for tests, nobody does.' : n < 4 ? 'The others keep the old version until you’re sure.' : n < 8 ? 'Better than all, but it’s still a bad evening.' : 'In that case, you could’ve stayed with one big house.'}`,
          (n) =>
            strip(
              '1|2|3|4|5|6|7|8',
              Array.from({ length: n }, (_, i) => i),
            ),
        ),
      ),
    ],
    [
      page(
        'Start small, but separate',
        `For most companies, the answer is boring: one for customers, one for tests. Within the first one, teams can be kept apart quite well, with rooms of their own, limits, and doors that are shut by default.

More houses are worth it for certain reasons: customers on another continent, a law that wants to keep data in the country, or a shop where an hour of darkness costs more than the extra work. Then build each house so that it could stand alone. A street in which all houses hang on the same power line is only one house with more doors.`,
        cheat(
          'One house or ten?',
          'Always: Tests and customers apart|Ask: Who’s in the dark if this one fails?|By service: Every order needs all houses|By customer: One city dark, five fine|First: A recipe for clusters|Updates: One house first, the biggest last',
        ),
      ),
    ],
  ),
  1693: lesson(
    [
      page(
        'Inside means trusted?',
        `The payment service used to have a simple rule: whoever calls from our own network is a friend. In a cluster, that’s like leaving the safe open because the front door has a lock. The small helper that turns photos into cards also lives inside. If it has a hole, the intruder is inside as well, two doors away from the money.

An address doesn’t help, either. Copies come and go, and this morning’s address of the shop belongs to the photo helper in the afternoon. So we need an answer to “who are you?” that has nothing to do with “where are you?”.`,
        wire(
          'Intruder:0:0|Photo helper:1:0|Payment:2:0|Shop:1:1',
          '0>1 through a hole|1>2 “I’m the shop”|3>2 “I’m the shop”',
          [1],
        ),
      ),
      page(
        'What’s in a passport?',
        `Each program gets a passport of its own when it starts. It’s a small certificate, made of four parts. Tap each of them.`,
        parts(
          'stack',
          'Name=Not an address, but who it is: `spiffe://posy.shop/ns/web/sa/shop`. The format is an open standard called SPIFFE.|Valid until=Often just an hour, at most a day. Then there’s a new one, and nobody has to do anything for it.|Stamp=A signature by the office. Everybody knows how it looks, and no one can copy it.|Key=The other half stays in the program and never leaves it. That way, a photo of the passport is no use to anyone.',
        ),
      ),
    ],
    [
      page(
        'Both sides show theirs',
        `When you go to a bank’s website, only the bank shows its passport. Between services, both do. That’s [[mutual TLS|mtls]]: “I’m the shop, here’s my passport. And you, are you really Payment?” Everything they say after that is encrypted.

Who hands out the passports? An office in the cluster. It doesn’t ask the program, since anybody can claim things. It asks the machine: which program is that, who started it, does it belong there? That solves an old riddle. In the past, you needed a password to get your password. Now there’s none at all.`,
        letter(
          'Shop to Payment',
          'Name: spiffe://posy.shop/ns/web/sa/shop\nValid: 41 more minutes\nSigned by: the office at posy.shop',
          'Payment to Shop',
          'Name: spiffe://posy.shop/ns/pay/sa/payment\nValid: 23 more minutes\nSigned by: the office at posy.shop',
        ),
      ),
      page(
        'Why only for an hour?',
        `A short life sounds like a nuisance. In fact, it saves you the most unpleasant job in security: finding every stolen key.`,
        dial(
          'Valid for how many hours?',
          [1, 48, 24],
          (n) =>
            `Each passport is valid for {} ${n === 1 ? 'hour' : 'hours'}. Whoever steals one can use it for that long, and then it’s waste paper. ${n <= 2 ? 'By the time they’ve looked around, it’s over.' : n <= 24 ? 'That’s long enough to cause trouble. But it does end by itself.' : 'A password in a file, by the way, is valid until somebody notices.'}`,
          (n) =>
            columns(`This passport:${n}|A year-old password:8760`, ' h', 'how long a stolen one works'),
        ),
      ),
    ],
    [
      page(
        'Who may do what?',
        `Now you know who’s standing at the door. What they may do is another question. Payment keeps a short list: the shop may take money, support may look at a payment, and nobody else gets in. The photo helper isn’t on it, so it doesn’t matter what it claims.

The list is worth more than you’d think. It’s in one place, it can be read by people, and it’s checked at every single call. When did anyone last read your firewall rules? This one says “shop may pay”, and even your boss understands it.`,
        versus(
          'Who are you?: a passport; from the office; new every hour',
          'What may you do?: a short list; kept by the service; read by people',
        ),
      ),
    ],
  ),
  1694: lesson(
    [
      page(
        'The test shop is broken again',
        `Posy has a test shop where everyone can try out changes. On Thursday afternoon, it’s always broken. Ben has a half-finished delivery service in there, Lea is testing new prices, and somebody’s emptied the database. Ana waits until Friday, along with everybody else.

Can’t everybody have a shop of their own? They can, and some companies do that. But Posy has 40 services by now. For twelve people, that’s 480 programs, of which 468 are the same as next door. And starting them all takes longer than Ana’s change did.`,
        waffle('Ana’s change:1|Needed around it:39'),
      ),
      page(
        'A detour with a sign',
        `What if everybody uses the same test shop, and only Ana’s requests make a detour? Four things have to come together.`,
        walk(
          'One copy=Ana’s new version of Payment runs next to the usual one. The other 39 services stay as they are.|A note=Ana’s browser adds a line to each request: `baggage: version=ana`.|Handed on=The shop passes the note to Orders, and Orders passes it on to Payment. They don’t know what it means.|The switch=In front of Payment, a proxy reads the note. Ana’s goes left, to the new version. All the others go right.',
          (i) =>
            wire(
              'Ana:0:0|Shop:1:0|Orders:2:0|Payment:2:1|Ana’s Payment:1:1',
              ['0>1 request', '0>1 with a note', '0>1 note|1>2 note', '0>1 note|1>2 note|2>4 switch'][i],
              [[4], [0], [1, 2], [4]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Everybody has to hand it on',
        `The trick is called [[request isolation]], and big companies test like this every day. It’s cheap: one copy per person instead of forty. It’s ready in a minute, and the shop around it is real and complete.

But it depends on one thing. Each service along the way has to hand on the note, even if it means nothing to it. If one of them forgets, Ana ends up with the usual Payment and doesn’t notice. An hour of testing follows, and then the happy news that everything works. So put it in the form that all new services are made with, and show the version on the page, in large letters.`,
        runs('Shop:note note note|Order:note note note|Pay:old! new new', [], true),
      ),
      page(
        'What about the data?',
        `Requests can be told apart. A shared table can’t, or at least not by itself. Three ways to deal with that:`,
        choose(
          'Leave it shared|Label it|A copy of your own',
          [
            '{}: fine as long as you only read. Most changes to a page are like that.',
            '{}: whatever comes with a note is stored with that note. Everybody sees only their own rows, and they’re deleted at night.',
            '{}: needed if you’re changing the table itself. Some databases make a copy in seconds, since they only store the differences.',
          ],
          (i) =>
            table(
              [
                'Order,From/1041,test/1042,test',
                'Order,From/1041,ana/1042,ben',
                'Order,In/1041,Ana’s copy/1042,Ana’s copy',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Gone by the evening',
        `Whatever’s easy to start is easily forgotten. After a month, there are 60 versions of Payment running, and nobody knows whose. So a test version gets a date at birth: gone at eight, unless someone asks for more. It’s tied to its branch, and once that’s merged, it disappears.

A whole shop of your own still has its place, for example when you change something that everybody shares, such as the network or the login. It’s only the wrong tool for the forty small changes of every week.`,
        cheat(
          'A shop of your own',
          'One for all: Cheap, and broken on Thursdays|One each: Quiet, and 40 programs per person|With a note: One extra copy per person|Needs: Everybody hands the note on|Data: Label it, or use a quick copy|End: By itself, in the evening',
        ),
      ),
    ],
  ),
  1695: lesson(
    [
      page(
        'Your customers sit upstairs',
        `You now lead the platform team, three people for thirty teams. You could decide what’s good for everyone, write a rule about it, and send it around. Many have tried. A year later, there’s a platform that nobody likes, and every team has a script that works around it.

It helps to look at it differently: the platform is a product, and the thirty teams are your customers. They’ve got a choice, even if they officially don’t. So do what every good shop does. Go and see how people work, before you build something for them.`,
        venn(
          'What teams ask for',
          'Build this',
          'What costs them time',
          'a nicer portal|a waiting time|a habit',
        ),
      ),
      page(
        'A day next to team Cards',
        `You sit next to a team for a day and only watch. Step through what you see, and keep an eye on the clock.`,
        walk(
          '9:00=They want to try out a change. The test shop is taken, so they do something else.|11:00=Still taken. “It’s always like that.” It isn’t on their list of complaints anymore.|14:00=They need a small database. There’s a form, and somebody will take care of it on Thursday.|16:00=A finished change, 20 lines. They spent an hour and a half on it, and five hours waiting.',
          (i) =>
            columns(
              ['Work:1|Waiting:1', 'Work:1|Waiting:3', 'Work:1.5|Waiting:4', 'Work:1.5|Waiting:5'][i],
              ' h',
            ),
        ),
      ),
    ],
    [
      page(
        'Small, whole, and soon',
        `Don’t build all of it for a year and then open it with a party. Take one thing that hurts, and solve it completely: a database in five minutes, with a backup, an alarm and instructions. A single team tries it out. If they still use it after two weeks without being asked, it’s good.

Then comes the next one. After three months, you’ll have three things that work instead of seven that are nearly done. And people start asking when the next one is coming. That’s the best sign of all.`,
        story(
          ':ask: Week 1–2=Watch five teams at work.|:key: Week 3–5=A database in five minutes, for one team.|:copy: Week 6–8=A shop of your own for tests.|:flame: Week 9–11=Instructions, guardrails, the next teams.',
        ),
      ),
      page(
        'How do you know it’s working?',
        `Not by the number of features. There are four questions to ask, and each of them has a number for an answer.`,
        parts(
          'grid',
          'How fast?=The time from a finished change to the first customer. It was four days, and now it’s two hours.|How often does it break?=The share of changes that cause trouble. If this goes up, you’re faster in the wrong direction.|Who’s using it?=22 of 30 teams, and nobody forced them. Ask the other eight why not.|How does it feel?=Twice a year, five questions. “I can do my work without waiting for others”: do you agree?',
        ),
      ),
    ],
    [
      page(
        'If someone asks you in an interview',
        `“How would you build a platform?” Many begin with tools. Begin with people: how many teams, what do they wait for, what goes wrong most often? Then draw the road, from an idea to a customer, and say where it’s bumpy today.

Name what you’d leave out, too. No database of your own, no portal in the first quarter, no duty to use it. Finally, say when you wouldn’t build any of this: with four teams, a good example to copy and one shared page of instructions will do. Whoever knows that has understood what it’s for.`,
        labels(
          'stack',
          ':ask: People=Who are the teams, and what do they wait for?|:ruler: Road=From an idea to a customer, with all the bumps.|:key: First piece=Small and complete, for one team.|:shield: Guardrails=With hints, and without waiting.|:quote: Not now=What you’re leaving out, and why.',
        ),
      ),
    ],
  ),
}
