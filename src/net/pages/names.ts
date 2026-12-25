import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  versus,
  cheat,
  note,
  strip,
  columns,
  compare,
  lengths,
  tiles,
  story,
  labels,
  lines,
  atlas,
  anatomy,
  lanes,
  links,
  table,
  term,
  wire,
  runs,
  branch,
  ruler,
  steps,
  stack,
  mock,
  chips,
  folders,
  waffle,
} from '../../read/model.ts'

export default {
  1281: lesson(
    [
      page(
        'Five questions in one line',
        `A web address looks like gibberish until you notice that it answers five questions. How do we talk? With which machine? Which page? With what wishes? And where on that page?

Each part has its own sign in front, so that a program can take the line apart without thinking. Once you can see the seams, you'll read addresses the way a mechanic listens to an engine.`,
        anatomy(
          'https://:how|shop.example:which machine|/lamps:which page|?color=blue:with wishes|#reviews:where on it',
        ),
      ),
      page(
        'Who gets to read what?',
        `The parts go to different readers. None of the outsiders needs the whole line, and none of them gets it.`,
        walk(
          'The name=`shop.example` goes to a name server. It’s the only part that leaves without a lock.|The path=`/lamps` travels inside the lock, to the shop itself. Your provider doesn’t see it.|The wishes=`?color=blue` rides along with the path. The shop can filter its list before it answers.|The place=`#reviews` never leaves the browser. It waits until the page is there and then scrolls down.',
          (i) =>
            wire(
              'Browser:0:0|Name server:1:0|Shop:1:1',
              ['0>1 The name', '0>2 The path', '0>2 The wishes', '0>1x Not sent|0>2x Not sent'][i],
              [[1], [2], [2], [0]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Signs that need a disguise',
        `What if you search for a shop called *Cups & Co?* The \`&\` and the \`?\` already have jobs in an address. So they travel in disguise: a percent sign and two characters that stand for the letter. A space becomes \`%20\`, and an ampersand \`%26\`.

Browsers do this for you. Programs have to do it themselves, and forgetting it is one of the oldest bugs on the web. It works with every test word until somebody types an apostrophe or an umlaut.`,
        links('space|&|?|é', '%20|%26|%3F|%C3%A9', '0>0|1>1|2>2|3>3', 'You type|The address says'),
      ),
      page(
        'What belongs in an address?',
        `Whatever stands in the address can be bookmarked, shared and found again. It also ends up in histories and logs. So the question is always who should be able to see it.`,
        choose(
          'a color filter|a page number|a password|the text of a letter',
          [
            'Put {} into the address. Then a friend who gets the link sees the same blue lamps.',
            'Put {} into the address, too. The back button works, and so does a bookmark.',
            'Never put {} there. It would show up in the history, in logs, and in every link that’s copied.',
            'Send {} in the body of the request instead. It’s too long, and it’s nobody else’s business.',
          ],
          (i) =>
            term(
              'access.log',
              [
                'GET /lamps?color=blue',
                'GET /lamps?color=blue&page=2',
                '! GET /login?password=Sunflower7',
                'POST /letters',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Addresses are promises',
        `Somebody prints your address on a flyer. Another one saves it for a trip next year. If you rebuild the site and all the old addresses break, you've broken a small promise to each of them.

Good addresses survive redesigns, because they name the thing and not the technology behind it. \`/lamps/moon\` will still make sense in ten years. \`/index.php?id=4711&s=3\` won't.`,
        versus(
          'Lasts: /lamps/moon; /2026/spring-sale; /help/returns',
          'Breaks: /index.php?id=4711; /new-shop-v2/item; /tmp/test7',
        ),
      ),
    ],
  ),
  1282: lesson(
    [
      page(
        'The phone book nobody owns',
        `Machines need numbers, and people remember names. Somebody has to translate. In 1983, this was still done with a single text file that every computer downloaded from an office in California. Then the file got too long, and the phone kept ringing.

Its successor is called [[DNS]], and it has no center. No machine knows all the names. Each one knows only whom to ask next, and that's enough to find any of more than 350 million names in a blink.`,
        branch('The root{~.example{~shop.example;~tea.example};~.org;~.jp}'),
      ),
      page(
        'Read from right to left',
        `The way down starts at the end of the name. Your computer doesn't walk it alone. It asks a [[resolver]], usually at your provider, and this one does the legwork.`,
        walk(
          'The root=“Where is shop.example?” The root doesn’t know, but it knows who’s in charge of everything ending in .example.|The ending=The servers for .example don’t know either. But they know which name server the shop has chosen.|The shop’s own=This one knows. “203.0.113.10, and you may remember that for five minutes.”|Back to you=The resolver passes on the answer and keeps a copy for the next person who asks.',
          (i) =>
            wire(
              'You:0:1|Resolver:1:1|Root:2:0|.example:2:1|ns1.shop:2:2',
              ['1<>2 Who knows?', '1<>3 Who knows?', '1<>4 The number?', '0<>1 203.0.113.10'][i],
              [[2], [3], [4], [0]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Thirteen names, two thousand machines',
        `The root has 13 names, from a to m, because that many fit into one small packet when it was designed. It sounds fragile. In truth, about 2,000 machines all over the world share these names. When you ask one of them, the nearest answers.

They're also asked far less often than you'd think. Your resolver learned who runs .com long ago and remembers it for two days. Most questions never get that far up.`,
        lengths('Names:13|Operators:12|Machines:2000', '', 'The root of all names'),
      ),
      page(
        'How long does it take?',
        `The first question of the day is the slowest. After that, the resolver knows part of the way already. Compare four of them.`,
        choose(
          'a new name with a new ending|a new name with a known ending|a new part of a known name|a name that was asked just now',
          [
            'For {}, the resolver starts at the root. Three questions, about 80 milliseconds.',
            'For {}, it skips the root. Two questions, about 65 milliseconds.',
            'For {}, such as mail.shop.example, a single question is enough. About 40 milliseconds.',
            'For {}, the answer is still in memory. One millisecond, and nobody else was bothered.',
          ],
          (i) => columns('All three:84|Two:66|One:42|None:1', 'ms', ['', '', '', ''][i]),
        ),
      ),
    ],
    [
      page(
        'Your resolver knows a lot about you',
        `Think about who sees all your questions. The resolver learns every name you look up: the bank, the doctor, the job site. By default, it's run by your provider, and the questions travel in plain text.

You can choose another one in your settings, and modern browsers can send these questions through a lock. That hides them from the café. It doesn't hide them from the resolver itself, so you're choosing whom to trust.`,
        compare(
          'In plain text=Everybody along the way can read which names you ask for.',
          ':lock: Through a lock=Only the resolver can. Pick one that you’d tell.',
          term('the café sees', 'who is shop.example?\nwho is clinic.example?\nwho is jobs.example?'),
          term('the café sees', '# encrypted\n8f 21 c4 09 7e b3\n1a 55 d0 6c 92 4f'),
        ),
      ),
    ],
  ),
  1283: lesson(
    [
      page(
        'Best before',
        `Every answer comes with a date, like milk. It's called the [[TTL]], time to live, and it's given in seconds. Until it runs out, resolvers and browsers may use the answer again without asking.

Without it, DNS would collapse under its own success. With it, one answer serves thousands of people. The price is that a change needs time to get around, and that you can't call the old answers back.`,
        term(
          '~',
          '$ dig shop.example\nshop.example.   300   IN  A  203.0.113.10\n# 300 seconds, then ask again',
          [1],
        ),
      ),
      page(
        'Short or long?',
        `You choose this number yourself, separately for each record. It's a trade between a quiet life and a quick change.`,
        dial(
          'Minutes an answer lives',
          '1|5|*60|1440',
          (n) =>
            n === 1
              ? `With {} minute, a change is everywhere at once, and your name server gets 60 questions an hour from every resolver.`
              : n === 5
                ? `With {} minutes, you can react quickly. Good for a site that may have to move in an emergency.`
                : n === 60
                  ? `With {} minutes, it’s a calm middle way. Most sites are fine with this.`
                  : `With {} minutes, a full day, hardly anybody has to ask. And after a mistake, you’ll wait a full day, too.`,
          (n) => columns(`Questions an hour:${n === 1440 ? 0.04 : 60 / n}|Longest wait in minutes:${n}`),
        ),
      ),
    ],
    [
      page(
        'The myth of the spreading change',
        `“It takes up to 48 hours for DNS to spread.” You'll read this everywhere, and it paints the wrong picture. Nothing spreads. Your new number is on your name server at once.

What takes time are the old answers out there, each ticking down on its own. Two people in the same room can see two different shops, because their resolvers asked at different moments. Neither of them can do anything about it.`,
        runs(
          'Your server:old new new new new new|Resolver A:old old new new new new|Resolver B:old old old old old new',
          [1],
        ),
      ),
      page(
        'Even “no” is remembered',
        `Here's one that catches everybody once. You look for a name that doesn't exist yet. Then you create it, look again, and it's still missing.`,
        walk(
          'Too early=At 9:00, you try new.shop.example. The answer is: no such name. Your resolver remembers it.|Create it=At 9:01, you add the record. On your own server, all is well.|Still missing=At 9:02, you try again. The resolver repeats the *no* from its memory without asking.|Suddenly there=At 9:30, the *no* has expired. Now it works, and you haven’t changed anything.',
          (i) =>
            links(
              'Your server|Your resolver',
              'no such name|203.0.113.10',
              ['0>0|1>0', '0>1|1>0', '0>1|1>0', '0>1|1>1'][i],
              'Who|Says',
            ),
        ),
      ),
    ],
    [
      page(
        'Where answers hide',
        `When you see an old number, ask yourself which memory it comes from. There are at least four between you and the truth, and each can be emptied or avoided in its own way.

The quickest test goes around all of them: ask the shop's own name server directly. If it says the right thing, your record is correct, and all that's left to do is wait.`,
        cheat(
          'Four memories',
          'The browser: Forgets when you restart it|Your computer: Has a command for flushing it|The home router: Forgets after a restart|The provider’s resolver: Out of your hands. It has to run out|The truth: dig @ns1.shop.example shop.example',
        ),
      ),
    ],
  ),
  1284: lesson(
    [
      page(
        'A name can have several answers',
        `So far, a name had one number. In fact, it's more like a card in a card file, with several lines on it. One says where the website is, another where the mail goes, and a third one proves something to somebody.

Each line has a type. When you ask, you say which type you want: “Where is the website of shop.example?” is a different question from “Who takes its mail?”`,
        table(
          'Type, Answers the question, Example/A, Where is it?, 203.0.113.10/AAAA, And over IPv6?, 2001:db8::10/CNAME, What’s its real name?, shop.example/MX, Who takes the mail?, mail.shop.example/TXT, Any notes?, v=spf1 …',
        ),
      ),
      page(
        'A nickname, not a copy',
        `A [[CNAME]] says: “I'm only another name for that one. Ask again there.” It saves you from writing the same number in ten places.`,
        flip(
          'With numbers=Ten names, each with its own number. When the server moves, you have ten lines to change, and you’ll forget the ninth.',
          'With nicknames=Nine of them point to the tenth. When the server moves, you change a single line.',
          links('www|blog|help', '203.0.113.10|203.0.113.10 |203.0.113.10  ', '0>0|1>1|2>2'),
          links('www|blog|help', 'shop.example', '0>0|1>0|2>0', '', [0]),
        ),
      ),
    ],
    [
      page(
        'Mail takes another door',
        `Letters to hello@shop.example don't go to the web server. The [[MX]] record names the machine that takes them, and that's why a shop can have its website in one place and its mail in another.

A classic accident follows from this. Somebody moves the website to a new provider, copies the A record and forgets the MX. The site looks great. Two days later, somebody wonders why it's so quiet.`,
        wire(
          'Visitor:0:0|Letter:0:1|shop.example:1:0|Web server:2:0|Mail server:2:1',
          '0>2 A?|1>2 MX?|2>3 203.0.113.10|2>4 mail.shop',
          [2],
        ),
      ),
      page(
        'Notes for strangers',
        `A TXT record can hold any text. People have found clever uses for it, most of them about trust: only the owner of a name can put a note there.`,
        parts(
          'grid',
          '“This is mine”=A service gives you a random word. You write it into a TXT record, and it knows that the name belongs to you.|“These may write for me”=A list of machines that are allowed to send mail for the shop. Others end up in the spam folder.|“This is my signature”=A public key, so that receivers can check whether a letter was changed on the way.',
        ),
      ),
    ],
    [
      page(
        'Handle with care',
        `This little table decides whether anybody can find you. It rarely changes, so nobody is in practice, and every typo goes live at once.

Before you touch it, write down the old values. Change one line at a time. Then ask for the record from outside, with the exact type, before you go home. It takes five minutes and has saved many a weekend.`,
        cheat(
          'Before you change a record',
          'Copy the old zone: You’ll want it back|One line at a time: So you know what did it|Type the dot: Some tools want one at the end of a name|Check from outside: dig, with the type you changed|Mail, too: Send yourself a letter',
        ),
      ),
    ],
  ),
  1285: lesson(
    [
      page(
        'Everybody moves, nobody notices',
        `The shop gets a new home with a faster provider. New server, new number. For the visitors, nothing should happen. No “back soon” sign, no error, not even a hiccup.

You know what stands in the way: old answers that are still good for hours. For a while, some people will knock at the old door and others at the new one. The trick is to be home at both.`,
        wire(
          'Customer A:0:0|Customer B:0:1|Old server:1:0|New server:1:1',
          '0>2 Old answer|1>3 New answer',
          [2, 3],
        ),
      ),
      page(
        'The plan in five steps',
        `People who do this for a living follow the same order every time. Go through it and watch the three rows.`,
        walk(
          'Shorten=Two days before, cut the TTL to five minutes. Then wait until the old, long answers have run out.|Copy=Set up the new server with everything the old one has. Test it under a temporary name.|Switch=Change the number. The first visitors arrive within seconds.|Overlap=Leave the old server on. It serves the stragglers, or passes them along to the new one.|Tidy up=When its log is silent, switch it off and set the TTL back to an hour.',
          (i) =>
            runs(
              'TTL:day 5min 5min 5min hour|Old server:on on on on off|New server:- on on on on',
              [i],
              true,
            ),
        ),
      ),
    ],
    [
      page(
        'The step that gets skipped',
        `Most failed moves skip the first step. Somebody cuts the TTL and changes the number in the same minute, and thinks that's the same thing.

It isn't. A resolver that asked an hour ago was told “good for a day”. It won't ask again until tomorrow, so it'll never hear about your five minutes. The short time only helps those who come after it. That's why you have to wait out the *old* time first.`,
        compare(
          'Cut and move at once=The old answers are good for a full day. Some people are lost until tomorrow.',
          'Cut, wait a day, move=By then, everybody holds an answer that’s good for five minutes.',
          lines('Still at the old door:100 83 67 50 33 17 0', '24 hours', '%'),
          lines('Still at the old door:100 0 0 0 0 0 0', '24 hours', '%'),
        ),
      ),
      page(
        'What about the orders?',
        `A page can be served from two places. A list of orders can't, or you'd have two lists. While both servers are running, somebody has to decide where new orders go.`,
        choose(
          'both write to one database|the old server becomes read-only|the old server passes everything on',
          [
            'If {}, there’s no gap at all. For a few hours, the database is far away from one of them, and that’s bearable.',
            'If {}, visitors can look around but not buy. It’s simple and honest, and fine for a quiet night.',
            'If {}, nobody ever sees a difference. The old machine is just a mail forwarder until you turn it off.',
          ],
          (i) =>
            wire(
              'Late visitor:0:0|New visitor:0:1|Old server:1:0|New server:1:1|Orders:2:1',
              [
                '0>2 Buy|1>3 Buy|2>4 Write|3>4 Write',
                '0>2 Look|1>3 Buy|2>4x Closed|3>4 Write',
                '0>2 Buy|2>3 Pass on|1>3 Buy|3>4 Write',
              ][i],
              [[4], [2], [2]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The way back',
        `A good plan has a way back. As long as the old server is running and the TTL is short, you can return within five minutes: change the number again, done.

Once you've switched it off, that's over. So don't tidy up on the evening of the move, no matter how good it feels. The day after, a customer will find the one page you forgot. You'll be glad that the old machine still knows it.`,
        ruler('0:the move|1:everybody’s there|24:first full day|72:switch it off', 'hours'),
      ),
    ],
  ),
  1286: lesson(
    [
      page(
        'It depends on who’s asking',
        `Ask for the same name in São Paulo and in Tokyo, and you may get two different numbers. Neither is wrong. A name server can look at where the question comes from and name the closest machine.

For the visitor, this turns 280 milliseconds into 20. And since nothing else changes, not even the address in the browser, nobody ever finds out how clever it was.`,
        atlas('São Paulo>New York:77 ms|Tokyo>Singapore|Lagos>Frankfurt|Sydney>Singapore'),
      ),
      page(
        'Three ways to choose',
        `When there are several machines, the name server needs a rule for whom to send where. The simplest one is surprisingly common.`,
        parts(
          'row',
          'Take turns=The first visitor gets machine A, the next one B, then C. Everybody has the same work, and nobody asks whether they’re near.|By weight=The new machine gets 5 percent of the visitors, to see how it does. If all goes well, tomorrow it gets 50.|By distance=The nearest one wins. The server guesses the place from the address of the resolver, which usually sits close to you.',
        ),
      ),
    ],
    [
      page(
        'Send nobody to a dark house',
        `If one of the machines fails, a name server that doesn't know about it will keep sending people there. A third of the visitors see an error, and the others tell them that it works fine for them.

So it needs a [[health check]]: every few seconds, it asks each machine for a small page. If there's no answer three times in a row, that machine is taken off the list. Now you see why the TTL matters again, since it decides how long people keep the old answer.`,
        runs('Check:ok ok fail fail fail ok|On the list:yes yes yes yes no no', [4], true),
      ),
      page(
        'One address, many places',
        `There's a second trick, and it doesn't need the name server at all. Do you remember that networks tell each other which addresses they can reach?`,
        flip(
          'Different answers=Each place has its own number, and the name server picks one for you. A change has to wait for the TTL.',
          'The same answer=All places announce the *same* number, and the routers bring you to the closest one. If a place fails, its rumor stops, and traffic flows to the next. It’s called [[anycast]].',
          wire(
            'Visitor:0:1|Berlin:2:0|Tokyo:2:2|Name server:1:1',
            '0>3 Where?|3>1 192.0.2.1|3>2 192.0.2.2',
            [3],
          ),
          wire('Visitor:0:1|Berlin:2:0|Tokyo:2:2|Router:1:1', '0>3 192.0.2.7|3>1 Near|3>2x Far', [3]),
        ),
      ),
    ],
    [
      page(
        'The outage that took itself out',
        `On October 4, 2021, Facebook, Instagram and WhatsApp vanished for almost six hours. A routine command cut the links between its data centers. Its name servers noticed that they couldn't reach home, decided they were unhealthy, and took back their routes, just as they'd been taught.

Suddenly nobody on Earth could look up the names. The tools for the repair relied on them, too. Even the door locks of some buildings did.`,
        steps(
          'A command cuts the links|Name servers withdraw|No names, no tools|Engineers drive to the building',
        ),
      ),
    ],
  ),
  1287: lesson(
    [
      page(
        'Which part was bought?',
        `Anybody can register a free name for a few dollars, and whoever owns it can put anything in front. If I own \`help-desk.example\`, I can create \`mybank.example.help-desk.example\` in a minute, for free, without asking the bank.

So there's only one question that matters: which part did somebody buy? It's the last two pieces before the first slash, such as \`help-desk.example\`. Read from the right, and most tricks fall apart.`,
        anatomy('mybank.example.:decoration|help-desk.example:the owner|/login:anything they like'),
      ),
      page(
        'Letters that aren’t what they seem',
        `The alphabet you type isn't the only one. Cyrillic and Greek have letters that look exactly like yours and are different ones for a machine.`,
        choose(
          'mybank with a Cyrillic а|rnybank with r and n|a shop with the digit 1 for an l|mybank.example with a new ending',
          [
            'In {}, only one letter is foreign. Machines write such a name as xn--mybnk-6ve, and browsers show that when alphabets are mixed.',
            'In {}, two letters pose as an m. In a small font, nearly everybody reads it wrong.',
            'In {}, a number stands in for a letter. It’s old and simple, and it still works on people in a hurry.',
            'For {}, somebody registered .shop or .help in place of the ending you know. The front is flawless.',
          ],
          (i) =>
            chips(
              ['m|y|b|а|n|k', 'r|n|y|b|a|n|k', 's|h|e|1|f', 'mybank|.|help'][i],
              [[3], [0, 1], [3], [2]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Don’t rely on sharp eyes',
        `You could train yourself to check every address. On a phone, in a hurry, with half the line cut off, you'd still fail one day. Everybody does, including people who teach this.

What works better is not having to look. A password manager compares the names letter by letter and stays silent on the wrong page. And for anything that matters, take your own bookmark instead of the link in the message.`,
        versus(
          'Relies on you: compare every letter; notice the odd ending; never be in a hurry',
          'Relies on the machine: the manager stays silent; passkeys fit one name only; your own bookmark',
        ),
      ),
      page(
        'How a trap is built',
        `It helps to know the steps from the other side. At nearly every one of them, somebody can break the chain.`,
        walk(
          'A name=A lookalike is registered. Large companies watch the lists of new names and object quickly.|A copy=The login page is copied, which takes minutes. A lock symbol comes with it, for free.|A message=“Your parcel is waiting.” Mail services check the sender’s records and sort out most of these.|A visit=You click. The browser compares the address with a list of known traps and may warn you.|A password=The manager offers nothing, because this name isn’t the one it knows.',
          (i) =>
            strip(
              'Name|Copy|Message|Visit|Password',
              [i],
              'registry|nobody|mail filter|browser|manager',
            ),
        ),
      ),
    ],
    [
      page(
        'If you run the site',
        `The best defense begins with the honest side. Use one name for everything, and never send people to *mybank-security-update.example*, even if it's really yours. Each time you do, you're teaching your customers that odd names are normal.

Let no name expire that you've ever printed on something. Old names get snapped up within hours, together with everybody who still trusts them.`,
        tiles(
          'One name=Put new things in front or behind, such as `help.mybank.example`. Never use a new name.|No surprises=Say in every message where people should go by themselves, without a link.|Keep the old ones=A forgotten name costs ten dollars a year. Losing it costs far more.',
        ),
      ),
    ],
  ),
  1288: lesson(
    [
      page(
        '8:40, and the shop is gone',
        `The phone rings. “Your website doesn't exist anymore.” Yesterday evening, everything was fine. You haven't touched anything, or at least you don't think so.

“Doesn't exist” is a valuable hint. It means that no number was found, so there's no point in looking at the server yet. You start with the name and work your way down, exactly as a resolver would.`,
        mock(
          'page shop.example',
          'h This site can’t be reached\np shop.example’s server address could not be found.\nmain Try again',
        ),
      ),
      page(
        'Four questions in the right order',
        `Every one of these takes about ten seconds, and each answer rules out a whole group of causes. Keep to the order.`,
        walk(
          'Is there a number?=`dig +short shop.example`. If nothing comes back, the trouble is in the names.|Who’s responsible?=`whois shop.example`. Has the name expired? Are the name servers the right ones?|What does the source say?=`dig @ns1… shop.example` asks the shop’s own server and skips all memories.|Does anybody answer?=`curl -I https://shop.example`. If the number is right, look at the machine and its certificate.',
          (i) =>
            term(
              '~',
              [
                '$ dig +short shop.example\n! (nothing)',
                '$ whois shop.example\nPaid until: 2026-12-20\n! Status: expired, on hold',
                '$ dig +short @ns1.names.example shop.example\n203.0.113.10',
                '$ curl -I https://shop.example\nHTTP/2 200',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What the answers tell you',
        `Put the results side by side and the cause is nearly always obvious. What makes it hard in real life is skipping a step, because you're sure that this one can't be it.

Notice the third row. Your own server says one thing, and the rest of the world another. That's not an error. It's an old answer with some minutes left on it.`,
        table(
          'What dig says, What the source says, Likely cause/nothing, nothing, The name expired or the record is gone/nothing, a number, Wrong name servers are listed/old number, new number, An old answer that still counts/right number, right number, Not the name. Look at the server',
        ),
      ),
      page(
        'It’s always the credit card',
        `The most common reason for a vanished name is banal: nobody paid. The person who registered it left the company, and the reminders went to their old mailbox.`,
        dial(
          'Days after the name ran out',
          '0|*5|35|75',
          (n) =>
            n === 0
              ? `On day {}, the site is already dark. Pay now, and it’s back within the hour.`
              : n === 5
                ? `After {} days, you can still renew at the normal price. It’s embarrassing, and nothing worse.`
                : n === 35
                  ? `After {} days, you’ll pay a fee of a hundred dollars or more to get it back.`
                  : `After {} days, the name is free. Programs are waiting to grab it within the second.`,
          (n) => ruler(`0:runs out|30:fee|75:free for all|${n === 0 ? 1 : n}:today`, 'days'),
        ),
      ),
    ],
    [
      page(
        'So that it never happens again',
        `Names are the one part of the internet that's paid by the year, and that's why they get forgotten. Three habits take care of it, and none of them needs any skill.

With this, you know how to get from a name to a number and how to find the break. Next, we'll follow the packets themselves. What happens when one of them doesn't arrive?`,
        note(
          'Pinned to the wall',
          'Renewal: automatic, with two cards|Mailbox: names@, read by three people|Calendar: check all names in January|Watchdog: asks for the site every minute',
        ),
      ),
    ],
  ),
}
