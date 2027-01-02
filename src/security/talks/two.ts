import { n0, type Case } from '../../interview/model.ts'
import { cheat, code, sim, table, wire } from '../../read/model.ts'
import { bars, lines, row, shape, slots, spans } from '../../structures/draw.ts'
import { chance, euro, long } from './say.ts'

const many = (n: number) =>
  n < 1e9
    ? n0(n / 1e6) + ' million'
    : n < 1e12
      ? (n / 1e9).toFixed(1) + ' billion'
      : (n / 1e12).toFixed(1) + ' trillion'

// Units 4 to 6: the page that obeys strangers, programs that forget their borders, someone on the line
export const two: Case[] = [
  {
    title: 'Comments with bold text, please',
    brief:
      'On our website, people share recipes. 200,000 visitors a day. Now the editors want comments to be nicer: bold, lists, links and a picture. Two years ago, somebody posted a comment that made everybody who read it post the same comment. It took us a night to get rid of it. So our boss asks: can we have bold text without that night?',
    aim: 'Do you rely on one filter, or do you build it so that one mistake isn’t enough?',
    asks: [
      [
        'What exactly do people need? Any HTML, or bold, lists, links and pictures?',
        'Just those four. Nobody needs a table in a comment.',
        'Then I don’t have to filter out what’s dangerous. I only let through what’s on a list of four. That’s a much shorter list.',
      ],
      [
        'What could a comment have stolen back then?',
        'The login, I think. People stayed logged in through a cookie.',
        'Could scripts read this cookie? If so, that gets changed first, today, and not with the new comments.',
      ],
      [
        'Who reads comments besides the visitors?',
        'The editors, in their own tool. They can delete recipes there.',
        'So the most interesting reader is an editor. This tool has to show comments just as carefully as the website does.',
      ],
      [
        'Where do the pictures come from?',
        'People paste a link from anywhere.',
        'Then a stranger learns who reads our comments, and can swap the picture later. I’d rather keep a copy of our own.',
      ],
    ],
    dials: [
      { name: 'Comments per day', min: 100, max: 50000, step: 100, start: 6000 },
      { name: 'Readers of one comment per minute', min: 1, max: 200, step: 1, start: 20 },
      { name: 'One in how many readers is logged in?', min: 2, max: 50, step: 1, start: 10 },
      { name: 'Minutes until somebody notices', min: 5, max: 240, step: 5, start: 60 },
    ],
    math: ([posts, read, one, min]) => {
      // Each infected comment infects read / one further accounts per minute, until everybody has it.
      const all = 200000 / one,
        grown = Math.min(all, Math.exp(Math.min(40, (read / one) * min)))
      return [
        ['New ones from each, per minute', (read / one).toFixed(1)],
        ['Accounts after that time', n0(grown)],
        [
          'Ten times as many after',
          Math.max(1, Math.round(((Math.log(10) * one) / read) * 60)).toLocaleString('en-US') + ' s',
        ],
        ['Comments to check by hand', n0(posts / 24 / 60) + ' per minute'],
      ]
    },
    say: ([posts, read, one, min]) => {
      const ten = (Math.log(10) * one) / read
      return `A comment that copies itself needs ${ten < 1 ? 'less than a minute' : 'about ' + n0(ten) + ' min'} to become ten times as many. ${min > 3 * ten ? `So after ${min} minutes, it’s too late for people to react.` : 'So somebody could still stop it by hand, if they’re awake.'} Checking ${n0(posts)} comments by hand isn’t a plan, either. It has to be impossible, and not just quickly found.`
    },
    plan: wire(
      'Comment:0:0|Only four tags:1:0|Database:2:0|Page:3:0|Policy:3:1|Our pictures:1:1|Editors’ tool:2:1',
      '0>1 as typed|1>2 text and a few marks|2>3 built, not pasted|4>3 no foreign scripts|0>5 copied once|2>6 the same rules',
      [1, 4],
    ),
    steps: [
      [
        'Save marks, and not HTML',
        'People type **bold** or click a button. We save a small tree: paragraph, bold, link. Everything that isn’t one of our four things is plain text, even if it looks like a script. So there’s nothing in the database that a browser could run.',
        4,
        3,
      ],
      [
        'And if it slips through anyway?',
        'The page tells the browser: run only our own scripts, and none that stand in the text. The login cookie can’t be read by scripts. So even if my four tags have a mistake, a comment stays a comment.',
        5,
        4,
      ],
      [
        'Pictures, and the other readers',
        'We fetch each picture once, make it smaller and save it under our own name. And the editors’ tool uses exactly the same building block for comments. Two ways to show a comment are one too many.',
        7,
        6,
      ],
    ],
    looks: [
      code(
        'Comment: <b onclick=…>hi</b>\n\nparagraph\n  bold: "hi"',
        [3],
        'What arrives, and what’s left of it',
      ),
      code(
        "script-src 'self'\nobject-src 'none'\nbase-uri 'none'",
        [0],
        'Three lines that come with each page',
      ),
      shape(
        row('website same_block= editors', '', { from: false }),
        'One place that knows how to show a comment',
      ),
    ],
    twists: [
      {
        name: 'A link that isn’t one',
        ask: 'Somebody finds out that a link can begin with “javascript:” in place of “https:”. Your four tags let it through.',
        weak: 'Then I filter out the word “javascript.”',
        strong:
          'Then the next one writes it with a tab in the middle, and the browser still understands it. I’d do it the other way around again. The browser’s own tool takes the address apart, and only “https” and “http” may pass. Everything else becomes plain text. And since we have the policy, it wouldn’t even have run. That’s what the second wall is for.',
        at: [1, 4],
        look: table(
          'Begins with|Becomes\nhttps:|a link\nhttp:|a link\njavascript:|plain text\neverything else|plain text',
        ),
      },
      {
        name: 'The counter stops working',
        ask: 'You switch on the policy. On Monday, the ads, the visitor counter and the newsletter window are gone.',
        weak: 'Then we switch the policy off again.',
        strong:
          'I should’ve begun in listening mode. In that mode, the browser blocks nothing and only reports what it *would’ve* blocked. After two weeks, I know all the scripts that we really use, and a few that nobody remembers. Those on the list are allowed, one by one. Then it’s switched on for real.',
        at: [4],
        look: shape(
          spans('only report:0-14_what_do_we_use?*|for real:14-28_blocks=', 28, 'days'),
          'First listen, then close the door',
        ),
      },
      {
        name: 'It’s happening again',
        ask: 'It’s 9 p.m. A new comment is spreading. Every minute, there are three times as many.',
        weak: 'We look for the mistake in the code.',
        strong:
          'First, I stop it, then I understand it. Comments go to “read only,” with one switch that we’ve prepared. Then the site shows comments as plain text, without any marks at all. Now nothing runs anymore. We sign everybody out, in case logins were taken. And then, with a quiet pulse, we look for the hole. Without that switch, we’d be looking for it while it’s growing.',
        at: [0, 3],
        look: shape(
          lines(
            '21:04  {read only}*\n21:06  {plain text}*\n21:10  everybody signed out\n21:30  now we look for it',
          ),
          'The order matters more than speed',
        ),
      },
    ],
    more: [
      [
        'Why don’t you clean the text when it’s shown?',
        'I do both. But what’s saved is a tree with four kinds of things. If I saved the HTML and only cleaned it later, then the first tool that forgets to do so would be the next victim.',
      ],
      [
        'Would you write the filter yourself?',
        'No. Browsers read broken HTML in ways that nobody can remember. I take a library that many people attack every day, or I avoid HTML altogether, as I did here.',
      ],
      [
        'What if they want videos next year?',
        'Then they go into a frame from another address, which can’t touch our page. The same goes for everything that I can’t take apart into pieces I know.',
      ],
    ],
    sheet: cheat(
      'Strangers’ text on your own page',
      'Ask: What do they really need?|Let through: A short list, and never “everything but…”|Save: Marks, and not HTML|Links: Only https and http|Second wall: A policy, first in listening mode|Cookie: Scripts can’t read it|Emergency: A switch for plain text',
    ),
    model: sim(
      'cyPlaces',
      {},
      'The same text, in four places. Make at least *fourteen* of the sixteen fields harmless.',
      'runs<=2',
    ),
  },
  {
    title: 'The wedding video that kills the player',
    brief:
      'Our video player is written in C and runs on 30 million televisions. A customer sent us a file, a wedding video from an old camera. As soon as you open it, the player’s gone. The support team says: it’s one broken file, we’ll tell the customer to convert it. You’ve got 45 minutes. What do you say to the support team?',
    aim: 'Do you recognize that a crash may be the harmless form of something else?',
    asks: [
      [
        'Does it always crash at the same place?',
        'No. Sometimes at once, sometimes after a few seconds.',
        'That sounds like memory that’s been overwritten. The crash comes later, when somebody *uses* what’s broken. So the mistake is somewhere else than where it crashes.',
      ],
      [
        'Who can make a television play a file?',
        'Anybody with a USB stick. And the browser on it opens videos, too.',
        'Then any website can send such a file to 30 million televisions. Now it isn’t about a wedding anymore.',
      ],
      [
        'What may the player do on the television?',
        'Everything, I think. It runs as the main user.',
        'So whoever takes over the player has the microphone and the home network. I’ll want to talk about that, too.',
      ],
      [
        'How long does it take until an update is on all of them?',
        'About six weeks. Some are never online.',
        'So we need to be careful with what we say publicly before then. And a second wall that holds without this repair.',
      ],
    ],
    dials: [
      { name: 'Files tried per second and core', min: 10, max: 5000, step: 10, start: 400 },
      { name: 'Cores', min: 1, max: 512, step: 1, start: 32 },
      { name: 'Days', min: 1, max: 60, step: 1, start: 7 },
      { name: 'Seconds for a file by hand', min: 10, max: 600, step: 10, start: 60 },
    ],
    math: ([rate, cores, days, hand]) => {
      const all = rate * cores * days * 86400
      return [
        ['Broken files tried', many(all)],
        ['One person would need', long((all * hand) / 3600 / 8 / 220)],
        ['On hired computers', euro(cores * days * 24 * 0.04)],
        ['Per crash, if it finds 20', euro((cores * days * 24 * 0.04) / 20)],
      ]
    },
    say: ([rate, cores, days]) => {
      const all = rate * cores * days * 86400,
        cost = cores * days * 24 * 0.04
      return `In ${n0(days)} ${days === 1 ? 'day' : 'days'}, the machine tries ${many(all)} broken videos, for about ${euro(cost)}. ${cost < 1000 ? 'Somebody who wants to attack our televisions can afford that, too. So I’d like to be first.' : 'That’s real money, but still less than one recall.'}`
    },
    plan: wire(
      'Strange file:0:0|Reads the file:1:0|Draws the picture:2:0|Television:3:0|A small cage:1:1|Broken files, all night:0:1|Update:3:1',
      '0>1 length: 65,535|1>2 pictures only|2>3 on the screen|4>1 no network, no files|5>4 billions of them|6>3 six weeks',
      [1],
    ),
    steps: [
      [
        'Find the real place',
        'I build the player with a tool that guards every access to memory, and play the wedding video again. Now it stops at the exact line: the file says “the title has 65,535 letters,” and the player believes it, with room for 64. One comparison is missing. I add it.',
        4,
        3,
      ],
      [
        'Assume that it’s not the only one',
        'The part that reads files gets a process of its own, in a cage. It gets bytes and gives back pictures, and it has no network, no files and no microphone. If the next mistake comes along, somebody has taken over a cage with nothing in it.',
        5,
        4,
      ],
      [
        'Look for the others before somebody else does',
        'From now on, a program makes broken videos, day and night, and keeps the ones that reach new places in the code. Whatever crashes gets repaired and becomes a test. And the repair goes to the televisions, without a big announcement of the details.',
        7,
        6,
      ],
    ],
    looks: [
      code(
        'char title[64];\nread(file, title, length);\n//               ^ 65,535, says the file',
        [1],
        'The file decides how much is written',
      ),
      table(
        'The cage may|The cage may not\nread bytes|open files\ngive back pictures|use the network\nuse 200 MB|listen to the microphone',
      ),
      shape(
        bars('by_hand:3 random:9 learning:20='),
        'Crashes that are typically found in the same week. An example, and not a measurement',
      ),
    ],
    twists: [
      {
        name: 'It’s just a crash',
        ask: 'The head of support says: “It crashes, and you switch it on again. Nobody’s been hurt.”',
        weak: 'True, but it doesn’t look good.',
        strong:
          'The program crashes because it jumps to an address that happens to be nonsense. This address comes from the file. Whoever writes the file chooses it. So with a bit of patience, it’s no longer a crash but a command. I’d treat each write past the end of memory as if somebody could use it, until the opposite’s been proven.',
        at: [1],
        look: shape(
          slots('room=64_letters|letter_65…72=where_to_go_next!|from=the_file!', true),
          'The same mistake, with friendlier and with less friendly data',
        ),
      },
      {
        name: 'Somebody writes to us',
        ask: 'A student emails: “I’ve found a hole in your player. I’ll publish it in 90 days.” Our lawyers want to send a letter.',
        weak: 'Yes, that’s blackmail.',
        strong:
          'It’s the opposite. Somebody has done work for us, for free, and is giving us time. 90 days is what’s customary. I’d answer today: thank you, we can see it, here’s the person you can talk to, and the update’s coming in six weeks. And I’d ask for the file. If we send a lawyer, then the next one won’t write to us. They’ll sell it.',
        at: [6],
        look: shape(
          spans('the student:0-90_waits|we:0-1_answer* 1-20_repair 20-62_six_weeks=', 90, 'days'),
          'It fits, if we begin today',
        ),
      },
      {
        name: 'Rewrite all of it?',
        ask: 'A developer says: “In Rust, this wouldn’t have happened. Let’s write everything anew.”',
        weak: 'Yes, C is dangerous.',
        strong:
          'Right about the language, and careful with “everything.” The player has 400,000 lines, and most of them never see a strange file. The part that reads files has maybe 30,000, and that’s where nearly all of the danger is. I’d write *that* anew, one format at a time, oldest first, and each one runs next to the old one until both give the same pictures. New code is written in the safe language from now on. That’s how large companies have done it, too, and their numbers went down.',
        at: [1, 2],
        look: table(
          'Part|Lines|New?\nreads files|30,000|yes, one format at a time\ndraws pictures|170,000|later\nmenus and buttons|200,000|leave it',
        ),
      },
    ],
    more: [
      [
        'Wouldn’t the operating system protect you?',
        'It makes it harder. Addresses are shuffled, and data can’t be run. Then an attacker needs two mistakes and not one. On an old television, some of that may be switched off. I’d look into that first.',
      ],
      [
        'What do you tell the customer with the wedding?',
        'Thank you! And I’d send a converted file by tonight. That person may have saved us from something very expensive.',
      ],
      [
        'How long should the machine keep making broken files?',
        'Always. After a week without anything new, I’d give it fewer cores. After each change to the code, it gets more again.',
      ],
    ],
    sheet: cheat(
      'When something crashes',
      'Ask: Who can send us such a file?|Look for: The place where it’s written, and not where it dies|Treat it as: A command, until proven otherwise|Second wall: The reader sits in a cage|Look for more: Billions of broken files|Somebody writes to you: Say thank you, today|New code: The dangerous part first',
    ),
    model: sim(
      'cyReturn',
      {},
      'Write over the note, and let the *secret letter* catch it.',
      'caught>=1',
    ),
  },
  {
    title: 'The new bank account',
    brief:
      'We’re a construction company with 80 employees. Last week, we paid an invoice for 62,000 euros for windows. The windows are here. But the window company says that it never got the money. In an email, they’d told us about their new bank account. The email came from the right address, and it was part of a real conversation. Our IT person says: “Our mail is safe.” What happened, and what do you change?',
    aim: 'Can you think about people and money, and not only about servers?',
    asks: [
      [
        'When was it paid?',
        'On Thursday. It’s Tuesday now.',
        'Then we should call the bank *now*, and talk afterward. In the first hours or days, money can sometimes be stopped. After that, hardly ever.',
      ],
      [
        'Did the email really come from their address?',
        'Yes. Letter by letter.',
        'Then probably somebody was in *their* mailbox, read along for weeks, and waited for a large invoice. Your mail can be perfectly safe, and that’s still how it goes.',
      ],
      [
        'Who may change a bank account in your system?',
        'Accounting. Two people.',
        'And who checks it? If it’s the same person who pays, then a single convincing email is enough.',
      ],
      [
        'How often does a supplier get a new account?',
        'Hm. Three or four times a month.',
        'So it’s rare. Then it can take ten minutes each time, and nobody will complain.',
      ],
    ],
    dials: [
      { name: 'Payments per month', min: 20, max: 5000, step: 10, start: 400 },
      { name: 'One in how many has a new account?', min: 10, max: 1000, step: 10, start: 100 },
      { name: 'Minutes to call back', min: 2, max: 60, step: 1, start: 10 },
      { name: 'Average invoice, in euros', min: 500, max: 200000, step: 500, start: 9000 },
    ],
    math: ([pay, one, min, sum]) => {
      const calls = pay / one,
        cost = (calls * 12 * min * 45) / 60
      return [
        ['Calls per month', calls < 10 ? calls.toFixed(1) : n0(calls)],
        ['Work per year', cost < 10 ? '€' + cost.toFixed(2) : euro(cost)],
        ['One false invoice costs', euro(sum)],
        ['It pays off with one in', n0(Math.max(1, sum / cost)) + ' years'],
      ]
    },
    say: ([pay, one, min, sum]) => {
      const cost = ((pay / one) * 12 * min * 45) / 60
      return `Calling back costs about ${euro(cost)} a year. ${sum > cost ? `If it stops one single false invoice every ${n0(sum / cost)} years, it has paid for itself.` : 'That’s more than one average invoice. So I’d only call back above a certain amount.'} No machine that I could sell you is that cheap.`
    },
    plan: wire(
      'Email:0:0|Change is waiting:1:0|Call the old number:1:1|Second person:2:0|Supplier’s file:3:0|Payment:3:1|Mail rules:0:1',
      '0>1 never straight in|2>1 “was that you?”|1>3 both agree|3>4 now it’s changed|4>5 a day later|6>0 less false mail',
      [2],
    ),
    steps: [
      [
        'Save what can be saved',
        'The bank gets a call while we’re still talking, and then the police. The window company needs to know that somebody’s in their mailbox, and by phone, because the thief would read an email. And nobody deletes anything.',
        2,
        1,
      ],
      [
        'A new account is never just typed in',
        'It goes into a waiting line. Somebody calls the supplier, at the number that’s been in our files for years. *Not* the one in the email. Then a second person says yes. Only then does it change.',
        5,
        4,
      ],
      [
        'And a few walls around it',
        'The first payment to a new account waits for a day, and the supplier gets a message about it. And our mail gets rules, so that at least nobody can write in *our* name. That wouldn’t have helped here, but it will next time.',
        7,
        6,
      ],
    ],
    looks: [
      table(
        'When|Chance to get it back\nthe same day|good\nafter two days|sometimes\nafter a week|hardly any',
      ),
      shape(
        row('email! phone= second_person= changed', '', { from: false }),
        'Another way, and another head',
      ),
      shape(
        spans(
          'false sender:0-1_mail_rules=|real mailbox, stolen:1-2_phone_call=|angry boss:2-3_two_people=',
          3,
          'who stops what',
        ),
        'Three tricks, and each has its own wall',
      ),
    ],
    twists: [
      {
        name: 'The boss calls in person',
        ask: 'Two weeks later, the boss is on the phone: “I’m with the notary. Transfer 90,000 right now, and don’t talk to anybody about it.” The voice is exactly right.',
        weak: 'If it’s clearly the boss’s voice, then it’s fine.',
        strong:
          'A voice can be made from a minute of video today. So I don’t check the voice, but the *way*. “I’ll call you back” is the sentence, at the number that I know. Hurry and secrecy together are the best sign that something’s wrong. And most of all, the boss has to say in front of everybody: nobody will ever be in trouble for calling me back. Otherwise, somebody will be too afraid to do it.',
        at: [2, 3],
        look: table(
          'Sign|What you do\nvery urgent|slow down\n“tell nobody”|tell somebody\na new account|the old number\na known voice|call back anyway',
        ),
      },
      {
        name: 'It takes too long',
        ask: 'After a month, somebody complains: “The supplier wasn’t there for three days, and we couldn’t pay!”',
        weak: 'Then we make an exception for suppliers we know.',
        strong:
          'The last one was a supplier that we’d known for eleven years. The exception would be exactly the hole. But I can make it easier: pay to the *old* account as long as the new one isn’t confirmed. That always works, and nobody has to wait. And each supplier tells us two numbers when we start, so there’s a second person to ask.',
        at: [1, 4],
        look: shape(
          slots('old_account=works_at_once=|new_account=after_the_call*', true),
          'Nobody waits for money, only for the change',
        ),
      },
      {
        name: 'Who was it?',
        ask: 'The boss wants to know who typed in the new account. Somebody should be fired.',
        weak: 'That’s only fair, after 62,000 euros.',
        strong:
          'That person did exactly what our process said. Anybody would’ve paid. If we fire them, the next one who notices something strange will keep quiet, for hours, and the first hours are worth 62,000 euros. I’d do the opposite, and ask them to help build the new process. They know best what such an email looks like.',
        at: [3],
        look: shape(
          bars('says_it_at_once:1= keeps_quiet:96!'),
          'Hours until the bank finds out. That’s what blame costs',
        ),
      },
    ],
    more: [
      [
        'Was it our mistake or theirs?',
        'Their mailbox and your process. Who pays for it is a question for lawyers, and it depends on the contract. I’d write into future ones that a new account is only valid after a call.',
      ],
      [
        'Do trainings with false emails help?',
        'A bit, and they never get it to zero. On a bad day, everybody clicks. So I’d train one thing only: what do I do if something’s strange? And I’d measure how many people *report* it.',
      ],
      [
        'What would you still check in your own mail?',
        'If somebody has set up a rule that forwards mail to an address outside. Thieves like to do that, and nobody ever looks there. It takes five minutes.',
      ],
    ],
    sheet: cheat(
      'When money changes its destination',
      'First: Call the bank, today|The right address: Proves nothing|Ask back: On another way, at the old number|Two people: One changes it, and another says yes|In a hurry and secret: Slow down|Exceptions: Are the hole|Afterward: Thank whoever speaks up',
    ),
    model: sim(
      'cyMail',
      {},
      'Protect our own name: all three *real* letters arrive, and nobody falls for a false one.',
      'real>=3 fooled<=0',
    ),
  },
]
