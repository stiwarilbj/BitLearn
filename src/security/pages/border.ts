import { choose, compare, flip, lesson, page, story, table, walk } from '../../read/model.ts'
import { bars, cells, curve, lines, row, shape, slots, web } from '../../structures/draw.ts'

export default {
  3122: lesson(
    [
      page(
        'Boxes without walls',
        `At the reception, there’s a shelf with small boxes, one letter in each. Eight of them belong to “name.” The next one belongs to “staff: yes or no.” There’s no wall between them, only a label on the shelf.

A computer’s memory is just such a shelf, and a very long one. A program that puts eleven letters into the first eight boxes doesn’t get an error. It keeps going. The last letters land where something else was. This is a [[buffer overflow]], one of the oldest mistakes there is.`,
        shape(
          cells('B a r t h o l o/m! e! w! · · · · ·', '', 'name staff'),
          'Eleven letters, and three of them are in the wrong place',
        ),
      ),
      page(
        'Who watches the edge?',
        `Whether this can happen depends on the language. Somebody has to look at the edge. Try the same mistake in three of them.`,
        choose('C|Python|Rust', [
          'In {}, the program writes on. It’s very fast, because nobody checks. The programmer promised that it fits.',
          'In {}, the program stops at once with an error. It looks at the edge each time, and that takes a little time.',
          'In {}, the compiler throws many of these mistakes out before the program ever runs. The rest stops with an error, as in Python.',
        ]),
      ),
    ],
    [
      page(
        'Seven out of ten',
        `“That’s an old story,” says the director. “Hasn’t somebody repaired that?” Not really. Your browser, your phone’s system and your router are written largely in languages without walls, because they have to be quick.

Microsoft counted in 2019 where its serious security holes came from. Google did the same a year later for its browser. Both got the same number: about 70% had to do with memory. That’s why new parts of these programs are often written in languages that watch the edges by themselves.`,
        shape(
          bars('memory:70! everything_else:30', undefined, 100),
          'Serious security holes at Microsoft and in Chrome, in percent',
        ),
      ),
    ],
    [
      page(
        'The mistake also works backward',
        `Writing too much is one side. Reading too much is the other one. In 2014, a small part of a program that half a million secure websites used made exactly this mistake.`,
        walk(
          'A friendly question=“Are you still there? If so, send me the word BIRD. It has 4 letters.” The server answers: BIRD.|An odd one=“Are you still there? Send me the word BIRD. It has *500* letters.”|No check=The server believes the number. It takes BIRD, and then it reads on, because nobody stops it.|The answer=BIRD comes back, and behind it, whatever was next to it in memory: names, passwords, even the server’s private key. It was called Heartbleed.',
          (i) =>
            shape(
              row(
                [
                  'B* I* R* D* · · · ·',
                  'B* I* R* D* · · · ·',
                  'B* I* R* D* k! e! y! …!',
                  'B! I! R! D! k! e! y! …!',
                ][i],
                ['', '3:it_says_500', '3:edge', '7:all_of_this'][i],
                { from: false },
              ),
            ),
        ),
      ),
      page(
        'Ask for the length, every time',
        `The cure is one question before each copy: does it fit? It sounds easy. But a browser has millions of lines, and the question has to be right in every single one, also in the ones that somebody wrote on a Friday evening in 2009.

So people build on several levels. Take a language that checks. Where that isn’t possible, take functions that want to know the size. And because something will still be forgotten, make it hard to *use* the mistake. That’s what the next two lessons are about.`,
        table(
          'Level|What it does\nlanguage|checks each edge by itself\nfunctions with a size|copy only what fits\ntests|look for forgotten places\nthe system|makes the rest hard to use',
        ),
      ),
    ],
  ),
  3123: lesson(
    [
      page(
        'Where was I?',
        `Somebody calls while you’re cooking. You write on a note, “then add salt,” answer the phone, come back, read the note, and add salt. Programs do that all the time. When one function calls another, it puts a note in memory: when you’re done, go on *here*.

This note is the [[return address]]. And it often lies right behind the boxes for names and numbers. You can guess what happens if a name is too long.`,
        shape(
          row('R o m y · · · · go_on_here:_5030*', '0:the_name 8:the_note', { from: false }),
          'The program reads the note when it’s done with the name',
        ),
      ),
      page(
        'From a wrong letter to a wrong way',
        `A name that’s too long first looks like an ordinary crash. But look closely at *where* the program wants to go.`,
        walk(
          'A name=“Romy” fits. The note behind it is fine, and the program goes back to where it came from.|Too long=“AAAAAAAAAAAA” doesn’t fit. Now the note says AAAA, and there’s nothing at that place. The program crashes.|A hint=For an attacker, this crash is a message: the number on the note comes from *my* text.|On purpose=So the next text has a real address at the end. The program reads the note, as always, and goes where a stranger wants it to.',
          (i) =>
            shape(
              row(
                [
                  'R o m y · 5030=',
                  'A* A* A* A* A* AAAA!',
                  'A* A* A* A* A* AAAA!',
                  'A* A* A* A* A* 7700!',
                ][i],
                ['5:go_back', '5:nobody_there', '5:mine!', '5:the_safe'][i],
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'The worm of November 1988',
        `On the evening of November 2, 1988, computers at American universities became slower and slower. A student had sent a small program into the network that copied itself from one machine to the next. One of its ways in was just this trick: a question to a small service, much longer than its box, with a new way home at the end.

It wasn’t meant to destroy anything. But it came back to the same machines again and again, until they couldn’t do anything else. People guess that it hit about one computer in ten on the whole internet.`,
        shape(
          slots('hit=6,000!|all_of_them=60,000', true),
          'A rough guess from 1988. Nobody could really count',
        ),
      ),
    ],
    [
      page(
        'Three guards in front of the note',
        `The mistake is in the program. But the compiler and the system can make the trick much harder, without changing a line of it.`,
        choose('a canary|no running here|a second note', [
          'With {}, there’s a secret number in front of the note. Who writes across the edge destroys it, and the program stops. That’s been around since 1997.',
          'With {}, the system says: in this part of memory, there’s only data. Even if somebody writes commands there, they don’t run.',
          'With {}, a copy of each way home lies in a place that normal code can’t write to. If the two are different, something’s wrong. New processors do this by themselves.',
        ]),
      ),
      page(
        'None of them repairs the mistake',
        `Each guard has a way around it. If another mistake shows the canary, the attacker writes the right number back. If no commands may run where the data is, they use pieces of the program that are already there, one after the other, like words cut out of a newspaper.

So why bother? Because now, one mistake isn’t enough anymore. They need two or three, all in the same program, and all at the same time. Each guard makes the attack more expensive, and many people give up.`,
        compare(
          ':bug: In 1988=One mistake, one evening, one in ten computers.',
          ':shield: Today=A chain of several mistakes, often months of work, and a repair can come any day.',
        ),
      ),
    ],
  ),
  3124: lesson(
    [
      page(
        'The burglar with a floor plan',
        `A burglar who knows the house works fast. Third door, second drawer, and out again. Now imagine that the furniture moves each night. The drawer is somewhere, but where? In the dark, they bump into things, and bumping makes noise.

Attackers of programs had floor plans, too. Everybody who buys the same program gets the same one, with everything at the same addresses. Since 2003, systems have shuffled it with each start. This is called [[address space layout randomization]], and nobody says the whole name. It’s ASLR.`,
        shape([
          row('· safe* · · · desk · ·', '', { from: false, name: 'Monday' }),
          row('desk · · · · · safe* ·', '', { from: false, name: 'Tuesday' }),
        ]),
      ),
      page(
        'What a wrong guess costs',
        `The trick only works because mistakes hurt. Compare it with a lock that you can try as often as you like.`,
        flip(
          'Guessing a password=A wrong guess gives you an error message, and you try again. The program doesn’t care.',
          'Guessing an address=A wrong guess sends the program somewhere into the dark, and it falls over. It has to start again, and then everything is in a *different* place.',
          shape(row('no no no no yes!', '', { from: false })),
          shape(row('crash~ crash~ crash~ crash~ crash~', '', { from: false })),
        ),
      ),
    ],
    [
      page(
        'How many places are enough?',
        `It depends on how much room there is. Old systems with 32 bits often had 65,536 places or fewer. Somebody with patience got through in minutes. With 64 bits, there are many millions.

But nobody has to try that often if somebody’s awake. A program that crashes five hundred times in an hour isn’t unlucky. So the most useful thing about this protection may be the noise it makes. Write crashes down, and let someone look at them.`,
        shape(
          slots('32_bits=often_65,536_at_most!|64_bits=many_millions=', true),
          'How many places a part can be in',
        ),
      ),
    ],
    [
      page(
        'The leak before the break-in',
        `There’s a much better way than guessing: get the program to tell you. Many programs are far too talkative. Look at three of them.`,
        choose('an error message|a log file|a number in an answer', [
          'If {} says “Problem at 0x7f3a…”, it’s helpful for the programmer, and for everybody else, too. Show strangers only a number that *you* can look up.',
          'If {} can be read by everybody, it’s full of addresses, names and paths. Keep it to yourself.',
          'If {} comes straight out of memory, it might be an address. Some programs use addresses as names for things, and give them away to everybody who asks.',
        ]),
      ),
      page(
        'Everything moves together',
        `Why is *one* address enough? Because the parts aren’t shuffled one by one. The whole house is moved, with the furniture inside. Whoever knows where the front door is, and has the floor plan, knows where the safe is, too.

So small leaks are worth a lot. “It only shows a number, and nobody can do anything with it” is a sentence that many teams have regretted. If someone reports such a thing to you, take it seriously.`,
        shape(
          row('· · door! · · safe! · ·', '2:here,_it_says 5:so_it’s_here', { from: false }),
          'Three steps from the door, tonight and every night',
        ),
      ),
    ],
  ),
  3125: lesson(
    [
      page(
        'It began with a thunderstorm',
        `In 1988, a professor was working from home, over a phone line, during a storm. The lightning put random letters into what was typed. That was annoying. But something else was strange: the programs at the other end didn’t complain. They *crashed*.

So a class built a program that did this on purpose, sending random signs to ordinary tools. Between a quarter and a third of them fell over. This is called [[fuzzing]], and it’s one of the best ways of finding mistakes that there is.`,
        shape(row('l s · !#~* - l', '3:lightning', { from: false }), 'What the other computer got'),
      ),
      page(
        'Why you don’t find it yourself',
        `You test your program with things that make sense, because you know what it’s for. A fuzzer doesn’t know, and doesn’t care.`,
        flip(
          'You=“12-15” works. “3-4” works. Maybe you try an empty text, too. Then it’s time for lunch.',
          'The fuzzer=“12-”, “-”, “1-2-3”, “١٢-15”, a million zeros, half a sign … Thousands per second, all through the night.',
          shape(slots('12-15=ok=|3-4=ok=', true)),
          shape(slots('12-=crash!|1-2-3=crash!|12-15=ok=|-=crash!', true)),
        ),
      ),
    ],
    [
      page(
        'The one that remembers',
        `Pure chance only gets through the first door. Most programs want a certain word at the beginning, and random letters almost never hit it. So good fuzzers watch which lines of the program run. If an input reaches a line that none has reached before, they keep it, and change *that one* a little.

In this way, they feel their way in, step by step. People have seen such a fuzzer start with the word “hello” and, after some hours, hand out a real picture, just because the program could read pictures.`,
        shape(
          row('LZXW RZXW ROXW ROOW ROOM!', '1:one_step 4:crash', { from: false }),
          'Each one comes from the one before',
        ),
      ),
    ],
    [
      page(
        'Found one. And now?',
        `Say you find a hole in somebody else’s program, maybe at a company you’ve never talked to. What you do next decides if the world gets safer or not.`,
        walk(
          'Stop=Look only as far as you need to be sure. Don’t read other people’s data, and don’t change anything.|Tell them=Write to the company first, and not to the public. Many have an address for this. Say how you found it, so that they can see it, too.|Wait=Repairing takes time. Many people agree on 90 days.|Talk about it=After the repair, tell everybody. Others have the same mistake, and they can learn from it.',
          (i) =>
            shape(
              row(
                [
                  'stop* tell wait talk',
                  'stop~ tell* wait talk',
                  'stop~ tell~ 90_days* talk',
                  'stop~ tell~ 90_days~ talk*',
                ][i],
                '',
                { from: false },
              ),
            ),
        ),
      ),
      page(
        'Only where you may',
        `Throwing nonsense at a program is an attack if it isn’t yours. So do it with your own programs, or where somebody has clearly said yes. Many companies do, and some pay for each hole that you find. They write down what you may touch and what you may not.

For your own programs, it’s the cheapest helper you can get. It works at night, never gets bored, and brings a real example along with each mistake.`,
        table(
          'May I?|\nmy own program|yes, please, every night\na company with written rules|yes, within those rules\n“They surely won’t mind”|no',
        ),
      ),
    ],
  ),
  3126: lesson(
    [
      page(
        'Nobody clicked on anything',
        `One Monday, the computer in the kitchen gets a strange program. By noon, it’s on forty machines, and nobody has opened a mail or clicked on anything. The program looks for other computers in the network, finds the same hole in them, and copies itself. Then the copies do the same.

Such a program is called a [[worm]]. What makes it dangerous isn’t how clever it is. It’s that it doesn’t need *you*.`,
        shape(
          web('a:0:1! b:1:0! c:1:2! d:2:0! e:2:1! f:2:2!', 'a>b a>c b>d b>e c>f', '', 130),
          'Each copy starts looking right away',
        ),
      ),
      page(
        'First nothing, then everything',
        `A worm infects one computer, and an hour later, there are two. That doesn’t sound so bad. Go through the day.`,
        choose('At 9|At 12|At 15|At 16', [
          '{}, there are 2. Somebody thinks that the computer is just slow today.',
          '{}, there are 16. Two people have called Samir.',
          '{}, there are 128. Now everybody notices.',
          '{}, there are 256, and that’s all of them. Half of the whole disaster happened in the *last hour*.',
        ]),
      ),
    ],
    [
      page(
        'Ten minutes around the world',
        `On a Saturday morning in January 2003, a worm called Slammer appeared. It was tiny, 376 bytes, shorter than the text on this page. After ten minutes, it had found more than nine out of ten computers with the hole, about 75,000 of them. Cash machines stopped, and flights were late.

No human being reacts that quickly. And the saddest part: the repair had been there for six months. So what protects you has to be in place *before* it begins.`,
        shape(
          curve(
            { infected: (m) => 75000 / (1 + Math.exp(-1.9 * (m - 4.5))) },
            [0, 10],
            'minutes',
            'computers',
            { top: 80000 },
          ),
          'About how it went. Nobody was watching at minute four',
        ),
      ),
    ],
    [
      page(
        'Three ways to slow it down',
        `All of them change the same number: how many *others* does each infected computer infect? Below one, the worm dies out by itself.`,
        choose('updates|walls|switching off', [
          'With {}, most of its knocking hits closed doors. In May 2017, a worm locked computers in 150 countries. The update had been there for two months.',
          'With {} between departments, it stays where it is. The card reader in the kitchen has no reason to talk to the accountants.',
          'With {}, you gain time. Pulling the plug is ugly, but at 9 o’clock, it’s two computers, and at 4 o’clock, it’s all of them.',
        ]),
      ),
      page(
        'Somebody opened a strange address',
        `The worm of May 2017 had an odd habit. Before it did anything, it asked for a website with a long name made of random letters, and if there was an answer, it stopped. A young researcher noticed that this address didn’t belong to anybody. So it was registered, for about ten dollars.

From then on, the website existed, and the worm went to sleep, all over the world. It was luck, and also the work of a person who looked closely. But it came after seven hours, and by then, hospitals had sent patients home.`,
        story('Asks=does this website exist?|No=so lock everything and move on|Yes=so go to sleep'),
      ),
    ],
  ),
  3127: lesson(
    [
      page(
        'The glass room in the lab',
        `When people work with dangerous germs, they don’t just promise to be careful. They work behind glass, with gloves that are built into the wall. Something can go wrong in there. It’s even expected. It just can’t get out.

Programs that touch things from strangers can be treated the same way. Whoever reads a picture from the internet gets a room with nothing in it: no files, no network, no neighbors. This is a [[sandbox]].`,
        shape(
          slots(
            'picture_reader=read_this_picture= send_back_dots=|not_in_there=files~ network~ camera~',
            true,
          ),
          'It gets one job, and only what it needs for it',
        ),
      ),
      page(
        'What would it take?',
        `Look at the same broken picture in two browsers. In one of them, everything shares a big room. In the other one, nothing does.`,
        flip(
          'All in one room=The picture uses a mistake in the reader. Now the stranger’s program is where your passwords, your bank and your files are. It’s over.',
          'A room for each=The same mistake, and the same program. But it sits in a room with one picture and no door. It needs a *second* mistake, in the wall itself, and that one is thick.',
          shape(slots('room=picture! bank! passwords! files!', true)),
          shape(slots('room_1=picture!|room_2=bank=|room_3=passwords= files=', true)),
        ),
      ),
    ],
    [
      page(
        'You live in one already',
        `Each app on your phone has a room of its own. It can’t see the photos or the contacts until you say yes, and it can’t look at what other apps are doing. Each tab in your browser works that way, too. So do the programs in this course: whatever you write here, it can’t reach your computer.

You’ll notice the walls when something asks. “May this flashlight see your contacts?” That’s a good moment to think. What does a flashlight need them for?`,
        shape(
          slots(
            'flashlight=light= contacts? location?|camera=camera= photos=|map=location= network=',
            true,
          ),
          'Green is what the job needs',
        ),
      ),
    ],
    [
      page(
        'Good rooms have small windows',
        `No room works without any way out. The picture reader has to give its picture to somebody. And each of these openings is a place where something could slip through.`,
        choose('few openings|dumb messages|no memory', [
          'So make {}. Three questions that you know well are better than thirty that nobody has looked at in years.',
          'So send {}: “width 300, height 200, and here are the dots.” Nothing that the other side would have to run or believe.',
          'So give it {}. After each job, the room is torn down, and a fresh one is built. Whoever got in is standing in front of nothing.',
        ]),
      ),
      page(
        'Who pays for the walls?',
        `Walls cost something. Each room needs its own memory, and that’s one reason why a browser with forty tabs is so heavy. Messages between rooms take longer than a direct call. So nobody puts everything in a room of its own.

Ask two questions about each part: does it touch things from strangers? And is there something to steal? If both answers are yes, cut it in two. That’s where a wall is worth the most.`,
        table(
          'Strangers?|Something to steal?|So\nno|no|leave it\nyes|no|a room of its own\nno|yes|lock it well\nyes|yes|cut it in two',
        ),
      ),
    ],
  ),
  3128: lesson(
    [
      page(
        'Monday, 7:10 a.m.',
        `Nothing opens. Not the bookings, not the bills, not the photo of the lake. Each file has a strange ending, and on every screen, there’s the same note: “Your files are locked. Pay within five days.”

This is [[ransomware]]. It uses exactly what you learned in the second unit: good encryption. Without the key, nobody in the world opens these files. So there are only two things you can do. Pay, and hope. Or take out the copies.`,
        shape(
          slots(
            'guests.db=guests.db.locked!|lake.jpg=lake.jpg.locked!|read_me.txt=“Pay_within_five_days.”*',
            true,
          ),
          'The mathematics is the same one that protects you',
        ),
      ),
      page(
        'It didn’t start on Monday',
        `The note comes at the very end. When Samir looks at the traces, they go back almost two weeks. Walk through them.`,
        walk(
          '12 days ago=Somebody opened an attachment. A small program got in and waited.|10 days ago=It collected passwords, until it found one from an administrator.|4 days ago=It looked around: where are the bookings, and where are the *copies*? It also carried a lot of data out.|Sunday night=First it deleted every copy it could reach. Then it locked the rest. On a Sunday, because nobody’s there.',
          (i) =>
            shape(
              row(
                [
                  'mail! · · · ·',
                  'mail~ keys! · · ·',
                  'mail~ keys~ copies?! data_out! ·',
                  'mail~ keys~ copies~ data_out~ locked!',
                ][i],
                '',
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Luck, in Ghana',
        `In June 2017, such a program went through the whole network of a shipping company, one of the largest in the world. Its list of all users and computers was kept on about 150 servers around the globe, and they copied each other. So all of them were gone in minutes.

All but one. In an office in Ghana, the power had failed, and the server there was *off*. It was the only good copy left. People carried the disk by plane to England. Then they set up 4,000 servers and 45,000 computers again, in ten days.`,
        shape(
          row('gone! gone! gone! off= gone! gone!', '3:Ghana', { from: false }),
          'Many copies aren’t a backup if they all do the same thing at once',
        ),
      ),
    ],
    [
      page(
        'Should the hotel pay?',
        `The director already has a hand on the phone. It sounds like the quickest way out. Look at what you’d really get.`,
        flip(
          'If you pay=Maybe a key comes, and maybe it works. It’s slow, and some files stay broken. The thieves are still inside, and now they know that you pay. In some countries, it may even be against the law.',
          'If you don’t=You need copies that they couldn’t reach, a list of what has to work first, and some days of paper and pencil. All of that had to be there *before* Monday.',
          shape(slots('a_key=maybe?|all_files=rarely!|they’re_gone=no!', true)),
          shape(slots('copies=from_Friday=|order=bookings,_doors,_bills=|until_then=paper=', true)),
        ),
      ),
      page(
        'The card on the office door',
        `This unit began with a letter in the wrong box, and it ends with an empty office. In between, there were always several chances to stop it. Nobody manages all of them. But each one you have makes the last one less important.`,
        table(
          'Chance|What helps\nthe mistake itself|a language that checks, and a fuzzer\nusing it|canary, shuffled memory\ngetting out of the program|a sandbox\nspreading|updates and walls\nthe very end|a copy nobody can reach, and that you’ve tried out',
        ),
      ),
    ],
  ),
}
