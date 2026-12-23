import { python } from '../../run/model.ts'
import {
  branch,
  code,
  flip,
  labels,
  lanes,
  lesson,
  lines,
  links,
  page,
  runs,
  steps,
  story,
  strip,
  table,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const http = [
  lesson(
    [
      page(
        'Looking and buying',
        `In a store, you can look at everything as often as you like. Nobody asks you anything. Only at the checkout does it get serious.

HTTP makes the same distinction. *GET* is looking, a [[safe method]]. *POST*, *PUT*, *PATCH* and *DELETE* are the checkout. It’s an agreement: the server promises that nothing happens with a GET.`,
        versus('Looking: GET; HEAD', 'Checkout: POST; PUT; PATCH; DELETE'),
      ),
      page(
        'Who relies on it?',
        `More programs than you’d think. They all send GET requests without asking you.

If your *delete* link is a GET, any of these can press it.`,
        tiles(
          'Search engines=They follow **every link** they can find.|The browser=It loads pages **in advance**, so they’re there sooner.|Chat programs=They open a link for the **little preview**.|Caches=They store the answer and don’t even **ask you** the next time.',
        ),
      ),
    ],
    [
      page(
        'Does it change nothing at all?',
        `With each visit, a counter goes up, and a line is written to a log. Is GET even allowed to do that?

What matters is what the *visitor* wanted. Nobody opens an article to fill your log.`,
        python(
          `also = "count"  # what happens on the side, try "delete"
harmless = ["count", "write to the log", "fill the cache"]

# What counts is what the visitor asked for.
print("okay" if also in harmless else "not okay, nobody asked for that")`,
          'Let the visit change what the visitor sees: set `also` to `"delete"`.',
          'also = "count" ~> also = "delete"',
          'not okay',
        ),
      ),
      page(
        'Where does the data go?',
        `With GET, everything’s in the address: *?q=shoes*. That’s handy, because you can share the link. But addresses end up in logs, in the history, and in other people’s statistics.

So passwords and personal data don’t belong there. With POST, they’re in the *body* of the message. That doesn’t make it secret, only less exposed. Only [[TLS]] makes it secret.`,
        code(
          'GET /search?q=shoes HTTP/1.1\n\nPOST /login HTTP/1.1\n\nname=kim&password=…',
          [0, 4],
          'Two requests',
        ),
      ),
    ],
    [],
    [
      'GET means “just looking”. Browsers and crawlers send it without asking anyone. Which of these would you let a crawler do?',
      'Which of these only fetch something and leave everything as it was? The rest changes the world.',
    ],
    [
      'If it changes anything, it isn’t a GET.',
      'Reading may be repeated, prefetched and stored. Changing may not.',
    ],
    'You only read something.|Searching doesn’t change anything, either.|Afterward, it’s gone.|Afterward, there’s an order.',
  ),
  lesson(
    [
      page(
        'The elevator button',
        `You press the button. Someone else comes and presses it again. Does the elevator come twice? No. *Come here* is [[idempotent]].

Now imagine a vending machine. Pressing twice gives you two bottles, and you pay for both. On the internet, it’s often unclear whether the first press got through. Then it matters a lot which button it was.`,
        versus(
          'Elevator: Press once: it comes; Press twice: it comes',
          'Vending machine: Press once: 1 bottle; Press twice: 2 bottles',
        ),
      ),
      page(
        'Same state, different answer',
        `You delete a post, and the connection drops. You try again and get a 404. Was that not idempotent?

It’s about the *state* on the server, not about the answer. That’s the detail people like to ask about.`,
        flip(
          'First time=The post’s deleted. Answer: **200**',
          'Second time=There’s nothing to delete. Answer: **404**. The post is just as gone as before.',
          strip('post 7|post 8|post 9', [2]),
          strip('post 7|post 8', []),
        ),
      ),
    ],
    [
      page(
        'Turn a POST into something safe',
        `An order can’t be a PUT. Can you still make it safe to repeat?

Payment services do it this way. In a system design interview, you’ll need this idea almost every time.`,
        story(
          'Number=The app makes up a random number for *this one* order.|Send=It sends the number along. The answer gets lost.|Again=It sends the same thing with the *same* number.|Recognize=The server knows it already. It sends the old answer, and doesn’t order anything.',
        ),
      ),
      page(
        'A table worth knowing',
        `It’s short, and it’s asked again and again. *Safe* means that nothing changes. *Idempotent* means that repeating does no harm.

Everything that’s safe is also idempotent. The other way around isn’t true: DELETE changes something, and can still be repeated. POST is neither. With PATCH, it depends on what you write in it.`,
        table('Method,Safe,Idempotent/GET,yes,yes/PUT,no,yes/DELETE,no,yes/POST,no,no'),
      ),
    ],
    [],
    [
      'A request is idempotent if sending it twice leaves the server in the same state as sending it once. So what’s different after the second time?',
      'One sets, the other adds. What does each of them have after the third time?',
    ],
    [
      '“Set it to” can be repeated, and “add to it” can’t.',
      'The replacement is always the same. The addition keeps growing.',
    ],
    'The same profile as before.|It’s still gone.|Nothing changes at all.|Now there are two orders.|Now it’s 20.',
  ),
  lesson(
    [
      page(
        'Three digits, one message',
        `You bring your shoes to the repair shop. There are four possible answers: *here you go*. *Come back on Friday.* *We don’t repair umbrellas.* *Our machine’s broken.*

A [[status code]] says just that. The first digit is enough to know whether you should try again, change something, or simply be happy.`,
        table(
          'First digit,What it means/2,it worked/3,look over there/4,you made a mistake/5,we made a mistake',
        ),
      ),
      page(
        'Who should try again?',
        `That’s the practical part. A program has to decide *by itself* what to do.

Whoever answers everything with 200 and writes *error* in the text takes this chance away from every client.`,
        tiles(
          '400 Bad Request=**Don’t** repeat. It’ll be just as wrong the next time.|429 Too Many Requests=Repeat, but **later**. Often, it says when.|500 Server Error=Perhaps repeat, if it’s **idempotent**.|503 Unavailable=Wait a bit, then **try again**.',
        ),
      ),
    ],
    [
      page(
        '401 or 403?',
        `They’re mixed up all the time. One means *who are you?*, and the other *I know who you are, and no*.

The first one is called *Unauthorized*, although it’s about signing in. That was an unfortunate choice, and now it’s too late.`,
        python(
          `signed_in = True  # try False
may_see_it = False

# 401: I don't know you. 403: I know you, but no.
print(200 if signed_in and may_see_it else 403 if signed_in else 401)`,
          'Forget to sign in: `signed_in = False`.',
          'signed_in = True ~> signed_in = False',
          '401',
        ),
      ),
      page(
        'When it takes longer',
        `Creating a video takes ten minutes. Nobody keeps a connection open for that long.

So you answer at once with *202 Accepted* and give an address. The client asks there from time to time. When it’s done, there’s a link to the result. That’s a pattern you can suggest for anything that takes longer than a few seconds.`,
        lanes(
          'Client|Server',
          '0>1 Make me a video|1>0 202, see /jobs/7|0>1 /jobs/7?|1>0 Still working|0>1 /jobs/7?|1>0 Done: /videos/7',
        ),
      ),
    ],
    [],
    [
      'A status code tells the client in three digits what happened and what to do next. The first digit is the most important. Whose fault was it?',
      'The export takes a while. What does the client get first, so that it knows where to ask?',
    ],
    [
      '2 means it’s fine, 4 means you made a mistake, 5 means we did.',
      '“Accepted” comes with an address where you can ask how it’s going.',
    ],
    'Everything worked out fine.|It’s accepted, but not done.|You asked for something that isn’t there.|It’s our fault, not yours.',
  ),
  lesson(
    [
      page(
        'The bank in the next tab',
        `In one tab, you’re signed in to your bank. In the next, there’s a page with cat pictures. Could the cat page simply ask your bank for your balance? Your browser may even send the cookie along.

That’s what the browser prevents. A page may read only answers from its own [[origin]]. Everything else needs permission.`,
        lanes('Cat page|Browser|Bank', '0>1 Fetch the balance|1>2 Request|2>1 $4,210|1 Not for you!'),
      ),
      page(
        'What’s an origin?',
        `Three parts of the address, and all of them have to be the same.

Even *http* and *https* of the same site count as two different ones.`,
        labels(
          'row',
          'https://=The **scheme**. With *http*, it’s already a different origin.|shop.example.com=The **host**. *www.example.com* is a different one.|:443=The **port**. If it isn’t there, it’s 443 for https.|/cart=The **path**. It doesn’t count!',
        ),
      ),
    ],
    [
      page(
        'The most common misunderstanding',
        `*CORS protects my server.* You’ll hear that a lot. Is it true?

[[CORS]] loosens a rule in the *browser*. If your server needs protection, it has to check for itself who’s asking.`,
        python(
          `client = "curl"  # try "browser"
allowed = False

# The rule is kept by the browser. Nobody else has to.
print("stopped" if client == "browser" and not allowed
      else "gets everything")`,
          'Come with a browser: `"browser"`.',
          'client = "curl" ~> client = "browser"',
          'stopped',
        ),
      ),
      page(
        'The error everyone knows',
        `*Blocked by CORS policy.* You search for an hour in your JavaScript, and there’s nothing wrong with it.

The *server* has to allow it, with one line in its answer. For requests that could change something, the browser asks beforehand with *OPTIONS*. If you know that, you know where to look. And don’t just write a star there. Say exactly who’s allowed.`,
        code(
          'Access-Control-Allow-Origin:\n    https://shop.example.com',
          [1],
          'From the server’s answer',
        ),
      ),
    ],
    [],
    [
      'The request goes out, the server answers, and still the script gets nothing. Who’s standing in between?',
      'An origin has three parts. If one of them is different, it’s a different origin. What about the path?',
    ],
    [
      'The browser holds back the answer. The server had long since replied.',
      'Scheme, host and port have to match. The path doesn’t matter.',
    ],
  ),
  lesson(
    [
      page(
        'Two shopping carts, one register',
        `In front of you is someone with a full cart. You’ve got a carton of milk. If the cashier takes *one item from each of you* in turn, you’re out right away, and the other person hardly notices.

With HTTP/1.1, that wasn’t possible: one answer after the other. HTTP/2 cuts them into pieces, and lets them take turns.`,
        runs('One by one:cart cart cart cart milk|Taking turns:cart milk cart cart cart', [], true),
      ),
      page(
        'What people did before',
        `Browsers used to open up to six connections to each server. And developers had tricks of their own.

With HTTP/2, most of this isn’t needed any more. Some of it even does harm.`,
        tiles(
          'All icons in one image=One request **instead of forty**.|All scripts in one file=Change one line, and it’s **loaded all over again**.|Several host names=Six connections **for each** of them.',
        ),
      ),
    ],
    [
      page(
        'When it doesn’t help',
        `A page has one large file, and nothing else. Is HTTP/2 any faster?

Whenever someone recommends something, ask yourself: *which wait does it take away?*`,
        python(
          `files = 1  # try 20

# With just one, there's nobody to take turns with.
print("taking turns helps" if files > 1 else "no difference at all")`,
          'Send `20` small files.',
          'files = 1 ~> files = 20',
          'taking turns helps',
        ),
      ),
      page(
        'The next step',
        `There’s one problem that HTTP/2 can’t solve. All the frames travel in *one* TCP connection. If a packet’s lost, TCP makes everything wait, no matter whose it was.

HTTP/3 therefore replaces TCP with QUIC. There, only the answer that’s missing a piece has to wait. Now you can explain all three versions in three sentences.`,
        table(
          'Version,What it brought/1.1,keeps the connection open/2,mixes several answers/3,a lost packet stops only one',
        ),
      ),
    ],
    [],
    [
      'HTTP/2 cuts answers into frames and mixes them on one connection. The total stays the same. So for each case, ask: how much is sent *before* the icon is complete?',
      'When is it B’s turn for the first time? Everything that’s sent before it counts as waiting time.',
    ],
    [
      'The work stays the same. Only who has to wait changes.',
      'Being in between early is enough, if you’re small.',
    ],
    'It waits for the whole video.|The two take turns, 5 ms each.|It’s sent right away.',
  ),
  lesson(
    [
      page(
        'The book that keeps getting longer',
        `You’re reading on page 50 and put a note in: *continue on page 50*. During the night, someone adds three pages at the front. The next day, you open page 50, and you’ve already read it.

If you’d written down the *last sentence*, you’d have found your place. That’s a [[cursor]].`,
        lanes(
          'You|List',
          '0>1 Page 1, please|1>0 90, 89, 88|1 91 is added|0>1 Page 2, please|1>0 88, 87, 86',
        ),
      ),
      page(
        'Two ways to ask',
        `Both are common, and you’ll come across both.

Cursors are also faster, by the way. With *OFFSET 100000*, the database has to count its way through a hundred thousand rows, just to throw them away.`,
        flip(
          'By position=“Skip 20, give me 10.” Simple, and you can **jump to page 7**. But it slips.',
          'By cursor=“Give me 10 after number 812.” **Never slips.** But there’s no page 7.',
          code('SELECT * FROM posts\nORDER BY id DESC\nLIMIT 10 OFFSET 20', [2]),
          code('SELECT * FROM posts\nWHERE id < 812\nORDER BY id DESC LIMIT 10', [1]),
        ),
      ),
    ],
    [
      page(
        'What if two are equal?',
        `You sort by time, and two posts have the same second. The cursor says: *everything older than 12:00:05*.

It’s one of those details that separate *works most of the time* from *works*.`,
        python(
          `posts = [{"id": 1, "time": 9}, {"id": 4, "time": 8},
         {"id": 2, "time": 8}, {"id": 3, "time": 7}]
key = lambda p: p["time"]  # 4 and 2 have the same time

last = posts[1]  # the end of the first page
# Whoever has the same time as the last one gets lost.
rest = [p["id"] for p in posts if key(p) < key(last)]
print("next:", rest)
print("number 2 is", "fine" if 2 in rest else "lost")`,
          'Add the number as a second key: `(p["time"], p["id"])`.',
          'key = lambda p: p["time"] ~> key = lambda p: (p["time"], p["id"])',
          'number 2 is fine',
        ),
      ),
      page(
        'Which one do you suggest?',
        `It depends on who’s using it. A table for the office with 300 entries: page numbers. People want to jump to the end, and nothing changes that quickly.

An endless feed on a phone: a cursor. Nobody wants *page 7* there. If you say it like this, you’re not only showing that you know both, but also that you’re thinking about people.`,
        branch('Who’s using it?{Office table~Page numbers;Endless feed~Cursor}'),
      ),
    ],
    [],
    [
      '“Give me items 11 to 20” is a shaky request if the list changes while you’re reading. What happens to all positions if something new is put on top?',
      'You’ve seen everything down to 8. How do you ask for the next ones without mentioning a position?',
    ],
    ['Positions shift, and items stay what they are.', '“After number 8” is still right tomorrow.'],
  ),
  lesson(
    [
      page(
        'The power outlet',
        `Imagine someone changes all the power outlets in your country overnight. They may well be better ones. Your refrigerator won’t work any more.

An API is a power outlet. Someone you don’t know has plugged something into it. You can put a second one next to it. But the old one has to stay.`,
        links('Old app|New app', 'name|nickname', '0>0|1>0|1>1', 'Reads|Field'),
      ),
      page(
        'Harmless or not?',
        `For each change, ask: what does a program that was written last year do with it?

The third one is nasty. It looks like nothing, and at midnight, it breaks things for half your customers.`,
        tiles(
          'A new, optional field=**Harmless.** Old programs ignore it.|Rename a field=**Breaks.** They look for the old name.|A new value in a list=**Careful!** What does an old app do with the status “on hold”?|Make a field optional=**Breaks** everyone who relied on it.',
        ),
      ),
    ],
    [
      page(
        'How to get rid of something anyway',
        `You want *name* to become *display_name*. It works, if you have patience.

It’s the same pattern as with databases, later in this course: *add, move over, remove*.`,
        walk(
          'Add=Send both, *name* and *display_name*, with the same content.|Announce=Write it in the documentation, and name a date.|Count=Who’s still reading the old one? Look in your logs.|Remove=When nobody’s left, take out the old one.',
        ),
      ),
      page(
        'And what about /v2/?',
        `A new version is the last resort. It lets you change everything. But from then on, you’re running two, and the old one will stay longer than you think.

A well-known example is Stripe. They still support versions that are over ten years old, and translate old requests internally. It’s a lot of work, and customers love them for it.`,
        lines('Users of v1:100 80 60 48 40 35 32 30|Users of v2:0 20 40 52 60 65 68 70', 'Months', '%'),
      ),
    ],
    [],
    [
      'The old clients are out there, and you can’t change them. They need a *name*, as text. Which change doesn’t bother them?',
      'The reader needs its name and ignores anything it doesn’t know. Which edits leave the name alone?',
    ],
    [
      'You may add things. Take nothing away, and don’t change what’s there.',
      'If you’re generous with unknown things, you’ll live longer.',
    ],
  ),
  lesson(
    [
      page(
        'From text to pixels',
        `The server sends text. On your screen, there’s a page. In between, the browser does a lot of work.

It builds a tree from the HTML, and a second one from the CSS. It puts both together, calculates where everything goes, and paints it. Only then do you see something. And it won’t begin to paint until the CSS is there.`,
        steps('HTML|Tree|+ CSS|Layout|Paint'),
      ),
      page(
        'Who’s blocking?',
        `Some files hold up everything else. They’re called [[render-blocking]].

With one word, *defer*, a script steps aside. It’s one of the cheapest improvements there is.`,
        tiles(
          'A stylesheet in the head=**Blocks painting.** Otherwise, you’d see the page flicker.|A script in the head=**Blocks everything**, even reading on.|A script with “defer”=Loads on the side and runs **at the end**.|An image=**Blocks nothing.** It’s filled in later.',
        ),
      ),
    ],
    [
      page(
        'Read a waterfall',
        `The HTML takes 40 ms. Then the CSS starts, and takes 300. A script runs for 200 ms after that.

You can see this for your own site, too: press F12 and open *Network*. It’s fun, and you’ll find something every time.`,
        python(
          `html, styles, draw = 200, 300, 40  # ms, try 60 for the styles

# They follow one another, so the times add up.
print("you see something after", html + styles + draw, "ms")`,
          'Load the styles faster: `60`.',
          '200, 300, 40 ~> 200, 60, 40',
          'after 300 ms',
        ),
      ),
      page(
        'The whole story, in one breath',
        `*What happens when you type in a URL?* You can answer that now. Practice it once out loud, in one minute:

*The browser looks for the address, first in its caches, then with DNS. It opens a TCP connection and agrees on a key with TLS. It sends a GET, and the server answers with HTML. While reading, the browser finds CSS and scripts and fetches them. Then it calculates the layout and paints.* After that, ask where you should go deeper.`,
        steps('DNS|TCP|TLS|HTTP|HTML and CSS|Paint'),
      ),
    ],
    [
      page(
        'The web in one minute',
        `Four rules from this unit, and you’ll use each of them nearly every week as a web developer.

Behind almost every website, there’s a database. That’s up next.`,
        tiles(
          'GET=Changes nothing. **Everyone relies on it.**|Idempotent=Can be repeated **without harm**.|CORS=Protects the **visitor**, not your server.|Changing an API=You may **add**, but not take away.',
        ),
      ),
    ],
    [
      'The HTML was there quickly. Still, nobody saw anything. What happens between the last byte and the first picture?',
      'The time’s fixed, and part of it is already spent. How much is left for the stylesheet?',
    ],
    [
      'If the HTML is quick and the picture is late, look at what’s in between.',
      'Whatever blocks counts in full, down to the last millisecond.',
    ],
  ),
]
