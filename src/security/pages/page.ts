import { choose, code, compare, flip, lesson, page, story, table, walk } from '../../read/model.ts'
import { cells, lines, row, shape, slots, web } from '../../structures/draw.ts'

export default {
  3115: lesson(
    [
      page(
        'Everybody’s in the same house',
        `Your browser is like the Marabou. In one room, there’s your bank, and in the next one, a free game that you found ten minutes ago. Both of them can run programs. You’re logged in at the bank. So what keeps the game from simply looking over and reading your balance?

It isn’t politeness. It’s a rule that’s been in every browser since 1995, and nearly everything on the web relies on it: a page may only read what comes from its own [[origin]].`,
        shape(
          web('game:0:0! browser:1:0* bank:2:0=', 'game>browser:may_I? browser-bank:no', '', 80),
          'The browser sits in between',
        ),
      ),
      page(
        'Three parts of an address',
        `So what’s an origin? It’s the first part of the address, and the browser compares it letter by letter. Point at a part.`,
        choose('https://|bank.example|:443|/account', [
          'The beginning {} counts. A page over http could’ve been changed by anybody on the way, so it doesn’t belong to the family.',
          'The name {} counts, and it has to be exactly the same. Even `www.bank.example` is somebody else.',
          'The port {} counts. Mostly you don’t see it, because 443 is the usual one.',
          'The page {} *doesn’t* count. All pages of one origin trust each other. That’s important if you host pages for other people.',
        ]),
      ),
    ],
    [
      page(
        'Not reading, but sending',
        `Now look at the small print. The game can’t *read* anything from the bank. But it may show a picture from there, load a script from there, and even *send* a form there. The web was built that way: every page can link to every other page.

So the rule protects what you see, and not what you do. Keep that in mind. Two of the next lessons are about tricks that don’t have to read anything at all.`,
        table(
          'A strange page wants to …|Allowed?\nread the text on your page|no\nread an answer from your server|no, unless you allow it\nshow your picture|yes\nload your script|yes\nsend you a form|yes',
        ),
      ),
    ],
    [
      page(
        'Opening a window on purpose',
        `Sometimes two pages *want* to talk, such as a shop and the company that handles its payments. There are two clean ways for that.`,
        flip(
          'A note=One page calls `postMessage`, and the other one listens. The browser writes on each note who sent it, and nobody can fake that. Check it before you believe anything.',
          'A permit=The server adds a line to its answer: “Pages from `shop.example` may read this.” This is called CORS. Without that line, the browser keeps the answer to itself.',
          shape(lines('from  {https://shop.example}*\ndata  order 4711, 90 euros')),
          shape(lines('Access-Control-Allow-Origin:\n  {https://shop.example}*')),
        ),
      ),
      page(
        'A star is a big word',
        `When something doesn’t work between two pages, somebody on the internet will tell you to write a star: *everybody* may read this. For a weather forecast, that’s fine. For a balance, it isn’t.

And if a server simply repeats whatever name it’s asked for, that’s a star in disguise. So keep a list of the names that you know. It’s rarely longer than three lines.`,
        compare(
          ':globe: Everybody=`*` is good for things that could hang on a wall.',
          ':list: A short list=Two or three names that you’ve written down. Everybody else gets nothing.',
        ),
      ),
    ],
  ),
  3116: lesson(
    [
      page(
        'Dear hotel, run this',
        `The Marabou’s website has a guest book. People write something, the server stores it, and everybody can read it. One entry says: “Thank you!” Behind it, there’s something else, between two angle brackets. You can’t see it on the page. But your browser can.

It doesn’t know who wrote which part. To the browser, the whole page comes from the hotel. So it does what the entry says, with all the rights that the hotel’s own scripts have. This is [[cross-site scripting]], or XSS.`,
        code(
          '<p>Lovely lake!</p>\n<p>Thank you! <script>\n  send(myMessages)\n</script></p>',
          [2, 3, 4],
          'What the server delivers, and nobody sees',
        ),
      ),
      page(
        'Three ways to get in',
        `The script always runs in the visitor’s browser. What differs is how it got there, and who would’ve had a chance to notice.`,
        choose('stored|in the link|in the browser', [
          'If it’s {}, the text sits in the database, like in the guest book. It hits everybody who opens the page.',
          'If it’s {}, the page repeats something from its own address, such as “No results for …” Somebody only has to send you that link.',
          'If it happens {}, the server never sees it. A script on the page takes a piece of text and puts it into the page as HTML.',
        ]),
      ),
    ],
    [
      page(
        'Text or command?',
        `The mistake is always the same: text from a stranger lands where commands are read. The cure is to make it text again. In HTML, \`&lt;\` means “the sign <, and nothing else.” This is called [[escaping]].

But each place has its own signs. In the middle of a page, it’s the angle bracket. Inside quotation marks, it’s the quotation mark. In a link, it’s the word at the beginning. A text that’s perfectly harmless in one place can be a command in the next one.`,
        shape(
          slots('in_the_page=<!|in_quotes="!|in_a_link=javascript:!|in_a_script="! \\!', true),
          'The dangerous signs at each place',
        ),
      ),
    ],
    [
      page(
        'What could it do?',
        `“So a small window pops up?” asks the director. “Is that bad?” The window is only what people show in demonstrations.`,
        choose('read|act|ask|spread', [
          'It can {} everything on the page, and every answer that the server gives to you.',
          'It can {} for you: click, write, send and buy. The server can’t tell the difference.',
          'It can {} you something, in a login form that looks like the real one. The address above it is right, after all.',
          'It can {}. It writes a new entry in your name, with itself inside, and waits for the next reader.',
        ]),
      ),
      page(
        'A million friends in twenty hours',
        `In October 2005, somebody called Samy wrote a few lines into a profile on MySpace. Whoever looked at the profile sent Samy a friend request, without noticing, and got a copy of the lines into their own profile. Whoever looked at *that* one did the same.

After about twenty hours, Samy had more than a million friends, and MySpace had to shut down the site for a while. All that the lines said about themselves was: “but most of all, samy is my hero.”`,
        shape(
          row('1 10 100 10,000 1,000,000!', '4:20_hours', { from: false }),
          'Each profile makes new ones',
        ),
      ),
    ],
  ),
  3117: lesson(
    [
      page(
        'A list at the door',
        `You’ve escaped everything. You’ve checked twice. And next spring, somebody adds a small feature and forgets it in one place. It happens to everybody. So let’s prepare for the day when a strange script *is* in the page.

The server sends a list along with the page: these may speak here. Everybody else has to be silent. The browser checks each script before it runs, and it can’t be talked out of it. This is a [[content security policy]], or CSP.`,
        shape(
          lines(
            "Content-Security-Policy:\n  default-src {'self'}=;\n  script-src {'self'}= {https://maps.example}=;\n  img-src {'self'}=",
          ),
          'One line in the header, and the browser enforces it',
        ),
      ),
      page(
        'How does it know my own?',
        `Your page has two lines of script in the middle of the HTML. So does the guest’s entry. Both look the same. How can the browser tell them apart?`,
        walk(
          'Allow all=You could write `unsafe-inline`. Then both of them run, and the policy is worth very little.|A number=So the server rolls a long random number for each delivery, and writes it into the policy.|And a tag=The same number goes on your own scripts. The guest wrote the entry yesterday and couldn’t know it.|Silence=The browser compares. No number, no run.',
          (i) =>
            shape(
              lines(
                [
                  "script-src {'unsafe-inline'}!\n<script>             {runs}=\nonerror=…            {runs}!",
                  "script-src {'nonce-r4Nd0m'}*\n<script>             ?\nonerror=…            ?",
                  "script-src {'nonce-r4Nd0m'}*\n<script {nonce=r4Nd0m}*>  {runs}=\nonerror=…            ?",
                  "script-src {'nonce-r4Nd0m'}*\n<script {nonce=r4Nd0m}*>  {runs}=\nonerror=…            {blocked}=",
                ][i],
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'First listen, then forbid',
        `A strict policy on an old website breaks things on the first day: the map, the booking form, the small chat window. Nobody remembers who put them there. So you start with a policy that *only reports*. The browser lets everything through and sends you a note for each thing it would’ve blocked.

After two weeks, you know your own website better than ever before. Then you allow what you need, throw out what nobody misses, and switch it on.`,
        story(
          'Report=block nothing, and write it all down|Tidy up=remove old scripts, and mark your own|Switch on=now it’s really blocked',
        ),
      ),
    ],
    [
      page(
        'More than scripts',
        `The list can do a lot more than that, and some of it costs you nothing at all. Three lines are worth copying.`,
        choose('img-src|form-action|frame-ancestors', [
          'With {}, pictures only come from places you know. A secret can’t travel away inside the address of a picture.',
          'With {}, forms only go to your own server, even if somebody has changed the page.',
          'With {}, you say who may show your page inside of theirs. You’ll need that in two lessons.',
        ]),
      ),
      page(
        'A net isn’t a floor',
        `A policy doesn’t make a bad page good. Studies of real websites found that most policies could be walked around, usually because of a star, an \`unsafe-inline\`, or a large server that hosts scripts for half the world.

So keep the order in mind. Escaping is the floor that you walk on. The policy is the net below it. And if the net ever catches something, don’t be proud of the net. Look for the hole.`,
        table(
          "In the policy|What it’s worth\n'self' and a number for your scripts|strong\na short list of names|good, if they only host your things\n'unsafe-inline'|hardly anything\n*|nothing",
        ),
      ),
    ],
  ),
  3118: lesson(
    [
      page(
        'The obedient messenger',
        `When you’re logged in at the bank, your browser has a [[cookie]] from it, a small text that says who you are. With each request to the bank, the browser sends this text along. It’s very reliable, and it doesn’t ask questions.

Now you open a page with kittens. Hidden in it, there’s a form with an address at the bank: “500 euros to room 12.” The page sends it off. And your browser thinks: a request to the bank? Here’s the cookie for it!`,
        shape(
          web(
            'kittens:0:0! browser:1:0* bank:2:0',
            'kittens>browser:a_form browser>bank:form_+_cookie!',
            '',
            80,
          ),
          'The bank sees a real customer',
        ),
      ),
      page(
        'The thief never sees anything',
        `This is called [[cross-site request forgery]]. What’s strange about it is how little the thief knows, and how little that matters in the end.`,
        flip(
          'What the kitten page can’t do=It can’t read your cookie. It can’t read the bank’s answer. It doesn’t even know if you’re a customer there. The rule from the first lesson holds.',
          'What it can do=It can *send*. And for a transfer, that’s enough. Nobody has to see the receipt.',
          shape(slots('cookie=no=|answer=no=|balance=no=', true)),
          shape(slots('send_a_form=yes!|load_a_“picture”=yes!', true)),
        ),
      ),
    ],
    [
      page(
        'Three places to stop it',
        `The bank can put a secret number in each of its forms. The kitten page can’t read the bank’s page, so it can’t know the number. A form without it goes into the bin. That’s the classic way, and it still works.

The newer one is a word on the cookie itself: \`SameSite\`. It tells the browser when the cookie should stay at home. And the third one is simply good manners: opening a link must never *change* anything. Only forms may do that.`,
        table(
          'SameSite|The cookie comes along …\nStrict|only from your own pages\nLax|also when somebody clicks on a link to you\nNone|always, even in hidden forms',
        ),
      ),
    ],
    [
      page(
        'Strict sounds best. Is it?',
        `Try the three settings on an ordinary day: somebody gets a mail from the hotel and clicks on “See my booking.”`,
        choose('Strict|Lax|None', [
          'With {}, the guest arrives without a cookie and has to log in, although they’re logged in already. That’s fine for the button that sends money, but not for a whole website.',
          'With {}, the guest sees the booking right away. A hidden form on another page still arrives without a cookie. That’s the best choice for most.',
          'With {}, everything works, also for the kittens. You only need this if your page has to work inside of other pages.',
        ]),
      ),
      page(
        'A picture that changes your router',
        `It isn’t only about money. In 2008, such a trick changed the settings of home routers: a picture in an email was enough, since many of them still had the password from the factory. After that, some people who typed in the address of their bank ended up somewhere else.

So look at every button in your program that changes something. Who could press it, from where, and would you notice?`,
        shape(
          web(
            'mail:0:0! browser:1:0* router:2:0',
            'mail>browser:“picture” browser>router:change_it!',
            '',
            80,
          ),
          'The router is at home, and the browser is, too',
        ),
      ),
    ],
  ),
  3119: lesson(
    [
      page(
        'Ten thousand people love kittens',
        `There’s a page with a button: “Pet the kitten.” You press it, and the kitten purrs. What you don’t know: over this page, there’s a second one, completely transparent. It’s the page of your bank, loaded in a frame, with your own cookie. And exactly where the kitten’s button is, there’s “Delete account.”

You’ve pressed *that* one. Your click went through the air and landed on glass. This is called [[clickjacking]].`,
        shape(
          cells('· · · · ·/· Pet= the_kitten= · ·/· Delete! account! · ·'),
          'Two buttons at the same place. The upper one is invisible',
        ),
      ),
      page(
        'Everything about it is real',
        `The button is real, and so is the click. That’s what makes this trick so strange. Go through it, step by step.`,
        walk(
          'The visitor=A real person moves a real mouse and presses the button.|The browser=It asks: what’s on top at this place? It’s the frame with the bank. So the bank gets the click.|The bank=A customer with the right cookie, on the bank’s own page, presses the bank’s own button. Even the secret number in the form is right.|And now?=The only thing that was wrong was what the visitor *saw*. And that’s the one thing the bank can’t know.',
          (i) =>
            shape(
              row(
                [
                  'visitor* browser bank',
                  'visitor browser* bank',
                  'visitor browser bank*',
                  'visitor! browser bank',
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
        'One line against it',
        `The bank can’t see the kittens. But the browser can see that the bank is inside of another page. So the bank says what it thinks of that, in a header: “Nobody may put me in a frame.” The browser reads it and leaves the frame empty.

It’s a single line, and it costs nothing. There’s an older header that does the same, and many websites send both. Pages that *want* to be shown elsewhere, such as a map or a video, write down who may do it.`,
        shape(
          lines(
            "Content-Security-Policy: {frame-ancestors 'none'}*\n\nolder:  X-Frame-Options: {DENY}*",
          ),
          'For every page with a button that matters',
        ),
      ),
    ],
    [
      page(
        'The same trick, in other clothes',
        `Covering something up works in more places than you’d think. It’s always about a click that was meant for something else.`,
        choose('a cookie banner|a question from the system|a download button', [
          'With {}, a page can put something important below “Accept all,” which people press without looking.',
          'With {}, such as “May this page use your camera?”, a page tries to make you double-click just when the question appears. So browsers wait a moment before the button works.',
          'With {}, there’s no second page at all. Four green arrows on the screen, and only one of them is the real one. The other three are ads.',
        ]),
      ),
      page(
        'The reader isn’t the problem',
        `“People should be more careful,” says the director. But what should they have seen? A kitten, a button, and the right address. There was nothing to notice.

It’s a good example of a rule for the whole course: if a trick works on attentive people, then warnings don’t help. Somebody has to change the program. Here, it’s one line.`,
        compare(
          ':eye: Warn people=“Look carefully at what you click on.” Costs a poster, and helps nobody.',
          ':wrench: Change the page=One header for all visitors, on all days, even when they’re tired.',
        ),
      ),
    ],
  ),
  3120: lesson(
    [
      page(
        'The wristband at the pool',
        `You show your passport once at the desk, and get a wristband. From then on, nobody asks for your name. At the pool, at the bar and at breakfast, people look at the band, and that’s it.

Websites do the same. After the login, you get a cookie with a long random number: your [[session]]. Whoever has this number *is* you. No password, no second factor, nothing. That’s why thieves love these numbers. They save them all the trouble at the door.`,
        shape(
          slots('e81c…=Ana|77d0…=Ben|0b9f…=Hedda', true, 'The list behind the desk'),
          'The number means nothing by itself. It only points to a name',
        ),
      ),
      page(
        'Three words on the band',
        `When the server hands out the cookie, it can add a few words. The browser follows them for as long as the cookie exists.`,
        choose('HttpOnly|Secure|SameSite', [
          '{} means: no script may read this, not even your own. If somebody gets a script into your page, at least they can’t carry the number away.',
          '{} means: only send this through an encrypted connection. Otherwise, one old link with http is enough for everybody in the Wi-Fi.',
          '{} means: stay at home if the request comes from another page. You know that one from the kittens.',
        ]),
      ),
    ],
    [
      page(
        'How thieves get wristbands today',
        `Since many people use a second factor at the login, thieves have moved on. They don’t steal passwords anymore. They steal what comes *after* the login. A small program in a “free” download copies all cookies from the browser and sends them off, in a few seconds.

Or a false login page passes everything on to the real one, including your code, and keeps the band. That’s why the life of a session matters so much: it’s how long a stolen one works.`,
        shape(
          lines(
            'you         →  false page   password, code\nfalse page  →  real page    password, code\nreal page   →  false page   {wristband}!',
          ),
          'The second factor was right, and it didn’t help',
        ),
      ),
    ],
    [
      page(
        'Take it back',
        `A wristband can be cut off. But only if somebody keeps a list. There are two ways to build sessions, and they differ exactly here.`,
        flip(
          'A list on the server=The cookie is just a number, and the server looks it up each time. To throw somebody out, cross out one line. It works at once.',
          'Everything in the cookie=The name and the end date are in the cookie itself, with a seal. No list, no lookup. But nobody can take it back before it ends. So let it live only for minutes, and renew it.',
          shape(slots('e81c…=Ana|77d0…=Ben~|0b9f…=Hedda', true)),
          shape(lines('{name: Ben, until: 14:30}=  seal 9f2c…')),
        ),
      ),
      page(
        'A card for your own login',
        `You won’t build this yourself every day, and a good framework does most of it. But now you know what to look for in its settings.`,
        table(
          'Question|A good answer\nHow is the number made?|by the system’s random numbers\nWhen does it change?|at every login\nHow does it end?|after a break, and after some hours in any case\n“Log out everywhere”?|there’s a button, and it works at once\nBefore something important?|ask for the password again',
        ),
      ),
    ],
  ),
  3121: lesson(
    [
      page(
        'The director wants bold text',
        `“Could people write in *bold*?” asks the director. “And add links? And a photo of the lake?” It sounds like a small wish. Samir knows that it changes everything.

Up to now, the rule was easy: everything from guests is text. Turn each angle bracket into a harmless one, and sleep well. Now, *some* brackets should work and others shouldn’t. Who decides which ones? This program is called a [[sanitizer]], and it’s one of the trickiest small programs there is.`,
        shape(
          lines(
            'What a {<b>lovely</b>}= lake!\nSee {<a href="https://…">my trip</a>}=\nThanks! {<img src=x onerror=…>}!',
          ),
          'Two that should work, and one that shouldn’t',
        ),
      ),
      page(
        'Forbid or allow?',
        `There are two ways to write the rules. Try both of them in your head, and think about next year.`,
        flip(
          'A list of bad things=No `script`. And no `onclick`. And no `onerror`. And no `javascript:`, also not with a space in it, or in capital letters … There’s always one more.',
          'A list of good things=Bold, italic, and links that begin with https. Everything else goes, also the things that haven’t been invented yet.',
          shape(slots('forbidden=script! onclick! onerror! onload! …', true)),
          shape(slots('allowed=b= i= a=', true)),
        ),
      ),
    ],
    [
      page(
        'The browser is a helpful reader',
        `Why do so many cleaners fail? Because they read the text differently from the browser. Browsers are very polite. They close tags that somebody forgot, ignore strange spaces, and repair what’s broken. They’ve done so for thirty years, so that even bad pages look fine.

If you remove the word “script” from \`<scrscriptipt>\`, what’s left is: \`<script>\`. So never search the text. Let the browser take it apart first, look at the *pieces*, and build it up again from the good ones.`,
        shape([
          lines('<scr{script}~ipt>', 'You remove a word'),
          lines('{<script>}!', 'And this is what’s left'),
        ]),
      ),
    ],
    [
      page(
        'Everything from this unit, in one page',
        `Samir builds the guest book with five layers, and none of them is perfect. Take one away, and see who catches it.`,
        choose('the cleaner|the policy|HttpOnly', [
          'Without {}, a script gets into the page. The policy keeps it silent, and a note arrives in the morning.',
          'Without {}, everything depends on the cleaner never making a mistake.',
          'Without {}, a script that runs can carry the wristbands of all readers away. With it, the damage ends when they close the tab.',
        ]),
      ),
      page(
        'Ask where it goes',
        `If you only take one thing from this unit, take this question: a text comes from a stranger. *Where does it go, and who reads it there?* A browser reads it as HTML, a database reads it as a query, a shell reads it as a command. It’s the same mistake in all of them, and the same cure: keep the text apart from the commands.

And what about pages that you don’t own, in windows you can’t control? There, tell the browser what you want. It’s the only one who sees everything.`,
        table(
          'Lesson|The line that helps\norigins|a short list instead of a star\ninjected scripts|escape for the right place\nthe net below|a policy with a number\nfalse requests|SameSite=Lax\nfalse buttons|frame-ancestors\nwristbands|HttpOnly, Secure, and a short life',
        ),
      ),
    ],
  ),
}
