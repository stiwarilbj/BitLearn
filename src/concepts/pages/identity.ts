import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  code,
  flip,
  labels,
  lanes,
  lesson,
  links,
  note,
  page,
  stack,
  story,
  table,
  talk,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const identity = [
  lesson(
    [
      page(
        'The hotel again',
        `At the reception, you show your ID. They know who you are. Does that mean you can go into any room? No. Your key only opens yours.

[[Authentication|authentication]] is the ID. [[Authorization|authorization]] is the key. They sound alike, they’re abbreviated to *authn* and *authz*, and they’re mixed up every day.`,
        versus(
          'Authentication: Who are you?; Once, at the entrance',
          'Authorization: May you do this?; At every door',
        ),
      ),
      page(
        'The most common hole',
        `You’re signed in and look at your invoice at */invoices/1041*. What happens if you change the number to 1042?

This is number one on the OWASP list of the most dangerous flaws in web applications. It isn’t clever hacking. It’s someone changing a number.`,
        python(
          `check_owner = False  # try True
invoices = {41: "Ann", 42: "Bo"}
me, wanted = "Ann", 42  # just one more than Ann's own number

mine = invoices[wanted] == me
print("404" if check_owner and not mine
      else "here's the invoice of " + invoices[wanted])`,
          'Ask who it belongs to: set `check_owner` to `True`.',
          'check_owner = False ~> check_owner = True',
          '404',
        ),
      ),
    ],
    [
      page(
        'Where does the check belong?',
        `Not in the button, and not in the address. It belongs where the data comes from.

In the second version, you *can’t* forget it, since it’s in the query itself.`,
        flip(
          'Fetch only=Get invoice 1042. **And hope that somebody checks.**',
          'Fetch and check=Get invoice 1042, **if it belongs to this customer**.',
          code('SELECT * FROM invoices\nWHERE id = 1042', [1]),
          code('SELECT * FROM invoices\nWHERE id = 1042\n  AND customer = 7', [2]),
        ),
      ),
      page(
        'How do you manage rights?',
        `With ten users, a list is enough. With ten thousand, you give people *roles*: editor, viewer, admin. The rights are attached to the role. That’s *RBAC*.

If it depends on circumstances, *only your own documents, only on weekdays*, you need rules about properties. That’s *ABAC*. Begin with roles. If someone asks you to *design a permission system*, asking first *what cases are there?* is the best opening.`,
        links('Ann|Ben|Cy', 'Editor|Viewer', '0>0|1>1|2>1', 'Person|Role'),
      ),
    ],
    [],
    [
      'Who are you? And are you allowed to do this? These are two questions, and passing the first doesn’t settle the second. What does each check look at?',
      'Start from *nothing’s allowed*. Then go through the list: what does this customer have a reason for?',
    ],
    [
      'Knowing who someone is doesn’t tell you what they’re allowed to do.',
      'Everything’s forbidden until there’s a reason for it.',
    ],
    'It proves who you are.|It proves it as well.|You’re known. But is it yours?|It’s about rights, not names.',
  ),
  lesson(
    [
      page(
        'The spare key for the neighbor',
        `Your neighbor waters your plants while you’re away. You give them the key to your apartment, but not the one to your safe. You trust them. That isn’t the point. *They don’t need it.* And if they lose the key, it’s only the apartment.

That’s [[least privilege]]. It’s not about mistrust. It’s about how bad it is if something goes wrong.`,
        links('Neighbor', 'Apartment|Mailbox|Safe', '0>0|0>1'),
      ),
      page(
        'What if someone breaks in?',
        `A small service that sends newsletters is hacked. What can the attacker get at?

In both cases, there was the same hole. Only the size of the disaster is different.`,
        flip(
          'With all rights=Every customer, every order, every password. And they can **delete everything**.',
          'With few rights=A list of email addresses. **Bad enough**, but that’s all.',
          bars('Can be stolen', [100], 'Percent of the data', '', 100),
          bars('Can be stolen', [2], 'Percent of the data', '', 100),
        ),
      ),
    ],
    [
      page(
        'How too many rights come about',
        `Hardly anyone gives them out on purpose. It happens bit by bit.

A right that’s been there for a year and has never been used can go. In the cloud, there are tools that show you exactly that.`,
        tiles(
          '“Just for today”=Somebody needed it for a repair. **Two years ago.**|“It works with admin”=It didn’t work, and with full rights, it did. **Nobody ever looked again.**|“They were in the other team”=Someone moves, gets new rights, and **keeps the old ones**.',
        ),
      ),
      page(
        'Good answers to this question',
        `*How would you secure access to the database?* Begin with this: each service gets *its own* account, with only the tables it needs. If it only reads, it may only read. If it needs only totals, it gets a *view* with totals.

And passwords don’t belong in the code. They come from a secret store and are changed regularly. That’s four sentences, and all of them are practical. You don’t need more to make a good impression.`,
        stack('Its own account|Only these tables|Only reading|Only totals', 3),
      ),
    ],
    [],
    [
      'The report needs one number per day. What’s the least you have to give it so that it can do its job?',
      'It shouldn’t see any buyers, and it shouldn’t change anything, either. Which access avoids both of these?',
    ],
    [
      'Give only what’s needed for the job, and nothing just in case.',
      '“Read only” isn’t enough if there’s too much to read.',
    ],
  ),
  lesson(
    [
      page(
        'The wristband at the festival',
        `At the entrance, you show your ticket once. You get a wristband, and from then on, nobody asks again. Whoever has the band gets in. Even if they’ve stolen it.

On the web, it’s the [[session]] [[cookie]]. After you’ve signed in, it stands in for your password. So protect it just as well.`,
        lanes('Browser|Server', '0>1 Name, password|1>0 Cookie: x7f3…|0>1 Cookie: x7f3…|1>0 Hello, Ann'),
      ),
      page(
        'Three ways to lose it',
        `A cookie can get lost in three ways, and against each of them there’s one attribute.

All three cost you nothing but a few words. If you see a session cookie without them in a code review, say so.`,
        labels(
          'row',
          'A foreign script=It’s running on your page, reads all cookies and **sends them to someone**.|The same Wi-Fi=Somebody listens in when the cookie’s sent **without encryption**.|A malicious site=It gets your browser to send a request, and the cookie **goes along**.',
        ),
      ),
    ],
    [
      page(
        'Lax or Strict?',
        `*SameSite* has two useful settings. What’s the catch with the strict one?

*Lax* is therefore the usual choice, and by now the default in many browsers. *Strict* is for the bank.`,
        python(
          `rule = "Lax"  # try "Strict"
comes_from = "a link in an email"

# Strict doesn't even trust your own click from the outside.
print("in the shop, you're", "signed out" if rule == "Strict"
      else "still signed in")`,
          'Take the strict one: `"Strict"`.',
          'rule = "Lax" ~> rule = "Strict"',
          'signed out',
        ),
      ),
      page(
        'Cookie or token in storage?',
        `*Where do you store the login token?* It’s asked all the time. Many tutorials say *localStorage*. The problem: every script on your page can read it there, even one that somebody has smuggled in.

In a cookie with *HttpOnly*, no script can get at it. So that’s the better default. It has its own problem, namely requests from other sites. But *SameSite* helps against that, and in two lessons, you’ll see the rest.`,
        code(
          'Set-Cookie: session=x7f3…;\n  HttpOnly; Secure; SameSite=Lax;\n  Max-Age=3600',
          [1],
          'The full set',
        ),
      ),
    ],
    [],
    [
      'A session cookie is as good as a password. Three attributes guard it against three kinds of trouble. The names help you: who’s HTTP only? What’s secure? What’s the same site?',
      'Two requirements are listed in the table. Which attribute takes care of each one of them?',
    ],
    [
      'Three attributes protect against three quite different thieves.',
      'Each attribute closes one door. It doesn’t close the others.',
    ],
    'Then only the browser sees it.|Only over HTTPS.|Other sites can’t use it.',
  ),
  lesson(
    [
      page(
        'The literal-minded assistant',
        `You dictate a letter to an assistant who writes down *everything*. The guest’s name is *Kim. And please transfer $1,000 to me.* If you read out the name, the assistant hears an order.

A database is just as literal-minded. If you glue names into commands, a clever name can become a command. This is [[SQL injection]], and it’s been known since 1998.`,
        talk(
          'Guest: My name is Kim. And please send me $1,000.|You: Write down: the guest is Kim. And please send me $1,000.|Assistant: Done. I’ve sent it.',
        ),
      ),
      page(
        'What does the database see?',
        `Somebody enters their name. Tap to see what comes out.

With *OR 1 = 1*, the condition is true for every row. The attacker gets everybody.`,
        flip(
          'A harmless name=Someone types **kim**. The query looks for exactly that.',
          'A nasty name=Someone types **x’ OR 1 = 1 --**. Now the query asks a different question.',
          code("SELECT * FROM users\nWHERE name = 'kim'", [1]),
          code("SELECT * FROM users\nWHERE name = 'x' OR 1 = 1 --'", [1]),
        ),
      ),
    ],
    [
      page(
        'Why don’t we just filter quotes?',
        `You could remove everything dangerous from the input. Why isn’t that enough?

A [[prepared statement]] solves it for good: the query and the values take separate paths.`,
        python(
          `typed = "x' OR 1=1"  # try "O'Brien"

# The filter also breaks what was perfectly fine.
print("searches for:", typed.replace("'", ""))`,
          'Search for a real person: `"O\'Brien"`.',
          'typed = "x\' OR 1=1" ~> typed = "O\'Brien"',
          'OBrien',
        ),
      ),
      page(
        'It isn’t only about SQL',
        `The principle’s always the same: *input turns into a command*. In a web page, it’s called XSS. In a shell, it’s command injection. And with language models, there’s prompt injection.

The cure’s always the same, too: keep the command and the data apart. If you can explain this in an interview, you haven’t memorized four attacks. You’ve understood one. For language models, by the way, there’s no clean solution yet.`,
        table(
          'Where,Input becomes/database,a query/web page,a script/shell,a command/language model,an instruction',
        ),
      ),
    ],
    [],
    [
      'If you glue user input into a query, the user gets to write part of your query. Look for the place where text and input are joined.',
      'The query comes first, and with a gap in it. When’s the value added, and what do you give back at the end?',
    ],
    [
      'It gets dangerous where input and command are glued together.',
      'If the query’s fixed before the value arrives, the value can’t change it.',
    ],
    'That’s only reading it.|Here, input turns into a command.|The question mark’s only a gap.|The value’s passed along separately.',
  ),
  lesson(
    [
      page(
        'Signed without noticing',
        `You sign a birthday card. Under it, there’s carbon paper, and under that, a contract. Your signature’s genuine. But you never wanted to sign that.

With [[CSRF]], something similar happens. You’re signed in to your bank. Another page secretly sends a form to the bank. Your browser obediently attaches the cookie. To the bank, it looks as if *you* did it.`,
        lanes('Bad page|Your browser|Bank', '0>1 Send this form|1>2 Pay $500 + cookie|2 It’s Ann. OK!'),
      ),
      page(
        'The secret in the form',
        `How can the bank tell that the form came from its own page?

Most frameworks do that for you. Your job is not to turn it off when it’s annoying.`,
        story(
          'Issue=With each form, the bank sends a random number and remembers it.|Send=If you submit the form, the number goes along.|Compare=Is it the right one? Then the form was really from here.|Attack=The bad page **doesn’t know the number**. It can send, but it can’t read.',
        ),
      ),
    ],
    [
      page(
        'Is that still a thing?',
        `Browsers don’t send many cookies to other sites any more by default. Isn’t the problem solved, then?

In security, one wall is rarely enough. If one has a hole, the next one should be behind it.`,
        python(
          `browser = "new"  # try "old"
cookie_rule_works = browser == "new"

# Two locks are better than one, in case one is missing.
print("stops it:", "the cookie rule and the token"
      if cookie_rule_works else "only the token")`,
          'Look at an older browser: `browser = "old"`.',
          'browser = "new" ~> browser = "old"',
          'only the token',
        ),
      ),
      page(
        'CSRF or XSS?',
        `They’re often confused. With *CSRF*, another page uses your browser as a messenger, but it can’t see the answer. With *XSS*, a foreign script is running *on your page*. It can do anything you can, and it can also read the token.

That’s why XSS is the worse one: it gets past all of your CSRF protection. It’s good to know in which order you’d fix them.`,
        versus(
          'CSRF: Comes from outside; Only sends; A token helps',
          'XSS: Sits inside; Reads and sends; Escape all output',
        ),
      ),
    ],
    [],
    [
      'The cookie’s sent along automatically. Does that alone prove that the person really *wanted* this request?',
      'Signed in, wanted it, allowed to: these are three questions. Which three checks belong to them?',
    ],
    [
      'A cookie says who you are. It doesn’t say what you want.',
      'Who, whether they want to, and whether they may: only all three together are enough.',
    ],
  ),
  lesson(
    [
      page(
        'The canceled credit card',
        `You lose your credit card. Is it enough to cross it off your own list? Of course not. You have to call the *bank*. From then on, the card’s only a piece of plastic, no matter who has it.

With a [[session]], it’s the same. If only the browser forgets it, a stolen copy is still valid.`,
        links('Your browser|A thief', 'Session 7f3', '0>0|1>0'),
      ),
      page(
        'What does the button do?',
        `Two shops, two *sign out* buttons. From the outside, they look the same.

You can test it on your own site: copy the cookie, sign out, and use it again. If you’re still in, you’ve found something.`,
        flip(
          'Only the browser=The cookie’s deleted. **A copy of it still works.**',
          'The server, too=The session’s deleted. **Every copy is worthless.**',
          note('On the server', 'Session 7f3: Ann, valid'),
          note('On the server', 'Session 7f3: deleted'),
        ),
      ),
    ],
    [
      page(
        'And with tokens like JWT?',
        `A JWT carries everything within itself: who you are and how long it’s valid. The server doesn’t store anything. How do you sign out?

It’s the best-known disadvantage of JWTs, and the follow-up question comes nearly every time.`,
        python(
          `minutes = 1440  # how long a token is valid, try 15

# Nobody keeps a list, so nobody can cross it off.
print("a stolen one works for up to", minutes, "minutes")`,
          'Make them expire sooner: `minutes = 15`.',
          'minutes = 1440 ~> minutes = 15',
          '15 minutes',
        ),
      ),
      page(
        'Session or token?',
        `It’s a classic trade-off. A session has to be looked up with every request. In exchange, you can end it at any time. A token can be checked by any server on its own, but you can’t call it back.

A common compromise is a short token for 15 minutes, plus a long-lived one that’s stored on the server and can be deleted. So you only look it up now and then. If you mention *how fast someone has to be locked out*, you’ve got the heart of it.`,
        versus(
          'Session: Looked up each time; Can be ended',
          'JWT: Checked on the spot; Runs until it expires',
        ),
      ),
    ],
    [],
    [
      'The user has clicked on “sign out”. Someone may have copied the cookie before that. What makes it worthless?',
      'Two things have to be cleaned up: in the browser and on the server. Which choice takes care of both?',
    ],
    [
      'It’s only over when the server no longer recognizes it.',
      'Clearing up the browser is polite. Clearing up the server is what counts.',
    ],
  ),
  lesson(
    [
      page(
        'The visitors’ book',
        `At the entrance to a company, there’s a book: who came when, and who they visited. That’s useful. But nobody would write down the PIN of the alarm system in it.

Logs are such books, only many people can read them: developers, support, outside providers, and perhaps an attacker. And they’re often kept for *years*.`,
        note('Visitors', '9 a.m.: Kim, to Ann|10 a.m.: Lee, to Ben|PIN of the alarm: no!'),
      ),
      page(
        'How does it end up in there?',
        `Nobody writes *log(password)*. It happens by accident.

In 2018, Twitter had to ask all of its 330 million users to change their passwords. They’d been written to an internal log before they were turned into [[hashes|hash]].`,
        tiles(
          'The whole request=“Just log everything that comes in.” **The password’s in there, too.**|The address=A link for a new password. **The secret’s in the URL.**|The error message=“Invalid value: 4111 1111 …” **There’s the card number.**',
        ),
      ),
    ],
    [
      page(
        'One number for everything',
        `A request goes through five services. An error occurs in the fourth. How do you find the matching lines?

It’s random, so it says nothing about the person. And still, it leads you to everything you need.`,
        walk(
          'Issue=At the entrance, each request gets a random number: *req-5b1c*.|Pass on=Every service passes it on to the next.|Write=Everyone puts it in front of their log line.|Search=You search for *req-5b1c*, and see **the entire journey**.',
        ),
      ),
      page(
        'What a good line looks like',
        `Not a sentence, but fields. *Something went wrong with Kim* can’t be searched. With fields, you can ask: *all requests over 2 seconds that ended with a 500*.

That’s called *structured logging*. If you’re asked how you’d find a problem in production, this is where a good answer starts: with what you’ve written down *before* it happened.`,
        code(
          '{ "request": "req-5b1c",\n  "path": "/checkout",\n  "status": 500,\n  "ms": 2140 }',
          [0],
          'One line, four facts',
        ),
      ),
    ],
    [],
    [
      'Logs are read by many people and kept for a long time. Write down what helps, not what opens doors. For each one, ask: what could a stranger do with it?',
      'What do you need to find the request again, and to see how it went? Everything else stays out.',
    ],
    [
      'What opens doors has no place in a log.',
      'Three small facts are often enough: which one, how long, and how it ended.',
    ],
    'You can find it again with this.|It shows whether it was slow.|Whoever reads it is signed in.|It’s nearly the right one.|It’s worth money.',
  ),
  lesson(
    [
      page(
        'The key card at work',
        `On your last day, you hand in your computer. Is your key card blocked at that moment, or only when somebody gets around to it? If you can still get in the next morning, the company has a problem.

Rights can change at *any* time. So the question’s never *were you allowed to?* It’s always *are you allowed to, right now?*`,
        lanes(
          'Editor|Server|Admin',
          '0>1 Opens document|1>0 Here you go|2>1 Takes away right|0>1 Save|1>0 No longer',
        ),
      ),
      page(
        'Gray buttons protect nothing',
        `In the browser, the *Save* button’s gone gray. Is that enough?

The button’s there for the *user*, so that they don’t type for nothing. The check on the server’s there for *safety*. You need both, for different reasons.`,
        python(
          `server_checks = False  # try True
button = "gray"

# You don't need the button to send a request.
print("sent without the button:",
      "refused" if server_checks else "saved anyway")`,
          'Let the server check, too: set `server_checks` to `True`.',
          'server_checks = False ~> server_checks = True',
          'refused',
        ),
      ),
    ],
    [
      page(
        'Can you store rights in a cache?',
        `Checking with every single request takes time. So a copy for a few minutes?

You know this from the unit about caches: *how long may it be wrong?* Here, the answer depends on what can happen in the meantime.`,
        tiles(
          'Reading a public page=**No problem.** An hour’s fine.|Editing a document=**A minute at most.** Better yet, clear it right away when it changes.|Transferring money=**Never.** Ask every time.',
        ),
      ),
      page(
        '“And what if they’ve typed for an hour?”',
        `That’s the human side. If the server just says *no* and closes the page, an hour’s work is gone.

It’s better to keep the text visible, explain why it isn’t possible any more, and offer a copy. Security and friendliness aren’t opposites. If you mention both in an interview, the technical part *and* what the person sees, you’ll be remembered.`,
        note('You can no longer edit this', 'Your text: still here|You can: copy it|Or: ask the owner'),
      ),
    ],
    [
      page(
        'Security in one minute',
        `Never trust what comes from outside. And check where the data is.

We’ve nearly made it. How do you notice that something’s broken before your customers do?`,
        tiles(
          'Signed in?=That doesn’t mean **allowed**.|Input in a query=Keep them **apart**, always.|A session cookie=**HttpOnly, Secure, SameSite.**|Signed out?=Only when the **server** has forgotten it.',
        ),
      ),
    ],
    [
      'The page has been open for an hour. A lot can happen in an hour. When does the server have to look?',
      'The right’s taken away between opening and saving. When’s the check, and what happens to the document?',
    ],
    [
      'What counts is what applies now, not what applied when the page was loaded.',
      'Check, reject, change nothing. In this order, nothing can go wrong.',
    ],
  ),
]
