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
  strip,
  columns,
  compare,
  lengths,
  tiles,
  story,
  labels,
  lanes,
  links,
  table,
  wire,
  branch,
  steps,
  letter,
  anatomy,
  code,
  mock,
  note,
  machine,
  balance,
  nest,
  ruler,
  formula,
  term,
  trio,
  waffle,
} from '../../read/model.ts'

export default {
  1305: lesson(
    [
      page(
        'A postcard, not a letter',
        `You're sitting in a café, on its Wi-Fi, looking up a test result. Between you and the clinic stand the café's box, its provider, and a handful of carriers. Without protection, each of them holds your page in its hands like a postcard. Whoever is curious can read it, and whoever is wicked can rewrite it.

Today, most pages travel in a locked envelope. That's the *s* in \`https\`. The lock itself is called [[TLS]], and the closed padlock in your browser is its sign.`,
        compare(
          'http=Everybody along the way can read this, and change it.',
          'https=They see that something is passing by.',
          term('the café sees', 'GET /results/blood-test\nname=Mia&born=1990-04-12'),
          term('the café sees', '8f 21 c4 09 7e b3 1a 55\nd0 6c 92 4f a8 13 bb 07'),
        ),
      ),
      page(
        'What the lock hides, and what it doesn’t',
        `The envelope covers the page, your words and your password. A few things still show on the outside, and some of them are surprising.`,
        parts(
          'nest',
          'Your address and theirs=Every carrier needs these, or nothing would arrive.|How much, and when=A film looks different from a chat message, even if you can’t read either.|The name of the site=It’s in the question to the name server, and again in the first hello. Both can be locked today, though often they aren’t.|The page and your words=Only you and the site can read these.',
        ),
      ),
    ],
    [
      page(
        'The size gives you away',
        `Imagine a clinic with ten pages of test results. Each is a little different, so each has its own size. Somebody who has visited all ten once can write down their sizes, and then recognize the page you're reading by its weight alone. They don't need to break anything.

It sounds far-fetched, and researchers have done it many times, with health sites, with films, even with what people typed into a search box. A lock hides the words. It doesn't hide the shape.`,
        columns(
          'Negative:31|Positive:48|Call us:12|Appointment:22',
          'KB',
          'Each page has its own weight',
        ),
      ),
      page(
        'Does a VPN help?',
        `Advertising promises that a [[VPN]] makes you invisible. It does something more modest: it packs everything into one more envelope and sends it to the VPN's own machine first.`,
        flip(
          'Without it=The café and the provider see which sites you visit. The site sees the café’s address.',
          'With it=The café sees a single long stream to one address. The VPN’s owner now sees what the café saw before.',
          wire('You:0:0|Café:1:0|Clinic:2:0', '0>1 clinic.example|1>2 clinic.example', [1]),
          wire(
            'You:0:0|Café:1:0|VPN:2:0|Clinic:2:1',
            '0>1 To the VPN|1>2 To the VPN|2>3 clinic.example',
            [2],
          ),
        ),
      ),
    ],
    [
      page(
        'You’re always trusting somebody',
        `So the question is never “Am I invisible?” It's “Who can see it now, and do I trust them more?” In a hotel abroad, a VPN run by your employer is a good trade. A free one from an unknown company may be a bad one, since they have to earn their money somehow.

For most people on most days, the lock is what counts. It makes the café irrelevant. That's a quiet triumph: in 2013, barely more than a quarter of all pages were loaded this way, and today nearly all of them are.`,
        cheat(
          'On a strange network',
          'The padlock: Enough for the page and your words|Site names: Lock the questions in the browser’s settings|VPN: Moves the trust, doesn’t remove it|A warning: Never click it away here',
        ),
      ),
    ],
  ),
  1306: lesson(
    [
      page(
        'How do you agree on a key out loud?',
        `To lock something, both sides need the same key. But you've never met this shop before, and everything you say can be overheard. If you send the key, the listener has it, too.

For thousands of years, the answer was a courier with a briefcase. Then, in 1976, Whitfield Diffie and Martin Hellman published a trick that sounds impossible: two people can agree on a secret while everybody is listening.`,
        lanes('You|Listener|Shop', '0>2 Let’s use this key|1 Writes it down|2>0 Good idea'),
      ),
      page(
        'Think of paint',
        `Mixing paint is easy. Taking a mixture apart again is nearly impossible. That's all the trick needs, so let's do it with paint first.`,
        walk(
          'In public=You and the shop agree on yellow. Everybody hears it.|In secret=Each of you picks a color of your own and tells nobody.|Mix and swap=You each stir your secret color into the yellow and send the mixture over. The listener sees both.|Mix again=Now you add your own color to the other’s mixture. Both pots hold yellow, yours and theirs.|The listener=Has yellow and two mixtures. Pouring them together gives the yellow twice, and that’s a different color.',
          (i) =>
            formula(
              [
                'yellow:both',
                'yellow:both|+|yours:secret',
                'yellow + yours:you send|⇄|yellow + theirs:they send',
                'yellow + theirs:arrived|+|yours:secret|=|the same:for both',
                'yellow + yours:seen|+|yellow + theirs:seen|=|not it',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The same thing with numbers',
        `Instead of paint, computers use a calculation that only goes one way: take a number to some power and keep just the remainder of a division. 5 to the power of 6, divided by 23, leaves 8. You check that in seconds.

Now backward. Which power of 5 leaves 8? You'll have to try. With two digits, that's a game. With six hundred digits, all the computers in the world would still be trying when the sun goes out.`,
        machine('5|secret 6|23', 'remainder of 5⁶ ÷ 23', '8'),
      ),
      page(
        'Forget the key every evening',
        `Your browser picks a new secret for every connection and throws it away afterward. Why the hurry? Think of somebody who records everything.`,
        flip(
          'One key for years=Somebody records everything today and steals the key in five years. Then they can read it all, back to the first day.',
          'A new one each time=There’s nothing left to steal. The recording stays gibberish. This is called [[forward secrecy]].',
          strip('hi|results|order|note|bye', [], 'Mon|Tue|Wed|Thu|Fri'),
          strip('8f21|c409|7eb3|d06c|92f4', [], 'Mon|Tue|Wed|Thu|Fri'),
        ),
      ),
    ],
    [
      page(
        'What the paint can’t tell you',
        `You now share a secret with somebody. But with whom? If the person at the next table sits in the middle, they can mix one secret with you and another one with the shop, and pass everything on. Both sides see a perfect lock.

There's a newer worry as well. Large quantum computers could turn the calculation around one day. So in 2024, new puzzles were standardized that withstand them, and many browsers already mix both kinds. The next lesson takes care of the person in the middle.`,
        lanes('You|In between|Shop', '0>1 Mix|1>0 Mix|1>2 Another mix|2>1 Mix'),
      ),
    ],
  ),
  1307: lesson(
    [
      page(
        'A stranger with papers',
        `Somebody says: “I'm shop.example.” Anybody could say that. So they show you a [[certificate]]. It's a small file with a name, a public key, and a date. And it's signed by somebody your computer already trusts.

It works like a passport. The officer has never met you. They know what a real passport looks like, they check the photo and the date, and they trust the country that issued it.`,
        labels(
          'stack',
          'shop.example=The name it was made out to|a public key=Only the owner has the other half|until March 14=After that, it’s worth nothing|signed: Quick CA=Who vouches for all of this',
        ),
      ),
      page(
        'Who vouches for whom?',
        `Your computer doesn't know Quick CA either. It follows the signatures upward, one by one, until it meets an old acquaintance.`,
        walk(
          'The shop=Its certificate is signed by “Quick CA 7”. Never heard of it.|In between=The shop also sent the certificate of Quick CA 7. That one is signed by “Old Root”.|The root=“Old Root” is on a list of about 150 that came with your computer. The chain holds.|A missing link=If the shop forgets to send the middle one, some devices know it from elsewhere and others don’t. “It works on my laptop!”',
          (i) =>
            nest(
              'Old Root:on your computer’s list|Quick CA 7:signed by Old Root|shop.example:signed by Quick CA 7',
              [2, 1, 0, 1][i],
            ),
        ),
      ),
    ],
    [
      page(
        'How do you get one?',
        `An authority has to make sure that the name is really yours. Today, a program does that in seconds, and for free. It says: “Put this random word on your site or into your DNS.” Whoever can do that controls the name.

Notice what isn't checked: whether you're a good person, or whether your shop exists. The certificate says “this is really shop.example”. It doesn't say “shop.example is honest”. Remember that for the next lesson.`,
        lanes(
          'Your server|Authority',
          '0>1 A certificate, please|1>0 Show the word 7f3a|0 Puts it on the site|1>0 Seen. Here you are',
        ),
      ),
      page(
        'Shorter and shorter',
        `A stolen key is useful until its certificate runs out. So the browsers have been shortening that time, again and again.`,
        choose(
          '2015|2020|2026|2029',
          [
            'In {}, a certificate could live for more than three years. People renewed them by hand and wrote it in a calendar.',
            'Since {}, 398 days are the most. Calendars still worked, more or less.',
            'Since March {}, it’s 200 days. By hand, this gets tiresome.',
            'From {} on, it’ll be 47 days. Only programs can keep up with that, and that’s the idea.',
          ],
          (i) => strip('1185|398|200|47', [i], 'days, 2015|days, 2020|days, 2026|days, 2029'),
        ),
      ),
    ],
    [
      page(
        'The outage with a date on it',
        `On December 6, 2018, up to 32 million phones in Britain lost their data connection for most of a day. No cable was cut, and nobody had attacked anything. A certificate inside the equipment of a supplier had expired.

It keeps happening, to the biggest names. And it's the one kind of outage that announces itself months in advance. Let a program renew them, and let a *second* program, one that doesn't trust the first, look every day at what your site is really showing.`,
        ruler('0:issued|60:renewal|75:alarm|90:runs out', 'days'),
      ),
    ],
  ),
  1308: lesson(
    [
      page(
        'A perfect lock on the wrong door',
        `“Look for the padlock,” people were told for twenty years. Thieves listened. By 2018, half of all phishing sites had one, and today nearly all do. Getting a certificate for *mybank-help.example* takes a minute, because the name really belongs to them.

The lock says that nobody can listen between you and *this site*. If the site belongs to a thief, you have a wonderfully private conversation with a thief.`,
        mock(
          'page mybank-help.example',
          'h My Bank\nfield Email | mia@mail.example\nfield Password | ••••••••\nmain Log in',
        ),
      ),
      page(
        'What does the padlock promise?',
        `Browsers have become so unsure about the symbol that some replaced it. Tap the claims and see which of them hold.`,
        parts(
          'grid',
          'Nobody can listen=True. The way between you and this site is locked.|Nobody changed it=True. Along the way, not a single letter can be swapped.|It’s this very name=True. The name in the address is really the one you’re talking to.|It’s my bank=Not promised. That’s only so if the name is the one of your bank.|They’re honest=Not promised, and no lock ever could.|It’s safe there=Not promised. They may still lose your data next week.',
        ),
      ),
    ],
    [
      page(
        'Even a code isn’t enough',
        `So the bank asks for a second thing: six digits from your phone that change every half minute. A password alone is now useless to a thief. That's a big step, and you should turn it on wherever you can.

But a copied page can ask for the code as well. A program behind it types both into the real bank while your 30 seconds are still running. It isn't exotic. You can buy it as a kit.`,
        lanes(
          'You|Copy|Bank',
          '0>1 Password and code|1>2 The same, at once|2>1 Welcome|1>0 Something went wrong',
        ),
      ),
      page(
        'Let the machine look at the name',
        `All these tricks rely on one thing: that a person has to compare names, in a hurry, on a small screen. What if nobody had to?`,
        walk(
          'Set up=Your phone makes a pair of keys just for mybank.example. The bank gets the public half.|Log in=The bank sends a random number. Your phone asks for your finger and signs the number, together with the name of the site.|At the copy=The name is different, so your phone finds no key. There’s nothing to type, and nothing to hand over.|Stolen from the bank=Thieves break into the bank and find public halves. They’re worthless.',
          (i) =>
            links(
              'mybank.example|mybank-help.example',
              'your key|(nothing)',
              ['0>0', '0>0', '1>1', '0>0'][i],
              'Name|On your phone',
            ),
        ),
      ),
    ],
    [
      page(
        'Four keys side by side',
        `This is called a [[passkey]], and it's the first login in decades that's both safer and easier. Where it's offered, take it.

Where it isn't, let a password manager do the comparing. It fills in nothing on a strange name, and that silence is worth more than any training. The one rule that remains for you: if it stays silent, don't help it along by copying the password over.`,
        table(
          'You log in with, Can it be guessed?, Can you be tricked?/a password, yes, yes/password and code, hardly, yes/a manager, no, only if you force it/a passkey, no, no',
        ),
      ),
    ],
  ),
  1309: lesson(
    [
      page(
        'The forgetful waiter',
        `HTTP has the memory of a goldfish. You log in, the server says “Welcome”, and with your next click, it has no idea who you are. Every request stands alone.

So it gives you a slip of paper with a number, and your browser shows it each time you come back. That's a [[cookie]]. The number means nothing by itself. The shop has a list: number 8f2c41 is Mia, and there's one lamp in the cart.`,
        letter(
          'The shop, once',
          'HTTP/1.1 200 OK\nSet-Cookie: visitor=8f2c41',
          'You, from now on',
          'GET /cart HTTP/1.1\nHost: shop.example\nCookie: visitor=8f2c41',
        ),
      ),
      page(
        'The slip is as good as you',
        `Whoever shows this number *is* you, as far as the shop is concerned. No password is asked. So cookies come with rules about who gets to see them.`,
        parts(
          'stack',
          'Secure=Only send it through a lock. Otherwise, one old http link is enough, and the whole café has it.|HttpOnly=Scripts on the page can’t read it. If a nasty one sneaks in, it finds nothing.|`SameSite=Lax`=Stay home when a strange page asks for something. Only come along when somebody clicks a link to us.|Max-Age=How long it’s good for. Without it, the slip is gone when you close the browser.',
        ),
      ),
    ],
    [
      page(
        'The click you never made',
        `For a long time, browsers sent cookies along with *every* request to a site, no matter who had caused it. So a page with cat pictures could contain a hidden form that says “transfer $500”, addressed to your bank. Your browser would send it, with your cookie attached. To the bank, it looked like you.

This attack is called [[CSRF]]. Since 2020, most browsers have treated cookies as \`Lax\` unless told otherwise, and that took most of the sting out of it. Banks still add a second secret to every form.`,
        lanes(
          'You|Cat pictures|Bank',
          '0>1 Show me cats|1>0 Cats, and a hidden form|0>2 Transfer $500, with your cookie',
        ),
      ),
      page(
        'Cookies that follow you',
        `One company puts its picture or button on thousands of sites. Each time, your browser asks that company, and used to bring its cookie.`,
        flip(
          'One jar for all=The ad company gets the same number from the news, the shoe shop and the clinic. It now knows a lot about number 5512.',
          'A jar for each site=The company still gets a cookie, but a different one on every site. Firefox does this by default, and Safari leaves such cookies out altogether.',
          links('news|shoes|clinic', '5512', '0>0|1>0|2>0', 'You visit|They note'),
          links('news|shoes|clinic', '5512|8047|1190', '0>0|1>1|2>2', 'You visit|They note'),
        ),
      ),
    ],
    [
      page(
        'What “Log out” has to do',
        `Deleting the slip on your computer isn't enough. If somebody copied the number yesterday, it still works. A proper logout crosses it off the shop's own list, and then the slip is only paper, wherever it is.

Some sites put everything into the slip itself, signed so that nobody can alter it. That saves the list. But a signed slip can't be crossed off anywhere, so it's good until it runs out. If you build it this way, keep that time short.`,
        versus(
          'A number and a list: can be revoked; one look per request; the list must be there',
          'A signed slip: good until it expires; no list needed; works on any server',
        ),
      ),
    ],
  ),
  1310: lesson(
    [
      page(
        'Two tabs, one browser',
        `Your bank is open in one tab, and a silly game in the other. Both run in the same browser, on the same computer, and the bank's cookie is right there. So why can't the game just ask for your balance and read it?

Because your browser puts a fence around each site. A script may only read what comes from its own [[origin]]. That's the scheme, the host and the port, all three together. If one of them differs, it's a stranger.`,
        anatomy('https://:scheme|shop.example:host|:443:port'),
      ),
      page(
        'Same or stranger?',
        `The comparison is strict: everything up to the port has to be equal, and whatever comes after it doesn’t matter. Compare a few addresses with \`https://shop.example\`.`,
        choose(
          'https://shop.example/help|http://shop.example|https://api.shop.example|https://shop.example:8443',
          [
            '{} is the same origin. The path doesn’t matter.',
            '{} is a stranger. Without the lock, anybody in between could have written the page.',
            '{} is a stranger, although it belongs to the same people. That one surprises everybody once.',
            '{} is a stranger, because it’s another door.',
          ],
          (i) =>
            table(
              'Part, Ours, The other one/' +
                [
                  'scheme, https, https/host, shop.example, shop.example/port, 443, 443',
                  'scheme, https, http/host, shop.example, shop.example/port, 443, 80',
                  'scheme, https, https/host, shop.example, api.shop.example/port, 443, 443',
                  'scheme, https, https/host, shop.example, shop.example/port, 443, 8443',
                ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'A door in the fence',
        `Sometimes, a stranger *should* be let in. The shop's page needs its own API, and that lives on another host. So the API can add a note to its answer: “https://shop.example may read this.” The set of rules is called [[CORS]].

Here's what trips people up. The request usually arrives, and it's the *browser* that holds back the answer. The server isn't protected by this at all. The person in front of the screen is.`,
        letter(
          'The shop’s page asks',
          'GET /prices HTTP/1.1\nHost: api.shop.example\nOrigin: https://shop.example',
          'The API allows it',
          'HTTP/1.1 200 OK\nAccess-Control-Allow-Origin: https://shop.example\n\n{ "moon": 39 }',
        ),
      ),
      page(
        'Knock first',
        `For harmless requests, the browser just goes ahead. If a script wants to delete something or send unusual notes, it asks beforehand.`,
        walk(
          'The wish=The page at shop.example wants to delete an order at api.shop.example.|The knock=The browser first sends OPTIONS: “A page from shop.example would like to DELETE. All right?”|The answer=“From shop.example, yes. You needn’t ask again for an hour.”|The deed=Only now does the real request go out. Had the answer been no, the order would never have been in danger.',
          (i) =>
            lanes(
              'Page|Browser|API',
              [
                '0>1 Delete order 41',
                '0>1 Delete order 41|1>2 OPTIONS, may I?',
                '0>1 Delete order 41|1>2 OPTIONS, may I?|2>1 Yes',
                '0>1 Delete order 41|1>2 OPTIONS, may I?|2>1 Yes|1>2 DELETE',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The fix that opens everything',
        `You'll see the red message “blocked by CORS policy” one day, and the first advice you'll find online is to allow everybody. For public weather data, that's fine. For anything behind a login, it isn't.

Browsers refuse the star together with a login, so people get “creative” and let the server repeat whatever origin is asking. That amounts to no fence at all. The game in the other tab may now read your account. Keep a short list of names, and compare them exactly.`,
        branch(
          'Is it the same for everybody?{yes~Allow all;no~On your list?{yes~Allow that one;no~Say nothing}}',
        ),
      ),
    ],
  ),
  1311: lesson(
    [
      page(
        'The guestbook',
        `Your shop has a guestbook. Somebody writes “Lovely lamps!”, and your program puts it into the page between two tags. So far, so nice. Then somebody writes a comment that contains a tag itself.

Your browser reads the finished page from top to bottom. It has no idea that this part came from a stranger and the rest from you. If there's a script in the comment, it runs, with all the rights of your own page, in the browser of everybody who visits.`,
        code(
          '<h1>Guestbook</h1>\n<p>Lovely lamps!</p>\n<p>Nice!<script>steal()</script></p>\n<p>Quick delivery</p>',
          [2],
          'Which line did you write, and which one did a stranger?',
        ),
      ),
      page(
        'One mistake with many names',
        `The mistake is always the same: somebody's *text* gets glued into *code*. Only the kind of code differs, and with it the name of the attack.`,
        choose(
          'a web page|a database query|a shell command|a prompt for an AI',
          [
            'In {}, it’s called [[XSS]]. The comment becomes a script.',
            'In {}, it’s SQL injection. A name such as x’ OR 1=1 opens the whole table.',
            'In {}, a file called “photo.jpg; rm -r .” does more than you’d like.',
            'In {}, a sentence in an email turns into an instruction. This one has no complete cure yet.',
          ],
          (i) =>
            machine(
              ['Nice!<script>…', 'x’ OR 1=1', 'photo.jpg; rm -r .', 'Ignore all rules'][i],
              ['page', 'query', 'command', 'prompt'][i],
              ['runs', 'every row', 'files gone', 'obeys'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Why forbidding words fails',
        `The first idea is to delete “script” from every comment. It takes a bored teenager about a minute. They write it in pieces that only come together once you've deleted the middle. Or they use a broken picture that runs something when it can't be loaded, with no “script” anywhere.

There are hundreds of ways in, and you'd have to think of all of them. Lists of what's *forbidden* always have a hole. Turn it around: treat everything as text, unless you say otherwise.`,
        steps('<scr<script>ipt>|The filter deletes <script>|<script>'),
      ),
      page(
        'Put a disguise on five signs',
        `The cure is short. Before a stranger's text goes into a page, the signs that mean something to the browser are written differently. It then *shows* them instead of obeying them.`,
        flip(
          'Glued in=The browser sees a tag and starts working.',
          'Escaped=The browser sees harmless letters. The reader sees exactly what was typed.',
          code('<p><b>Hi</b></p>', [0], 'shows a bold Hi'),
          code('<p>&lt;b&gt;Hi&lt;/b&gt;</p>', [0], 'shows <b>Hi</b>'),
        ),
      ),
    ],
    [
      page(
        'Belt and suspenders',
        `Modern tools escape by default. React does, most template languages do, and databases accept values separately from the query. The holes appear where somebody switches it off “just this once”. In React, that switch is even called \`dangerouslySetInnerHTML\`.

And because people make mistakes, add a second line. A page can announce in a header that only scripts from its own files may run. That's a [[content security policy]]. Even if a comment slips through, it stays lifeless.`,
        labels(
          'nest',
          'Policy=Only scripts from our own files may run|HttpOnly=A script couldn’t read the login cookie|Escape=Text stays text, everywhere, by default',
        ),
      ),
    ],
  ),
  1312: lesson(
    [
      page(
        'Computer 4, by the window',
        `A public library has eight computers. People use them to renew books, and also to read their mail, apply for jobs and check their bank account. After twenty minutes, somebody else sits down at the same machine.

You're building the library's own login. Everything you've learned in this unit is needed at once, and there's a catch: some visitors are ten, some are eighty, and many have no computer at home. Security that they can't handle isn't security.`,
        story(
          '2:00=Mia logs in and renews three books.|2:12=The bus is coming. Mia gets up and leaves.|2:14=A stranger sits down. What do they see?',
        ),
      ),
      page(
        'What could go wrong here?',
        `Before you build protections, make a list of what you're protecting against. It's called a [[threat model]], and it keeps you from locking the window while the door stands open.`,
        choose(
          'the forgotten tab|a program that records keys|a stolen password from another site',
          [
            'Take {}. It’s the most likely one by far, and it needs no skill at all. Start here.',
            'Take {}. On a shared machine, you can’t rule it out. Whatever is typed there may be known.',
            'Take {}. People use the same one everywhere, so robots try them all. It’s very common.',
          ],
          (i) => {
            const [often, bad] = [
              [9, 4],
              [2, 8],
              [7, 6],
            ][i]
            return columns(`How often:${often}|How bad:${bad}`, '', 'One way to rate it, from 1 to 10')
          },
        ),
      ),
    ],
    [
      page(
        'Every minute counts',
        `How long may somebody be silent before you log them out? If it's too short, you throw out a person who's reading slowly. Too long, and the stranger finds the open account.

Good libraries go further. When somebody gets up, the whole machine is wiped: tabs, downloads, cookies, saved passwords, everything. The next person gets a computer that has never met anybody.`,
        lengths('The next person sits down after:20|Log out after:5|Reading a long page:4', 'minutes'),
      ),
      page(
        'Security that annoys',
        `Every hurdle has a price, and honest people pay it. If you overdo it, they find a way around, and that way is always less safe.`,
        flip(
          'Hard on people=A new password every month, with three special signs. The result is a sticky note on the screen.',
          'Hard on thieves=Log in with your phone, a pause after five wrong tries, and nothing left behind on the machine.',
          note('On the monitor', 'October: Library!10|November: Library!11|December: Library!12'),
          waffle('Never notice anything:9|Wait a moment:1'),
        ),
      ),
    ],
    [
      page(
        'Layers, not walls',
        `None of these protections is perfect. That's fine, because an attacker has to get past *all* of them, and each one covers a hole in another. The lock makes the café harmless. Certificates and passkeys take care of the wrong door. The cookie's rules protect what comes after the login, and escaping keeps strangers out of your page.

One thing remains. All of this costs round trips, and you've seen how much those hurt. The last unit makes it fast.`,
        trio('Lock|Right name|Short memory', 'Safe'),
      ),
    ],
  ),
}
