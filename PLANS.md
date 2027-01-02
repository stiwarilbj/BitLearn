# BitLearn plans and drafts

[Back to the BitLearn guide](README.md) · [Design, reviews, and reference files](DESIGN-AND-REFERENCES.md)

## Part 41 · Cybersecurity and Privacy

[Open Cybersecurity and Privacy](https://stiwarilbj.github.io/BitLearn/#cybersecurity-and-privacy) · [Concept map](https://stiwarilbj.github.io/BitLearn/#map/cybersecurity-and-privacy) · [Visual guide](DESIGN-AND-REFERENCES.md#cybersecurity-and-privacy--2027-01-02) · [About the course](README.md#cybersecurity-and-privacy)

Nine units, told at night in a hotel by a lake. A unit takes about an hour and a half, and its last lesson puts the others together. Begin with the first unit, since everything after it asks who would want what. Units 2 and 3 belong together. After that, go wherever you like: 4 to 7 for attacks and how to notice them, 8 and 9 for privacy. If a word is new, tap it, and a short explanation opens.

### Four questions for every new problem

You don’t need to know a single tool for these. They fit a bike shed, a bank, and your own phone.

| Question | What it’s good for | Lesson |
| --- | --- | --- |
| “What’s worth protecting, and from whom?” | A fence against a neighbor’s cat looks different from one against a burglar | [3094](https://stiwarilbj.github.io/BitLearn/#lesson/3094), [3095](https://stiwarilbj.github.io/BitLearn/#lesson/3095) |
| “What’s the cheapest way in?” | Nobody picks the lock if the window’s open. Only the weakest place counts | [3098](https://stiwarilbj.github.io/BitLearn/#lesson/3098), [3100](https://stiwarilbj.github.io/BitLearn/#lesson/3100) |
| “What if this one layer fails?” | It will, one day. Then the next one has to hold, and somebody has to notice | [3121](https://stiwarilbj.github.io/BitLearn/#lesson/3121), [3137](https://stiwarilbj.github.io/BitLearn/#lesson/3137) |
| “Do we need to know that at all?” | What isn’t there can’t be stolen, sold or lost | [3150](https://stiwarilbj.github.io/BitLearn/#lesson/3150), [3156](https://stiwarilbj.github.io/BitLearn/#lesson/3156) |

Practice it on something harmless: how would somebody get a free coffee out of your office machine, and what would you do about it?

### A 45-minute rehearsal

Let your partner open the guide and read the brief to you. If you’re alone, cover the replies and say your part out loud.

| Minutes | What to do | What your partner should hear |
| --- | --- | --- |
| 0–5 | Ask what’s valuable, who’d want it, and what has happened before. | One thing that you won’t protect, and why. |
| 5–10 | Calculate. Move the sliders to your own numbers. | What an attack costs, what it brings, and how often it happens. |
| 10–25 | Draw the plan in four steps. | For each step: which attack it stops, and which one it doesn’t. |
| 25–35 | Trouble. Your partner picks a surprise. | What you do in the first ten minutes, and what you leave alone. |
| 35–45 | Last questions. Name the weak spot yourself. | What’s still possible, and how you’d find out that it happened. |

### Page balance and scope

The course has **441 pages**: 189 with text and a graphic (42.9%), 126 that mix text with something to try (28.6%) and 126 mostly hands-on (28.6%). There are no questions to answer.

The original proposal had 32 lessons, from assets and identity to monitoring and recovery. Identity, access rules and least privilege have found their place in [Scalability, Security and Reliability](README.md#scalability-security-and-reliability), units 6–10, and so have SQL injection, secrets and the supply chain. This course has room for what’s missing there: how codes work from the inside, what browsers do for you, memory mistakes, worms and blackmail, false letters, the night of a break-in, and privacy.

Left for later: proofs about ciphers, elliptic curves in detail, hardware that leaks secrets, and how a law is put into practice. The attacks are explained far enough to defend against them, and every target is made up.

### 1. Who Would Want That?

**Interview** · [Five thousand euros and a vet](https://stiwarilbj.github.io/BitLearn/#labs/security-0) · Do you start with what’s worth protecting, or do you start with a shopping list?

- [Secret, correct, and there](https://stiwarilbj.github.io/BitLearn/#lesson/3094) · Bring *all three* dangers down to 1% or less.
- [Who’s at the door?](https://stiwarilbj.github.io/BitLearn/#lesson/3095) · Protect the *guest list* so that nobody gets in, for *7 coins* or less.
- [Make it not worth it](https://stiwarilbj.github.io/BitLearn/#lesson/3096) · Turn it into a *bad* business: the thief has to lose money.
- [The plan may be public](https://stiwarilbj.github.io/BitLearn/#lesson/3097) · With 30 people or more, keep the doors with the *key* open for at most 10 days.
- [A tree of ways in](https://stiwarilbj.github.io/BitLearn/#lesson/3098) · Make even the *cheapest* way cost €35 or more.
- [Locks that annoy people](https://stiwarilbj.github.io/BitLearn/#lesson/3099) · Lock the screens after *3 minutes* or less, and still have at least *22* people without a note.
- [Put it together · The night before the summit](https://stiwarilbj.github.io/BitLearn/#lesson/3100) · Spend your coins so that as little danger as possible is left: *20* or less.

### 2. Letters Nobody Can Read

**Interview** · [Forty thousand talking thermometers](https://stiwarilbj.github.io/BitLearn/#labs/security-1) · Do you know what encryption doesn’t do, and can you make sure that a number is never used twice?

- [Shift the alphabet](https://stiwarilbj.github.io/BitLearn/#lesson/3101) · Turn the alphabet back until you can *read* the note.
- [The perfect secret](https://stiwarilbj.github.io/BitLearn/#lesson/3102) · Find keys for *three* different texts.
- [Never use it twice](https://stiwarilbj.github.io/BitLearn/#lesson/3103) · Read at least *30* of the letters.
- [Where does chance come from?](https://stiwarilbj.github.io/BitLearn/#lesson/3104) · Get codes until room 12 knows the *next* one. Then change the dice.
- [Stir it ten times](https://stiwarilbj.github.io/BitLearn/#lesson/3105) · Get *50 or more* different bits at the end.
- [You can still see the picture](https://stiwarilbj.github.io/BitLearn/#lesson/3106) · Encrypt it so that *no* block looks like another one.
- [Put it together · Nobody touched it, either](https://stiwarilbj.github.io/BitLearn/#lesson/3107) · Let the bank pay *900 euros or more*. Then add a seal.

### 3. Strangers Who Share a Secret

**Interview** · [Nineteen thousand tickets, no network](https://stiwarilbj.github.io/BitLearn/#labs/security-2) · Do you see what a signature can do here, and what it can’t?

- [A fingerprint for any file](https://stiwarilbj.github.io/BitLearn/#lesson/3108) · Change one character so that *135 bits or more* are different.
- [Two with the same birthday](https://stiwarilbj.github.io/BitLearn/#lesson/3109) · Find a pair among *65,536* short fingerprints.
- [A secret agreed in public](https://stiwarilbj.github.io/BitLearn/#lesson/3110) · Make it *more than a million* steps for the listener.
- [A box that anyone can close](https://stiwarilbj.github.io/BitLearn/#lesson/3111) · Make the listener need *more than 1,000* tries.
- [Only you could have signed that](https://stiwarilbj.github.io/BitLearn/#lesson/3112) · Find a text that fits Hedda’s signature.
- [Somebody in the middle](https://stiwarilbj.github.io/BitLearn/#lesson/3113) · Read the PIN, without anybody noticing.
- [Put it together · The little lock in the address bar](https://stiwarilbj.github.io/BitLearn/#lesson/3114) · Let *both* bad days come, and keep all six conversations secret.

### 4. The Page That Obeys Strangers

**Interview** · [Comments with bold text, please](https://stiwarilbj.github.io/BitLearn/#labs/security-3) · Do you rely on one filter, or do you build it so that one mistake isn’t enough?

- [Tabs that can’t read each other](https://stiwarilbj.github.io/BitLearn/#lesson/3115) · Find a *different* page that may read the bank’s page.
- [The guest book that gave orders](https://stiwarilbj.github.io/BitLearn/#lesson/3116) · Make all *sixteen* fields stay text.
- [A list of who may speak](https://stiwarilbj.github.io/BitLearn/#lesson/3117) · Make everything *you* need work, and nothing else.
- [A button on somebody else’s page](https://stiwarilbj.github.io/BitLearn/#lesson/3118) · Lose *no* money, and don’t make anybody log in twice.
- [A window over the window](https://stiwarilbj.github.io/BitLearn/#lesson/3119) · Make a visitor delete the account *without noticing*.
- [The wristband](https://stiwarilbj.github.io/BitLearn/#lesson/3120) · The copy works *4 hours* at most, the open computer not at all, and the guest logs in *4 times* or fewer.
- [Put it together · A guest book for the whole world](https://stiwarilbj.github.io/BitLearn/#lesson/3121) · All *three* honest entries look right, and no nasty one works.

### 5. When a Program Forgets Its Borders

**Interview** · [The wedding video that kills the player](https://stiwarilbj.github.io/BitLearn/#labs/security-4) · Do you recognize that a crash may be the harmless form of something else?

- [One letter too many](https://stiwarilbj.github.io/BitLearn/#lesson/3122) · Become staff just by typing a *name*. Then switch on the protection.
- [The way back home](https://stiwarilbj.github.io/BitLearn/#lesson/3123) · Write over the note, and let the *secret letter* catch it.
- [Move the furniture](https://stiwarilbj.github.io/BitLearn/#lesson/3124) · Use 4,096 places or more, and let somebody *stop* the attack.
- [A thousand odd letters](https://stiwarilbj.github.io/BitLearn/#lesson/3125) · Find the crash by *keeping* what leads somewhere new.
- [It copies itself](https://stiwarilbj.github.io/BitLearn/#lesson/3126) · Only *80%* or fewer have the update. Get through the day with at most 12 infected.
- [A room without a window](https://stiwarilbj.github.io/BitLearn/#lesson/3127) · Get the damage down to 6 or less, with at most *three* rooms.
- [Put it together · Everything’s locked, and there’s a note](https://stiwarilbj.github.io/BitLearn/#lesson/3128) · Lose two weeks of work at most, *whatever* happens.

### 6. Someone on the Line

**Interview** · [The new bank account](https://stiwarilbj.github.io/BitLearn/#labs/security-5) · Can you think about people and money, and not only about servers?

- [Everyone in the hallway can hear](https://stiwarilbj.github.io/BitLearn/#lesson/3129) · Hide everything except the *film*.
- [Who told you that address?](https://stiwarilbj.github.io/BitLearn/#lesson/3130) · With 200 false answers each, ask *1,000 times* without being fooled.
- [A doorman with a list](https://stiwarilbj.github.io/BitLearn/#lesson/3131) · All *six* visitors should be treated right.
- [A tunnel, and who’s at its other end](https://stiwarilbj.github.io/BitLearn/#lesson/3132) · Nobody should know who you are *and* where you go.
- [A message from the director](https://stiwarilbj.github.io/BitLearn/#lesson/3133) · All *three* real ones arrive, and no false one looks real.
- [Say it twice, in two ways](https://stiwarilbj.github.io/BitLearn/#lesson/3134) · With *40* questions or more, keep the thief’s chance at 5% or less.
- [Put it together · Friday, ten past five](https://stiwarilbj.github.io/BitLearn/#lesson/3135) · Stop all *four*, with at most 40 minutes of work a week.

### 7. Somebody Was Here

**Interview** · [Three hundred alarms before breakfast](https://stiwarilbj.github.io/BitLearn/#labs/security-6) · Do you start with the alarms or with the people who read them, and can you calculate with rare events?

- [The night book](https://stiwarilbj.github.io/BitLearn/#lesson/3136) · Answer all *five* questions.
- [Ninety-nine percent right](https://stiwarilbj.github.io/BitLearn/#lesson/3137) · At least *half* of the alarms are real, and 85% of the thieves get noticed. Ten thieves at most.
- [What’s normal here?](https://stiwarilbj.github.io/BitLearn/#lesson/3138) · Notice the thief, *without* a single false alarm.
- [A room nobody should enter](https://stiwarilbj.github.io/BitLearn/#lesson/3139) · Notice *80%* of the thieves, with at most four false doors.
- [From the kitchen to the safe](https://stiwarilbj.github.io/BitLearn/#lesson/3140) · From *neither* door does a thief reach the guest list or the copies. Everything that’s needed still works.
- [Who was in the room at 2:14?](https://stiwarilbj.github.io/BitLearn/#lesson/3141) · Line up all *four* clocks.
- [Put it together · The first hour](https://stiwarilbj.github.io/BitLearn/#lesson/3142) · The thief is out, the traces are *saved*, and at most 1.5 GB are gone.

### 8. What They Know About You

**Interview** · [A gift for the city: two million bike rides](https://stiwarilbj.github.io/BitLearn/#labs/security-7) · Do you see people in a list without names, and can you still save the competition?

- [The trail you leave](https://stiwarilbj.github.io/BitLearn/#lesson/3143) · Keep your secret, but leave the phone *on*.
- [The envelope tells enough](https://stiwarilbj.github.io/BitLearn/#lesson/3144) · Split the nine into *three* groups by taking away one.
- [Followed from shop to shop](https://stiwarilbj.github.io/BitLearn/#lesson/3145) · Visit all *four* websites, and nobody can connect them.
- [Your browser has a face](https://stiwarilbj.github.io/BitLearn/#lesson/3146) · Hide among at least *10,000* people.
- [The list without names](https://stiwarilbj.github.io/BitLearn/#lesson/3147) · Nobody’s in a group of fewer than *three*, and no group shares one illness.
- [One more question](https://stiwarilbj.github.io/BitLearn/#lesson/3148) · Find out what *one* person earns, to the euro.
- [Put it together · Who was at the clinic?](https://stiwarilbj.github.io/BitLearn/#lesson/3149) · Look at the *night*, and hide the home among at least 100 others.

### 9. Useful Without Knowing

**Interview** · [A calendar that nobody else may read](https://stiwarilbj.github.io/BitLearn/#labs/security-8) · Can you turn a promise into a design, and do you say honestly what it costs?

- [Ask for less](https://stiwarilbj.github.io/BitLearn/#lesson/3150) · Everything still *works*, and the damage is at most 2,400 points.
- [An honest lie](https://stiwarilbj.github.io/BitLearn/#lesson/3151) · Be off by at most *3 points*, and a “yes” from Ben proves at most 60%.
- [A little noise](https://stiwarilbj.github.io/BitLearn/#lesson/3152) · Off by at most *3*, and the spy’s right at most 65% of the time, even after ten questions.
- [Split it among three](https://stiwarilbj.github.io/BitLearn/#lesson/3153) · Two are stolen, two are ill, the safe *opens*, and the thieves know nothing.
- [Prove it without saying it](https://stiwarilbj.github.io/BitLearn/#lesson/3154) · Catch *Ruben*, who’s pretending. Then be 99.9% sure about Ottilie.
- [From one phone to the other](https://stiwarilbj.github.io/BitLearn/#lesson/3155) · The thief comes at message *5* or earlier, and can read at most four.
- [Put it together · The hotel that forgets](https://stiwarilbj.github.io/BitLearn/#lesson/3156) · All *six* wishes are granted, and a thief finds at most one point.

## Part 40 · Algorithms 1

[Open Algorithms 1](https://stiwarilbj.github.io/BitLearn/#algorithms-1) · [Concept map](https://stiwarilbj.github.io/BitLearn/#map/algorithms-1) · [Visual guide](DESIGN-AND-REFERENCES.md#algorithms-1--2027-01-02) · [About the course](README.md#algorithms-1)

Fourteen units, told backstage in a small magic theater. A unit takes about an hour and a half, and its last lesson puts the others together. Begin with the first two, since all the others use what they say about promises and steps. After that, go wherever you like. If a word is new, tap it, and a short explanation opens.

### Four questions for every new problem

Ask them in this order. You’ll often have the algorithm before you get to the last one.

| Question | What it’s good for | Lesson |
| --- | --- | --- |
| “What would the simple way cost?” | Trying everything is always right. Sometimes it’s even quick enough, and then you’re done | [2989](https://stiwarilbj.github.io/BitLearn/#lesson/2989), [2998](https://stiwarilbj.github.io/BitLearn/#lesson/2998) |
| “What gets easier if it’s in order?” | Once things are sorted, neighbors know a lot about each other | [3000](https://stiwarilbj.github.io/BitLearn/#lesson/3000), [3047](https://stiwarilbj.github.io/BitLearn/#lesson/3047) |
| “Is the best choice now ever wrong later?” | If you can’t find such a case, try to prove that there is none. If you find one, write down all the small answers | [3072](https://stiwarilbj.github.io/BitLearn/#lesson/3072), [3087](https://stiwarilbj.github.io/BitLearn/#lesson/3087) |
| “What stays true the whole time?” | That one sentence is the proof, and it also finds the mistake | [2986](https://stiwarilbj.github.io/BitLearn/#lesson/2986), [3064](https://stiwarilbj.github.io/BitLearn/#lesson/3064) |

Practice it with a friend: one of you names a trick, and the other one looks for a deck that breaks it.

### A 45-minute rehearsal

Let your partner open the guide and read the brief to you. If you’re alone, cover the replies and say your part out loud.

| Minutes | What to do | What your partner should hear |
| --- | --- | --- |
| 0–5 | Ask how large it gets, and what “right” means here. | An example in which the obvious answer is wrong. |
| 5–10 | Calculate. Move the sliders to your own numbers. | How long the simple way would take, before you improve it. |
| 10–25 | Draw the plan in four steps. | The sentence that stays true from one step to the next. |
| 25–35 | Trouble. Your partner picks a surprise. | What stays as it is, and what has to change. |
| 35–45 | Last questions. Name the weak spot yourself. | The case in which your trick is slow, or even wrong. |

### Page balance and scope

The course has **777 pages**: 333 with text and a graphic (42.9%), 222 that mix text with something to try (28.6%) and 222 mostly hands-on (28.6%). There are no questions to answer.

The original proposal had 56 lessons, from Big O to dynamic programming, and ended with this problem: find a greedy rule that’s broken, show a case in which it fails, and compare two repairs. That’s what lessons 3070, 3077 and 3087 are about now. Amortized analysis, the last topic in that list, has its place in [Data Structures](#part-39--data-structures), where a shelf doubles its size.

Left for the next courses: matching text, flows and pairings in networks, number theory and secret keys, geometry beyond the first two problems, algorithms that are only nearly right, and problems that probably nobody can solve quickly.

### 1. A Trick That Always Works

**Interview** · [Bronze for the wrong skier](https://stiwarilbj.github.io/BitLearn/#labs/algorithms-0) · Do you look for the one sentence that the program has to keep true, or do you just stare at the lines?

- [Vesna never gets lucky](https://stiwarilbj.github.io/BitLearn/#lesson/2983) · Bring your card to the very *top* of the deck, in three rounds.
- [Say what you promise](https://stiwarilbj.github.io/BitLearn/#lesson/2984) · Find a deck for which all three say something *different*.
- [Find the highest card](https://stiwarilbj.github.io/BitLearn/#lesson/2985) · End up with the highest card, and look at each one only *once*.
- [What stays true the whole time](https://stiwarilbj.github.io/BitLearn/#lesson/2986) · Find a start and a set of numbers for which the sentence *breaks*.
- [It has to end, too](https://stiwarilbj.github.io/BitLearn/#lesson/2987) · Find a cloth, at most 21 feet long, that takes *six* rounds.
- [One deck is enough to break it](https://stiwarilbj.github.io/BitLearn/#lesson/2988) · Build *one* deck that breaks all three tricks.
- [Try everything first](https://stiwarilbj.github.io/BitLearn/#lesson/2989) · Look at all pairs of *eight* acts with at most *28* looks.
- [Put it together · The missing card](https://stiwarilbj.github.io/BitLearn/#lesson/2990) · Find the missing card in a deck of *twelve*, with at most 11 looks and only *one* number to remember.

### 2. Count the Steps

**Interview** · [It worked with two hundred guests](https://stiwarilbj.github.io/BitLearn/#labs/algorithms-1) · Do you calculate how the time grows before you blame the computer?

- [A stopwatch tells lies](https://stiwarilbj.github.io/BitLearn/#lesson/2991) · Get two times for the same program, where one is at least *three* times the other.
- [What grows with the deck?](https://stiwarilbj.github.io/BitLearn/#lesson/2992) · Make Ines prepare for at least *600* steps, and find a deck where Ines still wins.
- [A name for each curve](https://stiwarilbj.github.io/BitLearn/#lesson/2993) · Buy a laptop that can handle at least *nine* more cards with 2ⁿ steps.
- [Double it and look](https://stiwarilbj.github.io/BitLearn/#lesson/2994) · Take Box A, and double until the factor stays close to *4*.
- [A loop in a loop](https://stiwarilbj.github.io/BitLearn/#lesson/2995) · Look at *ten* cards with exactly *45* steps.
- [Half, and half again](https://stiwarilbj.github.io/BitLearn/#lesson/2996) · Get down to *one* card in at most *20* moves.
- [Lucky days and bad days](https://stiwarilbj.github.io/BitLearn/#lesson/2997) · Play at least *500* evenings with the card anywhere, and get an average between 5.2 and 5.8.
- [Put it together · Done before the curtain?](https://stiwarilbj.github.io/BitLearn/#lesson/2998) · Finish all three within *40* minutes, with at most *8* GB of memory.

### 3. Think of a Card

**Interview** · [One of nine hundred changes](https://stiwarilbj.github.io/BitLearn/#labs/algorithms-2) · Do you see that the changes are in order, even though nobody has sorted anything?

- [One after the other](https://stiwarilbj.github.io/BitLearn/#lesson/2999) · After at least *300* guests, get down to *3.6* looks on average.
- [Higher or lower?](https://stiwarilbj.github.io/BitLearn/#lesson/3000) · Find the wanted card with at most *five* looks.
- [Off by one](https://stiwarilbj.github.io/BitLearn/#lesson/3001) · Find a combination and a card for which the search *never* ends.
- [The first of many](https://stiwarilbj.github.io/BitLearn/#lesson/3002) · Find the place where the sevens *end*, so the first card after them.
- [Guess the answer, then check it](https://stiwarilbj.github.io/BitLearn/#lesson/3003) · Find the smallest van, and know for sure, with at most *seven* tries.
- [Uphill in the fog](https://stiwarilbj.github.io/BitLearn/#lesson/3004) · Find a peak with at most *four* looks.
- [Big steps first](https://stiwarilbj.github.io/BitLearn/#lesson/3005) · Find a place where halving the *whole* million from the start would have been better.
- [Put it together · Nobody can do better](https://stiwarilbj.github.io/BitLearn/#lesson/3006) · Get down to a single card with at most *four* questions.

### 4. Put Them in Order

**Interview** · [A scoreboard that can’t sit still](https://stiwarilbj.github.io/BitLearn/#labs/algorithms-3) · Do you use the order that’s already there, or do you throw it away?

- [What “in order” means](https://stiwarilbj.github.io/BitLearn/#lesson/3007) · Turn wishes around until there’s *no* order that fits them all.
- [Always the smallest one](https://stiwarilbj.github.io/BitLearn/#lesson/3008) · Play it to the end with a deck that needs *no swap at all*. Keep an eye on the looks.
- [Into the right gap](https://stiwarilbj.github.io/BitLearn/#lesson/3009) · Get all eight cards in order.
- [Only neighbors may swap](https://stiwarilbj.github.io/BitLearn/#lesson/3010) · Get it in order with at most *three* rounds.
- [How mixed up is it?](https://stiwarilbj.github.io/BitLearn/#lesson/3011) · Swap neighbors until there are *ten* crossings.
- [Jump first, tidy up later](https://stiwarilbj.github.io/BitLearn/#lesson/3012) · Get them in order with at most *55* looks.
- [First come, still first](https://stiwarilbj.github.io/BitLearn/#lesson/3013) · Get both right, using *only* the two buttons.
- [Put it together · As few moves as possible](https://stiwarilbj.github.io/BitLearn/#lesson/3014) · Get them in order with *five* swaps.

### 5. The Mirror in the Mirror

**Interview** · [The night it never came back](https://stiwarilbj.github.io/BitLearn/#labs/algorithms-4) · Do you ask when a program that calls itself will stop, and how deep it goes until then?

- [A trick inside the trick](https://stiwarilbj.github.io/BitLearn/#lesson/3015) · Keep a stop sign, and keep making n smaller. Still, find a way that *never stops*.
- [A pile of half-finished tricks](https://stiwarilbj.github.io/BitLearn/#lesson/3016) · Get them to say *1 2 3 4*, in this order.
- [Trust the small one](https://stiwarilbj.github.io/BitLearn/#lesson/3017) · Make it correct for *every* number of cards.
- [Three rods](https://stiwarilbj.github.io/BitLearn/#lesson/3018) · Move three discs to the right with *seven* moves. Then try four, if you like.
- [Two mirrors](https://stiwarilbj.github.io/BitLearn/#lesson/3019) · Find a month with at least *25* calls.
- [Ask only once](https://stiwarilbj.github.io/BitLearn/#lesson/3020) · Get to month *10* or later with fewer than *20* calls.
- [Every order there is](https://stiwarilbj.github.io/BitLearn/#lesson/3021) · Find all *six* orders, and put down at most *15* cards on the way.
- [Put it together · Without a mirror](https://stiwarilbj.github.io/BitLearn/#lesson/3022) · Open everything in *exactly* the order of the recursion.

### 6. Saw It in Half

**Interview** · [Do we like the same music?](https://stiwarilbj.github.io/BitLearn/#labs/algorithms-5) · Can you turn a vague wish into a number first, and only then into a program?

- [Two sorted piles into one](https://stiwarilbj.github.io/BitLearn/#lesson/3023) · Get all nine cards together, in order.
- [Half, half, merge](https://stiwarilbj.github.io/BitLearn/#lesson/3024) · Find a deck that needs only *twelve* comparisons, and play it to the end.
- [The same work on every floor](https://stiwarilbj.github.io/BitLearn/#lesson/3025) · Find a cut that makes *at least 1.8 times* as much work as halves.
- [From the bottom, without a saw](https://stiwarilbj.github.io/BitLearn/#lesson/3026) · Get this deck in order with only *two* rounds.
- [Count while you merge](https://stiwarilbj.github.io/BitLearn/#lesson/3027) · Find the friend who disagrees with Ana about *fewer than five* pairs.
- [Three small ones instead of four](https://stiwarilbj.github.io/BitLearn/#lesson/3028) · Multiply numbers with *1,024* digits, using fewer than *100,000* small multiplications.
- [Which floor does the work?](https://stiwarilbj.github.io/BitLearn/#lesson/3029) · With *four* calls, find the amount of own work for which every floor does the same.
- [Put it together · The two closest stars](https://stiwarilbj.github.io/BitLearn/#lesson/3030) · Find a cut that goes right *between* the two closest stars.

### 7. One Card Decides

**Interview** · [The unlucky one percent](https://stiwarilbj.github.io/BitLearn/#labs/algorithms-6) · Do you know that you don’t have to sort everything to find one place in the order?

- [Smaller here, larger there](https://stiwarilbj.github.io/BitLearn/#lesson/3031) · Find the card that splits this deck *in the middle*, and play it to the end.
- [And both sides again](https://stiwarilbj.github.io/BitLearn/#lesson/3032) · Get all seven in order with only *ten* looks.
- [The unlucky deck](https://stiwarilbj.github.io/BitLearn/#lesson/3033) · Find a deck for which *every* card gets compared with every other card.
- [A shuffle nobody can predict](https://stiwarilbj.github.io/BitLearn/#lesson/3034) · Find the way to shuffle that’s *fair*, and prove it with 9,000 shuffles.
- [Let the dice decide](https://stiwarilbj.github.io/BitLearn/#lesson/3035) · Sort it 100 times, with fewer than *700* looks on average.
- [Many cards of the same kind](https://stiwarilbj.github.io/BitLearn/#lesson/3036) · Get them in order with fewer than *20* looks.
- [Only the fifth card, please](https://stiwarilbj.github.io/BitLearn/#lesson/3037) · Find the card that belongs in place *8*.
- [Put it together · Never an unlucky day](https://stiwarilbj.github.io/BitLearn/#lesson/3038) · Keep *the first card* as the one that decides, and still stay under *1,000* looks with this deck.

### 8. Without Comparing

**Interview** · [Two billion numbers before sunrise](https://stiwarilbj.github.io/BitLearn/#labs/algorithms-7) · Do you look at what you’re sorting before you start to compare?

- [The wall at n log n](https://stiwarilbj.github.io/BitLearn/#lesson/3039) · Find out the order with only *five* questions.
- [Just count them](https://stiwarilbj.github.io/BitLearn/#lesson/3040) · Play the list that has *fewer counters than cards*.
- [Digit by digit, from the back](https://stiwarilbj.github.io/BitLearn/#lesson/3041) · Get all eight numbers *in order*.
- [Letter by letter, from the front](https://stiwarilbj.github.io/BitLearn/#lesson/3042) · Find the words that are in order after reading only *8* letters.
- [Into boxes](https://stiwarilbj.github.io/BitLearn/#lesson/3043) · Sort the *spread out* numbers with at most *10* comparisons.
- [More cards than the table holds](https://stiwarilbj.github.io/BitLearn/#lesson/3044) · Find the *smallest* table that needs only two trips.
- [Put it together · What sorted() really does](https://stiwarilbj.github.io/BitLearn/#lesson/3045) · Sort the list with *three late ones*, using fewer than *60* comparisons.

### 9. Once It’s in Order

**Interview** · [Eighty buses, and how many plugs?](https://stiwarilbj.github.io/BitLearn/#labs/algorithms-8) · Do you notice that it’s about the busiest moment, and not about the number of buses?

- [One finger at each end](https://stiwarilbj.github.io/BitLearn/#lesson/3046) · Find the pair that adds up to *25*.
- [Neighbors know it all](https://stiwarilbj.github.io/BitLearn/#lesson/3047) · Find the closest two with at most *11* looks.
- [Who’s on stage right now?](https://stiwarilbj.github.io/BitLearn/#lesson/3048) · Find a moment with *five* people on stage.
- [Make one out of two](https://stiwarilbj.github.io/BitLearn/#lesson/3049) · Play it until the visits have become *four* clean pieces.
- [A window that slides](https://stiwarilbj.github.io/BitLearn/#lesson/3050) · Find a stretch of only *three* days with 24 or more.
- [A rubber band around the lamps](https://stiwarilbj.github.io/BitLearn/#lesson/3051) · Find the yard where *every* lamp holds the rope, and play it to the end.
- [Where to put the table](https://stiwarilbj.github.io/BitLearn/#lesson/3052) · Put the table where everybody *together* walks the least.
- [Put it together · One evening, forty bookings](https://stiwarilbj.github.io/BitLearn/#lesson/3053) · Place all twelve with only *three* rooms.

### 10. Room by Room

**Interview** · [The pipe in Mill Street](https://stiwarilbj.github.io/BitLearn/#labs/algorithms-9) · Do you see a map as places and connections, and walk through it step by step?

- [Every position is a room](https://stiwarilbj.github.io/BitLearn/#lesson/3054) · Get exactly *four* liters in at most 6 moves.
- [In rings, like a ripple](https://stiwarilbj.github.io/BitLearn/#lesson/3055) · Find a room from which *nothing* is more than 15 doors away, and play it.
- [Crumbs for the way back](https://stiwarilbj.github.io/BitLearn/#lesson/3056) · Switch to arrows, and find the room that’s *18* doors away.
- [Follow the wall](https://stiwarilbj.github.io/BitLearn/#lesson/3057) · Find the exit after entering at most *22* rooms.
- [In and out](https://stiwarilbj.github.io/BitLearn/#lesson/3058) · Add the secret door, and play until the *circle* has been found.
- [Two costumes are enough](https://stiwarilbj.github.io/BitLearn/#lesson/3059) · Make it work by changing only *one* line.
- [What has to come first](https://stiwarilbj.github.io/BitLearn/#lesson/3060) · Get dressed in at most *four* rounds.
- [Put it together · From both ends](https://stiwarilbj.github.io/BitLearn/#lesson/3061) · Find each other with at most *121* places seen.

### 11. The Quickest Way Back

**Interview** · [The bridge is up](https://stiwarilbj.github.io/BitLearn/#labs/algorithms-10) · Do you know why the usual way of finding the quickest route works, and can you tell whether it still does here?

- [Fewest doors isn’t quickest](https://stiwarilbj.github.io/BitLearn/#lesson/3062) · Get to the gate in at most *9* minutes.
- [Always the nearest next](https://stiwarilbj.github.io/BitLearn/#lesson/3063) · Settle all seven rooms *without* being too early.
- [Why that room is settled](https://stiwarilbj.github.io/BitLearn/#lesson/3064) · Find a price that makes the program *wrong*.
- [A door that gives time back](https://stiwarilbj.github.io/BitLearn/#lesson/3065) · Add the arrow from C to B, and play until the *circle* is found.
- [From everywhere to everywhere](https://stiwarilbj.github.io/BitLearn/#lesson/3066) · Open only *four* rooms, so that it takes 9 minutes from the stage to the gate.
- [A nose for the direction](https://stiwarilbj.github.io/BitLearn/#lesson/3067) · Find a *shortest* way, and enter at most 26 places.
- [Everybody can get back](https://stiwarilbj.github.io/BitLearn/#lesson/3068) · Turn it into *one* group by changing a single street.
- [Put it together · The widest way](https://stiwarilbj.github.io/BitLearn/#lesson/3069) · Find the widest piano that still gets *out*.

### 12. Take the Best One Now

**Interview** · [One telescope and forty wishes](https://stiwarilbj.github.io/BitLearn/#labs/algorithms-11) · Can you find a simple rule, and can you also say why it’s right?

- [The largest coin first](https://stiwarilbj.github.io/BitLearn/#lesson/3070) · Find an amount for which the largest coin *first* is the wrong choice.
- [As many acts as possible](https://stiwarilbj.github.io/BitLearn/#lesson/3071) · Find the rule that gets *four* acts on the program.
- [Swap, and nothing gets worse](https://stiwarilbj.github.io/BitLearn/#lesson/3072) · Swap all four, and never let two acts *overlap* on the way.
- [Who’s late the least?](https://stiwarilbj.github.io/BitLearn/#lesson/3073) · Find an order in which nothing is more than *one* hour late.
- [The cheapest ropes](https://stiwarilbj.github.io/BitLearn/#lesson/3074) · Connect all lamps with only *21* meters.
- [Grow from one lamp](https://stiwarilbj.github.io/BitLearn/#lesson/3075) · Connect all nine lamps with as little rope as possible: *88* meters.
- [Short names for common things](https://stiwarilbj.github.io/BitLearn/#lesson/3076) · Join them all, so that one evening takes only *161* signals.
- [Put it together · When greedy is wrong](https://stiwarilbj.github.io/BitLearn/#lesson/3077) · Pack things worth at least *$47*, without cutting any of them.

### 13. Try, and Take It Back

**Interview** · [Two weeks with paper on the floor](https://stiwarilbj.github.io/BitLearn/#labs/algorithms-12) · Do you see that it’s about giving up early, and not about trying fast?

- [Three wheels of a lock](https://stiwarilbj.github.io/BitLearn/#lesson/3078) · Use the clues until at most *3* numbers are left.
- [Eight queens on one board](https://stiwarilbj.github.io/BitLearn/#lesson/3079) · Get *all six* queens on the board.
- [Stop early](https://stiwarilbj.github.io/BitLearn/#lesson/3080) · Look at only *13* places, and still find both ways.
- [The hardest place first](https://stiwarilbj.github.io/BitLearn/#lesson/3081) · Fill everything in without *one* guess.
- [Nothing better behind this door](https://stiwarilbj.github.io/BitLearn/#lesson/3082) · Find the best one for certain, and open only *three* doors.
- [Two halves that meet](https://stiwarilbj.github.io/BitLearn/#lesson/3083) · Find two numbers that make exactly *100* together.
- [Good enough, and quickly](https://stiwarilbj.github.io/BitLearn/#lesson/3084) · Untie the tour until there are *no* crossings left.
- [Put it together · The seating plan](https://stiwarilbj.github.io/BitLearn/#lesson/3085) · Seat them so that there’s *no* trouble left.

### 14. Write It Down Once

**Interview** · [The holes between the words](https://stiwarilbj.github.io/BitLearn/#labs/algorithms-13) · Do you notice that the best line now can ruin the next one?

- [How many ways up the stairs?](https://stiwarilbj.github.io/BitLearn/#lesson/3086) · Break steps until there are exactly *9* ways to the top.
- [The fewest coins, for real](https://stiwarilbj.github.io/BitLearn/#lesson/3087) · Write down the fewest coins for every amount, and pay 10 cents with *3*.
- [Through the grid](https://stiwarilbj.github.io/BitLearn/#lesson/3088) · Get to the bottom right for only *$22*.
- [Pack the trunk](https://stiwarilbj.github.io/BitLearn/#lesson/3089) · Find the smallest trunk that holds *$20*, and fill its table.
- [From one word to the other](https://stiwarilbj.github.io/BitLearn/#lesson/3090) · Type a word that’s exactly *three* changes away from “lantern.”
- [The longest climb](https://stiwarilbj.github.io/BitLearn/#lesson/3091) · Deal all ten cards onto only *four* piles.
- [Read the way back](https://stiwarilbj.github.io/BitLearn/#lesson/3092) · Go back to the top, and find out which *two* things are in it.
- [Put it together · Which trick is it?](https://stiwarilbj.github.io/BitLearn/#lesson/3093) · For a trunk and *1,000* things, find a way that’s always right and quick.

## Part 39 · Data Structures

[Open Data Structures](https://stiwarilbj.github.io/BitLearn/#data-structures) · [Concept map](https://stiwarilbj.github.io/BitLearn/#map/data-structures) · [Visual guide](DESIGN-AND-REFERENCES.md#data-structures--2027-01-02) · [About the course](README.md#data-structures)

Fifteen units, told in the lost-and-found office of a tram company. A unit takes about an hour and a half, and its last lesson puts the others together. You can start with any of them. If a word is new, tap it, and a short explanation opens.

### Four questions before you pick a structure

Nearly every interview about data structures begins with a story, and not with the name of a structure. Ask these four questions first. Each answer rules something out.

| Question | What it decides | Lesson |
| --- | --- | --- |
| “What do you ask for most often?” | One exact thing: a hash table. Everything from here to there: something with an order. The most urgent one: a heap | [2981](https://stiwarilbj.github.io/BitLearn/#lesson/2981) |
| “What changes, and how often?” | If nothing ever changes, a sorted shelf is hard to beat | [2874](https://stiwarilbj.github.io/BitLearn/#lesson/2874), [2942](https://stiwarilbj.github.io/BitLearn/#lesson/2942) |
| “How much is it, and where is it?” | In memory, you save steps. On a disk, you save trips | [2866](https://stiwarilbj.github.io/BitLearn/#lesson/2866), [2974](https://stiwarilbj.github.io/BitLearn/#lesson/2974) |
| “Does it have to be exactly right?” | If “surely not, or probably” is enough, it gets many times smaller | [2966](https://stiwarilbj.github.io/BitLearn/#lesson/2966) |

Practice it the other way around, too: let your partner name a structure, and say for which question it would be the wrong one.

### A 45-minute rehearsal

Let your partner open the guide and read the brief to you. If you’re alone, cover the replies and say your part out loud.

| Minutes | What to do | What your partner should hear |
| --- | --- | --- |
| 0–5 | Ask what’s in there, and what people ask for. | A question whose answer rules out a structure. |
| 5–10 | Calculate. Move the sliders to your own numbers. | How long the simple way would take, before you improve it. |
| 10–25 | Draw the plan in four steps. | At each step, what it costs and who pays for it. |
| 25–35 | Trouble. Your partner picks a surprise. | What stays as it is, and what has to change. |
| 35–45 | Last questions. Name the weak spot yourself. | The case in which your structure is a bad choice. |

### Page balance and scope

The course has **854 pages**: 366 with text and a graphic (42.9%), 244 that mix text with something to try (28.6%) and 244 mostly hands-on (28.6%). There are no questions to answer.

The original proposal had 48 lessons, from arrays to disjoint sets, and ended with this problem: choose representations for five changing workloads, then measure what each change costs. That’s what lessons 2981 and 2982 are about now. The additional lessons are about balanced trees in detail, ranges, text, sketches, disks and versions.

Some neighbors are in other courses: patterns for interview problems in [DSA to Pass Interviews](README.md#dsa-to-pass-interviews), indexes and transactions in [Databases & Management](README.md#databases--management), and several threads at the same table in [Concurrency](README.md#concurrency).

### 1. Where Did I Put It?

**Interview** · [Forty thousand fish on one wall](https://stiwarilbj.github.io/BitLearn/#labs/structures-0) · Do you measure before you change something? And do you know that a computer can spend most of its time waiting for memory?

- [A shelf is a decision](https://stiwarilbj.github.io/BitLearn/#lesson/2861) · Find a day on which the *sorted shelf* wins, with at least *50 visits*.
- [One long street of boxes](https://stiwarilbj.github.io/BitLearn/#lesson/2862) · Get all *four* into *12 bytes*.
- [What it does, and how it does it](https://stiwarilbj.github.io/BitLearn/#lesson/2863) · Put lockers behind the curtain.
- [Count steps, not seconds](https://stiwarilbj.github.io/BitLearn/#lesson/2864) · Count the sorted shelf instead.
- [Twice as much, and then?](https://stiwarilbj.github.io/BitLearn/#lesson/2865) · Find a size where comparing *everybody with everybody* takes at least *10 minutes*, and all others less than *a second*.
- [Close by is quick](https://stiwarilbj.github.io/BitLearn/#lesson/2866) · Read all 64 numbers *column by column* with only *eight trips*.
- [A promise that nobody breaks](https://stiwarilbj.github.io/BitLearn/#lesson/2867) · Find the right place: count the tags that are smaller than the new one.
- [Put it together · The first morning](https://stiwarilbj.github.io/BitLearn/#lesson/2868) · Get through the morning in at most *2,100 steps*.

### 2. One Long Shelf

**Interview** · [The race car that stops writing](https://stiwarilbj.github.io/BitLearn/#labs/structures-1) · Do you recognize a growing array by its pattern? And do you know what to do if *usually fast* isn’t good enough?

- [Straight to number 41](https://stiwarilbj.github.io/BitLearn/#lesson/2869) · The places lie on top of each other. Multiply `place` by `wide`.
- [Make room in the middle](https://stiwarilbj.github.io/BitLearn/#lesson/2870) · Put in *three* new things with at most *three moves* in total.
- [The shelf is full](https://stiwarilbj.github.io/BitLearn/#lesson/2871) · Put in *48* things with at most *1.5 moves* per thing, and at most *20* places empty at the end.
- [Expensive once, cheap on average](https://stiwarilbj.github.io/BitLearn/#lesson/2872) · Find the *smallest* price with which the jar never runs dry, for *33* things.
- [When to give room back](https://stiwarilbj.github.io/BitLearn/#lesson/2873) · With at least *20 visits*, get by with at most *10 moves*.
- [In order, so you can halve](https://stiwarilbj.github.io/BitLearn/#lesson/2874) · Find out for sure whether tag *50* is here, with at most *four looks*.
- [Rows and columns on one shelf](https://stiwarilbj.github.io/BitLearn/#lesson/2875) · Make place *17* land in *row 2, column 1*.
- [Put it together · A summer of umbrellas](https://stiwarilbj.github.io/BitLearn/#lesson/2876) · Use `swap_out`.

### 3. Follow the String

**Interview** · [Who’s been silent for five minutes?](https://stiwarilbj.github.io/BitLearn/#labs/structures-2) · Do you see the order that’s hidden in the problem? And are you honest enough to calculate if the simple way would do?

- [Each one knows the next](https://stiwarilbj.github.io/BitLearn/#lesson/2877) · Tie the ring to the end of the chain.
- [In between, without moving anything](https://stiwarilbj.github.io/BitLearn/#lesson/2878) · Put *three* new things into the chain without losing anything.
- [A hook at the front](https://stiwarilbj.github.io/BitLearn/#lesson/2879) · Put a hook in front of the chain.
- [Strings in both directions](https://stiwarilbj.github.io/BitLearn/#lesson/2880) · Take out *three* things without a single step of searching. The umbrella *stays at the front*.
- [Round and round](https://stiwarilbj.github.io/BitLearn/#lesson/2881) · Build a path on which they meet only after *at least 9 steps*.
- [Turn the whole chain around](https://stiwarilbj.github.io/BitLearn/#lesson/2882) · Go on with the piece that `ahead` is holding.
- [Why the shelf often wins](https://stiwarilbj.github.io/BitLearn/#lesson/2883) · At most *12 bytes* per number, at most *20 ns* per look, and at most *4 moves* to put one in.
- [Put it together · A chain without strings](https://stiwarilbj.github.io/BitLearn/#lesson/2884) · The next new thing should land in place *1*, and the one after that in place *4*.

### 4. At the Counter

**Interview** · [A crackle in the interpreter’s ear](https://stiwarilbj.github.io/BitLearn/#labs/structures-3) · Can you build a queue that never grows and never makes anybody wait? And do you decide on purpose what happens if it’s full or empty?

- [The last one in is on top](https://stiwarilbj.github.io/BitLearn/#lesson/2885) · If something is left on the pile, it isn’t fine. Return `len(pile) == 0`.
- [Undo, redo, and a lost future](https://stiwarilbj.github.io/BitLearn/#lesson/2886) · End up with *hat, ring, key* in this order, after at least *two* steps back.
- [First come, first served](https://stiwarilbj.github.io/BitLearn/#lesson/2887) · Use `move_the_mark`.
- [A ring of places](https://stiwarilbj.github.io/BitLearn/#lesson/2888) · Get the line to go *past the end* of the shelf, with at least *four* people waiting.
- [Full or empty?](https://stiwarilbj.github.io/BitLearn/#lesson/2889) · Get *four* people inside so that the program knows for sure that it’s full.
- [Two piles make a line](https://stiwarilbj.github.io/BitLearn/#lesson/2890) · Serve *five* people so that one of them has to wait for at least *six* steps.
- [Open at both ends](https://stiwarilbj.github.io/BitLearn/#lesson/2891) · Spread a line over *three blocks*, and let the first two people (1 and 2) go home.
- [Put it together · Saturday at noon](https://stiwarilbj.github.io/BitLearn/#lesson/2892) · At least *seven* arrive per minute, *300* are served in time, and *nobody* is left waiting for nothing.

### 5. A Locker With a Formula

**Interview** · [Only the new tools are slow](https://stiwarilbj.github.io/BitLearn/#labs/structures-4) · Do you ask what the keys look like? And can you explain why one table can be quick for some numbers and slow for others?

- [From a name to a number](https://stiwarilbj.github.io/BitLearn/#lesson/2893) · Put in *four* different names so that no locker holds more than *one*.
- [Two names, one locker](https://stiwarilbj.github.io/BitLearn/#lesson/2894) · Throw *five* parties. In at least one of them, two should match with *15 guests or fewer*.
- [A string in every locker](https://stiwarilbj.github.io/BitLearn/#lesson/2895) · All *24* things in at most *12* lockers, with no more than *1.9* looks on average.
- [The next free one](https://stiwarilbj.github.io/BitLearn/#lesson/2896) · Seat *20* guests so that nobody had to look more than *6* times.
- [An empty locker that isn’t](https://stiwarilbj.github.io/BitLearn/#lesson/2897) · Take *two* things out and still find the *lamp*.
- [Too full, so everybody moves](https://stiwarilbj.github.io/BitLearn/#lesson/2898) · Without strings: at most *3* looks for a name that isn’t there, and at most *65%* empty places.
- [A formula that mixes well](https://stiwarilbj.github.io/BitLearn/#lesson/2899) · Find a formula where one bit changes at least *6* others, and where at most *3* of 16 changes leave you behind the same door.
- [Put it together · Your own dictionary](https://stiwarilbj.github.io/BitLearn/#lesson/2900) · Move when two thirds are taken, as Python does.

### 6. Lockers at Work

**Interview** · [Two thousand maps in a backpack](https://stiwarilbj.github.io/BitLearn/#labs/structures-5) · Can you build a memory with a limit, and decide who has to leave? And do you think about the case in which your rule fails?

- [Have I seen this before?](https://stiwarilbj.github.io/BitLearn/#lesson/2901) · Go through all *eight* things with no more than *16* looks.
- [Equal things, equal numbers](https://stiwarilbj.github.io/BitLearn/#lesson/2902) · Paint the coat at least once and still *find* it afterward.
- [Remember the order](https://stiwarilbj.github.io/BitLearn/#lesson/2903) · Take at least *two* things out, have at least *five* inside, and leave *no gaps* in the lower row.
- [Take from the rich](https://stiwarilbj.github.io/BitLearn/#lesson/2904) · Seat all *nine* so that nobody is more than *4* doors from home.
- [Two homes for everybody](https://stiwarilbj.github.io/BitLearn/#lesson/2905) · Bring all *seven* home with no more than *3* pushes.
- [Move a little every day](https://stiwarilbj.github.io/BitLearn/#lesson/2906) · No guest waits for more than *3* steps, and there are two tables for at most *60%* of the time.
- [Throw out what nobody uses](https://stiwarilbj.github.io/BitLearn/#lesson/2907) · Ask at least *ten* times, for at least *five* different things, with at most *four* trips to the cellar.
- [Put it together · Count, group, match](https://stiwarilbj.github.io/BitLearn/#lesson/2908) · Ask the map: `ownerOf.get(thing.tag)`.

### 7. A Question at Every Fork

**Interview** · [The next two free hours](https://stiwarilbj.github.io/BitLearn/#labs/structures-6) · Do you notice that an order saves you nearly all the comparing? And can you give a tree an extra note that answers a new kind of question?

- [One above, many below](https://stiwarilbj.github.io/BitLearn/#lesson/2909) · Find the leaf that’s *furthest* from the root.
- [Four ways to walk](https://stiwarilbj.github.io/BitLearn/#lesson/2910) · Write the numbers down *in order*, from the smallest to the largest.
- [Smaller to the left, larger to the right](https://stiwarilbj.github.io/BitLearn/#lesson/2911) · Find a number that takes *five* questions.
- [It goes where you got lost](https://stiwarilbj.github.io/BitLearn/#lesson/2912) · Plant all *seven* so that the tree has only *three* floors.
- [Take one out](https://stiwarilbj.github.io/BitLearn/#lesson/2913) · Take the *root* out three times.
- [Who comes next?](https://stiwarilbj.github.io/BitLearn/#lesson/2914) · After each number, its right branch is next.
- [Everything from 20 to 40](https://stiwarilbj.github.io/BitLearn/#lesson/2915) · Find at least *three* numbers, while at least *nine* are never asked.
- [Put it together · A crooked tree](https://stiwarilbj.github.io/BitLearn/#lesson/2916) · Plant all *15* tags so that the tree has only *four* floors.

### 8. Trees That Straighten Up

**Interview** · [You’re in place 18,204](https://stiwarilbj.github.io/BitLearn/#labs/structures-7) · Do you know what else a search tree can answer if each box knows how many are below it?

- [A small turn](https://stiwarilbj.github.io/BitLearn/#lesson/2917) · Make this chain into a tree with only *three* floors.
- [Never more than one apart](https://stiwarilbj.github.io/BitLearn/#lesson/2918) · Plant *twelve* numbers and straighten up whatever gets crooked.
- [Four kinds of crooked](https://stiwarilbj.github.io/BitLearn/#lesson/2919) · Straighten up all *four* of them.
- [Red and black](https://stiwarilbj.github.io/BitLearn/#lesson/2920) · Paint this tree so that all *three* rules are kept.
- [Drawers for two or three](https://stiwarilbj.github.io/BitLearn/#lesson/2921) · Put *nine* numbers in, and then show the tree in red and black.
- [Let the dice decide](https://stiwarilbj.github.io/BitLearn/#lesson/2922) · Get *12* numbers or more into a tree with at most *six* floors.
- [What you use moves up](https://stiwarilbj.github.io/BitLearn/#lesson/2923) · Use *three* different numbers, *ten* times in all, with at most *30* questions.
- [The express line](https://stiwarilbj.github.io/BitLearn/#lesson/2924) · Ride to station *65* or further with at most *five* looks.
- [Put it together · Who’s in place 500?](https://stiwarilbj.github.io/BitLearn/#lesson/2925) · Find out who’s in place *9*.

### 9. Most Urgent First

**Interview** · [Five hundred diaries become one](https://stiwarilbj.github.io/BitLearn/#labs/structures-8) · Do you use the order that’s already there? And do you find the one structure that always knows who’s next?

- [Who’s next?](https://stiwarilbj.github.io/BitLearn/#lesson/2926) · Serve *eight* with a heap, without a single wait longer than *eight* looks.
- [A tree without strings](https://stiwarilbj.github.io/BitLearn/#lesson/2927) · Find the one that has only *one* below it.
- [Climb until it fits](https://stiwarilbj.github.io/BitLearn/#lesson/2928) · Send somebody all the way to the *top*.
- [Sink until it fits](https://stiwarilbj.github.io/BitLearn/#lesson/2929) · Serve *four* people, and leave everybody in the right place.
- [A heap out of a pile](https://stiwarilbj.github.io/BitLearn/#lesson/2930) · Turn the pile with the *largest first* into a heap with fewer than *twelve* swaps.
- [Change your mind](https://stiwarilbj.github.io/BitLearn/#lesson/2931) · Make *two* people more urgent, serve all *four*, and throw away the old notes.
- [Right in the middle](https://stiwarilbj.github.io/BitLearn/#lesson/2932) · Let *nine* values arrive, and keep both sides balanced.
- [Put it together · The ten best of a million](https://stiwarilbj.github.io/BitLearn/#lesson/2933) · Find the *ten* best of *2,000* things, with fewer than *1.5* looks for each of them.

### 10. Letter by Letter

**Interview** · [A dictionary on the wrist](https://stiwarilbj.github.io/BitLearn/#labs/structures-9) · Do you know what a letter tree really costs? And do you think about what should be on top, and not just about what fits?

- [A path made of letters](https://stiwarilbj.github.io/BitLearn/#lesson/2934) · Choose your words so that at least *ten* letters are saved.
- [What could come next?](https://stiwarilbj.github.io/BitLearn/#lesson/2935) · Get the *helmet* to the first place with only *two* letters.
- [Squeeze the long hallways](https://stiwarilbj.github.io/BitLearn/#lesson/2936) · Fit at least *six* words into at most *eleven* nodes.
- [How wide is a fork?](https://stiwarilbj.github.io/BitLearn/#lesson/2937) · Store *all 2,000* words in less than *300* KB, with at most *two* looks for each letter.
- [Nothing but left and right](https://stiwarilbj.github.io/BitLearn/#lesson/2938) · Find an address whose path passes *three* rules.
- [Every ending, in order](https://stiwarilbj.github.io/BitLearn/#lesson/2939) · Make a text in which a piece of *two* letters appears *three* times.
- [A gap at the cursor](https://stiwarilbj.github.io/BitLearn/#lesson/2940) · Type *eight* letters in front of “hat”, with at most *three* moves.
- [Put it together · A very long letter](https://stiwarilbj.github.io/BitLearn/#lesson/2941) · Cut the letter into *five* pieces, and then take everything back.

### 11. Any Stretch of the Shelf

**Interview** · [From Tuesday to Friday, corrected](https://stiwarilbj.github.io/BitLearn/#labs/structures-10) · Do you see that quick questions and quick corrections get in each other’s way? And do you know the middle ground?

- [Add up once, ask forever](https://stiwarilbj.github.io/BitLearn/#lesson/2942) · Find a stretch with exactly *thirty* things.
- [Corners are enough](https://stiwarilbj.github.io/BitLearn/#lesson/2943) · Find a rectangle with exactly *25* umbrellas.
- [Sums that know their length](https://stiwarilbj.github.io/BitLearn/#lesson/2944) · Make *two* changes, and then ask for a day that needs *three* looks.
- [Floors of sums](https://stiwarilbj.github.io/BitLearn/#lesson/2945) · Cover at least *five* days with at most *two* pieces.
- [Change one, fix its path](https://stiwarilbj.github.io/BitLearn/#lesson/2946) · Make *three* changes that the top doesn’t even notice.
- [Write it down, do it later](https://stiwarilbj.github.io/BitLearn/#lesson/2947) · Raise a stretch *once*, and then ask until there’s *no* note left.
- [Two stickers that overlap](https://stiwarilbj.github.io/BitLearn/#lesson/2948) · Find *three* or more days in a row on which it never got below *six*.
- [Put it together · Who was here at three?](https://stiwarilbj.github.io/BitLearn/#lesson/2949) · Find the hour when *five* visitors were here at once.

### 12. The Tram Map

**Interview** · [The elevator is broken again](https://stiwarilbj.github.io/BitLearn/#labs/structures-11) · Do you think about what a dot and a line on the map really are, before you start with the search?

- [Stops and lines](https://stiwarilbj.github.io/BitLearn/#lesson/2950) · Connect *all* eight stops with at most *seven* lines.
- [A table of yes and no](https://stiwarilbj.github.io/BitLearn/#lesson/2951) · With lines both ways, build a *ring*: each stop has exactly *two* neighbors.
- [A note at every stop](https://stiwarilbj.github.io/BitLearn/#lesson/2952) · Each line goes both ways. So write it on both notes.
- [Three long lists](https://stiwarilbj.github.io/BitLearn/#lesson/2953) · Build *three* lines without *anybody* having to move.
- [One way, and how far](https://stiwarilbj.github.io/BitLearn/#lesson/2954) · Get to the museum in at most *16* minutes.
- [The waiting room decides](https://stiwarilbj.github.io/BitLearn/#lesson/2955) · Find the *quickest* way to the museum: *13* minutes.
- [A map that nobody drew](https://stiwarilbj.github.io/BitLearn/#lesson/2956) · Make the shortest way at least *18* steps long, with at most *eight* walls.
- [Put it together · First this, then that](https://stiwarilbj.github.io/BitLearn/#lesson/2957) · Get all *eight* tasks done.

### 13. What Belongs Together

**Interview** · [One guest, nineteen spellings](https://stiwarilbj.github.io/BitLearn/#labs/structures-12) · Do you get around comparing everything with everything? And do you think about what happens if two people are merged by mistake?

- [Is that the same suitcase?](https://stiwarilbj.github.io/BitLearn/#lesson/2958) · Make exactly *two* groups with *four* things each.
- [The smaller group moves](https://stiwarilbj.github.io/BitLearn/#lesson/2959) · With the rule *on*, make a way of *three* steps.
- [Shortcuts on the way back](https://stiwarilbj.github.io/BitLearn/#lesson/2960) · Ask *three* things with at most *nine* steps in all.
- [How many, how far, and take it back](https://stiwarilbj.github.io/BitLearn/#lesson/2961) · Read on until one clue *can’t be true*.
- [A number full of switches](https://stiwarilbj.github.io/BitLearn/#lesson/2962) · Let exactly *five* drivers be here *only* on Monday.
- [Count the lights](https://stiwarilbj.github.io/BitLearn/#lesson/2963) · Make a number above *1,000* that’s dark after just *one* round.
- [Three kinds of boxes](https://stiwarilbj.github.io/BitLearn/#lesson/2964) · Find the point at which a list and the switches are *equally* large.
- [Put it together · Islands at high tide](https://stiwarilbj.github.io/BitLearn/#lesson/2965) · Find the water level with the most islands: *five*.

### 14. Nearly Right Is Enough

**Interview** · [The list that doesn’t fit on the phone](https://stiwarilbj.github.io/BitLearn/#labs/structures-13) · Do you find a way to be nearly sure with very little memory? And do you take privacy seriously enough to build it in?

- [Surely not, or probably](https://stiwarilbj.github.io/BitLearn/#lesson/2966) · Find a name that’s *not* in the cellar, although the lamps say *probably*. Too hard? Put in more names first.
- [How many switches does it take?](https://stiwarilbj.github.io/BitLearn/#lesson/2967) · Get below *1%* of false alarms, with at most *ten* lamps for each name.
- [Fingerprints you can take back](https://stiwarilbj.github.io/BitLearn/#lesson/2968) · Put in names until one print has to *move*. Then take somebody *out* again.
- [Count everything on four rows](https://stiwarilbj.github.io/BitLearn/#lesson/2969) · Let all calls come in. Then find somebody whose number is at least *five* too high.
- [How many different ones?](https://stiwarilbj.github.io/BitLearn/#lesson/2970) · With *64* groups and at least *1,000* people, find a guess that’s off by at most *5%*.
- [A fair handful](https://stiwarilbj.github.io/BitLearn/#lesson/2971) · Find the rule with which all twelve are kept *equally* often.
- [How alike are two bags?](https://stiwarilbj.github.io/BitLearn/#lesson/2972) · Compare *256* numbers, and make the two bags exactly *half* alike.
- [Put it together · Who’s calling all the time?](https://stiwarilbj.github.io/BitLearn/#lesson/2973) · Choose the *meanest* order, and still catch K. Use at most *two* counters.

### 15. Cellars, Copies, and Choices

**Interview** · [Written all day, read once a year](https://stiwarilbj.github.io/BitLearn/#labs/structures-14) · Do you choose the structure by how things are written, and not just by how they’re read? And do you know how to get rid of old data?

- [Every trip downstairs costs](https://stiwarilbj.github.io/BitLearn/#lesson/2974) · Find one of a *billion* things in at most *four* trips, with drawers of at most 4 KB.
- [Split the full drawer](https://stiwarilbj.github.io/BitLearn/#lesson/2975) · Make the tree *three* floors high.
- [All the leaves in a row](https://stiwarilbj.github.io/BitLearn/#lesson/2976) · Find at least *seven* numbers with at most *five* drawers.
- [Write first, tidy up later](https://stiwarilbj.github.io/BitLearn/#lesson/2977) · Take in *60* notes, with at most *five* piles and each note written at most *four* times.
- [Every version, still there](https://stiwarilbj.github.io/BitLearn/#lesson/2978) · Make at least *three* changes. Then look at *version 1* again.
- [Squares in squares](https://stiwarilbj.github.io/BitLearn/#lesson/2979) · Find a stop with at least *five* neighbors (green), for which you only have to look at *eight* or fewer.
- [Two hands on one shelf](https://stiwarilbj.github.io/BitLearn/#lesson/2980) · Get at least *45* things done in half an hour.
- [Which one?](https://stiwarilbj.github.io/BitLearn/#lesson/2981) · Find days on which at least *four* different structures win.
- [Put it together · The whole office](https://stiwarilbj.github.io/BitLearn/#lesson/2982) · Get through a whole day without *anybody* waiting for the next hour.

## Part 38 · Robotics and Embedded Systems

[Open Robotics and Embedded Systems](https://stiwarilbj.github.io/BitLearn/#robotics-and-embedded-systems) · [Concept map](https://stiwarilbj.github.io/BitLearn/#map/robotics-and-embedded-systems) · [Visual guide](DESIGN-AND-REFERENCES.md#robotics-and-embedded-systems--2027-01-01)

Build a rover from timer pulses and sensor samples, then steer it home. Each unit pairs eight lessons with a design interview. Use the [Robot lab](https://stiwarilbj.github.io/BitLearn/#labs/sim-robotStudio) to replay a failure or test an alternative. Every activity is optional. The pin coordinates below give you one setting to compare with your own.

### 1. A microcontroller wakes up

**Interview** · [The invisible parcel](https://stiwarilbj.github.io/BitLearn/#labs/robot-0) · A sorting rig counts every carton on a slow belt. At production speed the hardware counter reads 1,000 and the application records 641. The same software passes a push-button test. Revisit [Polling misses a pulse](https://stiwarilbj.github.io/BitLearn/#lesson/2778) for the calculation.

- [From a clock tick to a blink](https://stiwarilbj.github.io/BitLearn/#lesson/2773) · Pin clock mhz at 3 and divider at 3. Find two settings with identical tick periods.
- [A counter crosses zero](https://stiwarilbj.github.io/BitLearn/#lesson/2774) · Pin start at 250 and elapsed at 5. Trace the diagonal where the counter wraps.
- [A single pin in a crowded port](https://stiwarilbj.github.io/BitLearn/#lesson/2775) · Pin port at 3 and pin at 1. Locate settings where setting a bit changes nothing.
- [One press or five?](https://stiwarilbj.github.io/BitLearn/#lesson/2776) · Pin stable at 4 and threshold at 3. Find a threshold that keeps a four-sample press alone.
- [Pulse width and average drive](https://stiwarilbj.github.io/BitLearn/#lesson/2777) · Pin high at 5 and period at 6. Find the edge of full duty saturation.
- [Polling misses a pulse](https://stiwarilbj.github.io/BitLearn/#lesson/2778) · Pin pulse us at 7 and poll us at 7. Find when every phase sees the pulse.
- [The stack beneath an interrupt](https://stiwarilbj.github.io/BitLearn/#lesson/2779) · Pin frames at 8 and frame bytes at 64. Find the first negative headroom.
- [Sleeping between measurements](https://stiwarilbj.github.io/BitLearn/#lesson/2780) · Pin awake ms at 2 and cycles at 7. Trace the cost of an extra millisecond awake.

### 2. From voltage to observation

**Interview** · [The phantom vibration](https://stiwarilbj.github.io/BitLearn/#labs/robot-1) · A maintenance dashboard reports a one-hertz wobble on a conveyor. A reference instrument sees a strong nine-hertz tone. Your team owns the acquisition firmware. Revisit [A wheel that spins backward](https://stiwarilbj.github.io/BitLearn/#lesson/2783) for the calculation.

- [The staircase inside an ADC](https://stiwarilbj.github.io/BitLearn/#lesson/2781) · Pin input mv at 4000 and bits at 9. Compare the largest code at successive bit depths.
- [Calibrating a crooked ruler](https://stiwarilbj.github.io/BitLearn/#lesson/2782) · Pin reading at 20 and zero at 40. Locate readings that map below the calibrated origin.
- [A wheel that spins backward](https://stiwarilbj.github.io/BitLearn/#lesson/2783) · Pin tone hz at 9 and sample hz at 8. Find a nonzero tone that appears stationary.
- [A boxcar smooths a step](https://stiwarilbj.github.io/BitLearn/#lesson/2784) · Pin new samples at 3 and window at 6. Compare half-height crossings for odd and even windows.
- [Rejecting an isolated spike](https://stiwarilbj.github.io/BitLearn/#lesson/2785) · Pin spikes at 3 and baseline at 45. Find the majority threshold in the sorted sample.
- [An echo makes a round trip](https://stiwarilbj.github.io/BitLearn/#lesson/2786) · Pin flight ms at 8 and speed at 336. Compare how speed uncertainty grows with distance.
- [An encoder between edges](https://stiwarilbj.github.io/BitLearn/#lesson/2787) · Pin counts at 3 and window ms at 30. Find two observations of the same shaft speed.
- [A camera samples a moving scene](https://stiwarilbj.github.io/BitLearn/#lesson/2788) · Pin pixels s at 800 and exposure ms at 3. Find pairs that stay below one pixel of smear.

### 3. Moving bytes off the board

**Interview** · [The vanishing first byte](https://stiwarilbj.github.io/BitLearn/#labs/robot-2) · A barcode reader sometimes loses the first byte of the next label. The fault appears during flash writes and disappears under single stepping. Revisit [A ring buffer fills up](https://stiwarilbj.github.io/BitLearn/#lesson/2793) for the calculation.

- [The price of a UART byte](https://stiwarilbj.github.io/BitLearn/#lesson/2789) · Pin payload at 3 and kbaud at 70. Look for a frame shorter than one millisecond.
- [Reading a register over I²C](https://stiwarilbj.github.io/BitLearn/#lesson/2790) · Pin bytes read at 3 and clock khz at 450. Find where payload clocks exceed setup clocks.
- [Trading bits on SPI](https://stiwarilbj.github.io/BitLearn/#lesson/2791) · Pin words at 4 and dummy at 2. Find an exchange with half the slots useful.
- [Which frame wins arbitration?](https://stiwarilbj.github.io/BitLearn/#lesson/2792) · Pin first id at 6 and second id at 6. Find a tie through every identifier bit.
- [A ring buffer fills up](https://stiwarilbj.github.io/BitLearn/#lesson/2793) · Pin burst at 7 and slots at 8. Find the smallest ring for seven arriving bytes.
- [When DMA pays off](https://stiwarilbj.github.io/BitLearn/#lesson/2794) · Pin block at 12 and setup at 12. Locate the switch from loss to savings.
- [Waiting for a whole packet](https://stiwarilbj.github.io/BitLearn/#lesson/2795) · Pin chunk at 3 and frame at 10. Find where one more byte completes a frame.
- [A fresh packet with old data](https://stiwarilbj.github.io/BitLearn/#lesson/2796) · Pin batch at 4 and period ms at 6. Find batches that keep the oldest age below twenty milliseconds.

### 4. Deadlines and concurrent firmware

**Interview** · [The missing control deadline](https://stiwarilbj.github.io/BitLearn/#labs/robot-3) · A single-core controller overruns a five-millisecond update deadline only when diagnostic compression runs. Average processor use is low. Revisit [A mutex reverses priority](https://stiwarilbj.github.io/BitLearn/#lesson/2801) for the calculation.

- [A loop drifts off beat](https://stiwarilbj.github.io/BitLearn/#lesson/2797) · Pin work ms at 3 and rounds at 8. Observe how drift accumulates over repeated releases.
- [Latency before an interrupt runs](https://stiwarilbj.github.io/BitLearn/#lesson/2798) · Pin masked us at 15 and handler us at 11. Locate responses meeting a 25 µs deadline.
- [A busy processor with no margin](https://stiwarilbj.github.io/BitLearn/#lesson/2799) · Pin cost ms at 3 and period ms at 10. Find a configuration with exactly full demand.
- [Preempted before completion](https://stiwarilbj.github.io/BitLearn/#lesson/2800) · Pin work at 6 and fast period at 5. Find a preemption that delays the final tick.
- [A mutex reverses priority](https://stiwarilbj.github.io/BitLearn/#lesson/2801) · Pin critical at 2 and medium at 6. Compare the blocked interval with the original lock time.
- [A torn sensor snapshot](https://stiwarilbj.github.io/BitLearn/#lesson/2802) · Pin page at 0 and advance at 4. Find the first update that crosses a byte boundary.
- [A queue falls behind](https://stiwarilbj.github.io/BitLearn/#lesson/2803) · Pin arrivals at 8 and service at 3. Find a burst that leaves work after the quiet interval.
- [When the watchdog expires](https://stiwarilbj.github.io/BitLearn/#lesson/2804) · Pin gap ms at 20 and timeout ms at 30. Identify the first strictly positive margin.

### 5. A rover on two wheels

**Interview** · [A rover cuts every corner](https://stiwarilbj.github.io/BitLearn/#labs/robot-4) · Two warehouse rovers follow the same path. One consistently turns too far after a wheel assembly replacement, despite identical commanded speeds. Revisit [The turn hidden in the difference](https://stiwarilbj.github.io/BitLearn/#lesson/2809) for the calculation.

- [From motor turns to road speed](https://stiwarilbj.github.io/BitLearn/#lesson/2805) · Pin motor rpm at 240 and ratio at 5. Find combinations producing sixty wheel revolutions per minute.
- [Unrolling a wheel](https://stiwarilbj.github.io/BitLearn/#lesson/2806) · Pin radius mm at 15 and turns at 5. Match a small wheel with more revolutions to a large one.
- [The wheel turns but the floor slips](https://stiwarilbj.github.io/BitLearn/#lesson/2807) · Pin wheel cm at 40 and slip pct at 20. Find equal errors at different slip fractions.
- [The speed between two wheels](https://stiwarilbj.github.io/BitLearn/#lesson/2808) · Pin left at -3 and right at 3. Trace every pair with a stationary midpoint.
- [The turn hidden in the difference](https://stiwarilbj.github.io/BitLearn/#lesson/2809) · Pin difference at 20 and track cm at 20. Compare equal and opposite turns.
- [Where is the turning center?](https://stiwarilbj.github.io/BitLearn/#lesson/2810) · Pin speed at 5 and yaw tenths at 5. Find a radius equal to half a twenty-centimeter track.
- [Scaling a command without bending it](https://stiwarilbj.github.io/BitLearn/#lesson/2811) · Pin fast at 20 and slow at 2.5. Find when the slow wheel first loses speed.
- [How long until cruise speed?](https://stiwarilbj.github.io/BitLearn/#lesson/2812) · Pin target at 35 and accel at 8. Find a target that needs a partial final step.

### 6. Frames and articulated arms

**Interview** · [The unreachable tray](https://stiwarilbj.github.io/BitLearn/#labs/robot-5) · A simulated pick station rejects targets near the base and occasionally flips elbow posture between adjacent trays. The links measure six and four centimeters. Revisit [An elbow has two answers](https://stiwarilbj.github.io/BitLearn/#lesson/2817) for the calculation.

- [Which way is forward?](https://stiwarilbj.github.io/BitLearn/#lesson/2813) · Pin heading at 90 and reach at 8. Find the angle where horizontal reach reverses.
- [A sensor mounted off center](https://stiwarilbj.github.io/BitLearn/#lesson/2814) · Pin side cm at 8 and heading at 90. Locate the largest shift from the base coordinate.
- [Two links in series](https://stiwarilbj.github.io/BitLearn/#lesson/2815) · Pin shoulder at 70 and elbow at 105. Find a folded pose with a negative horizontal coordinate.
- [A hole in the workspace](https://stiwarilbj.github.io/BitLearn/#lesson/2816) · Pin upper at 8 and lower at 8. Find all link pairs that can reach the base.
- [An elbow has two answers](https://stiwarilbj.github.io/BitLearn/#lesson/2817) · Pin x cm at 6 and y cm at 6. Locate the reach boundary along a diagonal.
- [A joint moves the tip sideways](https://stiwarilbj.github.io/BitLearn/#lesson/2818) · Pin length at 3 and rate at 3. Find several ways to get six centimeters per second.
- [The straight-arm singularity](https://stiwarilbj.github.io/BitLearn/#lesson/2819) · Pin elbow at 0 and forearm at 10. Find the two singular edges.
- [A smooth pickup trajectory](https://stiwarilbj.github.io/BitLearn/#lesson/2820) · Pin step at 1 and travel at 16. Compare the first and middle steps.

### 7. Closing the feedback loop

**Interview** · [The gripper jumps on release](https://stiwarilbj.github.io/BitLearn/#labs/robot-6) · A virtual gripper remains blocked for several updates. Once the fixture retracts the controller continues closing even after the measured error changes sign. Revisit [Windup after saturation](https://stiwarilbj.github.io/BitLearn/#lesson/2825) for the calculation.

- [Error has a direction](https://stiwarilbj.github.io/BitLearn/#lesson/2821) · Pin target at 3 and actual at 3. Locate the diagonal of zero error.
- [Proportional gain changes the approach](https://stiwarilbj.github.io/BitLearn/#lesson/2822) · Pin gain at 2 and ticks at 8. Find a gain with undamped alternating error.
- [A load leaves a bias](https://stiwarilbj.github.io/BitLearn/#lesson/2823) · Pin drag at 5 and gain at 4. Compare load and gain changes that preserve the offset.
- [Integral action remembers](https://stiwarilbj.github.io/BitLearn/#lesson/2824) · Pin bias at 2 and samples at 6. Find sequences with the same signed area.
- [Windup after saturation](https://stiwarilbj.github.io/BitLearn/#lesson/2825) · Pin demand at 2 and held at 7. Find equal applied commands with different hidden excess.
- [Differentiating a noisy encoder](https://stiwarilbj.github.io/BitLearn/#lesson/2826) · Pin jump at 2 and dt ms at 20. Compare the same encoder step at different rates.
- [Feedforward before the hill](https://stiwarilbj.github.io/BitLearn/#lesson/2827) · Pin expected at 7 and load at 2. Find where a larger prediction reverses the correction.
- [A late correction](https://stiwarilbj.github.io/BitLearn/#lesson/2828) · Pin gain at 0.75 and delay at 2. Find a delay that changes the final side of the target.

### 8. Estimating a moving state

**Interview** · [A confident estimate in the wrong aisle](https://stiwarilbj.github.io/BitLearn/#labs/robot-7) · A rover combines odometry and beacon positions. After a beacon firmware update the reported uncertainty shrinks while observed position errors grow. Revisit [Who should the filter trust?](https://stiwarilbj.github.io/BitLearn/#lesson/2833) for the calculation.

- [A gyro invents a turn](https://stiwarilbj.github.io/BitLearn/#lesson/2829) · Pin bias deg s at -1 and seconds at 17. Find opposing biases that drift by the same magnitude.
- [Tiny acceleration, large drift](https://stiwarilbj.github.io/BitLearn/#lesson/2830) · Pin bias cm s2 at 1 and seconds at 7. Compare doubling duration with doubling bias.
- [A complementary estimate](https://stiwarilbj.github.io/BitLearn/#lesson/2831) · Pin gyro deg at 35 and weight at 1. Locate the row where the gyro alone decides.
- [Uncertainty during a dropout](https://stiwarilbj.github.io/BitLearn/#lesson/2832) · Pin noise at 3 and ticks at 7. Find equal variance after different outage lengths.
- [Who should the filter trust?](https://stiwarilbj.github.io/BitLearn/#lesson/2833) · Pin prior var at 8 and sensor var at 2. Find which variance must rise for a stronger correction.
- [Correcting a prediction](https://stiwarilbj.github.io/BitLearn/#lesson/2834) · Pin prediction at 35 and gain at 0.25. Find updates that correct an overestimate downward.
- [Rejecting a surprising return](https://stiwarilbj.github.io/BitLearn/#lesson/2835) · Pin residual at 6 and variance at 6. Find a fixed residual that crosses the gate as variance changes.
- [A delayed measurement catches up](https://stiwarilbj.github.io/BitLearn/#lesson/2836) · Pin speed cm s at 20 and latency ms at 150. Find speed and latency pairs with the same lag.

### 9. Building a map and finding yourself

**Interview** · [Two identical loading bays](https://stiwarilbj.github.io/BitLearn/#labs/robot-8) · A map contains repeated doorways and a robot confidently announces the wrong bay after a restart. The first scan looks plausible at either location. Revisit [Two identical doorways](https://stiwarilbj.github.io/BitLearn/#lesson/2841) for the calculation.

- [Turning a scan into points](https://stiwarilbj.github.io/BitLearn/#lesson/2837) · Pin range cm at 70 and bearing at -30. Compare the left and right sides of the scan.
- [How expensive is a fine grid?](https://stiwarilbj.github.io/BitLearn/#lesson/2838) · Pin side m at 10 and cell cm at 10. Find resolutions that fit a ten-thousand-cell budget.
- [What did the beam clear?](https://stiwarilbj.github.io/BitLearn/#lesson/2839) · Pin hit cell at 9 and limit at 4. Locate the plateau caused by maximum range.
- [Evidence builds in log odds](https://stiwarilbj.github.io/BitLearn/#lesson/2840) · Pin hits at 6 and misses at 6. Recover neutral belief after accumulating hits.
- [Two identical doorways](https://stiwarilbj.github.io/BitLearn/#lesson/2841) · Pin prior a at 20 and ratio at 6. Find when the less likely doorway becomes the favorite.
- [A crowd of unequal particles](https://stiwarilbj.github.io/BitLearn/#lesson/2842) · Pin count at 10 and weight at 9. Look for a cloud with less than half its nominal count.
- [Aligning two scans](https://stiwarilbj.github.io/BitLearn/#lesson/2843) · Pin shift at -3 and estimate at 2. Trace the valley of perfectly aligned scans.
- [Closing a loop in the map](https://stiwarilbj.github.io/BitLearn/#lesson/2844) · Pin drift cm at 35 and segments at 6. Find equal per-edge corrections on different routes.

### 10. Planning around obstacles

**Interview** · [A planner that prefers a blocked aisle](https://stiwarilbj.github.io/BitLearn/#labs/robot-9) · A warehouse planner switched from cost-first search to A-star and sometimes returns a longer route. The grid now also allows diagonal moves for unit cost. Revisit [Where A-star looks next](https://stiwarilbj.github.io/BitLearn/#lesson/2848) for the calculation.

- [An admissible city-block estimate](https://stiwarilbj.github.io/BitLearn/#lesson/2845) · Pin dx at 3 and dy at 5. Find a contour of constant remaining distance.
- [Breadth first waves](https://stiwarilbj.github.io/BitLearn/#lesson/2846) · Pin radius at 6 and side at 5. Find when a small board becomes completely explored.
- [The cheaper road is longer](https://stiwarilbj.github.io/BitLearn/#lesson/2847) · Pin mud cost at 4 and detour at 3. Find the tie line between routes.
- [Where A-star looks next](https://stiwarilbj.github.io/BitLearn/#lesson/2848) · Pin paid at 6 and remaining at 3. Find candidate pairs tied with the other entry.
- [A robot has width](https://stiwarilbj.github.io/BitLearn/#lesson/2849) · Pin gap at 6 and radius at 2. Locate the narrowest corridor with a legal center.
- [Looking ahead on a curve](https://stiwarilbj.github.io/BitLearn/#lesson/2850) · Pin offset at 3 and forward at 4. Compare turns toward near and far points.
- [Planning in time as well as space](https://stiwarilbj.github.io/BitLearn/#lesson/2851) · Pin arrival at 3 and occupied at 3. Find both discontinuities in waiting time.
- [The price of replanning](https://stiwarilbj.github.io/BitLearn/#lesson/2852) · Pin changed at 8 and neighbors at 8. Find when the simplified repair saves no visits.

### 11. Shipping a reliable robot

**Interview** · [One more inspection or home](https://stiwarilbj.github.io/BitLearn/#labs/robot-10) · A fleet simulator approves one final inspection just before an aisle closure increases the route home. Several virtual rovers reach the dock below their planned reserve. Revisit [The return to base](https://stiwarilbj.github.io/BitLearn/#lesson/2860) for the calculation.

- [The cost of an idle payload](https://stiwarilbj.github.io/BitLearn/#lesson/2853) · Pin watts at 6 and minutes at 20. Find two visits with equal energy use.
- [The supply dips under load](https://stiwarilbj.github.io/BitLearn/#lesson/2854) · Pin amps at 3 and milliohm at 140. Find equal dips from different current peaks.
- [A noisy fault flag](https://stiwarilbj.github.io/BitLearn/#lesson/2855) · Pin bad ticks at 5 and limit at 5. Find the transition between no latch and a persistent latch.
- [Commands past their expiry](https://stiwarilbj.github.io/BitLearn/#lesson/2856) · Pin age ms at 50 and ttl ms at 40. Trace the exact expiry boundary.
- [A state machine survives a retry](https://stiwarilbj.github.io/BitLearn/#lesson/2857) · Pin requests at 3 and repeats at 7. Find how many redundant calls a retry policy creates.
- [A log that survives a reset](https://stiwarilbj.github.io/BitLearn/#lesson/2858) · Pin records at 15 and capacity at 8. Find capacities that retain the first event.
- [Replaying a fault campaign](https://stiwarilbj.github.io/BitLearn/#lesson/2859) · Pin fault tick at 8 and detect delay at 6. Locate trials with no alarm during capture.
- [The return to base](https://stiwarilbj.github.io/BitLearn/#lesson/2860) · Pin remaining wh at 15 and distance at 7. Find the longest return route retaining the reserve.

## Part 37 · Linux and Unix Internals

[Open Linux and Unix Internals](https://stiwarilbj.github.io/BitLearn/#linux-and-unix-internals) · [Concept map](https://stiwarilbj.github.io/BitLearn/#map/linux-and-unix-internals) · [Visual guide](DESIGN-AND-REFERENCES.md#linux-and-unix-internals--2026-12-31)

Follow a request from a library buffer into the kernel, then investigate real service symptoms with small, deterministic models. Use these pin settings to save one result and compare it with a second run. Each unit also has an experiment in the [Unix lab](https://stiwarilbj.github.io/BitLearn/#labs/sim-unixStudio) and a 45-minute interview. All activities are optional.

### 1. Across the kernel boundary

**Interview** · [The duplicated invoice prefix](https://stiwarilbj.github.io/BitLearn/#labs/unix-0) · After a transport library change, a warehouse occasionally prints the first few characters of a shipping reference twice. The job log records one invoice submission. Revisit [Resume a partial write](https://stiwarilbj.github.io/BitLearn/#lesson/2725) for the calculation.

- [One read or a hundred?](https://stiwarilbj.github.io/BitLearn/#lesson/2723) · Pin payload at 32 and buffer at 4. Locate the first plateau in call count.
- [The missing suffix](https://stiwarilbj.github.io/BitLearn/#lesson/2724) · Pin requested at 9 and available at 2. Find the line where a whole header fits.
- [Resume a partial write](https://stiwarilbj.github.io/BitLearn/#lesson/2725) · Pin message at 8 and sent at 7. Compare duplication for two message sizes.
- [Interrupted before progress](https://stiwarilbj.github.io/BitLearn/#lesson/2726) · Pin blocks at 6 and interruptions at 3. Hold deliveries steady while interruptions rise.
- [Time that jumps](https://stiwarilbj.github.io/BitLearn/#lesson/2727) · Pin elapsed at 2 and clock step at 16. Separate elapsed work from calendar adjustments.

### 2. Processes from birth to exit

**Interview** · [A supervisor that runs out of PIDs](https://stiwarilbj.github.io/BitLearn/#labs/unix-1) · A video conversion service refuses new jobs after a burst. The process list is crowded with finished converters marked Z. Restarting clears the symptom temporarily. Revisit [Who collects the status?](https://stiwarilbj.github.io/BitLearn/#lesson/2730) for the calculation.

- [Both sides of fork](https://stiwarilbj.github.io/BitLearn/#lesson/2728) · Pin parents at 3 and rounds at 5. Trace how another generation changes the slope.
- [Replace the running image](https://stiwarilbj.github.io/BitLearn/#lesson/2729) · Pin handles at 9 and flagged at 2. Find when the replacement inherits nothing extra.
- [Who collects the status?](https://stiwarilbj.github.io/BitLearn/#lesson/2730) · Pin exited at 9 and waits at 1. Find the backlog after a burst of exits.
- [A parent disappears](https://stiwarilbj.github.io/BitLearn/#lesson/2731) · Pin children at 7 and finished at 3. Trace the remaining live family as exits accumulate.
- [Decode a pipeline failure](https://stiwarilbj.github.io/BitLearn/#lesson/2732) · Pin upstream at 7 and downstream at 0. Identify the row that exposes upstream errors.

### 3. What a descriptor points to

**Interview** · [Two readers skip alternating rows](https://stiwarilbj.github.io/BitLearn/#labs/unix-2) · A billing service validates and exports the same immutable file concurrently. Each output is missing different rows even though both routines start at zero. Revisit [Two handles, one cursor](https://stiwarilbj.github.io/BitLearn/#lesson/2734) for the calculation.

- [Reuse the lowest slot](https://stiwarilbj.github.io/BitLearn/#lesson/2733) · Pin occupied at 7 and released at 2. Find when standard input could be reused.
- [Two handles, one cursor](https://stiwarilbj.github.io/BitLearn/#lesson/2734) · Pin first at 3 and second at 7. Measure how far the original cursor moves.
- [Read without seeking](https://stiwarilbj.github.io/BitLearn/#lesson/2735) · Pin position at 7 and length at 5. Find the short return near the file end.
- [Redirect standard output](https://stiwarilbj.github.io/BitLearn/#lesson/2736) · Pin original at 8 and redirected at 2. Separate total output from the file share.
- [Running out of handles](https://stiwarilbj.github.io/BitLearn/#lesson/2737) · Pin soft limit at 6 and busy at 10. Locate exhausted limits with existing high handles.

### 4. Names, files and durability

**Interview** · [The missing gigabytes](https://stiwarilbj.github.io/BitLearn/#labs/unix-3) · A logging node reports a full volume. Directory totals fall after rotation yet free space barely changes. A collector still writes successfully. Revisit [Deleted but still open](https://stiwarilbj.github.io/BitLearn/#lesson/2740) for the calculation.

- [Walking a pathname](https://stiwarilbj.github.io/BitLearn/#lesson/2738) · Pin depth at 9 and cached at 2. Find when an entire path is warm.
- [Many names for one file](https://stiwarilbj.github.io/BitLearn/#lesson/2739) · Pin names at 7 and removed at 7. Follow the last reachable name to deletion.
- [Deleted but still open](https://stiwarilbj.github.io/BitLearn/#lesson/2740) · Pin file mib at 8 and readers at 0. Contrast one reader with no reader.
- [Holes in a sparse file](https://stiwarilbj.github.io/BitLearn/#lesson/2741) · Pin gap kib at 24 and data kib at 6. Measure logical growth with a fixed payload.
- [Crash after rename](https://stiwarilbj.github.io/BitLearn/#lesson/2742) · Pin updates at 8 and batch at 3. Find the peaks just before a sync.

### 5. Pipes, signals and terminals

**Interview** · [A build that never finishes](https://stiwarilbj.github.io/BitLearn/#labs/unix-4) · A build runner pipes compiler output to a parser. The compiler exits cleanly, all lines appear, and the parser stays blocked until the runner times out. Revisit [Why EOF never arrives](https://stiwarilbj.github.io/BitLearn/#lesson/2744) for the calculation.

- [Backpressure in a pipe](https://stiwarilbj.github.io/BitLearn/#lesson/2743) · Pin arrivals at 9 and capacity at 3. Locate the first burst that forces waiting.
- [Why EOF never arrives](https://stiwarilbj.github.io/BitLearn/#lesson/2744) · Pin writers at 8 and queued at 0. Find the single cell where EOF is visible.
- [A writer loses its reader](https://stiwarilbj.github.io/BitLearn/#lesson/2745) · Pin attempts at 8 and accepted at 2. Compare failures after early and late departures.
- [Signals that coalesce](https://stiwarilbj.github.io/BitLearn/#lesson/2746) · Pin arrivals at 9 and windows at 3. Measure how many notifications disappear in bursts.
- [Who receives Control C?](https://stiwarilbj.github.io/BitLearn/#lesson/2747) · Pin members at 7 and ignoring at 2. Compare group size with default terminations.

### 6. Sharing the processor

**Interview** · [High load on an idle host](https://stiwarilbj.github.io/BitLearn/#labs/unix-5) · An image processing fleet triggers a load alarm. CPU utilization stays below thirty percent and the queue of completed jobs stops advancing. Revisit [High load, quiet CPUs](https://stiwarilbj.github.io/BitLearn/#lesson/2752) for the calculation.

- [Who has to wait?](https://stiwarilbj.github.io/BitLearn/#lesson/2748) · Pin runnable at 9 and cores at 4. Locate the onset of CPU contention.
- [Weights and fair shares](https://stiwarilbj.github.io/BitLearn/#lesson/2749) · Pin weight at 8 and peer at 2. Find several pairs that produce equal service.
- [Pinned to a busy CPU](https://stiwarilbj.github.io/BitLearn/#lesson/2750) · Pin workers at 9 and allowed at 2. Discover how idle capacity can coexist with waiting.
- [Paying for switches](https://stiwarilbj.github.io/BitLearn/#lesson/2751) · Pin slice ms at 1 and switch us at 90. Compare overhead at opposite slice lengths.
- [High load, quiet CPUs](https://stiwarilbj.github.io/BitLearn/#lesson/2752) · Pin ready at 1 and blocked at 7. Build two equal totals with opposite causes.

### 7. Mapping and reclaiming memory

**Interview** · [The expensive worker fork](https://stiwarilbj.github.io/BitLearn/#labs/unix-6) · A template service preloads a large model then forks workers. Memory initially looks stable and climbs sharply when workers begin handling requests. Revisit [Copy on first write](https://stiwarilbj.github.io/BitLearn/#lesson/2754) for the calculation.

- [A mapping is a promise](https://stiwarilbj.github.io/BitLearn/#lesson/2753) · Pin mapped at 9 and touched at 2. Separate address space from resident bytes.
- [Copy on first write](https://stiwarilbj.github.io/BitLearn/#lesson/2754) · Pin shared at 8 and writes at 6. Compare additional copies with the inherited footprint.
- [Faults without disk reads](https://stiwarilbj.github.io/BitLearn/#lesson/2755) · Pin faults at 8 and warm at 2. Trace the cold tail as the cache grows.
- [When a working set spills](https://stiwarilbj.github.io/BitLearn/#lesson/2756) · Pin pages at 7 and frames at 6. Find the first entirely warm second pass.
- [The writeback backlog](https://stiwarilbj.github.io/BitLearn/#lesson/2757) · Pin dirty rate at 8 and flush rate at 2. Identify combinations that accumulate debt.

### 8. Sockets and event loops

**Interview** · [A socket stalls after one packet](https://stiwarilbj.github.io/BitLearn/#labs/unix-7) · A relay switched to edge-triggered epoll. Small messages work but a large response stalls after the first chunk until another packet arrives. Revisit [The lost wakeup illusion](https://stiwarilbj.github.io/BitLearn/#lesson/2761) for the calculation.

- [A stream has no records](https://stiwarilbj.github.io/BitLearn/#lesson/2758) · Pin record at 3 and buffer at 7. Find read sizes that end between frames.
- [Waiting to be accepted](https://stiwarilbj.github.io/BitLearn/#lesson/2759) · Pin arrivals at 9 and backlog at 3. Find the smallest capacity that absorbs a burst.
- [Inspect every entry?](https://stiwarilbj.github.io/BitLearn/#lesson/2760) · Pin watched at 9 and ready at 1. Compare a sparse chat room with a busy one.
- [The lost wakeup illusion](https://stiwarilbj.github.io/BitLearn/#lesson/2761) · Pin queued at 9 and read size at 3. Discover when returning early strands input.
- [A fair event loop](https://stiwarilbj.github.io/BitLearn/#lesson/2762) · Pin callbacks at 8 and budget ms at 3. Find rounds that exceed a sixteen millisecond target.

### 9. Permissions and isolation

**Interview** · [A report nobody else can read](https://stiwarilbj.github.io/BitLearn/#labs/unix-8) · A batch service writes daily reports. The owner can open them but the analytics group loses access after a launcher change. Existing reports still work. Revisit [What umask removes](https://stiwarilbj.github.io/BitLearn/#lesson/2764) for the calculation.

- [Choose the right class](https://stiwarilbj.github.io/BitLearn/#lesson/2763) · Pin owner bits at 4 and group bits at 6. Find combinations where only one caller can read.
- [What umask removes](https://stiwarilbj.github.io/BitLearn/#lesson/2764) · Pin requested at 6 and mask at 2. Locate masks that leave a requested digit intact.
- [Search every directory](https://stiwarilbj.github.io/BitLearn/#lesson/2765) · Pin directories at 7 and searchable at 3. Find where the last traversal barrier disappears.
- [Different views of a PID](https://stiwarilbj.github.io/BitLearn/#lesson/2766) · Pin local pid at 4 and base at 80. Compare the same local identity in two tables.
- [A limit inside a limit](https://stiwarilbj.github.io/BitLearn/#lesson/2767) · Pin parent cap at 3 and child cap at 8. Find when raising the child cap stops helping.

### 10. Reading a production incident

**Interview** · [The hundred millisecond heartbeat](https://stiwarilbj.github.io/BitLearn/#labs/unix-9) · A containerized search API adds workers. Median latency improves, but the slowest requests now arrive in waves close to one hundred milliseconds apart on a quiet host. Revisit [The throttled service](https://stiwarilbj.github.io/BitLearn/#lesson/2772) for the calculation.

- [CPU from two snapshots](https://stiwarilbj.github.io/BitLearn/#lesson/2768) · Pin ticks at 180 and seconds at 1. Find samples that require parallel execution.
- [Counting a shared library](https://stiwarilbj.github.io/BitLearn/#lesson/2769) · Pin shared mib at 8 and processes at 3. Find the smallest per-worker library charge.
- [Read volume versus device I/O](https://stiwarilbj.github.io/BitLearn/#lesson/2770) · Pin read mib at 9 and cached mib at 1. Find large reads that need no storage traffic.
- [Overlapping stalls](https://stiwarilbj.github.io/BitLearn/#lesson/2771) · Pin first ms at 4 and second ms at 7. Compare wall time under pressure with summed waits.
- [The throttled service](https://stiwarilbj.github.io/BitLearn/#lesson/2772) · Pin workers at 8 and quota ms at 40. Find why more parallelism can worsen tail delay.

## Part 36 · Software Testing

[Open Software Testing](https://stiwarilbj.github.io/BitLearn/#software-testing) · [Concept map](https://stiwarilbj.github.io/BitLearn/#map/software-testing) · [Visual guide](DESIGN-AND-REFERENCES.md#software-testing--2026-12-31)

Follow one booking system from a wrong fare to a staged release. Use these pin settings to save one result and compare it with a second run. Each unit also has an experiment in the [Testing lab](https://stiwarilbj.github.io/BitLearn/#labs/sim-qaStudio) and a 45-minute interview. All activities are optional.

### 1. What makes a test convincing?

**Interview** · [A green checkout that overbills](https://stiwarilbj.github.io/BitLearn/#labs/qa-0) · A grocery chain added a bag fee per order. A family sends two receipts with the same fee repeated on every line. Checkout checks still pass. Revisit [The green test that missed a fee](https://stiwarilbj.github.io/BitLearn/#lesson/2688) for the calculation.

- [A ticket at the wrong price](https://stiwarilbj.github.io/BitLearn/#lesson/2686) · Pin age at 14 and cutoff at 14. Trace the ages where the machine overcharges.
- [One booking, three steps](https://stiwarilbj.github.io/BitLearn/#lesson/2687) · Pin requested at 8 and available at 3. Find the largest request that fits exactly.
- [The green test that missed a fee](https://stiwarilbj.github.io/BitLearn/#lesson/2688) · Pin tickets at 7 and fee at 4. Find a passing positive payment with a large error.
- [A receipt that stays fixed](https://stiwarilbj.github.io/BitLearn/#lesson/2689) · Pin returns at 1 and singles at 1. Find the smallest basket with a loss.
- [How high should the test run?](https://stiwarilbj.github.io/BitLearn/#lesson/2690) · Pin journeys at 2 and seconds at 9. Hold the total under thirty seconds while keeping a journey.

### 2. Choose cases that expose mistakes

**Interview** · [A release matrix too big to run](https://stiwarilbj.github.io/BitLearn/#labs/qa-1) · A mobile wallet ships on three operating systems in five locales with four payment rails. The team has time for twenty cold launches before the deadline. Revisit [Cover pairs without every trip](https://stiwarilbj.github.io/BitLearn/#lesson/2693) for the calculation.

- [Right on the group limit](https://stiwarilbj.github.io/BitLearn/#lesson/2691) · Pin size at 8 and limit at 8. Find the failing boundary for three different limits.
- [When two refund rules overlap](https://stiwarilbj.github.io/BitLearn/#lesson/2692) · Pin hours at 2 and delay at 60. Locate the smallest delay that overrides a late request.
- [Cover pairs without every trip](https://stiwarilbj.github.io/BitLearn/#lesson/2693) · Pin devices at 7 and locales at 4. Find where device and language pairs dominate.
- [A ticket cannot board twice](https://stiwarilbj.github.io/BitLearn/#lesson/2694) · Pin scans at 9 and tickets at 2. Make exactly three scans hit already boarded tickets.
- [Spend the next testing hour](https://stiwarilbj.github.io/BitLearn/#lesson/2695) · Pin incidents at 2 and cost at 80. Find two combinations with the same expected loss.

### 3. Control the environment

**Interview** · [The coupon that expires during CI](https://stiwarilbj.github.io/BitLearn/#labs/qa-2) · A shopping cart test waits five minutes for a coupon to expire. It still fails intermittently when the worker queue is busy. Revisit [Freeze the station clock](https://stiwarilbj.github.io/BitLearn/#lesson/2697) for the calculation.

- [The test that only fails second](https://stiwarilbj.github.io/BitLearn/#lesson/2696) · Pin sold at 3 and stock at 7. Find the point where extra sales stop increasing leakage.
- [Freeze the station clock](https://stiwarilbj.github.io/BitLearn/#lesson/2697) · Pin elapsed at 5 and lifetime at 6. Place the clock exactly at expiry and move one minute back.
- [A bank with scripted replies](https://stiwarilbj.github.io/BitLearn/#lesson/2698) · Pin failures at 3 and attempts at 7. Find the minimum successful budget after three errors.
- [Count the calls that matter](https://stiwarilbj.github.io/BitLearn/#lesson/2699) · Pin orders at 3 and retries at 3. Create six duplicate calls in two different ways.
- [When a fake accepts duplicates](https://stiwarilbj.github.io/BitLearn/#lesson/2700) · Pin writes at 8 and keys at 3. Find the first write that separates the two stores.

### 4. What did the suite actually detect?

**Interview** · [Perfect branch coverage, rejected credits](https://stiwarilbj.github.io/BitLearn/#labs/qa-3) · A storage service rejects uploads exactly at the advertised quota. The dashboard reports every branch exercised. Your team owns the release gate. Revisit [Two branches and a hidden bug](https://stiwarilbj.github.io/BitLearn/#lesson/2701) for the calculation.

- [Two branches and a hidden bug](https://stiwarilbj.github.io/BitLearn/#lesson/2701) · Pin radius at 8 and offset at 8. Hit equality without moving the first input.
- [Which condition changed the verdict?](https://stiwarilbj.github.io/BitLearn/#lesson/2702) · Pin members at 7 and valid at 2. Build one roster for each direction of imbalance.
- [Seed a mistake on purpose](https://stiwarilbj.github.io/BitLearn/#lesson/2703) · Pin tested at 3 and mutants at 7. Kill every distinct change with the smallest suite.
- [An impossible score](https://stiwarilbj.github.io/BitLearn/#lesson/2704) · Pin killed at 3 and equivalent at 7. Find a score that changes after reviewing equivalence.
- [What a second test adds](https://stiwarilbj.github.io/BitLearn/#lesson/2705) · Pin first at 2 and second at 8. Find two expensive suites with zero added detection.

### 5. Generate better evidence

**Interview** · [A duplicate in a thousand events](https://stiwarilbj.github.io/BitLearn/#labs/qa-4) · A billing importer credits a repeated event twice. The first failing generated batch contains a thousand records, and the generator has already changed. Revisit [Shrink the failing basket](https://stiwarilbj.github.io/BitLearn/#lesson/2708) for the calculation.

- [A ticket code should come back](https://stiwarilbj.github.io/BitLearn/#lesson/2706) · Pin number at 175 and base at 4. Locate the first sampled collision for base ten.
- [Will random inputs reach the bug?](https://stiwarilbj.github.io/BitLearn/#lesson/2707) · Pin draws at 90 and rare percent at 1. Reduce the chance of a miss below five percent.
- [Shrink the failing basket](https://stiwarilbj.github.io/BitLearn/#lesson/2708) · Pin extras at 7 and copies at 4. Keep the same witness while changing the original size.
- [A fare that depends on order](https://stiwarilbj.github.io/BitLearn/#lesson/2709) · Pin cheap at 3 and premium at 17. Find two distinct baskets with the same gap.
- [Two engines, one trip](https://stiwarilbj.github.io/BitLearn/#lesson/2710) · Pin distance at 7 and block at 5. Find the distances where both implementations agree.

### 6. Check the seams between services

**Interview** · [A payout after a lost response](https://stiwarilbj.github.io/BitLearn/#labs/qa-5) · A courier app times out while paying a driver and automatically resends the payout request. Support sees duplicate transfers. Revisit [A retry without a second charge](https://stiwarilbj.github.io/BitLearn/#lesson/2713) for the calculation.

- [A receipt missing a field](https://stiwarilbj.github.io/BitLearn/#lesson/2711) · Pin present at 2 and required at 7. Find the smallest payload a tolerant reader accepts.
- [Roll out readers before writers](https://stiwarilbj.github.io/BitLearn/#lesson/2712) · Pin writers at 6 and readers at 2. Upgrade every writer without exposing an old reader.
- [A retry without a second charge](https://stiwarilbj.github.io/BitLearn/#lesson/2713) · Pin deliveries at 8 and distinct keys at 4. Keep one charge while increasing delivery count.
- [What survives a failed transaction?](https://stiwarilbj.github.io/BitLearn/#lesson/2714) · Pin completed at 7 and protected at 2. Find the earliest failure point that leaks a write.

### 7. Failures that depend on timing

**Interview** · [Two carts claim one console](https://stiwarilbj.github.io/BitLearn/#labs/qa-6) · A flash sale occasionally issues two pickup codes for the last console. Inventory never goes below zero. The team cannot reproduce it locally. Revisit [The last seat sold twice](https://stiwarilbj.github.io/BitLearn/#lesson/2715) for the calculation.

- [The last seat sold twice](https://stiwarilbj.github.io/BitLearn/#lesson/2715) · Pin buyers at 8 and seats at 2. Force three excess sales with the fewest buyers.
- [Wait for a signal](https://stiwarilbj.github.io/BitLearn/#lesson/2716) · Pin ready ms at 6 and interval at 3. Make a ready receipt miss the deadline of six.
- [One flaky check turns a build red](https://stiwarilbj.github.io/BitLearn/#lesson/2717) · Pin checks at 90 and flake percent at 1. Find a suite more likely to fail than pass.
- [Measure the slow tail](https://stiwarilbj.github.io/BitLearn/#lesson/2718) · Pin slow at 2 and delay ms at 70. Find the first delayed sample count that changes the result.

### 8. Decide whether to ship

**Interview** · [Should the new checkout expand?](https://stiwarilbj.github.io/BitLearn/#labs/qa-7) · A marketplace exposes a new payment page to five percent of traffic. The team must decide whether to double exposure before a busy evening. Revisit [A release with two gates](https://stiwarilbj.github.io/BitLearn/#lesson/2722) for the calculation.

- [Which checks can we skip?](https://stiwarilbj.github.io/BitLearn/#lesson/2719) · Pin impacted at 8 and selected at 3. Cover every affected check with no extra runs.
- [Split a suite across workers](https://stiwarilbj.github.io/BitLearn/#lesson/2720) · Pin jobs at 9 and workers at 3. Fit eight jobs into fourteen seconds using the fewest workers.
- [When retries hide a defect](https://stiwarilbj.github.io/BitLearn/#lesson/2721) · Pin attempts at 3 and failure percent at 60. Find a policy that hides over half of all runs.
- [A release with two gates](https://stiwarilbj.github.io/BitLearn/#lesson/2722) · Pin errors at 6 and hundreds at 6. Find the first traffic level where three errors pass both gates.

## Part 35 · Reinforcement Learning

[Open Reinforcement Learning](https://stiwarilbj.github.io/BitLearn/#reinforcement-learning) · [Concept map](https://stiwarilbj.github.io/BitLearn/#map/reinforcement-learning) · [Visual guide](DESIGN-AND-REFERENCES.md#reinforcement-learning--2026-12-30)

A rover needs to choose where to collect samples, how to reach the flag and when to take the longer route. Use these pin settings to save one result and compare it with a second run. Each unit also has an experiment in the [Rover lab](https://stiwarilbj.github.io/BitLearn/#labs/sim-rlStudio) and a 45-minute interview. All activities are optional.

### 1. A rover learns by acting

**Interview** · [The productive forklift that delivers nothing](https://stiwarilbj.github.io/BitLearn/#labs/rl-0) · An overnight warehouse pilot reports a record score. Cameras show carts circling the same scanner. Finished pallets per hour fell by half. Revisit [A reward for going in circles](https://stiwarilbj.github.io/BitLearn/#lesson/2640) for the calculation.

- [One move on the moon](https://stiwarilbj.github.io/BitLearn/#lesson/2636) · Pin charge at 8 and distance at 7. Find the first charge that completes the trip.
- [Paying for a detour](https://stiwarilbj.github.io/BitLearn/#lesson/2637) · Pin tiles at 8 and bonus at 8. Find every trip that breaks even.
- [How long can a reward wait](https://stiwarilbj.github.io/BitLearn/#lesson/2638) · Pin delay at 5 and discount at 8. Locate the delay where four now wins.
- [An episode ends or pauses](https://stiwarilbj.github.io/BitLearn/#lesson/2639) · Pin future at 8 and gamma pct at 70. Find different pairs that lose two points.
- [A reward for going in circles](https://stiwarilbj.github.io/BitLearn/#lesson/2640) · Pin laps at 8 and checkpoint at 3. Find where a loop beats a six point delivery.

### 2. Choosing among uncertain arms

**Interview** · [An experiment that favors the leader](https://stiwarilbj.github.io/BitLearn/#labs/rl-1) · A learning app sends most practice sessions to the highest scoring lesson selector. Analysts think exploration is broken because the leader gets more sessions than predicted. Revisit [Exploring by chance](https://stiwarilbj.github.io/BitLearn/#lesson/2643) for the calculation.

- [The price of a missed sample](https://stiwarilbj.github.io/BitLearn/#lesson/2641) · Pin pulls at 8 and gap at 3. Match the regret of many small mistakes with one larger mistake.
- [A mean that fits in memory](https://stiwarilbj.github.io/BitLearn/#lesson/2642) · Pin previous at 7 and sample at 8. Compare a surprise early and late in a run.
- [Exploring by chance](https://stiwarilbj.github.io/BitLearn/#lesson/2643) · Pin explore at 8 and arms at 4. Find a setting where the leader gets exactly half the trials.
- [A bonus for uncertainty](https://stiwarilbj.github.io/BitLearn/#lesson/2644) · Pin visits at 4 and rounds at 40. Quadruple the visits and compare the bonus.
- [A deposit starts drying up](https://stiwarilbj.github.io/BitLearn/#lesson/2645) · Pin updates at 8 and rate at 7. Find when the initial weight slips below one tenth.

### 3. States and uncertain transitions

**Interview** · [A cautious ice alert](https://stiwarilbj.github.io/BitLearn/#labs/rl-2) · A fleet routes inspection vehicles around patches that a blue sensor marks as icy. Avoidance works in winter and wastes hours in spring. Revisit [An uncertain sensor](https://stiwarilbj.github.io/BitLearn/#lesson/2650) for the calculation.

- [What a state must remember](https://stiwarilbj.github.io/BitLearn/#lesson/2646) · Pin tiles at 7 and levels at 4. Double one dimension and compare the table size.
- [One action with two outcomes](https://stiwarilbj.github.io/BitLearn/#lesson/2647) · Pin slip at 8 and prize at 8. Find where the mean matches the two point detour.
- [The value of a policy](https://stiwarilbj.github.io/BitLearn/#lesson/2648) · Pin fast at 8 and shortcut at 8. Make the value independent of the selection probability.
- [Looking one move ahead](https://stiwarilbj.github.io/BitLearn/#lesson/2649) · Pin toll at 8 and next value at 10. Find when the toll consumes the entire benefit.
- [An uncertain sensor](https://stiwarilbj.github.io/BitLearn/#lesson/2650) · Pin prior at 8 and accuracy at 8. Find the accuracy at which the flash provides no information.

### 4. Planning before driving

**Interview** · [The dark end of the conveyor](https://stiwarilbj.github.io/BitLearn/#labs/rl-3) · A sorting planner values the belt next to an exit correctly. Upstream belts show zero after an update, sending parcels to a slower exit. Revisit [A wave from the goal](https://stiwarilbj.github.io/BitLearn/#lesson/2653) for the calculation.

- [Evaluating a repeating route](https://stiwarilbj.github.io/BitLearn/#lesson/2651) · Pin rounds at 3 and income at 4. Find an estimate within a tenth of twice the reward.
- [Replace a route only if it helps](https://stiwarilbj.github.io/BitLearn/#lesson/2652) · Pin alternative at 8 and current at 7. Locate every setting where the controller stays put.
- [A wave from the goal](https://stiwarilbj.github.io/BitLearn/#lesson/2653) · Pin sweeps at 4 and distance at 4. Find when the prize first reaches the start.
- [When to stop sweeping](https://stiwarilbj.github.io/BitLearn/#lesson/2654) · Pin residual at 6 and discount at 8. Keep the error below a tenth as the discount rises.
- [Time left changes the plan](https://stiwarilbj.github.io/BitLearn/#lesson/2655) · Pin remaining at 8 and travel at 7. Move the deadline by one step across the route length.

### 5. Learning from experience

**Interview** · [The shift boundary penalty](https://stiwarilbj.github.io/BitLearn/#labs/rl-4) · A courier dispatcher learns to avoid jobs just before midnight. Jobs continue overnight, but training files end at midnight. Revisit [Several steps before a guess](https://stiwarilbj.github.io/BitLearn/#lesson/2659) for the calculation.

- [Learning from complete trips](https://stiwarilbj.github.io/BitLearn/#lesson/2656) · Pin wins at 7 and losses at 3. Find a mix that has zero average return.
- [A state visited twice](https://stiwarilbj.github.io/BitLearn/#lesson/2657) · Pin loops at 8 and prize at 8. Compare the every visit estimate with the first visit return.
- [Learning before the finish](https://stiwarilbj.github.io/BitLearn/#lesson/2658) · Pin estimate at 8 and future at 7. Place the prediction exactly on the target.
- [Several steps before a guess](https://stiwarilbj.github.io/BitLearn/#lesson/2659) · Pin steps at 8 and tail at 7. Find when the costs outweigh the discounted tail.
- [Which earlier actions get credit](https://stiwarilbj.github.io/BitLearn/#lesson/2660) · Pin lag at 7 and trace at 7. Hold lag at zero and change the decay.

### 6. Learning which action to take

**Interview** · [The express lane looks cheaper](https://stiwarilbj.github.io/BitLearn/#labs/rl-5) · A parcel robot saves two moves by using a narrow lane. Exploration can cause a dropped parcel. A greedy route report looks excellent while the training fleet loses money. Revisit [Why a longer path can win](https://stiwarilbj.github.io/BitLearn/#lesson/2665) for the calculation.

- [Updating a single action](https://stiwarilbj.github.io/BitLearn/#lesson/2661) · Pin rate at 8 and target at 9. Set target to four and explain the flat row.
- [Follow the move actually chosen](https://stiwarilbj.github.io/BitLearn/#lesson/2662) · Pin chosen at 8 and cost at 3. Find a next action that makes the target positive.
- [Learn the greedy continuation](https://stiwarilbj.github.io/BitLearn/#lesson/2663) · Pin north at 8 and east at 7. Find where the maximizing action switches.
- [Taking the expectation](https://stiwarilbj.github.io/BitLearn/#lesson/2664) · Pin explore at 8 and danger at 4. Find when an alternative path worth four becomes preferable.
- [Why a longer path can win](https://stiwarilbj.github.io/BitLearn/#lesson/2665) · Pin risk at 8 and loss at 40. Find when the two routes tie.

### 7. Values beyond a table

**Interview** · [A model update reaches the wrong depot](https://stiwarilbj.github.io/BitLearn/#labs/rl-6) · After one delivery outcome updates the value model, a distant depot changes its route. Engineers suspect a data join even though no new records arrived there. Revisit [One update moves many states](https://stiwarilbj.github.io/BitLearn/#lesson/2667) for the calculation.

- [A value for an unseen tile](https://stiwarilbj.github.io/BitLearn/#lesson/2666) · Pin energy at 7 and slope at 3. Find a combination with a zero prediction.
- [One update moves many states](https://stiwarilbj.github.io/BitLearn/#lesson/2667) · Pin signal at 8 and neighbor at 7. Hold the product constant with two different input pairs.
- [When a hidden unit switches on](https://stiwarilbj.github.io/BitLearn/#lesson/2668) · Pin input level at 7 and threshold at 4. Trace the boundary between silent and active settings.
- [A loss for surprising returns](https://stiwarilbj.github.io/BitLearn/#lesson/2669) · Pin error at 6 and limit at 2. Find the first error where the losses separate.
- [A feedback loop that grows](https://stiwarilbj.github.io/BitLearn/#lesson/2670) · Pin gain at 12 and updates at 3. Find the gain that leaves a unit error unchanged.

### 8. Deep Q-learning in practice

**Interview** · [The overnight score jump](https://stiwarilbj.github.io/BitLearn/#labs/rl-7) · A dispatch learner reports rising bootstrapped targets but fewer completed pickups. A recent change added a frozen network. Reviewers disagree about which network should pick the next action. Revisit [Separate choosing from scoring](https://stiwarilbj.github.io/BitLearn/#lesson/2674) for the calculation.

- [What survives in replay](https://stiwarilbj.github.io/BitLearn/#lesson/2671) · Pin new at 8 and capacity at 8. Find when the last old item disappears.
- [Favor surprising experiences](https://stiwarilbj.github.io/BitLearn/#lesson/2672) · Pin error at 8 and other at 2. Find where the rescue receives half the draws.
- [A target that moves slowly](https://stiwarilbj.github.io/BitLearn/#lesson/2673) · Pin mix at 8 and online at 9. Make both weights agree for every mixing rate.
- [Separate choosing from scoring](https://stiwarilbj.github.io/BitLearn/#lesson/2674) · Pin east at 6 and frozen at 8. Hold frozen east high and flip the selected action.
- [How often one record trains](https://stiwarilbj.github.io/BitLearn/#lesson/2675) · Pin batch at 8 and updates at 7. Match the same reuse with a different batch size.

### 9. Learning a policy directly

**Interview** · [A policy update that moved too far](https://stiwarilbj.github.io/BitLearn/#labs/rl-8) · A scheduling team clips the PPO objective. After several passes over one batch, an action becomes twice as likely. The team expected a hard limit. Revisit [How much change earns credit](https://stiwarilbj.github.io/BitLearn/#lesson/2680) for the calculation.

- [A probability for each turn](https://stiwarilbj.github.io/BitLearn/#lesson/2676) · Pin east at 6 and west at 4. Shift both inputs together without changing the answer.
- [Rewarding a sampled action](https://stiwarilbj.github.io/BitLearn/#lesson/2677) · Pin chance at 8 and payoff at 7. Hold reward fixed and make the gradient approach zero.
- [Did the actor beat its critic](https://stiwarilbj.github.io/BitLearn/#lesson/2678) · Pin earned at 8 and baseline at 6. Trace the diagonal where the policy receives no push.
- [Mixing short and long signals](https://stiwarilbj.github.io/BitLearn/#lesson/2679) · Pin decay at 8 and later at 8. Find when the delayed discovery changes the sign.
- [How much change earns credit](https://stiwarilbj.github.io/BitLearn/#lesson/2680) · Pin ratio at 13 and margin at 2. Find two ratios that earn the same credit.

### 10. Learning from logs and releasing

**Interview** · [A pilot with a hard incident budget](https://stiwarilbj.github.io/BitLearn/#labs/rl-9) · A fulfillment team wants to route a fraction of the next thousand orders through a new policy. Offline scores look strong. Operations wants a limit on incidents. Revisit [A release with a limit](https://stiwarilbj.github.io/BitLearn/#lesson/2685) for the calculation.

- [When the logs have no answer](https://stiwarilbj.github.io/BitLearn/#lesson/2681) · Pin tried at 8 and actions at 8. Find where adding another trial stops expanding coverage.
- [Correcting a biased log](https://stiwarilbj.github.io/BitLearn/#lesson/2682) · Pin target at 8 and behavior at 2. Keep the candidate fixed and shrink the logging probability.
- [How much evidence survives](https://stiwarilbj.github.io/BitLearn/#lesson/2683) · Pin heavy at 8 and ordinary at 4. Find the weights that preserve all the evidence.
- [A prediction plus a correction](https://stiwarilbj.github.io/BitLearn/#lesson/2684) · Pin observed at 6 and weight at 2. Locate the observation that makes all weights agree.
- [A release with a limit](https://stiwarilbj.github.io/BitLearn/#lesson/2685) · Pin traffic at 8 and failure at 7. Keep expected stalls at or below one.

## Part 34 · Natural Language Processing

[Open Natural Language Processing](https://stiwarilbj.github.io/BitLearn/#natural-language-processing) · [Concept map](https://stiwarilbj.github.io/BitLearn/#map/natural-language-processing) · [Visual guide](DESIGN-AND-REFERENCES.md#natural-language-processing--2026-12-30)

Follow one message from the bytes that encode it to a decision about whether to send it for review. Use the paired settings below to keep a comparison on screen as you experiment. In the [Language lab](https://stiwarilbj.github.io/BitLearn/#labs/sim-nlpStudio), try a new message or a different assumption. Every activity is optional.

### 1. From bytes to pieces

**Interview** · [The disappearing station name](https://stiwarilbj.github.io/BitLearn/#labs/nlp-0) · The ticket app underlines the wrong station after a passenger pastes an itinerary. Search still finds the right train. The issue appears only in some localizations. Revisit [Where a highlight lands](https://stiwarilbj.github.io/BitLearn/#lesson/2566) for the calculation.

- [Where a highlight lands](https://stiwarilbj.github.io/BitLearn/#lesson/2566) · Pin letters at 8 and accents at 7. Keep the number of letters fixed and add one accent at a time.
- [Two spellings of café](https://stiwarilbj.github.io/BitLearn/#lesson/2567) · Pin plain at 6 and combined at 3. Compare the output to plain plus combined.
- [Words inside a message](https://stiwarilbj.github.io/BitLearn/#lesson/2568) · Pin start at 2 and width at 2. Find two starts that select the very same words.
- [A period or a full stop](https://stiwarilbj.github.io/BitLearn/#lesson/2569) · Pin dots at 5 and exceptions at 2. Find the first setting where every proposal disappears.
- [Pieces that carry meaning](https://stiwarilbj.github.io/BitLearn/#lesson/2570) · Pin whole at 6 and split at 3. Trade two plain verbs for a single split form.
- [Learning a pair merge](https://stiwarilbj.github.io/BitLearn/#lesson/2571) · Pin low count at 8 and est count at 7. Make the winner switch without changing the second count.
- [Room for a connecting train](https://stiwarilbj.github.io/BitLearn/#lesson/2572) · Pin window at 11 and stride at 7. Compare three touching windows with three overlapping windows.

### 2. Predicting the next word

**Interview** · [Replacing station autocomplete](https://stiwarilbj.github.io/BitLearn/#labs/nlp-1) · A team claims a new completion model costs half as many bits on station announcements. It predicts subwords while the incumbent predicts whole words. You have a weekend of logs and a strict typing latency target. Revisit [Comparing language models](https://stiwarilbj.github.io/BitLearn/#lesson/2579) for the calculation.

- [Counting a vocabulary](https://stiwarilbj.github.io/BitLearn/#lesson/2573) · Pin lines at 4 and names at 3. Keep adding identical notices and watch the fraction decay.
- [Character clues to a language](https://stiwarilbj.github.io/BitLearn/#lesson/2574) · Pin length at 7 and order at 3. Increase order until no complete group fits.
- [After the word next](https://stiwarilbj.github.io/BitLearn/#lesson/2575) · Pin train at 9 and stop at 3. Double both counts and compare the resulting share.
- [A chance for unseen words](https://stiwarilbj.github.io/BitLearn/#lesson/2576) · Pin prior at 3 and vocab at 4. Increase vocabulary size and watch fixed prior mass per word get diluted.
- [Blending long and short histories](https://stiwarilbj.github.io/BitLearn/#lesson/2577) · Pin weight at 6 and local at 7. Compare a local count below three with one above three.
- [The cost of a surprise](https://stiwarilbj.github.io/BitLearn/#lesson/2578) · Pin hits at 8 and repeats at 7. Keep the hit count at five while increasing sequence length.
- [Comparing language models](https://stiwarilbj.github.io/BitLearn/#lesson/2579) · Pin bits at 11 and tokens at 8. Double both axes to hold surprise per token steady.

### 3. Routing a message

**Interview** · [Refund routing after a promotion](https://stiwarilbj.github.io/BitLearn/#labs/nlp-2) · A queue that once received ten returns per hundred tickets now receives fifty. A damaged item cue used to multiply return odds by three. Agents report a surge in missed returns. Revisit [When base rates change](https://stiwarilbj.github.io/BitLearn/#lesson/2583) for the calculation.

- [What a word count forgets](https://stiwarilbj.github.io/BitLearn/#lesson/2580) · Pin refunds at 3 and updates at 4. Find the entire boundary where both routes tie.
- [A rare word earns weight](https://stiwarilbj.github.io/BitLearn/#lesson/2581) · Pin mentions at 4 and documents at 2. Look for diminishing returns from another repeated word.
- [Naive Bayes reads a ticket](https://stiwarilbj.github.io/BitLearn/#lesson/2582) · Pin returns at 7 and sales at 3. Make the word equally common in both queues.
- [When base rates change](https://stiwarilbj.github.io/BitLearn/#lesson/2583) · Pin base pct at 80 and evidence at 7. Hold evidence at one while varying the base rate.
- [A score becomes a probability](https://stiwarilbj.github.io/BitLearn/#lesson/2584) · Pin signal at 7 and penalty at 6. Find the point of steepest change for each penalty.
- [Which word does not change](https://stiwarilbj.github.io/BitLearn/#lesson/2585) · Pin reach at 3 and gap at 3. Locate the first reach that changes the sign.
- [Buying useful labels](https://stiwarilbj.github.io/BitLearn/#lesson/2586) · Pin budget at 6 and uncertain at 4. Find the smallest budget that reaches a second topic.

### 4. Tagging a sequence

**Interview** · [The missing half of New York](https://stiwarilbj.github.io/BitLearn/#labs/nlp-3) · A booking service highlights part of a city name and then looks up the wrong destination. Token accuracy is 98 percent. The product team needs a decision before adding another language. Revisit [Exact spans in an address](https://stiwarilbj.github.io/BitLearn/#lesson/2593) for the calculation.

- [Roots and endings](https://stiwarilbj.github.io/BitLearn/#lesson/2587) · Pin verbs at 8 and endings at 7. Find where the two storage plans break even.
- [Book as a noun or verb](https://stiwarilbj.github.io/BitLearn/#lesson/2588) · Pin verb hits at 9 and noun hits at 3. Find contexts where the evidence splits evenly.
- [Hidden labels and visible words](https://stiwarilbj.github.io/BitLearn/#lesson/2589) · Pin transition at 8 and emission at 7. Swap the two settings and compare the joint mass.
- [The Viterbi shortcut](https://stiwarilbj.github.io/BitLearn/#lesson/2590) · Pin first at 8 and second at 3. Locate the tie and identify the route that wins afterward.
- [Keeping entity boundaries legal](https://stiwarilbj.github.io/BitLearn/#lesson/2591) · Pin repeats at 6 and limit at 3. Compare separated runs with a single uninterrupted run.
- [Scoring a whole tag sequence](https://stiwarilbj.github.io/BitLearn/#lesson/2592) · Pin local at 7 and edge at 4. Trade one local point for a transition point.
- [Exact spans in an address](https://stiwarilbj.github.io/BitLearn/#lesson/2593) · Pin start at 3 and length at 4. Construct a nonempty prediction sharing no tokens.

### 5. Building a parse

**Interview** · [Which passenger has the camera?](https://stiwarilbj.github.io/BitLearn/#labs/nlp-4) · A travel assistant turns witness notes into descriptions. It reads I saw the passenger with the camera as proof that the passenger carried one. A reviewer flags the inference. Revisit [The passenger with the camera](https://stiwarilbj.github.io/BitLearn/#lesson/2597) for the calculation.

- [A phrase has two edges](https://stiwarilbj.github.io/BitLearn/#lesson/2594) · Pin words at 5 and minimum at 2. Raise the minimum until the list is empty.
- [Who depends on whom](https://stiwarilbj.github.io/BitLearn/#lesson/2595) · Pin head at 8 and child at 7. Move the head past the dependent and compare equal distances.
- [When arcs cross](https://stiwarilbj.github.io/BitLearn/#lesson/2596) · Pin left at 4 and right at 5. Find a surrounding arc that avoids crossing.
- [The passenger with the camera](https://stiwarilbj.github.io/BitLearn/#lesson/2597) · Pin verb at 9 and noun at 3. Scale both scores together and inspect the preference.
- [Splitting a chart cell](https://stiwarilbj.github.io/BitLearn/#lesson/2598) · Pin span at 7 and rules at 4. Hold span at two and vary the grammar size.
- [A probability for a tree](https://stiwarilbj.github.io/BitLearn/#lesson/2599) · Pin root at 8 and branch at 7. Vary the branch score with a fixed root.
- [Ambiguity without copying trees](https://stiwarilbj.github.io/BitLearn/#lesson/2600) · Pin left at 6 and right at 3. Find different factor pairs with the same total.

### 6. Meaning in context

**Interview** · [A bank at the river crossing](https://stiwarilbj.github.io/BitLearn/#labs/nlp-5) · A travel directory mixes cash machines with river walks after introducing word vectors. The word bank appears in both. An editor wants a fix that still works on very short descriptions. Revisit [Directions in a word space](https://stiwarilbj.github.io/BitLearn/#lesson/2603) for the calculation.

- [Words in the neighborhood](https://stiwarilbj.github.io/BitLearn/#lesson/2601) · Pin radius at 8 and position at 7. Move the center to an edge and find the new plateau.
- [An unexpectedly frequent pair](https://stiwarilbj.github.io/BitLearn/#lesson/2602) · Pin together at 8 and expected at 4. Double observed and expected together.
- [Directions in a word space](https://stiwarilbj.github.io/BitLearn/#lesson/2603) · Pin water at 6 and money at 4. Double a short vector and compare its direction.
- [One spelling with two senses](https://stiwarilbj.github.io/BitLearn/#lesson/2604) · Pin river at 8 and credit at 7. Find the strongest preference possible with equal clues.
- [Finding a pronoun’s referent](https://stiwarilbj.github.io/BitLearn/#lesson/2605) · Pin agreement at 7 and distance at 4. Find how much evidence offsets two more positions.
- [Who did what to whom](https://stiwarilbj.github.io/BitLearn/#lesson/2606) · Pin agent at 7 and patient at 6. Trade support for one role against the other.
- [Contradiction or missing evidence](https://stiwarilbj.github.io/BitLearn/#lesson/2607) · Pin support at 9 and conflict at 3. Swap support and conflict and watch what stays fixed.

### 7. Encoding a sentence

**Interview** · [Tomorrow’s words in today’s captions](https://stiwarilbj.github.io/BitLearn/#labs/nlp-6) · A streaming captioner wins its offline benchmark and loses on a live platform. Training batches contain entire utterances and some short requests are padded to nine positions. Revisit [Making attention causal](https://stiwarilbj.github.io/BitLearn/#lesson/2613) for the calculation.

- [Looking up a word vector](https://stiwarilbj.github.io/BitLearn/#lesson/2608) · Pin vocab at 9 and width at 4. Double one dimension and halve the other.
- [Averages that include silence](https://stiwarilbj.github.io/BitLearn/#lesson/2609) · Pin words at 8 and padding at 6. Raise padding on the shortest request.
- [A running memory](https://stiwarilbj.github.io/BitLearn/#lesson/2610) · Pin steps at 8 and retain at 7. Find a retention setting that keeps half after five steps.
- [Gradients through time](https://stiwarilbj.github.io/BitLearn/#lesson/2611) · Pin depth at 6 and gain at 12. Compare equal depths just below and above unit gain.
- [Scaling a query and key](https://stiwarilbj.github.io/BitLearn/#lesson/2612) · Pin dot at 8 and width at 4. Find different widths giving the same scaled match.
- [Making attention causal](https://stiwarilbj.github.io/BitLearn/#lesson/2613) · Pin query at 6 and keys at 6. Find the query where full coverage begins.
- [Reading in both directions](https://stiwarilbj.github.io/BitLearn/#lesson/2614) · Pin prefix at 6 and suffix at 8. Swap the directions to check symmetry.

### 8. Translating and decoding

**Interview** · [A translation misses the connection](https://stiwarilbj.github.io/BitLearn/#labs/nlp-7) · A translation service picks the first plausible opening of a travel notice and then produces a weak continuation. The mobile team can afford two live hypotheses for short notices. Revisit [Why greedy can lose](https://stiwarilbj.github.io/BitLearn/#lesson/2616) for the calculation.

- [Aligning two sentences](https://stiwarilbj.github.io/BitLearn/#lesson/2615) · Pin source at 6 and target at 3. Find two sentence pairs with equal alignment cost.
- [Why greedy can lose](https://stiwarilbj.github.io/BitLearn/#lesson/2616) · Pin first at 8 and follow at 4. Find a locally favored opening that loses at the second step.
- [The beam has a price](https://stiwarilbj.github.io/BitLearn/#lesson/2617) · Pin beam at 6 and choices at 5. Find different beam sizes under the same expansion budget.
- [Short answers win by default](https://stiwarilbj.github.io/BitLearn/#lesson/2618) · Pin length at 8 and power at 6. Find a power where the preferred length reverses.
- [Softening a distribution](https://stiwarilbj.github.io/BitLearn/#lesson/2619) · Pin gap at 2 and heat at 5. Set the gap to zero and move heat across its range.
- [Keeping the smallest likely set](https://stiwarilbj.github.io/BitLearn/#lesson/2620) · Pin cutoff at 80 and choices at 8. Find neighboring cutoffs that keep the same count.
- [Repetition cannot fool clipping](https://stiwarilbj.github.io/BitLearn/#lesson/2621) · Pin copies at 4 and allowed at 2. Locate the point where repetition begins to hurt.

### 9. From text to an answer

**Interview** · [A timetable answer without a time](https://stiwarilbj.github.io/BitLearn/#labs/nlp-8) · The help center quotes a platform number in response to a departure-time question. The selected sentence mentions the right train but the uploaded bulletin contains no departure time. Revisit [Declining a weak answer](https://stiwarilbj.github.io/BitLearn/#lesson/2624) for the calculation.

- [Ranking passages for a question](https://stiwarilbj.github.io/BitLearn/#lesson/2622) · Pin matched at 9 and extra at 5. Compare passages with equal matches and different extra words.
- [Choosing a valid answer span](https://stiwarilbj.github.io/BitLearn/#lesson/2623) · Pin start at 6 and limit at 3. Find the shortest limit that reaches position eight from six.
- [Declining a weak answer](https://stiwarilbj.github.io/BitLearn/#lesson/2624) · Pin span at 7 and empty at 4. Locate the first span score that avoids review.
- [Selecting a varied summary](https://stiwarilbj.github.io/BitLearn/#lesson/2625) · Pin relevance at 8 and duplicate at 6. Find equal-gain combinations from different candidate profiles.
- [A citation for each claim](https://stiwarilbj.github.io/BitLearn/#lesson/2626) · Pin supported at 8 and missing at 2. Increase supported claims while leaving one serious error.
- [Remembering a correction](https://stiwarilbj.github.io/BitLearn/#lesson/2627) · Pin turns at 8 and edit at 7. Move the edit beyond the observed history.
- [When clarification is worth it](https://stiwarilbj.github.io/BitLearn/#lesson/2628) · Pin error pct at 80 and cost at 7. Find the break-even probability when a mistake costs four.

### 10. Releasing a language system

**Interview** · [The review queue after launch](https://stiwarilbj.github.io/BitLearn/#labs/nlp-9) · A multilingual support bot hands five uncertain messages to people every ten minutes. Six reviewers can each process three per hour. The model team wants a lower confidence threshold to shorten the queue. Revisit [A safe handoff](https://stiwarilbj.github.io/BitLearn/#lesson/2635) for the calculation.

- [Do annotators agree](https://stiwarilbj.github.io/BitLearn/#lesson/2629) · Pin agree at 85 and chance at 40. Keep observed agreement steady and increase the expected rate.
- [A split that leaks answers](https://stiwarilbj.github.io/BitLearn/#lesson/2630) · Pin copies at 8 and train pct at 70. Find when overlap exceeds ninety percent.
- [Precision and recall disagree](https://stiwarilbj.github.io/BitLearn/#lesson/2631) · Pin hits at 8 and false calls at 4. Hold hits constant and double the false alarms.
- [Every label gets a voice](https://stiwarilbj.github.io/BitLearn/#lesson/2632) · Pin rare at 60 and common at 80. Swap the class scores and inspect the average.
- [Can confidence be trusted](https://stiwarilbj.github.io/BitLearn/#lesson/2633) · Pin forecast at 80 and correct at 6. Find every setting with a zero gap.
- [A changing mix of requests](https://stiwarilbj.github.io/BitLearn/#lesson/2634) · Pin new pct at 80 and new errors at 7. Match the two error rates and vary the traffic share.
- [A safe handoff](https://stiwarilbj.github.io/BitLearn/#lesson/2635) · Pin arrivals at 5 and reviewers at 6. Find the smallest team that handles four arrivals per interval.

## Part 33 · Information Retrieval and Search Engines

[Open Information Retrieval and Search Engines](https://stiwarilbj.github.io/BitLearn/#information-retrieval-and-search-engines) · [Concept map](https://stiwarilbj.github.io/BitLearn/#map/information-retrieval-and-search-engines) · [Visual guide](DESIGN-AND-REFERENCES.md#information-retrieval-and-search-engines--2026-12-30)

Start with a six-page archive. Compare the pages that mention both query terms with those that place them side by side. Then follow a result through scoring, evaluation and the serving system. Each lesson below includes a starting point for a two-variable experiment. The pin stays put as you try other settings.

### 1. What belongs in the collection?

**Interview** · [An alert before the eclipse](https://stiwarilbj.github.io/BitLearn/#labs/retrieval-0) · Six partner sites publish alerts. Readers expect 90 changed pages to be searchable within a minute. The existing crawler can start 120 requests per minute and each partner asks for three seconds between starts. Revisit [A polite crawl frontier](https://stiwarilbj.github.io/BitLearn/#lesson/2545) for the calculation.

- [One query, two readers](https://stiwarilbj.github.io/BitLearn/#lesson/2544) · Pin planet pct at 80 and planet hits at 7. Then set planet hits to four to match the map rate. Vary the traffic mix and find the flat line.
- [A polite crawl frontier](https://stiwarilbj.github.io/BitLearn/#lesson/2545) · Pin hosts at 4 and delay at 3. At a three-second delay, find the fewest busy hosts that can fill the pool.
- [Where a word begins](https://stiwarilbj.github.io/BitLearn/#lesson/2546) · Pin minimum at 3 and take at 10. Keep all ten input words in view. Locate the first length limit that removes 31.
- [When two pages are almost copies](https://stiwarilbj.github.io/BitLearn/#lesson/2547) · Pin shared at 8 and unique each at 1. With eight shared shingles, find the most extras per page that still give at least 0.8.

### 2. Inside an inverted index

**Interview** · [A quotation lost in the archive](https://stiwarilbj.github.io/BitLearn/#labs/retrieval-1) · A newspaper digitized eight million pages. Readers complain that quoted names match unrelated articles on the same page. The old index stores document IDs and counts but has no positions. Revisit [A phrase needs positions](https://stiwarilbj.github.io/BitLearn/#lesson/2551) for the calculation.

- [From documents to postings](https://stiwarilbj.github.io/BitLearn/#lesson/2548) · Pin documents at 4 and repeats at 6. Find two ways to store six positions and compare their ID costs.
- [Smaller numbers between IDs](https://stiwarilbj.github.io/BitLearn/#lesson/2549) · Pin gap at 96 and count at 6. Hold the posting count at six. Find the first gap that uses twelve bytes in total.
- [Meeting in two sorted lists](https://stiwarilbj.github.io/BitLearn/#lesson/2550) · Pin limit at 10 and step at 3. At limit ten, find a shorter blue list with more shared pages than step three.
- [A phrase needs positions](https://stiwarilbj.github.io/BitLearn/#lesson/2551) · Pin second at 6 and extra at 1. Keep moon at six. Find the smallest allowance that includes the blue at one as well.
- [Repairing a misspelled query](https://stiwarilbj.github.io/BitLearn/#lesson/2552) · Pin typed at 9 and target at 9. Shorten both strings one letter at a time. Find the longest equal prefixes.

### 3. Why this page ranked first

**Interview** · [The manual that never wins](https://stiwarilbj.github.io/BitLearn/#labs/retrieval-2) · A repair search service ranks a long parts list above a short guide with the right fix. Customers repeat their query after the first click. The catalog has both single-line part records and long manuals. Revisit [Why repetition stops paying](https://stiwarilbj.github.io/BitLearn/#lesson/2554) for the calculation.

- [The weight of a rare word](https://stiwarilbj.github.io/BitLearn/#lesson/2553) · Pin matching at 2 and catalog at 50. Hold the number of matches fixed. Double the catalog and compare the weights.
- [Why repetition stops paying](https://stiwarilbj.github.io/BitLearn/#lesson/2554) · Pin frequency at 4 and length at 100. Fix length at 100. Find the first frequency whose next occurrence adds less than 0.1.
- [A match in the headline](https://stiwarilbj.github.io/BitLearn/#lesson/2555) · Pin boost at 2 and body hits at 7. At six body hits, find the smallest available boost that makes the article win.
- [A vote split across links](https://stiwarilbj.github.io/BitLearn/#lesson/2556) · Pin outlinks at 3 and follow pct at 80. Find the outdegree where varying the follow probability leaves the next share unchanged.
- [Can we skip a block safely?](https://stiwarilbj.github.io/BitLearn/#lesson/2557) · Pin threshold at 8 and second max at 3. Set the second maximum to two. Find the lowest threshold that leaves only two blocks.

### 4. Measuring search quality

**Interview** · [Clicks up, answers down](https://stiwarilbj.github.io/BitLearn/#labs/retrieval-3) · A travel search test moves official timetables lower and promotes illustrated cards. Clicks rise by a quarter, but passengers open more results and ask support for departure times. Revisit [Position changes the click count](https://stiwarilbj.github.io/BitLearn/#lesson/2561) for the calculation.

- [Where to stop the list](https://stiwarilbj.github.io/BitLearn/#lesson/2558) · Pin cutoff at 3 and unseen at 0. With no deeper hits, move the cutoff from three to four, then locate the best F1 on this list.
- [Early hits earn more credit](https://stiwarilbj.github.io/BitLearn/#lesson/2559) · Pin first at 1 and gap at 4. Hold the first hit at one. Find the widest gap that still achieves at least 0.75.
- [A better answer in second place](https://stiwarilbj.github.io/BitLearn/#lesson/2560) · Pin rank at 3 and grade at 3. At grade three, find the first rank that puts normalized gain below 0.6.
- [Position changes the click count](https://stiwarilbj.github.io/BitLearn/#lesson/2561) · Pin seen pct at 60 and appeal pct at 30. Match the click counts of two cards with different appeal by changing exposure.

### 5. Serving a live search engine

**Interview** · [The deadline after a split](https://stiwarilbj.github.io/BitLearn/#labs/retrieval-4) · An archive split two large shards into ten smaller ones. Each misses the 150 ms deadline on one percent of requests. The team promised at least 95 percent complete responses by that deadline. Revisit [The slowest shard answers last](https://stiwarilbj.github.io/BitLearn/#lesson/2563) for the calculation.

- [Collecting winners across shards](https://stiwarilbj.github.io/BitLearn/#lesson/2562) · Pin shards at 5 and local depth at 3. At four shards, increase local depth until every one of the twenty matches is sent.
- [The slowest shard answers last](https://stiwarilbj.github.io/BitLearn/#lesson/2563) · Pin shards at 10 and slow pct at 1. At one percent per shard, find the first fan-out that puts over five percent of searches at risk.
- [Which query gets evicted?](https://stiwarilbj.github.io/BitLearn/#lesson/2564) · Pin capacity at 2 and prefix at 10. Use all ten requests. Find the smallest capacity that avoids every eviction.
- [When a new page becomes visible](https://stiwarilbj.github.io/BitLearn/#lesson/2565) · Pin arrival at 4 and interval at 5. Keep a five-second interval. Find two arrivals that share a publication time but wait different lengths.

## Part 32 · Vector Databases

[Open Vector Databases](https://stiwarilbj.github.io/BitLearn/#vector-databases) · [Concept map](https://stiwarilbj.github.io/BitLearn/#map/vector-databases) · [Visual guide](DESIGN-AND-REFERENCES.md#vector-databases--2026-12-30)

Follow a repair manual from the first passage split through a live change of embedding model. Can a technician still find the right fix, and how would you tell if an index lost it? Each experiment below gives a point to pin on the response map. Move one control to isolate its effect, then change the formula in Python to test a different assumption.

### 1. From documents to neighbors

**Interview** · [The fix split across two pages](https://stiwarilbj.github.io/BitLearn/#labs/vectors-0) · An appliance company wants passage search over 80,000 repair manuals. Technicians use everyday words and the manuals use part names. A useful answer must cite the right revision and include the entire fix. Revisit [One guide becomes many vectors](https://stiwarilbj.github.io/BitLearn/#lesson/2519) for the calculation.

- [One guide becomes many vectors](https://stiwarilbj.github.io/BitLearn/#lesson/2519) · Pin tokens at 700 and overlap at 60. Start from zero overlap. Find the first slider setting that needs a fifth chunk.
- [Distance from a query](https://stiwarilbj.github.io/BitLearn/#lesson/2520) · Pin horizontal at 3 and vertical at 4. Find two different paths with the same length.
- [When a longer vector wins](https://stiwarilbj.github.io/BitLearn/#lesson/2521) · Pin alignment at 0.75 and length at 7. Find a long vector that beats a shorter parallel one.
- [Cosine ignores scale](https://stiwarilbj.github.io/BitLearn/#lesson/2522) · Pin east at 3 and north at 3. Double both coordinates and check whether the score moves.
- [A reproducible exact top k](https://stiwarilbj.github.io/BitLearn/#lesson/2523) · Pin query at 4 and k at 4. Find the first k whose cutoff admits a tie.

### 2. Searching less of the index

**Interview** · [The city that fills one list](https://stiwarilbj.github.io/BitLearn/#labs/vectors-1) · A parts marketplace routes image queries into IVF lists. The largest city just joined and p95 rose from 45 to 180 ms. You need recall at ten of at least 95 percent within an 80 ms budget. Revisit [The probe budget](https://stiwarilbj.github.io/BitLearn/#lesson/2526) for the calculation.

- [How much does a scan read?](https://stiwarilbj.github.io/BitLearn/#lesson/2524) · Pin thousands at 60 and dimensions at 640. Find two row counts that have equal payload at different widths.
- [A missing neighbor across the boundary](https://stiwarilbj.github.io/BitLearn/#lesson/2525) · Pin query at 5 and right item at 10. Locate the largest miss while the query still routes left.
- [The probe budget](https://stiwarilbj.github.io/BitLearn/#lesson/2526) · Pin probes at 3 and hot size at 700. Rebalance the hot list so four probes score fewer than 800 rows.
- [Following a shortcut](https://stiwarilbj.github.io/BitLearn/#lesson/2527) · Pin target at 8 and jump at 9. Find two landing points that give the same trip length.
- [What fits in a graph index?](https://stiwarilbj.github.io/BitLearn/#lesson/2528) · Pin neighbors at 32 and dimensions at 64. Find the configuration where links occupy half the space.

### 3. Trading memory for recall

**Interview** · [Eight gigabytes for a gallery](https://stiwarilbj.github.io/BitLearn/#labs/vectors-2) · A gallery searches four million 768-dimensional float32 image vectors. Its search node has eight decimal GB for the index. Artists complain that near duplicates disappear with compression. Originals can stay on slower storage. Revisit [Can rescoring recover the winner?](https://stiwarilbj.github.io/BitLearn/#lesson/2532) for the calculation.

- [Measuring what went missing](https://stiwarilbj.github.io/BitLearn/#lesson/2529) · Pin k at 8 and shift at 2. Hold the number of misses fixed while changing the cutoff.
- [Rounding coordinates into bins](https://stiwarilbj.github.io/BitLearn/#lesson/2530) · Pin coordinate at 0.4 and bits at 2. Locate a coordinate reconstructed exactly at multiple bit widths.
- [Product quantization and lookup tables](https://stiwarilbj.github.io/BitLearn/#lesson/2531) · Pin blocks at 24 and bits at 8. Find a bit width that halves code storage at a fixed block count.
- [Can rescoring recover the winner?](https://stiwarilbj.github.io/BitLearn/#lesson/2532) · Pin pool at 4 and true rank at 6. Find the smallest prefix that repairs a rank-six miss.
- [The slowest five percent](https://stiwarilbj.github.io/BitLearn/#lesson/2533) · Pin slow queries at 5 and slow ms at 70. Move the count across the percentile boundary with latency fixed.

### 4. Retrieving the right records

**Interview** · [Error E42 in three languages](https://stiwarilbj.github.io/BitLearn/#labs/vectors-3) · A help center must handle exact codes and paraphrased questions across three languages. Keyword and dense search each win on different tickets. Some guides are restricted to a single customer. Revisit [Two rankings on different scales](https://stiwarilbj.github.io/BitLearn/#lesson/2537) for the calculation.

- [Filters change the neighbors](https://stiwarilbj.github.io/BitLearn/#lesson/2534) · Pin fetch at 4 and first match at 5. Recover three matches without changing the language filter.
- [How many candidates are enough?](https://stiwarilbj.github.io/BitLearn/#lesson/2535) · Pin pool at 20 and keep pct at 10. At ten percent survival, find the first displayed pool with under five percent empty responses.
- [An exact code inside a semantic search](https://stiwarilbj.github.io/BitLearn/#lesson/2536) · Pin frequency at 7 and saturation at 1.5. Start with one mention and increase the count. Find the first gain below 0.1.
- [Two rankings on different scales](https://stiwarilbj.github.io/BitLearn/#lesson/2537) · Pin dense rank at 2 and word rank at 7. Find two pairs of ranks that give the same combined score.
- [Five passages from one manual](https://stiwarilbj.github.io/BitLearn/#lesson/2538) · Pin chunks per doc at 3 and pool at 5. Find the minimum pool for three sources when every guide contributes three chunks.

### 5. Operating a changing index

**Interview** · [A replacement encoder by Friday](https://stiwarilbj.github.io/BitLearn/#labs/vectors-4) · A document search service must migrate to a better model with the same dimension. Eighty thousand records remain. Live writers cannot stop and some deletion events arrive out of order. The cutover window is five minutes. Revisit [Switching embedding models](https://stiwarilbj.github.io/BitLearn/#lesson/2543) for the calculation.

- [One answer from many shards](https://stiwarilbj.github.io/BitLearn/#lesson/2539) · Pin shards at 7 and local k at 3. Keep the global target at five and see how much a smaller local limit saves.
- [Accepted but invisible](https://stiwarilbj.github.io/BitLearn/#lesson/2540) · Pin writes at 90 and indexed at 50. Find the minimum sustained rate that avoids growth at ninety writes a second.
- [Deletes that still take space](https://stiwarilbj.github.io/BitLearn/#lesson/2541) · Pin dead pct at 50 and segments at 5. Recover 200 MB from two different segment layouts.
- [A snapshot needs its log](https://stiwarilbj.github.io/BitLearn/#lesson/2542) · Pin minutes at 45 and events sec at 60. Cut the replay count to one third by taking a more recent snapshot. Keep traffic fixed.
- [Switching embedding models](https://stiwarilbj.github.io/BitLearn/#lesson/2543) · Pin remaining k at 80 and spare rate at 150. Fit eighty thousand rows into a five-minute backfill window.

## Part 31 · Recommendation Systems

[Open Recommendation Systems](https://stiwarilbj.github.io/BitLearn/#recommendation-systems) · [Concept map](https://stiwarilbj.github.io/BitLearn/#map/recommendation-systems) · [Visual guide](DESIGN-AND-REFERENCES.md#recommendation-systems--2026-12-29)

Build a discovery shelf for a reading app. Start with a disputed click count, then learn how profiles, similar readers and learned vectors influence which books get seen. End by deciding what to serve when the ranking service falls behind. Each investigation below gives a starting point on the response map. Pin it and change one input to trace the difference. For other values or a different formula, use the Python editor.

### 1. What a reader really wants

**Interview** · [The cover that won and lost](https://stiwarilbj.github.io/BitLearn/#labs/picks-0) · A reading app changed its cover ranking last week. More people open books but fewer renew their membership. Design the signals and experiment that could explain the gap. Revisit [Beyond the first tap](https://stiwarilbj.github.io/BitLearn/#lesson/2466) for the calculation.

- [The shelf that gets the click](https://stiwarilbj.github.io/BitLearn/#lesson/2464) · Pin opens at 6 and views at 50. Hold opens fixed and look for a rate above 15 percent.
- [A blank in the reading log](https://stiwarilbj.github.io/BitLearn/#lesson/2465) · Pin seen at 80 and catalog at 110. Expand the catalog without adding display slots. Trace the growing blind spot.
- [Beyond the first tap](https://stiwarilbj.github.io/BitLearn/#lesson/2466) · Pin opens at 40 and finish pct at 30. Find two settings with more opens but fewer completions.
- [Confidence from repeated reads](https://stiwarilbj.github.io/BitLearn/#lesson/2467) · Pin reads at 3 and strength at 2. Find the weight assigned to a missing pair at several strengths.
- [When interests fade](https://stiwarilbj.github.io/BitLearn/#lesson/2468) · Pin days at 9 and half life at 6. Match a weight of one quarter using two different age scales.
- [A fair start for a new book](https://stiwarilbj.github.io/BitLearn/#lesson/2469) · Pin saves at 6 and prior size at 15. Look for the raw rate that is unchanged by every prior size.
- [The popularity feedback loop](https://stiwarilbj.github.io/BitLearn/#lesson/2470) · Pin share pct at 20 and extra views at 175. Find the initial share where more traffic has no effect.

### 2. Content and reader profiles

**Interview** · [Launch day for an unknown writer](https://stiwarilbj.github.io/BitLearn/#labs/picks-1) · A bookstore adds 30,000 small-press titles each week. Most have descriptions but no sales. Design a retrieval path that gives them a chance without filling the shelf with weak matches. Revisit [A title with no readers](https://stiwarilbj.github.io/BitLearn/#lesson/2477) for the calculation.

- [A profile made of tags](https://stiwarilbj.github.io/BitLearn/#lesson/2471) · Pin mystery at 7 and nature at 3. Preserve the mix while doubling the number of saves.
- [A rare clue in a description](https://stiwarilbj.github.io/BitLearn/#lesson/2472) · Pin mentions at 3 and documents at 20. Trade a rarer word against a more frequently repeated word.
- [Scoring a book with a dot product](https://stiwarilbj.github.io/BitLearn/#lesson/2473) · Pin travel at 2 and history at 6. Find a history-heavy book that ties a travel-heavy one.
- [Direction instead of size](https://stiwarilbj.github.io/BitLearn/#lesson/2474) · Pin mystery at 6 and science at 2. Double both coordinates and watch the direction stay fixed.
- [A session changes the plan](https://stiwarilbj.github.io/BitLearn/#lesson/2475) · Pin recent pct at 75 and session at 5. Move from all profile to all session with a guide rated below six.
- [A dislike has a direction](https://stiwarilbj.github.io/BitLearn/#lesson/2476) · Pin likes at 4 and dislikes at 5. Find the smallest positive counts that cancel one another.
- [A title with no readers](https://stiwarilbj.github.io/BitLearn/#lesson/2477) · Pin events at 10 and content at 5. Start with an excellent description and trace the effect of ordinary reviews.

### 3. Learning from neighbors

**Interview** · [The syllabus takes over](https://stiwarilbj.github.io/BitLearn/#labs/picks-2) · A library’s related-books widget suddenly recommends the same reference manual under every novel. Design a collaborative retrieval service and isolate why that manual dominates. Revisit [A two-hop recommendation](https://stiwarilbj.github.io/BitLearn/#lesson/2484) for the calculation.

- [Two readers in a sparse catalog](https://stiwarilbj.github.io/BitLearn/#lesson/2478) · Pin shared at 3 and unique at 6. Keep three shared books and double the number that belong to only one reader.
- [Which titles travel together?](https://stiwarilbj.github.io/BitLearn/#lesson/2479) · Pin together at 12 and readers b at 50. Grow only the second audience. Track what happens to a fixed overlap.
- [Taking a generous rater seriously](https://stiwarilbj.github.io/BitLearn/#lesson/2480) · Pin stars at 4 and usual at 3.5. Make a higher rating yield a lower residual by changing the reviewer.
- [When tastes run opposite](https://stiwarilbj.github.io/BitLearn/#lesson/2481) · Pin first at -1 and second at 1. Move from disagreement through a flat profile to agreement.
- [A vote weighted by similarity](https://stiwarilbj.github.io/BitLearn/#lesson/2482) · Pin weight at 2 and rating at 2. Change the influence of a five-star review until the estimate exceeds 4.5.
- [Shrinking a fragile resemblance](https://stiwarilbj.github.io/BitLearn/#lesson/2483) · Pin overlap at 2 and penalty at 12. Find where the trusted score reaches half the raw value.
- [A two-hop recommendation](https://stiwarilbj.github.io/BitLearn/#lesson/2484) · Pin fans at 8 and choices at 25. Compare a few focused readers with a larger group of broad readers.

### 4. Learning hidden tastes

**Interview** · [The nightly factor rebuild](https://stiwarilbj.github.io/BitLearn/#labs/picks-3) · A subscription service wants personalized scores for ten million readers and a million books. The full prediction table no longer fits its refresh window. Design a compact replacement. Revisit [How much space does rank save?](https://stiwarilbj.github.io/BitLearn/#lesson/2487) for the calculation.

- [A baseline before factors](https://stiwarilbj.github.io/BitLearn/#lesson/2485) · Pin reader bias at 0.75 and book bias at -0.75. Set a positive reader offset and cancel it with a title offset.
- [Filling a missing rating](https://stiwarilbj.github.io/BitLearn/#lesson/2486) · Pin reader at -0.75 and book at 0.5. Compare equal signs and opposite signs with the same magnitudes.
- [How much space does rank save?](https://stiwarilbj.github.io/BitLearn/#lesson/2487) · Pin readers at 700 and factors at 20. Find when a tenfold saving survives an increase in rank.
- [One step toward a rating](https://stiwarilbj.github.io/BitLearn/#lesson/2488) · Pin rate at 0.5 and book at 1.5. Find an update that jumps beyond the target and another that stops short.
- [Regularization without new evidence](https://stiwarilbj.github.io/BitLearn/#lesson/2489) · Pin penalty at 0.7 and steps at 7. Look for a setting that cuts the starting value approximately in half.
- [Solving one side exactly](https://stiwarilbj.github.io/BitLearn/#lesson/2490) · Pin confidence at 3 and penalty at 5. Trade stronger positive confidence against heavier regularization.
- [Prefer one book over another](https://stiwarilbj.github.io/BitLearn/#lesson/2491) · Pin positive at 1 and other at -1. Shift both scores by the same amount and compare two identical losses.

### 5. Retrieving and ranking candidates

**Interview** · [Great ranker, empty shortlist](https://stiwarilbj.github.io/BitLearn/#labs/picks-4) · A team doubled its ranking model size and saw almost no improvement. The mobile shelf shows eight books drawn from several retrieval channels. Diagnose the bottleneck. Revisit [The retrieval ceiling](https://stiwarilbj.github.io/BitLearn/#lesson/2495) for the calculation.

- [Two towers meet at serving time](https://stiwarilbj.github.io/BitLearn/#lesson/2492) · Pin catalog at 8000 and width at 24. Hold the multiply budget fixed while trading dimensions for catalog size.
- [A neighborhood index can miss](https://stiwarilbj.github.io/BitLearn/#lesson/2493) · Pin probes at 3 and partitions at 40. Find two search plans scanning a fifth of the books.
- [Merging candidate sources](https://stiwarilbj.github.io/BitLearn/#lesson/2494) · Pin personal at 60 and overlap at 12. Find a source size that always fills a sixty-book pool despite overlap.
- [The retrieval ceiling](https://stiwarilbj.github.io/BitLearn/#lesson/2495) · Pin found at 3 and slots at 7. Identify when a larger candidate set stops improving the ceiling.
- [Turning scores into probabilities](https://stiwarilbj.github.io/BitLearn/#lesson/2496) · Pin score at 2 and temperature at 1.5. Find the score whose prediction is independent of temperature.
- [Learning from a list](https://stiwarilbj.github.io/BitLearn/#lesson/2497) · Pin lead at 1.5 and rivals at 5. Increase the lead to compensate for a doubling of rivals.
- [Optimizing for time well spent](https://stiwarilbj.github.io/BitLearn/#lesson/2498) · Pin open pct at 30 and minutes at 14. Find two very different books worth the same expected time.

### 6. Designing a whole shelf

**Interview** · [Four copies of the same mystery](https://stiwarilbj.github.io/BitLearn/#labs/picks-5) · A discovery shelf is accurate in isolation but readers complain it looks like four editions of one story. Design a reranker that protects relevance and makes room for discovery. Revisit [A price for repetition](https://stiwarilbj.github.io/BitLearn/#lesson/2499) for the calculation.

- [A price for repetition](https://stiwarilbj.github.io/BitLearn/#lesson/2499) · Pin relevance at 0.8 and similarity at 1. Find the similarity where an excellent title slips behind an unrelated one.
- [How varied is a shelf?](https://stiwarilbj.github.io/BitLearn/#lesson/2500) · Pin same pairs at 7 and similarity at 0.5. Compare many mildly similar pairs with a few near-duplicates.
- [Surprising without being random](https://stiwarilbj.github.io/BitLearn/#lesson/2501) · Pin readers at 20 and relevance at 0.9. Trade popularity against relevance and keep the score close to one.
- [One author takes every slot](https://stiwarilbj.github.io/BitLearn/#lesson/2502) · Pin available at 8 and cap at 3. Raise availability until the cap alone blocks another title.
- [Matching the reader’s mix](https://stiwarilbj.github.io/BitLearn/#lesson/2503) · Pin profile pct at 70 and shelf pct at 20. Find two equally varied shelves with very different fit to one reader.
- [Attention is unevenly distributed](https://stiwarilbj.github.io/BitLearn/#lesson/2504) · Pin rank at 6 and appearances at 50. Find a position where doubling appearances still cannot match the top slot.
- [Freshness costs a slot](https://stiwarilbj.github.io/BitLearn/#lesson/2505) · Pin age days at 6 and bonus at 0.8. Identify the smallest bonus that wins after one week using the nearest sampled ages.

### 7. Measuring recommendation quality

**Interview** · [The launch that fails newcomers](https://stiwarilbj.github.io/BitLearn/#labs/picks-6) · A new ranker raises overall saves. Support reports that first-time readers see irrelevant shelves. Decide whether the result warrants a full launch. Revisit [Why the average hides new readers](https://stiwarilbj.github.io/BitLearn/#lesson/2512) for the calculation.

- [A split that respects time](https://stiwarilbj.github.io/BitLearn/#lesson/2506) · Pin cutoff at 8 and window at 4. Find a cutoff where increasing the observation window eliminates every row.
- [Precision in the first slots](https://stiwarilbj.github.io/BitLearn/#lesson/2507) · Pin hits at 6 and slots at 10. Keep six hits and find the widest shelf that retains at least half precision.
- [Recall and the missing books](https://stiwarilbj.github.io/BitLearn/#lesson/2508) · Pin hits at 7 and relevant at 10. Find where even a perfect first screen misses two thirds of useful titles.
- [How soon is the first good result?](https://stiwarilbj.github.io/BitLearn/#lesson/2509) · Pin rank at 3 and misses at 3. Match an early hit in a weak batch with a later hit in a stronger batch.
- [An excellent book belongs near the top](https://stiwarilbj.github.io/BitLearn/#lesson/2510) · Pin first at 1 and second at 3.5. Reverse the two grades and identify which order reaches one.
- [How much of the catalog gets seen?](https://stiwarilbj.github.io/BitLearn/#lesson/2511) · Pin distinct at 90 and catalog at 200. Hold the number of surfaced titles fixed as new inventory arrives.
- [Why the average hides new readers](https://stiwarilbj.github.io/BitLearn/#lesson/2512) · Pin new pct at 40 and new gain at -4. Keep the new-reader loss fixed and find a mix where its harm disappears in the total.

### 8. Experimenting and serving safely

**Interview** · [The midnight ranking backlog](https://stiwarilbj.github.io/BitLearn/#labs/picks-7) · A reading service must return a shelf within 75 milliseconds. A new candidate source arrives in bursts and the ranking accelerator works in fixed batches. Design a graceful overload policy. Revisit [A latency budget for ranking](https://stiwarilbj.github.io/BitLearn/#lesson/2517) for the calculation.

- [A little room for exploration](https://stiwarilbj.github.io/BitLearn/#lesson/2513) · Pin epsilon pct at 20 and choices at 8. Keep exploration fixed and measure how a larger catalog dilutes each challenger’s chance.
- [A bonus for uncertainty](https://stiwarilbj.github.io/BitLearn/#lesson/2514) · Pin pulls at 6 and mean pct at 60. Compare a little-known title against a reliable leader with an index of 1.3.
- [Correcting for who got shown](https://stiwarilbj.github.io/BitLearn/#lesson/2515) · Pin logged pct at 10 and target pct at 80. Keep the target fixed and find where one observed save carries the influence of five.
- [Is the lift bigger than the noise?](https://stiwarilbj.github.io/BitLearn/#lesson/2516) · Pin people at 4000 and lift pp at 2. Quadruple group size at constant lift. Compare the evidence with doubling lift instead.
- [A latency budget for ranking](https://stiwarilbj.github.io/BitLearn/#lesson/2517) · Pin candidates at 300 and batch ms at 12. Find the largest sampled pool that fits under 75 milliseconds at your chosen batch cost.
- [When the fresh model goes offline](https://stiwarilbj.github.io/BitLearn/#lesson/2518) · Pin outage pct at 40 and fallback pct at 6. Set a rollback threshold and test whether improving the backup can rescue the launch.

## Part 30 · Computer Vision

[Open Computer Vision](https://stiwarilbj.github.io/BitLearn/#computer-vision) · [Concept map](https://stiwarilbj.github.io/BitLearn/#map/computer-vision) · [Visual guide](DESIGN-AND-REFERENCES.md#computer-vision--2026-12-29)

Start with a sensor that cannot distinguish two bright patches. Work up to keeping a live inspection feed within its delay budget. Each entry below includes a short investigation. Choose the stated inputs in the response map, pin the result and compare another setting. The Python editor lets you go beyond the sampled values.

### 1. From light to a pixel

**Interview** · [The unreadable parcel label](https://stiwarilbj.github.io/BitLearn/#labs/vision-0) · Our sorting line doubled its belt speed. Labels still look bright, but the reader sends one carton in five to manual sorting. Design a capture fix without replacing the decoder. Revisit [How long is the streak?](https://stiwarilbj.github.io/BitLearn/#lesson/2389) for the calculation.

- [When white loses detail](https://stiwarilbj.github.io/BitLearn/#lesson/2387) · Pin exposure ms at 4 and light at 60. Can you brighten the stripe one step without losing its texture?
- [Counting photons in the dark](https://stiwarilbj.github.io/BitLearn/#lesson/2388) · Pin electrons at 80 and read noise at 2. Compare the improvement from gathering more light with reducing read noise.
- [How long is the streak?](https://stiwarilbj.github.io/BitLearn/#lesson/2389) · Pin speed px s at 500 and shutter ms at 2. How much faster could the belt move if the exposure were halved?
- [Filling the missing green](https://stiwarilbj.github.io/BitLearn/#lesson/2390) · Pin green left at 60 and green right at 180. Look for a different pair of horizontal readings that gives the same green.
- [Neutral light and channel gains](https://stiwarilbj.github.io/BitLearn/#lesson/2391) · Pin red at 160 and gray red at 80. Raise the sample until the red channel saturates.
- [Averaging light instead of codes](https://stiwarilbj.github.io/BitLearn/#lesson/2392) · Pin dark code at 0 and bright code at 248. Lift only the dark value. Where does its influence become most visible?
- [Stair steps in the sky](https://stiwarilbj.github.io/BitLearn/#lesson/2393) · Pin level at 120 and bits at 2. Raise the bit depth until two adjacent inputs have distinct shades.

### 2. Resizing and filtering

**Interview** · [The phantom fence](https://stiwarilbj.github.io/BitLearn/#labs/vision-1) · An aerial mapping app shows dark waves across fences only after generating preview tiles. Design a stable thumbnail service for continuous zoom. Revisit [Stripes that reverse direction](https://stiwarilbj.github.io/BitLearn/#lesson/2394) for the calculation.

- [Stripes that reverse direction](https://stiwarilbj.github.io/BitLearn/#lesson/2394) · Pin cycles at 7 and samples at 8. Try to make a slower pattern that gives the same apparent frequency.
- [A pixel between neighbors](https://stiwarilbj.github.io/BitLearn/#lesson/2395) · Pin offset pct at 48 and right at 240. Compare an almost equal blend with one near the right edge.
- [An exact area resize](https://stiwarilbj.github.io/BitLearn/#lesson/2396) · Pin bright width at 3 and cell width at 12. How wide must the stripe be to fill half the cell?
- [A weighted window](https://stiwarilbj.github.io/BitLearn/#lesson/2397) · Pin center at 240 and center weight at 2. Move toward a heavier center. How much of the hot pixel survives?
- [Gaussian falloff](https://stiwarilbj.github.io/BitLearn/#lesson/2398) · Pin distance at 2 and sigma at 2. Keep distance equal to sigma. Compare the weights at three scales.
- [A median against dust](https://stiwarilbj.github.io/BitLearn/#lesson/2399) · Pin impulse at 240 and neighbor at 80. Can you change the outlier without moving the middle value?
- [The edge a blur should spare](https://stiwarilbj.github.io/BitLearn/#lesson/2400) · Pin contrast at 100 and range sigma at 20. Widen the range until a bright neighbor visibly leaks into the center.
- [Sharpening without halos](https://stiwarilbj.github.io/BitLearn/#lesson/2401) · Pin strength at 2 and pixel at 160. Find the strongest setting that still preserves variation in the highlights.

### 3. Edges, masks and regions

**Interview** · [Dust or a missing stroke](https://stiwarilbj.github.io/BitLearn/#labs/vision-2) · A scanning vendor wants to remove dust from archived forms before recognition. A decimal point lost from an invoice is more expensive than a leftover speck. Revisit [Opening a noisy mask](https://stiwarilbj.github.io/BitLearn/#lesson/2407) for the calculation.

- [Which way does brightness rise?](https://stiwarilbj.github.io/BitLearn/#lesson/2402) · Pin right at 180 and left at 30. Reverse the transition while keeping the steepness.
- [Sobel on a slanted contour](https://stiwarilbj.github.io/BitLearn/#lesson/2403) · Pin gradient x at 30 and gradient y at 40. Hold the length of the gradient fixed and turn it across an axis.
- [Thinning the ridge](https://stiwarilbj.github.io/BitLearn/#lesson/2404) · Pin peak at 70 and next sample at 82. Move the next response just below the peak. Does a boundary reappear?
- [Following faint edges](https://stiwarilbj.github.io/BitLearn/#lesson/2405) · Pin weak at 50 and low at 40. Raise the cutoff one step at a time. Identify the first lost link.
- [A valley in the histogram](https://stiwarilbj.github.io/BitLearn/#lesson/2406) · Pin cutoff at 95 and middle at 130. Find the interval of thresholds that assigns the middle sample to ink.
- [Opening a noisy mask](https://stiwarilbj.github.io/BitLearn/#lesson/2407) · Pin width at 5 and radius at 2. Remove a pixel from the run. Can the dilation bring it back?
- [Closing the broken outline](https://stiwarilbj.github.io/BitLearn/#lesson/2408) · Pin gap at 6 and radius at 3. Widen the crack by one pixel and look for a sudden change.
- [Locating a connected component](https://stiwarilbj.github.io/BitLearn/#lesson/2409) · Pin right area at 2 and right x at 10. Make the right lobe as heavy as the left and locate the midpoint.

### 4. Calibrating a camera

**Interview** · [A shelf map that bends](https://stiwarilbj.github.io/BitLearn/#labs/vision-3) · A robot overlays pickup locations on shelf images. The middle looks right, but the outer bins are off by a slot. Propose a calibration and acceptance process. Revisit [Judging a calibration](https://stiwarilbj.github.io/BitLearn/#lesson/2417) for the calculation.

- [Projecting through a pinhole](https://stiwarilbj.github.io/BitLearn/#lesson/2410) · Pin offset cm at 20 and depth cm at 100. Find a point twice as far away that projects to the same location.
- [How wide is the view?](https://stiwarilbj.github.io/BitLearn/#lesson/2411) · Pin sensor mm at 24 and focal mm at 12. Compare a smaller sensor with a longer lens.
- [The vanishing ruler](https://stiwarilbj.github.io/BitLearn/#lesson/2412) · Pin height cm at 15 and range cm at 125. Can a taller marker farther away look identical?
- [Moving the principal point](https://stiwarilbj.github.io/BitLearn/#lesson/2413) · Pin crop left at 64 and scale pct at 50. Compare with a crop of zero. How much of the crop survives resizing?
- [Straight lines that bow](https://stiwarilbj.github.io/BitLearn/#lesson/2414) · Pin radius pct at 80 and k percent at -30. Halve the radius and check how quickly the distortion fades.
- [Rotating around the right pivot](https://stiwarilbj.github.io/BitLearn/#lesson/2415) · Pin degrees at 90 and offset at 60. Slide the starting point sideways. At this angle where does that motion go?
- [A plane in perspective](https://stiwarilbj.github.io/BitLearn/#lesson/2416) · Pin column at 160 and tilt at 6. Compare the last twenty pixels of input with the first twenty.
- [Judging a calibration](https://stiwarilbj.github.io/BitLearn/#lesson/2417) · Pin corner error at 6 and good corners at 4. Add accurate corners. Is the bad corner really fixed?

### 5. Finding the same point twice

**Interview** · [The mural panorama](https://stiwarilbj.github.io/BitLearn/#labs/vision-4) · A museum stitches overlapping photographs of a flat mural. A repeated border sometimes causes a beautiful but incorrect alignment by one tile. Revisit [Consensus amid false matches](https://stiwarilbj.github.io/BitLearn/#lesson/2423) for the calculation.

- [A corner worth following](https://stiwarilbj.github.io/BitLearn/#lesson/2418) · Pin axis x at 9 and axis y at 1. Balance the two axes while keeping their total constant.
- [Searching across scales](https://stiwarilbj.github.io/BitLearn/#lesson/2419) · Pin octave at 3 and base radius at 2. Move one octave up. Restore the original footprint with a new radius.
- [Orienting a patch](https://stiwarilbj.github.io/BitLearn/#lesson/2420) · Pin gradient deg at 45 and reference deg at 315. Cross the wrap point by rotating both directions one step.
- [A descriptor of small comparisons](https://stiwarilbj.github.io/BitLearn/#lesson/2421) · Pin first byte at 0 and other byte at 7. Try a larger byte value with fewer differing bits.
- [A second-best match](https://stiwarilbj.github.io/BitLearn/#lesson/2422) · Pin best at 2 and runner up at 16. Keep the second match fixed. Find when the ratio crosses one half.
- [Consensus amid false matches](https://stiwarilbj.github.io/BitLearn/#lesson/2423) · Pin inliers pct at 50 and draws at 61. Drop the fraction of good matches by ten points. Can more draws compensate?
- [A vote for a straight line](https://stiwarilbj.github.io/BitLearn/#lesson/2424) · Pin angle at 90 and column at 20. Move along the row. Find a second point that casts the same vote.
- [Hiding a panorama seam](https://stiwarilbj.github.io/BitLearn/#lesson/2425) · Pin position at 20 and overlap at 40. Stretch the overlap to twice its width and recover the original blend.

### 6. Two eyes and depth

**Interview** · [A depth rig at dusk](https://stiwarilbj.github.io/BitLearn/#labs/vision-5) · An inventory drone estimates shelf range from two cameras. Estimates jump at the end of long aisles. Make the uncertainty visible to the route planner. Revisit [Depth error at a distance](https://stiwarilbj.github.io/BitLearn/#lesson/2431) for the calculation.

- [Flattening the search](https://stiwarilbj.github.io/BitLearn/#lesson/2426) · Pin row shift at -3 and tolerance at 1. Rectify the pair more accurately. Count the search rows saved.
- [Distance from disparity](https://stiwarilbj.github.io/BitLearn/#lesson/2427) · Pin disparity at 8 and baseline cm at 10. Move the cameras apart and match a nearby object at the same depth.
- [Which patch matches?](https://stiwarilbj.github.io/BitLearn/#lesson/2428) · Pin candidate at 2 and brightness at 0. Increase the exposure offset and check whether another candidate wins.
- [Subpixel refinement](https://stiwarilbj.github.io/BitLearn/#lesson/2429) · Pin left cost at 3 and right cost at 8. Reverse the two costs. Watch the direction of the fitted shift.
- [Seeing behind an obstacle](https://stiwarilbj.github.io/BitLearn/#lesson/2430) · Pin near shift at 18 and far shift at 4. Find two different depth edges that hide equally wide strips.
- [Depth error at a distance](https://stiwarilbj.github.io/BitLearn/#lesson/2431) · Pin shift px at 2 and error tenths at 1. Increase disparity while keeping the error fixed. Compare the range errors.
- [Lifting a pixel into 3D](https://stiwarilbj.github.io/BitLearn/#lesson/2432) · Pin column at 80 and depth m at 3. Mirror the column around the center and compare the two rays.
- [Merging two depth estimates](https://stiwarilbj.github.io/BitLearn/#lesson/2433) · Pin first cm at 115 and uncertainty at 2. Keep the measurement fixed and double its uncertainty.

### 7. Motion and object tracks

**Interview** · [Runners at the finish](https://stiwarilbj.github.io/BitLearn/#labs/vision-6) · Two runners pass behind a banner and exchange track IDs. The organizer wants accurate lap counts from a fixed camera. Revisit [Two tracks cross](https://stiwarilbj.github.io/BitLearn/#lesson/2441) for the calculation.

- [How far between frames?](https://stiwarilbj.github.io/BitLearn/#lesson/2434) · Pin speed px s at 720 and fps at 30. Match this frame displacement at a slower speed and frame rate.
- [Brightness constancy](https://stiwarilbj.github.io/BitLearn/#lesson/2435) · Pin time change at -20 and spatial slope at 8. Reverse both changes in brightness to preserve the estimated motion.
- [The aperture problem](https://stiwarilbj.github.io/BitLearn/#lesson/2436) · Pin along edge at -4 and across edge at 3. Trace all the speeds consistent with this normal motion.
- [One velocity for a window](https://stiwarilbj.github.io/BitLearn/#lesson/2437) · Pin slope at 6 and change at -12. Strengthen the third gradient without changing its time response.
- [Coarse to fine flow](https://stiwarilbj.github.io/BitLearn/#lesson/2438) · Pin jump at 48 and halvings at 3. Descend until the coarse displacement is small enough for a two-pixel solver.
- [Predict through a missing frame](https://stiwarilbj.github.io/BitLearn/#lesson/2439) · Pin frames at 6 and velocity at -3. Make the same prediction from a shorter gap with a different speed.
- [A Kalman correction](https://stiwarilbj.github.io/BitLearn/#lesson/2440) · Pin pred var at 8 and sensor var at 2. Exchange the two uncertainties. Which position pulls harder?
- [Two tracks cross](https://stiwarilbj.github.io/BitLearn/#lesson/2441) · Pin first at 80 and second at 20. Slide the detections toward one another until the assignment loses its margin.

### 8. Learning to see

**Interview** · [Scratches versus patch size](https://stiwarilbj.github.io/BitLearn/#labs/vision-7) · A factory wants a transformer to inspect painted panels. Fine scratches vanish when the input is resized, and the accelerator has a fixed memory budget. Revisit [Patches become tokens](https://stiwarilbj.github.io/BitLearn/#lesson/2447) for the calculation.

- [One kernel across a row](https://stiwarilbj.github.io/BitLearn/#lesson/2442) · Pin middle at 240 and stride at 1. Find a stride that misses the strongest rising edge entirely.
- [How many parameters fit?](https://stiwarilbj.github.io/BitLearn/#lesson/2443) · Pin channels at 3 and filters at 16. Trade input channels for filters. Does the bias count stay the same?
- [How much context reaches a unit?](https://stiwarilbj.github.io/BitLearn/#lesson/2444) · Pin layers at 3 and dilation at 2. Match the span using twice as many layers without gaps.
- [The cost of early pooling](https://stiwarilbj.github.io/BitLearn/#lesson/2445) · Pin side at 128 and pool at 2. Try a three-wide pool. Estimate how many border samples go unused.
- [A spatial average can hide a clue](https://stiwarilbj.github.io/BitLearn/#lesson/2446) · Pin hot cells at 1 and side at 4. Spread the same clue over a larger image. Watch its contribution shrink.
- [Patches become tokens](https://stiwarilbj.github.io/BitLearn/#lesson/2447) · Pin side at 128 and patch at 16. Halve the patch size twice. Compare the pair counts at each step.
- [Which patch gets attention?](https://stiwarilbj.github.io/BitLearn/#lesson/2448) · Pin key score at 2 and rivals at 7. Add one more competing patch. Recover the target share as closely as possible.

### 9. Boxes, masks and instances

**Interview** · [Counting fruit in a crate](https://stiwarilbj.github.io/BitLearn/#labs/vision-8) · A produce counter merges adjacent apples and counts reflections twice. Design postprocessing for crates with very different packing densities. Revisit [Suppressing duplicate detections](https://stiwarilbj.github.io/BitLearn/#lesson/2451) for the calculation.

- [Decoding an anchor box](https://stiwarilbj.github.io/BitLearn/#lesson/2449) · Pin center delta at 2 and anchor width at 80. Use a narrower anchor to produce the same displacement.
- [Overlap over union](https://stiwarilbj.github.io/BitLearn/#lesson/2450) · Pin shift at 40 and width at 80. Double the shift. Watch the intersection disappear.
- [Suppressing duplicate detections](https://stiwarilbj.github.io/BitLearn/#lesson/2451) · Pin overlap pct at 60 and threshold pct at 60. Move the threshold one step below the overlap and inspect the survivors.
- [Where did the padding go?](https://stiwarilbj.github.io/BitLearn/#lesson/2452) · Pin row at 120 and padding at 20. Shift the row and padding together. Keep the source location unchanged.
- [A foreground mask from logits](https://stiwarilbj.github.io/BitLearn/#lesson/2453) · Pin score at 0 and threshold pct at 70. Find the first score that moves the pixel into the mask.
- [Did the masks agree?](https://stiwarilbj.github.io/BitLearn/#lesson/2454) · Pin shared at 40 and predicted at 50. Enlarge only the prediction. How much does the surplus area cost?
- [Splitting touching objects](https://stiwarilbj.github.io/BitLearn/#lesson/2455) · Pin column at 30 and right seed at 50. Move the second seed and track the midpoint.
- [Measuring a boundary miss](https://stiwarilbj.github.io/BitLearn/#lesson/2456) · Pin distance at 5 and tolerance at 2. Increase tolerance until four predicted points count as matches.

### 10. Shipping a vision system

**Interview** · [A dashboard two seconds late](https://stiwarilbj.github.io/BitLearn/#labs/vision-9) · A live inspection display is accurate in recorded clips but shows old frames during production. Design a rollout that bounds frame age while preserving brief events. Revisit [The queue behind a live camera](https://stiwarilbj.github.io/BitLearn/#lesson/2462) for the calculation.

- [One object, one vote](https://stiwarilbj.github.io/BitLearn/#lesson/2457) · Pin duplicates at 4 and missed at 0. Keep duplicates constant while reducing the number of real hits.
- [The order behind average precision](https://stiwarilbj.github.io/BitLearn/#lesson/2458) · Pin first false at 1 and second false at 18. Move the earliest false alarm down the ranking and compare the gain.
- [Rare classes and macro averages](https://stiwarilbj.github.io/BitLearn/#lesson/2459) · Pin small hits at 8 and large hits at 40. Trade a rare hit for ten common hits and compare class balance.
- [Leakage across adjacent frames](https://stiwarilbj.github.io/BitLearn/#lesson/2460) · Pin frames at 10 and train pct at 50. Try a heavily skewed split. Does leakage disappear?
- [Calibration after sunset](https://stiwarilbj.github.io/BitLearn/#lesson/2461) · Pin confidence at 80 and correct at 6. Change the confidence to line up with the observed hit rate.
- [The queue behind a live camera](https://stiwarilbj.github.io/BitLearn/#lesson/2462) · Pin compute ms at 40 and frame ms at 35. Find the slowest worker that can keep up without accumulating delay.
- [A release budget for failures](https://stiwarilbj.github.io/BitLearn/#lesson/2463) · Pin misses at 1 and false alerts at 30. Avoid a miss at the cost of extra reviews. Find the better shift.

## Part 29 · Neural Networks

[Open Neural Networks](https://stiwarilbj.github.io/BitLearn/#neural-networks) · [Concept map](https://stiwarilbj.github.io/BitLearn/#map/neural-networks) · [Visual guide](DESIGN-AND-REFERENCES.md#neural-networks--2026-12-29)

Start with a camera that flags scratches. Build up to an interview about sending live traffic to a replacement model. Each entry below includes a short investigation. Choose the stated inputs in the response map, pin the result and compare another setting. The Python editor lets you go beyond the sampled values.

### 1. One neuron, one decision

**Interview** · [The jammed loading dock](https://stiwarilbj.github.io/BitLearn/#labs/neural-0) · A dock conveyor jams when two limit switches disagree. Design an alarm that also works during partial contact. Revisit [Why a diagonal pair wins](https://stiwarilbj.github.io/BitLearn/#lesson/2272) for the calculation.

- [A pixel casts a vote](https://stiwarilbj.github.io/BitLearn/#lesson/2265) · Pin brightness at 1 and weight at 2. Halve the brightness, then reverse the weight. Which edit changes the direction of the vote?
- [A second sensor](https://stiwarilbj.github.io/BitLearn/#lesson/2266) · Pin light at 2 and noise at 4. Follow the zero score through the grid. For every extra unit of light, how much noise cancels it?
- [The quiet offset](https://stiwarilbj.github.io/BitLearn/#lesson/2267) · Pin evidence at -1 and bias at 1. Trace the boundary between positive and negative scores. Move the bias one step and compensate with evidence.
- [A line through the parts](https://stiwarilbj.github.io/BitLearn/#lesson/2268) · Pin height at 6 and tilt at 1. Move one row up to see when even the narrowest part fails.
- [Crossing the threshold](https://stiwarilbj.github.io/BitLearn/#lesson/2269) · Pin score at 0 and threshold at 0.25. Lower the threshold one step to meet the score. Follow the edge of the stop region to see which side owns ties.
- [Room for sensor error](https://stiwarilbj.github.io/BitLearn/#lesson/2270) · Pin score at 3 and label at 3. Cross from label three to four. Compare the jump with the jump you get at a score of one.
- [A correction after a miss](https://stiwarilbj.github.io/BitLearn/#lesson/2271) · Pin feature at 2 and rate at 0.25. The correction just cancels the old weight. Halve the feature and find a rate that restores the cancellation.
- [Why a diagonal pair wins](https://stiwarilbj.github.io/BitLearn/#lesson/2272) · Pin left at 1 and right at 0. Swap the two switches. Now bring them together along the diagonal and look for blind spots.

### 2. Hidden layers and nonlinear shapes

**Interview** · [Rush hour, twice](https://stiwarilbj.github.io/BitLearn/#labs/neural-1) · Build a small neural feature for delivery demand around train arrivals. The team needs predictable behavior between stops. Revisit [A window of attention](https://stiwarilbj.github.io/BitLearn/#lesson/2279) for the calculation.

- [Layers that collapse](https://stiwarilbj.github.io/BitLearn/#lesson/2273) · Pin input value at 1 and gain at 2. Reverse both signs and see if the two layers can distinguish those inputs.
- [A hinge called ReLU](https://stiwarilbj.github.io/BitLearn/#lesson/2274) · Pin position at 1 and hinge at 0. Slide the hinge right until the output goes quiet. Trace the edge of the silent region.
- [Keeping a small slope](https://stiwarilbj.github.io/BitLearn/#lesson/2275) · Pin signal at -4 and leak at 0.1. Increase the leak. Compare the changing spacing on the negative side with the positive side.
- [Smooth gates](https://stiwarilbj.github.io/BitLearn/#lesson/2276) · Pin logit at 1 and gain at 0.5. Raise the gain and locate the point where all the curves still meet.
- [A centered signal](https://stiwarilbj.github.io/BitLearn/#lesson/2277) · Pin current at -1 and offset at 0.5. Reflect both controls around zero and compare the sign and size of the response.
- [Bending a response twice](https://stiwarilbj.github.io/BitLearn/#lesson/2278) · Pin distance at 6 and span at 2. Extend the span to five. Compare the charge at distances five, six and seven to locate the new cap.
- [A window of attention](https://stiwarilbj.github.io/BitLearn/#lesson/2279) · Pin hour at 3 and center at 5. Move the center through hour three. Compare the two positions one hour away from the peak.
- [Folding a line repeatedly](https://stiwarilbj.github.io/BitLearn/#lesson/2280) · Pin coordinate at 0.125 and depth at 1. Follow this coordinate up the map. Watch repeated folding send an exact grid point back to zero.

### 3. Tensors and the forward pass

**Interview** · [The tiny recommender](https://stiwarilbj.github.io/BitLearn/#labs/neural-2) · An on-device ranker has room for only 1,600 weights in a square projection. Decide whether a learned bottleneck can fit. Revisit [A bottleneck in the middle](https://stiwarilbj.github.io/BitLearn/#lesson/2286) for the calculation.

- [From pixels to positions](https://stiwarilbj.github.io/BitLearn/#lesson/2281) · Pin row at 0 and column at 8. Move from the last column of row zero to the first column of row one. Compare their addresses.
- [Inside one dot product](https://stiwarilbj.github.io/BitLearn/#lesson/2282) · Pin first at 1 and second at -1. Exchange the two features. Check which one has the larger effect per step.
- [Counting dense parameters](https://stiwarilbj.github.io/BitLearn/#lesson/2283) · Pin inputs at 8 and outputs at 4. Swap input and output counts. Use the difference to locate the cost of bias terms.
- [Batch arithmetic](https://stiwarilbj.github.io/BitLearn/#lesson/2284) · Pin examples at 1 and width at 72. Try nine examples of width eight and compare the work.
- [Sharing a bias](https://stiwarilbj.github.io/BitLearn/#lesson/2285) · Pin row value at 2 and bias at -1. Move the row value up one unit and the bias down one. Find another pair that gives the same output.
- [A bottleneck in the middle](https://stiwarilbj.github.io/BitLearn/#lesson/2286) · Pin channels at 16 and rank at 7. Move from rank seven to nine. Catch the point where factoring starts costing more than a direct layer.
- [Two paths become one](https://stiwarilbj.github.io/BitLearn/#lesson/2287) · Pin shared at 1 and branch at -2. Slide across the entire row. Nudge the branch weight up one step to break the cancellation.
- [Caching activations](https://stiwarilbj.github.io/BitLearn/#lesson/2288) · Pin batch at 17 and layers at 2. Double the depth. Compare the extra memory with adding sixteen examples at the original depth.

### 4. Objectives and uncertainty

**Interview** · [Parcel triage](https://stiwarilbj.github.io/BitLearn/#labs/neural-3) · Route suspicious parcels to a limited review queue. Finance gives you a cost per miss and operations gives you a hard staffing cap. Revisit [Learning with unequal costs](https://stiwarilbj.github.io/BitLearn/#lesson/2296) for the calculation.

- [A loss with units](https://stiwarilbj.github.io/BitLearn/#lesson/2289) · Pin prediction at 2 and target at 4. Try an overshoot of two, then four. Watch how quickly the cost grows.
- [The cost of an outlier](https://stiwarilbj.github.io/BitLearn/#lesson/2290) · Pin estimate at 4 and outlier at 18. Keep the extreme sale fixed. Sweep the estimate to find the middle sale, then lower the outlier to two.
- [A softer transition](https://stiwarilbj.github.io/BitLearn/#lesson/2291) · Pin error at 3 and delta at 1. Increase delta through three until the quadratic rule covers the whole miss.
- [Paying for confidence](https://stiwarilbj.github.io/BitLearn/#lesson/2292) · Pin probability at 0.5 and positive share at 0.5. Make positives three quarters of the data. Look for the best sampled forecast on the new row.
- [Competing scores](https://stiwarilbj.github.io/BitLearn/#lesson/2293) · Pin winner at 1 and rival at 1. Keep the leading scores tied. Raise both together to see what happens to the third option.
- [Keeping exponentials finite](https://stiwarilbj.github.io/BitLearn/#lesson/2294) · Pin base at 800 and gap at 0. Add 100 to both scores by increasing the base and check the change in the log total.
- [Soft targets](https://stiwarilbj.github.io/BitLearn/#lesson/2295) · Pin confidence at 0.9 and smoothing at 0. Raise smoothing one step at a time. See when reducing confidence to 0.8 starts helping.
- [Learning with unequal costs](https://stiwarilbj.github.io/BitLearn/#lesson/2296) · Pin recall at 0.25 and miss cost at 1. Raise the cost of a missed parcel. Track the cheapest recall setting from row to row.

### 5. Tracing gradients backward

**Interview** · [A faulty backward pass](https://stiwarilbj.github.io/BitLearn/#labs/neural-4) · Training stops improving after a cubic activation is added. Decide whether its custom derivative is wrong before spending another training day. Revisit [A centered gradient check](https://stiwarilbj.github.io/BitLearn/#lesson/2298) for the calculation.

- [A slope from two runs](https://stiwarilbj.github.io/BitLearn/#lesson/2297) · Pin point at 1 and step size at 0.01. Compare the measured slope with two. Enlarge the step to see the error in the forward estimate.
- [A centered gradient check](https://stiwarilbj.github.io/BitLearn/#lesson/2298) · Pin point at 1 and epsilon at 0.05. Try the opposite input before increasing epsilon.
- [One link in the chain](https://stiwarilbj.github.io/BitLearn/#lesson/2299) · Pin weight at 1 and feature at 1. Keep the score at one by halving the feature and doubling the weight. Compare the two gradients.
- [Back through a sigmoid](https://stiwarilbj.github.io/BitLearn/#lesson/2300) · Pin logit at 0 and incoming at 2. Slide left and right from the center. See how much gradient survives at either extreme.
- [When branches meet](https://stiwarilbj.github.io/BitLearn/#lesson/2301) · Pin feature at 1 and side weight at -2. Follow the line where the two paths cancel. Flip the side weight and compare reinforcement.
- [Sharing across a batch](https://stiwarilbj.github.io/BitLearn/#lesson/2302) · Pin first error at -2 and last error at 1. Increase just the first error by three and inspect the mean change.
- [The softmax shortcut](https://stiwarilbj.github.io/BitLearn/#lesson/2303) · Pin logit at 0 and classes at 2. Hold the scores tied. Add competing classes one by one to see how the pressure on the target changes.
- [How far a signal travels](https://stiwarilbj.github.io/BitLearn/#lesson/2304) · Pin factor at 1 and layers at 9. Change the factor by one step in either direction and compare the nine-layer effects.

### 6. Optimizers in motion

**Interview** · [The runaway trainer](https://stiwarilbj.github.io/BitLearn/#labs/neural-5) · A forecasting network oscillates after adding new features. The team wants a learning rate by the next scheduled run. Revisit [Walking a narrow valley](https://stiwarilbj.github.io/BitLearn/#lesson/2306) for the calculation.

- [A step downhill](https://stiwarilbj.github.io/BitLearn/#lesson/2305) · Pin rate at 0.5 and weight at 2. Double the rate twice and follow the sign and scale of the overshoot.
- [Walking a narrow valley](https://stiwarilbj.github.io/BitLearn/#lesson/2306) · Pin rate at 0.1 and curvature at 10. Triple the rate and compare that change with the same experiment at curvature two.
- [Momentum remembers](https://stiwarilbj.github.io/BitLearn/#lesson/2307) · Pin gradient at -1 and decay at 1. Reduce the memory of past motion until the new gradient reverses the direction.
- [Scaling by past squares](https://stiwarilbj.github.io/BitLearn/#lesson/2308) · Pin gradient at 1 and history at 0. Increase history while holding the current gradient fixed. Compare how far a rare feature and a frequent one move.
- [Adam starts from zero](https://stiwarilbj.github.io/BitLearn/#lesson/2309) · Pin steps at 1 and beta at 0.9. Compare the first and ninth steps. Repeat with beta 0.1 and look for the faster start.
- [Weight decay in isolation](https://stiwarilbj.github.io/BitLearn/#lesson/2310) · Pin decay at 0.2 and steps at 1. Track one weight through seventeen updates. Compare with zero decay while the data gradient stays off.
- [A gradual warmup](https://stiwarilbj.github.io/BitLearn/#lesson/2311) · Pin step at 4 and warmup at 4. Double the warmup length. Find the new step at which the schedule first reaches its ceiling.
- [Restarting on a cosine](https://stiwarilbj.github.io/BitLearn/#lesson/2312) · Pin step at 2 and period at 3. Move one step right to restart. Compare the last pre-restart rate with that of a longer cycle.

### 7. Stable depth

**Interview** · [Night shift mismatch](https://stiwarilbj.github.io/BitLearn/#labs/neural-6) · A factory classifier passes validation but changes its predictions when several camera feeds share a batch. Revisit [A batch sets the scale](https://stiwarilbj.github.io/BitLearn/#lesson/2316) for the calculation.

- [Random beginnings](https://stiwarilbj.github.io/BitLearn/#lesson/2313) · Pin inputs at 8 and spread at 0.2. Quadruple the number of inputs. Adjust the spread to bring variance back to the pinned level.
- [Balancing both directions](https://stiwarilbj.github.io/BitLearn/#lesson/2314) · Pin fan in at 8 and fan out at 32. Swap the two fan counts. Find a different layer shape with the same total and compare its scale.
- [Starting rectifiers](https://stiwarilbj.github.io/BitLearn/#lesson/2315) · Pin width at 32 and leak at 0. Compare a rectifier with a fully open negative branch. Track the initial spread at fixed width.
- [A batch sets the scale](https://stiwarilbj.github.io/BitLearn/#lesson/2316) · Pin item at 0.5 and neighbor at -2. Keep the item fixed. Increase the neighbor through two to change which side of the batch mean it falls on.
- [Scale within one token](https://stiwarilbj.github.io/BitLearn/#lesson/2317) · Pin feature at 2 and gain at 1. Locate the pair of adjacent features where the response changes sign. Watch the effect of gain on either side.
- [A shortcut for gradients](https://stiwarilbj.github.io/BitLearn/#lesson/2318) · Pin branch slope at 0 and depth at 9. Disable just the residual contribution. Compare the result with a mildly negative branch across nine blocks.
- [Clipping one vector](https://stiwarilbj.github.io/BitLearn/#lesson/2319) · Pin horizontal at 4 and limit at 3. Raise the limit through five. Locate the first setting that preserves the full horizontal component.
- [A moving reference](https://stiwarilbj.github.io/BitLearn/#lesson/2320) · Pin batch mean at -2 and momentum at 0.5. Compare the two extremes where only old or only new information survives.

### 8. Generalization and data

**Interview** · [Wildlife without leakage](https://stiwarilbj.github.io/BitLearn/#labs/neural-7) · A classifier identifies animals from burst photography. Validation accuracy looks implausibly good and field crews report many misses. Revisit [Partition by source](https://stiwarilbj.github.io/BitLearn/#lesson/2321) for the calculation.

- [Partition by source](https://stiwarilbj.github.io/BitLearn/#lesson/2321) · Pin photos at 2 and train share at 0.5. Grow the burst one photo at a time. Compare a balanced split with a nine-to-one split.
- [Watching the gap](https://stiwarilbj.github.io/BitLearn/#lesson/2322) · Pin epoch at 2 and penalty at 0.08. Track the bottom of the validation curve as the penalty shrinks. Does it stay at the same epoch?
- [Saving the best epoch](https://stiwarilbj.github.io/BitLearn/#lesson/2323) · Pin wait at 2 and tolerance at 0. Raise tolerance while keeping patience fixed. Find a small improvement the stopping rule now ignores.
- [Dropping a feature](https://stiwarilbj.github.io/BitLearn/#lesson/2324) · Pin activation at 4 and keep at 0.3. Double the chance of keeping this feature and compare the required compensation.
- [Shrinking a coefficient](https://stiwarilbj.github.io/BitLearn/#lesson/2325) · Pin weight at 3 and strength at 0. Increase the penalty and follow the lowest sampled loss toward smaller weights.
- [Mixing two examples](https://stiwarilbj.github.io/BitLearn/#lesson/2326) · Pin fraction at 0.25 and other label at 0. Swap the fraction to three quarters. Then bring the other label closer to one and compare the two targets.
- [Averaging predictors](https://stiwarilbj.github.io/BitLearn/#lesson/2327) · Pin models at 8 and correlation at 0. Remove seven predictors. Repeat at perfect correlation and compare how much variance the ensemble saves.
- [Rare examples in a batch](https://stiwarilbj.github.io/BitLearn/#lesson/2328) · Pin batch at 8 and prevalence at 0.01. Increase the batch to 72. Repeat at nine percent prevalence and look for batches that still miss every rare example.

### 9. Convolution and local structure

**Interview** · [The camera power limit](https://stiwarilbj.github.io/BitLearn/#labs/neural-8) · A battery camera needs a cheaper detector while keeping small animal recall. Compare a dense filter bank with a split convolution. Revisit [Splitting a convolution](https://stiwarilbj.github.io/BitLearn/#lesson/2336) for the calculation.

- [Sliding one filter](https://stiwarilbj.github.io/BitLearn/#lesson/2329) · Pin shift at 3 and center at 0. Slide the filter one place either way. Now give the center a weight of two and look for a sharper peak.
- [Detecting an edge](https://stiwarilbj.github.io/BitLearn/#lesson/2330) · Pin left at 8 and right at 0. Reverse the two end pixels. Follow the neutral diagonal where the edge detector stays silent.
- [Counting valid windows](https://stiwarilbj.github.io/BitLearn/#lesson/2331) · Pin size at 8 and stride at 2. Increase the input two places at a time. Compare the staircase for strides two and four.
- [Borders and padding](https://stiwarilbj.github.io/BitLearn/#lesson/2332) · Pin size at 7 and padding at 2. Change the image width while keeping the border fixed. Check whether the filter still preserves width.
- [A wider field of view](https://stiwarilbj.github.io/BitLearn/#lesson/2333) · Pin dilation at 2 and taps at 3. Reproduce the same span with neighboring taps. Compare how many locations each version samples.
- [Pooling a highlight](https://stiwarilbj.github.io/BitLearn/#lesson/2334) · Pin peak at 8 and background at 0. Swap the peak and background. Compare a lone bright spot with a lone dark spot.
- [Mixing color channels](https://stiwarilbj.github.io/BitLearn/#lesson/2335) · Pin red at 2 and green at 2. Raise green by one and look for a red change that cancels it.
- [Splitting a convolution](https://stiwarilbj.github.io/BitLearn/#lesson/2336) · Pin channels at 8 and outputs at 8. Double the output count first. Compare the savings with doubling just the input channels.

### 10. Vision beyond classification

**Interview** · [Bicycles at the curb](https://stiwarilbj.github.io/BitLearn/#labs/neural-9) · An object detector triggers a rental count when a bicycle overlaps a marked zone. Decide how localization errors affect the count. Revisit [Finding overlap](https://stiwarilbj.github.io/BitLearn/#lesson/2339) for the calculation.

- [Seeing across layers](https://stiwarilbj.github.io/BitLearn/#lesson/2337) · Pin depth at 3 and stride at 1. Compare three layers at strides one, two and three.
- [From a map to one vote](https://stiwarilbj.github.io/BitLearn/#lesson/2338) · Pin bright at 3 and area at 9. Triple the area. Try restoring the old mean by tripling the number of bright pixels.
- [Finding overlap](https://stiwarilbj.github.io/BitLearn/#lesson/2339) · Pin shift at 1 and side at 4. Double both the shift and the side length. Compare that with doubling only the shift.
- [Removing duplicates](https://stiwarilbj.github.io/BitLearn/#lesson/2340) · Pin overlap at 0.6 and threshold at 0.5. Raise the threshold to a tie. Follow the boundary where a second box survives.
- [Scoring a mask](https://stiwarilbj.github.io/BitLearn/#lesson/2341) · Pin hits at 6 and extra at 0. Trade one hit for a miss. Compare the cost with adding one extra pixel at the original hit count.
- [Upsampling between pixels](https://stiwarilbj.github.io/BitLearn/#lesson/2342) · Pin position at 0.25 and right at 7. Move to the halfway point and compare with the two endpoints. Look for evenly spaced values.
- [Freezing a feature extractor](https://stiwarilbj.github.io/BitLearn/#lesson/2343) · Pin blocks at 0 and width at 32. Unfreeze one block. Double the width and compare the added cost of that block alone.
- [Turning an image into tokens](https://stiwarilbj.github.io/BitLearn/#lesson/2344) · Pin patch at 4 and side at 64. Double the patch edge. Compare the drop in token pairs with the drop from halving the image edge.

### 11. Sequence memory

**Interview** · [The disappearing cue](https://stiwarilbj.github.io/BitLearn/#labs/neural-10) · A speech model misses negations when the relevant word comes much later. The team processes long audio in short chunks. Revisit [Cutting the backward path](https://stiwarilbj.github.io/BitLearn/#lesson/2351) for the calculation.

- [A running state](https://stiwarilbj.github.io/BitLearn/#lesson/2345) · Pin previous at 1 and input value at -1. Increase the old state until the new state changes sign. Compare that transition with an already saturated state.
- [The echo of a word](https://stiwarilbj.github.io/BitLearn/#lesson/2346) · Pin steps at 8 and retention at 0.9. Lower retention by a tenth. Repeat for one step to see the cumulative effect of forgetting.
- [Order matters](https://stiwarilbj.github.io/BitLearn/#lesson/2347) · Pin first at -1 and second at 1. Swap the tokens. Track the sign change, then move to a pair of identical inputs.
- [Writing an LSTM cell](https://stiwarilbj.github.io/BitLearn/#lesson/2348) · Pin forget at 0.5 and write at 1. Trace the gate settings that exactly cancel the old memory. Look for memories no write gate can erase here.
- [Exposing a stored value](https://stiwarilbj.github.io/BitLearn/#lesson/2349) · Pin memory at 4 and gate at 0. Open the gate slowly. Compare the exposed value with a weaker memory at the same gate setting.
- [A GRU interpolates](https://stiwarilbj.github.io/BitLearn/#lesson/2350) · Pin update at 1 and candidate at -1. Move the update to the midpoint. Find the setting that restores the old state for every candidate.
- [Cutting the backward path](https://stiwarilbj.github.io/BitLearn/#lesson/2351) · Pin lag at 5 and window at 4. Extend the window by one. Compare the sudden return of credit with the gradual decay inside the window.
- [Padding variable lengths](https://stiwarilbj.github.io/BitLearn/#lesson/2352) · Pin valid at 3 and total at 9. Hold the useful sequence fixed. Add eight padding positions and compare with the true mean of three.

### 12. Embeddings and attention

**Interview** · [The clairvoyant captioner](https://stiwarilbj.github.io/BitLearn/#labs/neural-11) · Offline caption accuracy is extraordinary but live captions are poor. Check whether the decoder has been reading words that have yet to arrive. Revisit [Hiding future words](https://stiwarilbj.github.io/BitLearn/#lesson/2357) for the calculation.

- [A learned lookup table](https://stiwarilbj.github.io/BitLearn/#lesson/2353) · Pin words at 2000 and width at 64. Double the vocabulary and halve the width. Check the storage cost of the new representation.
- [Comparing directions](https://stiwarilbj.github.io/BitLearn/#lesson/2354) · Pin horizontal at 1 and vertical at 2. Double both coordinates. Compare this rescaling with doubling only the horizontal component.
- [Scaling a dot product](https://stiwarilbj.github.io/BitLearn/#lesson/2355) · Pin dot at 4 and width at 4. Quadruple the width. Find the dot product that restores the original routing score.
- [Routing values](https://stiwarilbj.github.io/BitLearn/#lesson/2356) · Pin match at 0 and value at 8. Give the first item a stronger match. Then set its value to two and see which controls still matter.
- [Hiding future words](https://stiwarilbj.github.io/BitLearn/#lesson/2357) · Pin position at 7 and future score at 0. Give the last future word a larger score. Move to position eight to remove the last unseen word.
- [Separating heads](https://stiwarilbj.github.io/BitLearn/#lesson/2358) · Pin heads at 2 and units at 8. Trade wide heads for four narrower ones without changing the combined width.
- [Relative position in a rotation](https://stiwarilbj.github.io/BitLearn/#lesson/2359) · Pin distance at 1 and frequency at 0.1. Grow the distance to eight. Raise frequency and watch how often the direction changes.
- [A decoder remembers keys](https://stiwarilbj.github.io/BitLearn/#lesson/2360) · Pin tokens at 256 and layers at 8. Double the prefix length. Try regaining the original cache size by halving the layer count.

### 13. Learning to generate

**Interview** · [Faint details in a restoration](https://stiwarilbj.github.io/BitLearn/#labs/neural-12) · A denoising model produces wildly different clean predictions near the noisiest timesteps. Decide whether the noise estimator or reconstruction formula is responsible. Revisit [Recovering a clean estimate](https://stiwarilbj.github.io/BitLearn/#lesson/2368) for the calculation.

- [An encoder and a decoder](https://stiwarilbj.github.io/BitLearn/#lesson/2361) · Pin input value at 2 and gain at 1. Keep raising the gain. Inspect the residual error when the decoder can no longer match the input.
- [A denoising objective](https://stiwarilbj.github.io/BitLearn/#lesson/2362) · Pin signal at 1 and noise at 0. Sweep through positive noise. Compare the restoration error with the error of leaving each noisy signal alone.
- [Sampling through noise](https://stiwarilbj.github.io/BitLearn/#lesson/2363) · Pin mean at 1 and deviation at 0.1. Increase the spread. Follow the sample relative to the mean while the noise draw stays fixed.
- [The price of a private code](https://stiwarilbj.github.io/BitLearn/#lesson/2364) · Pin mean at 0 and variance at 1. Compare deviations in mean on either side of zero. Then compare doubling and halving the variance.
- [Balancing the latent objective](https://stiwarilbj.github.io/BitLearn/#lesson/2365) · Pin distortion at 0.5 and beta at 1. Double beta. Estimate how much less distortion would be needed to keep the total unchanged.
- [Learning from a discriminator](https://stiwarilbj.github.io/BitLearn/#lesson/2366) · Pin logit at -2 and batch at 1. Increase the batch to eight. Compare dilution by averaging with raising the discriminator score.
- [Adding diffusion noise](https://stiwarilbj.github.io/BitLearn/#lesson/2367) · Pin retained at 0 and noise at 2. Increase retention until the original signal returns. Compare with negative noise at the same settings.
- [Recovering a clean estimate](https://stiwarilbj.github.io/BitLearn/#lesson/2368) · Pin retained at 0.1 and estimate at 0.25. Increase the noise estimate by a quarter. Repeat with retention 0.9 and compare the reconstruction shifts.

### 14. Evaluation and diagnosis

**Interview** · [Can we trust the score?](https://stiwarilbj.github.io/BitLearn/#labs/neural-13) · A recommendation model reports a 90 percent chance of a click. Product wants to use the number directly to reserve inventory. Revisit [Calibrating a bucket](https://stiwarilbj.github.io/BitLearn/#lesson/2374) for the calculation.

- [Accuracy hides rare misses](https://stiwarilbj.github.io/BitLearn/#lesson/2369) · Pin missed at 8 and false alerts at 0. Exchange five misses for five false alerts. Note what the unchanged accuracy leaves out.
- [Who enters the queue](https://stiwarilbj.github.io/BitLearn/#lesson/2370) · Pin hits at 8 and false alerts at 4. Double the false alerts. Look for another pair with the same fraction of useful alerts.
- [Coverage of real events](https://stiwarilbj.github.io/BitLearn/#lesson/2371) · Pin hits at 8 and unseen at 2. Halve both counts. Now add just one unseen event and compare its impact on each group.
- [A harmonic compromise](https://stiwarilbj.github.io/BitLearn/#lesson/2372) · Pin precision at 0.2 and recall at 0.8. Exchange precision and recall. Compare the result with two balanced values of 0.5.
- [Ordering positive pairs](https://stiwarilbj.github.io/BitLearn/#lesson/2373) · Pin positive at 1 and offset at 0. Move the positive score just above the highest negative. Compare with landing exactly on the tie.
- [Calibrating a bucket](https://stiwarilbj.github.io/BitLearn/#lesson/2374) · Pin predicted at 0.8 and observed at 6. Raise observed hits to eight and then nine. Compare the gap with seven hits.
- [Where the average fails](https://stiwarilbj.github.io/BitLearn/#lesson/2375) · Pin minority at 0.01 and group score at 0.1. Improve the smaller group to 0.9. Repeat at nine percent representation and compare the overall gains.
- [How much evidence is enough](https://stiwarilbj.github.io/BitLearn/#lesson/2376) · Pin samples at 100 and rate at 0.5. Quadruple the sample count. Compare the uncertainty with a second increase to 900.

### 15. Shipping a trained network

**Interview** · [The Friday launch](https://stiwarilbj.github.io/BitLearn/#labs/neural-14) · A candidate model could reduce errors on 8,000 requests per hour. Operations will pause a rollout if expected extra failures exceed twenty per hour. Revisit [A release with a fallback](https://stiwarilbj.github.io/BitLearn/#lesson/2386) for the calculation.

- [Accumulating small batches](https://stiwarilbj.github.io/BitLearn/#lesson/2377) · Pin microbatch at 2 and steps at 8. Halve the accumulation steps and double the microbatch. Find a second configuration with the same total.
- [Memory for Adam](https://stiwarilbj.github.io/BitLearn/#lesson/2378) · Pin millions at 4 and bytes each at 4. Halve the bytes per value. Account for the optimizer memory that survives the change.
- [Recomputing a segment](https://stiwarilbj.github.io/BitLearn/#lesson/2379) · Pin layers at 64 and segment at 2. Sweep segment length from two to nine. Find where saving fewer boundaries stops helping.
- [Quantizing a weight](https://stiwarilbj.github.io/BitLearn/#lesson/2380) · Pin weight at 2 and scale at 0.1. Raise the scale until clipping stops. Look for a nearby setting with less rounding error.
- [Pruning for a budget](https://stiwarilbj.github.io/BitLearn/#lesson/2381) · Pin threshold at 0.2 and copies at 1. Raise the threshold by a tenth. Check whether a weight exactly at the old cutoff was kept.
- [Teaching a smaller model](https://stiwarilbj.github.io/BitLearn/#lesson/2382) · Pin gap at 4 and temperature at 1. Increase temperature and compare the softened share with the result for an equally negative gap.
- [Throughput meets latency](https://stiwarilbj.github.io/BitLearn/#lesson/2383) · Pin batch at 1 and per item at 1. Raise the batch to nine, then 33. Compare the gain per added item as setup costs spread out.
- [A second model on standby](https://stiwarilbj.github.io/BitLearn/#lesson/2384) · Pin fraction at 0.125 and slow ms at 80. Double the fallback fraction. Try restoring the original mean by making the second model faster.
- [Watching for drift](https://stiwarilbj.github.io/BitLearn/#lesson/2385) · Pin new share at 0.125 and older error at 0.03. Increase the new share. Compare the benefit of fixing older errors at both ends of the grid.
- [A release with a fallback](https://stiwarilbj.github.io/BitLearn/#lesson/2386) · Pin traffic at 0.125 and candidate at 0.05. Double traffic, then lower the candidate error by one percentage point. Compare expected failures.

## Part 28 · Software Architecture

[Open the course](https://stiwarilbj.github.io/BitLearn/#software-architecture) · [Follow a connection on the map](https://stiwarilbj.github.io/BitLearn/#map/software-architecture) · [Visual guide](DESIGN-AND-REFERENCES.md#software-architecture--2026-12-29)

Follow one system per unit. First name a promise someone can observe, then locate the code and data that can keep it. In the last project, decide which changes an island ticket office can make independently while the network is down.

| Page type | Pages | Share | What to do |
| --- | ---: | ---: | --- |
| Illustrated explanation | 396 | 42.9% | Follow the three-stage picture, compare two approaches and keep the field notes. |
| Guided experiment | 264 | 28.6% | Inspect a worked example and vary an assumption to see its effect. |
| Hands-on exploration | 264 | 28.6% | Edit the Python example and test a design in the workbench. |

The percentages are rounded independently. Each of the 132 lessons has seven pages. You can skip any activity. The ten models use smaller, adjustable examples so you can isolate an effect. Treat their timings and prices as exercise inputs.

### How to rehearse

Spend five minutes clarifying the promise and the cost of breaking it. Take five to size the busiest step. Use fifteen to draw the design and identify who may write each record. In the next ten, work through three complications. Reserve ten for alternative designs, the simulator and an explanation of what would make you change your mind.

For example, rehearse the theater with two sellers pursuing one seat. A customer pays and the printer disconnects. Explain what is already durable, which action can be repeated and what the front desk can recover from the ticket ID.

### 1. Design starts with a promise

**The ferry gate** · Quality attribute. A property such as speed or recoverability, stated so that someone can observe it.

- [A line on the pier](https://stiwarilbj.github.io/BitLearn/#lesson/2125) · End-to-end latency. Measure the whole wait. Model · Critical path.
- [The last slow passenger](https://stiwarilbj.github.io/BitLearn/#lesson/2126) · Tail latency. Compare the two highest ranks. Model · Burst and drain.
- [A rule carved in steel](https://stiwarilbj.github.io/BitLearn/#lesson/2127) · Hardware adapter. Translate an unfamiliar result. Model · Change ripple.
- [Boarding without a signal](https://stiwarilbj.github.io/BitLearn/#lesson/2128) · Degraded operation. Age the local snapshot. Model · Reserved capacity.
- [Price the alternative](https://stiwarilbj.github.io/BitLearn/#lesson/2129) · Break-even horizon. Find when the build pays off. Model · Break-even desk.
- [The cheapest useful prototype](https://stiwarilbj.github.io/BitLearn/#lesson/2130) · Architecture spike. Include the rainy trial. Model · Rehearsal budget.
- [A decision with an expiry date](https://stiwarilbj.github.io/BitLearn/#lesson/2131) · Decision records. Reopen the decision after outages. Model · Canary microscope.
- [Put it together · Departure day](https://stiwarilbj.github.io/BitLearn/#lesson/2132) · Priority guarantee. Protect commuter capacity. Model · Reserved capacity.

[Interview · Two sailings, one ramp](https://stiwarilbj.github.io/BitLearn/#labs/software-0) · Design boarding for a commuter ferry and a freight crossing sharing a terminal. Boarding starts eight minutes before departure and the harbor link is unreliable.

### 2. What changes together

**The neighborhood bakery** · Coupling. How much one piece of software needs to know about another to work or change.

- [One price in three places](https://stiwarilbj.github.io/BitLearn/#lesson/2133) · Single source of policy. Use the same discount for both totals. Model · Change ripple.
- [Hide the oven settings](https://stiwarilbj.github.io/BitLearn/#lesson/2134) · Information hiding. Convert degrees to half-degree ticks. Model · Mixed releases.
- [Count reasons to edit](https://stiwarilbj.github.io/BitLearn/#lesson/2135) · Cohesion. Count changes shared with labels. Model · Change ripple.
- [A cycle on the order board](https://stiwarilbj.github.io/BitLearn/#lesson/2136) · Dependency cycles. Remove the return import. Model · Change ripple.
- [A small door to a big kitchen](https://stiwarilbj.github.io/BitLearn/#lesson/2137) · Deep modules. Batch the kitchen calls. Model · Critical path.
- [A dependency with many callers](https://stiwarilbj.github.io/BitLearn/#lesson/2138) · Change amplification. Find the hotter dependency. Model · Rehearsal budget.
- [Two kinds of duplication](https://stiwarilbj.github.io/BitLearn/#lesson/2139) · Accidental similarity. Separate the tray threshold. Model · Break-even desk.
- [Put it together · A second storefront](https://stiwarilbj.github.io/BitLearn/#lesson/2140) · Explicit units. Reserve pieces instead of trays. Model · Mixed releases.

[Interview · Trays at the kiosk](https://stiwarilbj.github.io/BitLearn/#labs/software-1) · Open a frozen-dough kiosk using our bakery software. Wholesale wants a different discount schedule, the ovens are changing and the till must still balance.

### 3. Inside one deployable

**The repertory theater** · Modular monolith. One deployment with internal boundaries that keep features independently understandable and testable.

- [One process with rooms](https://stiwarilbj.github.io/BitLearn/#lesson/2141) · Deployment boundary. Compare fixed release overhead. Model · Break-even desk.
- [A request through layers](https://stiwarilbj.github.io/BitLearn/#lesson/2142) · Layering. Normalize a seat before validation. Model · Change ripple.
- [When a layer earns its keep](https://stiwarilbj.github.io/BitLearn/#lesson/2143) · Open layers. Bypass empty pass-through calls. Model · Critical path.
- [Follow a complete feature](https://stiwarilbj.github.io/BitLearn/#lesson/2144) · Vertical slices. Count folders in a gift change. Model · Change ripple.
- [Keep the tables private](https://stiwarilbj.github.io/BitLearn/#lesson/2145) · Owned schema. Keep the public column stable. Model · Mixed releases.
- [A transaction has edges](https://stiwarilbj.github.io/BitLearn/#lesson/2146) · Atomicity. Reuse the original ticket on reprint. Model · Replay ledger.
- [Police imports at build time](https://stiwarilbj.github.io/BitLearn/#lesson/2147) · Dependency rules. Route marketing through the public API. Model · Permission grid.
- [Put it together · Opening night](https://stiwarilbj.github.io/BitLearn/#lesson/2148) · Read and write paths. Reduce reads per refresh. Model · Burst and drain.

[Interview · One seat, two box offices](https://stiwarilbj.github.io/BitLearn/#labs/software-2) · Let an agent and a kiosk sell the same last seat. Keep one Thursday release and make it possible to recover from a disconnected printer.

### 4. Ports and adapters

**The bicycle workshop** · Port. An operation the application offers or needs, expressed in its own vocabulary and independent of the device that implements it.

- [The workshop speaks first](https://stiwarilbj.github.io/BitLearn/#lesson/2149) · Outbound port. Classify a temporary outage. Model · Change ripple.
- [Two doors into one repair](https://stiwarilbj.github.io/BitLearn/#lesson/2150) · Inbound adapter. Send the same hour from both devices. Model · Mixed releases.
- [Which way does the arrow point](https://stiwarilbj.github.io/BitLearn/#lesson/2151) · Dependency inversion. Convert a pair quote to one wheel. Model · Change ripple.
- [The assembly bench](https://stiwarilbj.github.io/BitLearn/#lesson/2152) · Composition root. Capture mail in a local list. Model · Rehearsal budget.
- [A clock you can wind](https://stiwarilbj.github.io/BitLearn/#lesson/2153) · Time as an input. Cross the inclusive deadline. Model · Rehearsal budget.
- [An honest substitute](https://stiwarilbj.github.io/BitLearn/#lesson/2154) · Contract fidelity. Match the unique serial constraint. Model · Mixed releases.
- [Pure decisions, visible effects](https://stiwarilbj.github.io/BitLearn/#lesson/2155) · Functional core. Preview only overdue jobs. Model · Replay ledger.
- [Put it together · A supplier disappears](https://stiwarilbj.github.io/BitLearn/#lesson/2156) · Side-effect isolation. Suppress the shadow purchase. Model · Canary microscope.

[Interview · A second supplier by Friday](https://stiwarilbj.github.io/BitLearn/#labs/software-3) · Replace a bike shop’s parts vendor without taking orders twice. Workshops still need phone bookings, online bookings and warranty checks.

### 5. Drawing domain boundaries

**The seed exchange** · Bounded context. A boundary inside which a word, model and set of business rules have one agreed meaning.

- [Two meanings of a packet](https://stiwarilbj.github.io/BitLearn/#lesson/2157) · Context identity. Count products separately from envelopes. Model · Change ripple.
- [Listen for verbs](https://stiwarilbj.github.io/BitLearn/#lesson/2158) · Ubiquitous language. Apply the planting rule. Model · Break-even desk.
- [A wall of past events](https://stiwarilbj.github.io/BitLearn/#lesson/2159) · Event storming. Track the missing approval. Model · Replay ledger.
- [Map the upstream owner](https://stiwarilbj.github.io/BitLearn/#lesson/2160) · Context map. Read a renamed variety through an alias. Model · Mixed releases.
- [Quarantine a legacy code](https://stiwarilbj.github.io/BitLearn/#lesson/2161) · Translation layer. Treat an unknown code as uncertain. Model · Change ripple.
- [A tiny shared kernel](https://stiwarilbj.github.io/BitLearn/#lesson/2162) · Shared kernel. Expose only the stable names. Model · Rehearsal budget.
- [Where to spend the winter](https://stiwarilbj.github.io/BitLearn/#lesson/2163) · Core domain. Reserve time for the matching engine. Model · Break-even desk.
- [Put it together · The spring seed fair](https://stiwarilbj.github.io/BitLearn/#lesson/2164) · Federated search. Remove unconfirmed lots. Model · Burst and drain.

[Interview · Many growers, one search](https://stiwarilbj.github.io/BitLearn/#labs/software-4) · Unify search across independent seed exchanges for the spring fair. Growers refuse to replace their inventory systems or share private batch details.

### 6. Rules that survive a write

**The climbing gym** · Aggregate. A small group of objects whose rules a single entry point keeps true across a committed change.

- [Things with identity](https://stiwarilbj.github.io/BitLearn/#lesson/2165) · Entity identity. Distinguish two namesakes. Model · Change ripple.
- [A duration has no history](https://stiwarilbj.github.io/BitLearn/#lesson/2166) · Value object. Compare durations in one unit. Model · Mixed releases.
- [One doorway to a class](https://stiwarilbj.github.io/BitLearn/#lesson/2167) · Aggregate root. Reject enrollment at capacity. Model · Permission grid.
- [Shrink the collision area](https://stiwarilbj.github.io/BitLearn/#lesson/2168) · Contention boundary. Compare independent version keys. Model · Reserved capacity.
- [The last harness](https://stiwarilbj.github.io/BitLearn/#lesson/2169) · Optimistic concurrency. Notice a concurrent checkout. Model · Replay ledger.
- [Keep the reason for refusal](https://stiwarilbj.github.io/BitLearn/#lesson/2170) · Domain refusal. Check membership before capacity. Model · Rehearsal budget.
- [Save a complete change](https://stiwarilbj.github.io/BitLearn/#lesson/2171) · Unit of work. Discard both staged writes on failure. Model · Replay ledger.
- [Put it together · The waiting list moves](https://stiwarilbj.github.io/BitLearn/#lesson/2172) · Timed reservation. Respect the hold before public sale. Model · Burst and drain.

[Interview · The last climbing place](https://stiwarilbj.github.io/BitLearn/#labs/software-5) · Design a class waiting list that handles simultaneous cancellations, walk-ins and an invitation that can go missing. The oldest eligible climber gets ten minutes.

### 7. Contracts across releases

**The parcel locker** · Compatibility. The ability of two versions to keep working together for the documented operations and data they share.

- [Start with the caller](https://stiwarilbj.github.io/BitLearn/#lesson/2173) · Task-shaped API. Send only the fields a kiosk uses. Model · Critical path.
- [A new optional field](https://stiwarilbj.github.io/BitLearn/#lesson/2174) · Optional data. Preserve the missing measurement. Model · Mixed releases.
- [A new kind of failure](https://stiwarilbj.github.io/BitLearn/#lesson/2175) · Unknown states. Allow only an explicit ready status. Model · Rehearsal budget.
- [Put the unit in the name](https://stiwarilbj.github.io/BitLearn/#lesson/2176) · Semantic compatibility. Convert the original interval. Model · Canary microscope.
- [A page that moves](https://stiwarilbj.github.io/BitLearn/#lesson/2177) · Keyset paging. Resume after the last seen ID. Model · Burst and drain.
- [A repeated pickup request](https://stiwarilbj.github.io/BitLearn/#lesson/2178) · Idempotency. Give the retry its first operation ID. Model · Replay ledger.
- [Retire a public name](https://stiwarilbj.github.io/BitLearn/#lesson/2179) · Expand and contract. Retain both names during migration. Model · Mixed releases.
- [Put it together · The locker fleet upgrade](https://stiwarilbj.github.io/BitLearn/#lesson/2180) · Rolling compatibility. Count version pairs including rollback. Model · Mixed releases.

[Interview · A fleet stranded halfway](https://stiwarilbj.github.io/BitLearn/#labs/software-6) · Upgrade parcel lockers across a storm-prone region. A truck may reach a new locker with an old handheld and no chance to update until Monday.

### 8. Who owns the truth

**The campus library** · Projection. A view calculated from authoritative data and usually arranged for one particular kind of read.

- [One writer for a loan](https://stiwarilbj.github.io/BitLearn/#lesson/2181) · Source of truth. Prefer the recorded renewal. Model · Change ripple.
- [Queries shaped for a desk](https://stiwarilbj.github.io/BitLearn/#lesson/2182) · Materialized view. Compare work before and after projection. Model · Break-even desk.
- [Show my own renewal](https://stiwarilbj.github.io/BitLearn/#lesson/2183) · Read your writes. Catch the reader up to the token. Model · Burst and drain.
- [Cache the right question](https://stiwarilbj.github.io/BitLearn/#lesson/2184) · Cache scope. Separate results by audience. Model · Permission grid.
- [Rebuild a search shelf](https://stiwarilbj.github.io/BitLearn/#lesson/2185) · Index rebuild. Compare contents despite equal sizes. Model · Canary microscope.
- [A hold that crosses desks](https://stiwarilbj.github.io/BitLearn/#lesson/2186) · Compensation. Release a stranded reservation. Model · Replay ledger.
- [Find drift before patrons do](https://stiwarilbj.github.io/BitLearn/#lesson/2187) · Reconciliation. Locate rows missing from the view. Model · Rehearsal budget.
- [Put it together · The exam week rush](https://stiwarilbj.github.io/BitLearn/#lesson/2188) · Conditional checkout. Check the live owner before promising stock. Model · Critical path.

[Interview · The exam equipment desk](https://stiwarilbj.github.io/BitLearn/#labs/software-7) · Build a library search and checkout desk for the week before finals. Students need laptops, projectors and immediate confirmation of successful renewals.

### 9. Events and long work

**The neighborhood florist** · Outbox. Records of messages saved with a business change so a separate sender can deliver them after commit.

- [A fact or a request](https://stiwarilbj.github.io/BitLearn/#lesson/2189) · Commands and facts. Give the command one handler. Model · Change ripple.
- [Close the silent gap](https://stiwarilbj.github.io/BitLearn/#lesson/2190) · Transactional outbox. Save both records before a crash. Model · Replay ledger.
- [One bouquet per event](https://stiwarilbj.github.io/BitLearn/#lesson/2191) · Idempotent consumer. Ignore a repeated delivery key. Model · Replay ledger.
- [A late cancellation](https://stiwarilbj.github.io/BitLearn/#lesson/2192) · Event order. Retain the newest complete snapshot. Model · Burst and drain.
- [A conductor for the wedding](https://stiwarilbj.github.io/BitLearn/#lesson/2193) · Process manager. List the remaining obligations. Model · Change ripple.
- [Replay without redelivery](https://stiwarilbj.github.io/BitLearn/#lesson/2194) · Safe replay. Sum accepted prices during replay. Model · Canary microscope.
- [Park one broken message](https://stiwarilbj.github.io/BitLearn/#lesson/2195) · Failure quarantine. Cap retries for a bad record. Model · Reserved capacity.
- [Put it together · Mother’s Day delivery](https://stiwarilbj.github.io/BitLearn/#lesson/2196) · Recovery capacity. Drain outstanding work during recovery. Model · Burst and drain.

[Interview · Bouquets promised by noon](https://stiwarilbj.github.io/BitLearn/#labs/software-8) · Accept a morning rush of scheduled deliveries. Packing, transport and rentals are independent businesses. Finance also wants to replay last month’s orders.

### 10. Choosing an architectural style

**The community radio station** · Architectural style. A set of constraints on what kinds of parts a design uses and how those parts can connect.

- [A pipeline for recordings](https://stiwarilbj.github.io/BitLearn/#lesson/2197) · Pipes and filters. Move gain before the final clamp. Model · Critical path.
- [Find the slow filter](https://stiwarilbj.github.io/BitLearn/#lesson/2198) · Bottleneck rate. Lift the slowest stage. Model · Burst and drain.
- [A plug-in for every show](https://stiwarilbj.github.io/BitLearn/#lesson/2199) · Microkernel. Load only compatible plug-ins. Model · Mixed releases.
- [Who runs untrusted effects](https://stiwarilbj.github.io/BitLearn/#lesson/2200) · Failure isolation. Reserve a slot for the console. Model · Reserved capacity.
- [A shared blackboard](https://stiwarilbj.github.io/BitLearn/#lesson/2201) · Blackboard. Run the classifier once evidence arrives. Model · Replay ledger.
- [Client or server rendering](https://stiwarilbj.github.io/BitLearn/#lesson/2202) · Rendering boundary. Group edits before sending. Model · Break-even desk.
- [A stream or a batch](https://stiwarilbj.github.io/BitLearn/#lesson/2203) · Windowed processing. Close a shorter display window. Model · Burst and drain.
- [Put it together · The live festival](https://stiwarilbj.github.io/BitLearn/#lesson/2204) · Hybrid architecture. Keep the main feed independent. Model · Reserved capacity.

[Interview · Radio that stays on air](https://stiwarilbj.github.io/BitLearn/#labs/software-9) · Design an extensible radio studio for a three-day festival. Hosts supply effects, listeners expect live audio and the royalty office wants an exact daily record.

### 11. Where a process ends

**The city food market** · Deployment unit. The smallest package a team can install, replace or roll back on its own.

- [A split with a reason](https://stiwarilbj.github.io/BitLearn/#lesson/2205) · Service extraction. Count coordination days. Model · Break-even desk.
- [A local call grows teeth](https://stiwarilbj.github.io/BitLearn/#lesson/2206) · Remote call semantics. Fit the remote call into the remaining time. Model · Critical path.
- [A call for every apple](https://stiwarilbj.github.io/BitLearn/#lesson/2207) · Batch requests. Limit a trip to five items. Model · Burst and drain.
- [A front door for each client](https://stiwarilbj.github.io/BitLearn/#lesson/2208) · Backend for frontend. Trim the shopper payload. Model · Change ripple.
- [Separate boxes tied together](https://stiwarilbj.github.io/BitLearn/#lesson/2209) · Distributed monolith. Separate release requirements. Model · Mixed releases.
- [A background job with a name](https://stiwarilbj.github.io/BitLearn/#lesson/2210) · Job resource. Reuse an active export job. Model · Replay ledger.
- [A sidecar with a bill](https://stiwarilbj.github.io/BitLearn/#lesson/2211) · Sidecar overhead. Budget memory across all replicas. Model · Reserved capacity.
- [Put it together · The market doubles](https://stiwarilbj.github.io/BitLearn/#lesson/2212) · Regional configuration. Limit exposure to the new city. Model · Canary microscope.

[Interview · Two cities, one payment rule](https://stiwarilbj.github.io/BitLearn/#labs/software-10) · Open a second food market with local search ranking and shared checkout. Two operations teams can support exactly two independent release pipelines.

### 12. Design for a bad afternoon

**The print cooperative** · Bulkhead. A limit that reserves capacity for one workload so trouble in another cannot occupy every slot.

- [Measure the critical path](https://stiwarilbj.github.io/BitLearn/#lesson/2213) · Critical path. Overlap independent requests. Model · Critical path.
- [A deadline travels downstream](https://stiwarilbj.github.io/BitLearn/#lesson/2214) · Deadline propagation. Reserve time to reply. Model · Critical path.
- [Retries have a multiplier](https://stiwarilbj.github.io/BitLearn/#lesson/2215) · Retry amplification. Retry at just one layer. Model · Burst and drain.
- [Stop calling a broken printer](https://stiwarilbj.github.io/BitLearn/#lesson/2216) · Circuit breaker. Open after enough failed calls. Model · Reserved capacity.
- [Reserve the receipt lane](https://stiwarilbj.github.io/BitLearn/#lesson/2217) · Capacity isolation. Protect two workers. Model · Reserved capacity.
- [Push back at the entrance](https://stiwarilbj.github.io/BitLearn/#lesson/2218) · Backpressure. Bound the queue by bytes. Model · Burst and drain.
- [A cheaper preview](https://stiwarilbj.github.io/BitLearn/#lesson/2219) · Graceful degradation. Scale both preview dimensions. Model · Canary microscope.
- [Put it together · Graduation morning](https://stiwarilbj.github.io/BitLearn/#lesson/2220) · Drain time. Compute minutes to clear the backlog. Model · Burst and drain.

[Interview · Printing through a failure](https://stiwarilbj.github.io/BitLearn/#labs/software-11) · Keep graduation ticket printing alive while a yearbook job repeatedly fails. The print shop has one rendering pool and cannot buy capacity before the event.

### 13. Trust and tenancy

**The music school** · Tenant. A customer organization whose records, access rules and resource limits must stay distinct from those of other customers.

- [Which school owns this note](https://stiwarilbj.github.io/BitLearn/#lesson/2221) · Tenant scope. Scope local numbers to a school. Model · Permission grid.
- [Roles have a horizon](https://stiwarilbj.github.io/BitLearn/#lesson/2222) · Time-limited permission. Expire the workshop grant. Model · Permission grid.
- [Authorization belongs near the data](https://stiwarilbj.github.io/BitLearn/#lesson/2223) · Object authorization. Keep only assigned sections. Model · Rehearsal budget.
- [A queue forgets the school](https://stiwarilbj.github.io/BitLearn/#lesson/2224) · Background identity. Stop work without a school. Model · Replay ledger.
- [One school fills the room](https://stiwarilbj.github.io/BitLearn/#lesson/2225) · Fair sharing. Enforce a tenant ceiling. Model · Reserved capacity.
- [Record a decision safely](https://stiwarilbj.github.io/BitLearn/#lesson/2226) · Audit trail. Exclude the private note from audit. Model · Permission grid.
- [A school leaves](https://stiwarilbj.github.io/BitLearn/#lesson/2227) · Data lifecycle. List outstanding copies. Model · Change ripple.
- [Put it together · A shared recital](https://stiwarilbj.github.io/BitLearn/#lesson/2228) · Controlled sharing. Publish only concert fields. Model · Permission grid.

[Interview · Three schools in one concert](https://stiwarilbj.github.io/BitLearn/#labs/software-12) · Design a shared recital schedule without combining private records across music schools. Tutors rotate, jobs run overnight and a school may withdraw before the concert.

### 14. Make the design observable

**The repair depot** · Fitness function. A repeatable check that tells a team whether a design still meets a particular architectural goal.

- [A rule that runs every day](https://stiwarilbj.github.io/BitLearn/#lesson/2229) · Architecture checks. Catch an extra import. Model · Change ripple.
- [Check the boundary twice](https://stiwarilbj.github.io/BitLearn/#lesson/2230) · Consumer contracts. Return an empty collection consistently. Model · Mixed releases.
- [A trace across a queue](https://stiwarilbj.github.io/BitLearn/#lesson/2231) · Queue tracing. Include waiting in the elapsed time. Model · Burst and drain.
- [A chart with too many lines](https://stiwarilbj.github.io/BitLearn/#lesson/2232) · Metric cardinality. Bound the number of metric combinations. Model · Break-even desk.
- [A useful error budget](https://stiwarilbj.github.io/BitLearn/#lesson/2233) · Error budget. Count the missing timeout failures. Model · Canary microscope.
- [Rehearse a partial outage](https://stiwarilbj.github.io/BitLearn/#lesson/2234) · Fault rehearsal. Release timed-out workers. Model · Reserved capacity.
- [Put it together · A review backed by evidence](https://stiwarilbj.github.io/BitLearn/#lesson/2235) · Evidence coverage. Detect an uncovered journey. Model · Rehearsal budget.

[Interview · Green checks, angry customers](https://stiwarilbj.github.io/BitLearn/#labs/software-13) · Review a depot booking launch. The dashboard is green but customers report late confirmations. The old provider is available for one more week.

### 15. Replace a living system

**The overnight train** · Migration seam. A place where traffic or behavior can be redirected while the rest of the application keeps working.

- [Draw a line around the old station](https://stiwarilbj.github.io/BitLearn/#lesson/2236) · Strangler migration. Route one operation to the new system. Model · Change ripple.
- [A branch without a long merge](https://stiwarilbj.github.io/BitLearn/#lesson/2237) · Branch by abstraction. Choose the new calculation. Model · Mixed releases.
- [Watch without selling twice](https://stiwarilbj.github.io/BitLearn/#lesson/2238) · Shadow execution. Ignore ordering in equivalent allocations. Model · Canary microscope.
- [Fill history in small bites](https://stiwarilbj.github.io/BitLearn/#lesson/2239) · Incremental backfill. Skip rows already migrated. Model · Burst and drain.
- [One authority during cutover](https://stiwarilbj.github.io/BitLearn/#lesson/2240) · Write authority. Reject a stale writer generation. Model · Replay ledger.
- [Rollback meets new data](https://stiwarilbj.github.io/BitLearn/#lesson/2241) · Recoverable releases. Check old-reader coverage. Model · Mixed releases.
- [Put it together · The last night train](https://stiwarilbj.github.io/BitLearn/#lesson/2242) · Decommissioning. Cover an infrequent exporter. Model · Rehearsal budget.

[Interview · The final legacy departure](https://stiwarilbj.github.io/BitLearn/#labs/software-14) · Replace a railway reservation application while honoring tickets sold a year ahead. Sales run around the clock and quarterly exporters still read the old format.

### 16. Architecture across teams

**The local newspaper** · Team topology. How ownership and communication between teams shape the design they can maintain.

- [Read the communication diagram](https://stiwarilbj.github.io/BitLearn/#lesson/2243) · Conway’s law. Count actual changes of owner. Model · Change ripple.
- [A team owns a reader journey](https://stiwarilbj.github.io/BitLearn/#lesson/2244) · End-to-end ownership. Count obligations after consolidation. Model · Reserved capacity.
- [A platform with customers](https://stiwarilbj.github.io/BitLearn/#lesson/2245) · Platform as product. Count hours returned to editors. Model · Break-even desk.
- [Choose a temporary collaboration](https://stiwarilbj.github.io/BitLearn/#lesson/2246) · Team interaction. Reduce recurring specialist reviews. Model · Burst and drain.
- [A lightweight proposal](https://stiwarilbj.github.io/BitLearn/#lesson/2247) · Proposal review. Allow parallel reviews. Model · Critical path.
- [Make technical debt measurable](https://stiwarilbj.github.io/BitLearn/#lesson/2248) · Debt interest. Compare recurring effort with repayment. Model · Break-even desk.
- [Put it together · Election night ownership](https://stiwarilbj.github.io/BitLearn/#lesson/2249) · Operational ownership. Find unconfirmed channels. Model · Replay ledger.

[Interview · Corrections under deadline](https://stiwarilbj.github.io/BitLearn/#labs/software-15) · Reorganize a newsroom where election corrections take thirty minutes to cross four teams. Keep editorial sign-off and independent recovery for web, app and archive.

### 17. Defend the whole design

**The island ferry network** · Architecture review. A structured examination of how a design responds to specific changes, failures and competing stakeholder needs.

- [The brief changes at the dock](https://stiwarilbj.github.io/BitLearn/#lesson/2250) · Resource constraints. Respect both capacity dimensions. Model · Rehearsal budget.
- [Show three views of a crossing](https://stiwarilbj.github.io/BitLearn/#lesson/2251) · Architecture views. Count deployed copies separately. Model · Change ripple.
- [An offline sales allowance](https://stiwarilbj.github.io/BitLearn/#lesson/2252) · Escrow allocation. Reserve a separate island allowance. Model · Reserved capacity.
- [A new operator joins](https://stiwarilbj.github.io/BitLearn/#lesson/2253) · Partner boundary. Convert feet before comparing lengths. Model · Mixed releases.
- [The second-order failure](https://stiwarilbj.github.io/BitLearn/#lesson/2254) · Demand feedback. Spread the notification wave. Model · Burst and drain.
- [Choose what to prove](https://stiwarilbj.github.io/BitLearn/#lesson/2255) · Risk-based review. Compare the two rehearsal priorities. Model · Rehearsal budget.
- [Put it together · A launch with a way back](https://stiwarilbj.github.io/BitLearn/#lesson/2256) · Release criteria. Reject a rollout with a fare mismatch. Model · Canary microscope.

[Interview · Island routes at dawn](https://stiwarilbj.github.io/BitLearn/#labs/software-16) · Defend a phased launch for an island network. Bicycle spaces are scarce, partner vehicles use different units and a disconnected office must keep selling.

## Two distributed systems courses

[Distributed Systems](https://stiwarilbj.github.io/BitLearn/#distributed-systems) follows a request through a failure. [Distributed Systems Architecture and Design](https://stiwarilbj.github.io/BitLearn/#distributed-systems-architecture-and-design) follows a system from its first diagram to a live migration. Each course has 14 units, 111 lessons and one optional interview per unit. Jump to the [foundations index](#distributed-systems-lesson-index) or the [architecture index](#architecture-lesson-index).

| Course | Illustrated explanations | Mixed pages | Hands-on pages | Total pages | Editable programs |
| --- | --- | --- | --- | --- | --- |
| Distributed Systems | 325 (42.2%) | 224 (29.1%) | 222 (28.8%) | 771 | 252 |
| Distributed Systems Architecture and Design | 334 (43.0%) | 221 (28.4%) | 222 (28.6%) | 777 | 161 |

Each page counts once. The program column counts editors within those pages. Each lesson has two hands-on pages and at least one editable program. You can continue without solving an exercise. There are no graded questions.

### Three experiments to pair across courses

| Start with an observation | Apply it to a design | Keep this note |
| --- | --- | --- |
| [Lose a reply after the deposit](https://stiwarilbj.github.io/BitLearn/#lesson/89) | [Try to replay a batch](https://stiwarilbj.github.io/BitLearn/#lesson/160) and [finish an interrupted workflow](https://stiwarilbj.github.io/BitLearn/#lesson/2101) | Write down which event proves the effect happened. Keep the same operation ID when retrying it. |
| [Count the coins in transit](https://stiwarilbj.github.io/BitLearn/#lesson/2004) | [Deliver a flash within a minute](https://stiwarilbj.github.io/BitLearn/#lesson/2077) | A number from each machine may describe a different instant. Track the work that is still between them. |
| [Survive a split](https://stiwarilbj.github.io/BitLearn/#lesson/136) | [Give five mountains one catalog](https://stiwarilbj.github.io/BitLearn/#lesson/2085) | Mark which replicas can authorize a write. Check whether both sides of a split could claim the same name. |

### Rehearse a 45-minute interview

Use the brief before looking at the worked design. In minutes 0–5 agree on what must never go wrong. In minutes 5–10 move one estimate and explain which limit changes. In minutes 10–25 draw the request path, including the first durable write. In minutes 25–35 introduce a failure and trace one request through it. Spend the last ten minutes defending the trade-off and testing the design in the simulator.

For a second attempt, change one assumption. In [Five buildings and one fire](https://stiwarilbj.github.io/BitLearn/#labs/systems-5), separate loss of a building from loss of a link. In [A million suitcases a day](https://stiwarilbj.github.io/BitLearn/#labs/blueprint-0), distinguish the time of a scan from the time a delayed scan reaches the system. Say which observation would change your answer.

### Distributed Systems lesson index

The original lesson numbers are permanent. Units 11 and 12 come after lesson 168, followed by lesson 169. If you finished the original course, [resume at lesson 1999](https://stiwarilbj.github.io/BitLearn/#lesson/1999).

#### 1. Partial Failure

- [89 · A Missing Reply](https://stiwarilbj.github.io/BitLearn/#lesson/89)
- [90 · One Broken Link](https://stiwarilbj.github.io/BitLearn/#lesson/90)
- [91 · The Timeout Budget](https://stiwarilbj.github.io/BitLearn/#lesson/91)
- [92 · When a Retry Hurts](https://stiwarilbj.github.io/BitLearn/#lesson/92)
- [93 · Same Request, Same Effect](https://stiwarilbj.github.io/BitLearn/#lesson/93)
- [94 · One ID per Intention](https://stiwarilbj.github.io/BitLearn/#lesson/94)
- [95 · Back Off and Spread Out](https://stiwarilbj.github.io/BitLearn/#lesson/95)
- [96 · Put it together · One Ticket](https://stiwarilbj.github.io/BitLearn/#lesson/96)

Interview practice · [Did the door open?](https://stiwarilbj.github.io/BitLearn/#labs/systems-0)

#### 2. Time and Causality

- [97 · Two Clocks Disagree](https://stiwarilbj.github.io/BitLearn/#lesson/97)
- [98 · Follow the Message](https://stiwarilbj.github.io/BitLearn/#lesson/98)
- [99 · Independent Events](https://stiwarilbj.github.io/BitLearn/#lesson/99)
- [100 · Lamport Clocks](https://stiwarilbj.github.io/BitLearn/#lesson/100)
- [101 · A Number Is Not a Cause](https://stiwarilbj.github.io/BitLearn/#lesson/101)
- [102 · Vector Clocks](https://stiwarilbj.github.io/BitLearn/#lesson/102)
- [103 · Crossing Vectors](https://stiwarilbj.github.io/BitLearn/#lesson/103)
- [104 · Put it together · The Late Reply](https://stiwarilbj.github.io/BitLearn/#lesson/104)

Interview practice · [It was over before it began](https://stiwarilbj.github.io/BitLearn/#labs/systems-1)

#### 3. Replication and Stale Reads

- [105 · One Write, Three Copies](https://stiwarilbj.github.io/BitLearn/#lesson/105)
- [106 · Received versus Applied](https://stiwarilbj.github.io/BitLearn/#lesson/106)
- [107 · Which Value Comes Back?](https://stiwarilbj.github.io/BitLearn/#lesson/107)
- [108 · I Just Saved That](https://stiwarilbj.github.io/BitLearn/#lesson/108)
- [109 · Remember the Minimum](https://stiwarilbj.github.io/BitLearn/#lesson/109)
- [110 · Read Twice, Go Backward](https://stiwarilbj.github.io/BitLearn/#lesson/110)
- [111 · When the Leader Vanishes](https://stiwarilbj.github.io/BitLearn/#lesson/111)
- [112 · Put it together · Keep the Promise](https://stiwarilbj.github.io/BitLearn/#lesson/112)

Interview practice · [I changed it, and it’s back](https://stiwarilbj.github.io/BitLearn/#labs/systems-2)

#### 4. Consistency Models

- [113 · Reading a History](https://stiwarilbj.github.io/BitLearn/#lesson/113)
- [114 · One Instant per Operation](https://stiwarilbj.github.io/BitLearn/#lesson/114)
- [115 · Overlapping Reads and Writes](https://stiwarilbj.github.io/BitLearn/#lesson/115)
- [116 · Sequential Consistency](https://stiwarilbj.github.io/BitLearn/#lesson/116)
- [117 · Causes before Effects](https://stiwarilbj.github.io/BitLearn/#lesson/117)
- [118 · Eventual Convergence](https://stiwarilbj.github.io/BitLearn/#lesson/118)
- [119 · Bounding Staleness](https://stiwarilbj.github.io/BitLearn/#lesson/119)
- [120 · Put it together · Two Witnesses](https://stiwarilbj.github.io/BitLearn/#lesson/120)

Interview practice · [One goal, three scoreboards](https://stiwarilbj.github.io/BitLearn/#labs/systems-3)

#### 5. Partitioning Data

- [121 · Divide by Range](https://stiwarilbj.github.io/BitLearn/#lesson/121)
- [122 · Hash to a Bucket](https://stiwarilbj.github.io/BitLearn/#lesson/122)
- [123 · A Single Hot Key](https://stiwarilbj.github.io/BitLearn/#lesson/123)
- [124 · Choose a Shard Key](https://stiwarilbj.github.io/BitLearn/#lesson/124)
- [125 · Moving the Boundary](https://stiwarilbj.github.io/BitLearn/#lesson/125)
- [126 · Consistent Hashing](https://stiwarilbj.github.io/BitLearn/#lesson/126)
- [127 · Virtual Nodes](https://stiwarilbj.github.io/BitLearn/#lesson/127)
- [128 · Put it together · A Live Migration](https://stiwarilbj.github.io/BitLearn/#lesson/128)

Interview practice · [The customer who’s bigger than all the others](https://stiwarilbj.github.io/BitLearn/#labs/systems-4)

#### 6. Quorums and Partitions

- [129 · How Many Replies?](https://stiwarilbj.github.io/BitLearn/#lesson/129)
- [130 · Force an Overlap](https://stiwarilbj.github.io/BitLearn/#lesson/130)
- [131 · Which Copy Wins?](https://stiwarilbj.github.io/BitLearn/#lesson/131)
- [132 · Split the Cluster](https://stiwarilbj.github.io/BitLearn/#lesson/132)
- [133 · CAP during a Partition](https://stiwarilbj.github.io/BitLearn/#lesson/133)
- [134 · Sloppy Quorums](https://stiwarilbj.github.io/BitLearn/#lesson/134)
- [135 · Overlap Has Limits](https://stiwarilbj.github.io/BitLearn/#lesson/135)
- [136 · Put it together · Survive Two](https://stiwarilbj.github.io/BitLearn/#lesson/136)

Interview practice · [Five buildings and one fire](https://stiwarilbj.github.io/BitLearn/#labs/systems-5)

#### 7. Consensus with Raft

- [137 · A New Term](https://stiwarilbj.github.io/BitLearn/#lesson/137)
- [138 · One Vote per Term](https://stiwarilbj.github.io/BitLearn/#lesson/138)
- [139 · Who Can Lead?](https://stiwarilbj.github.io/BitLearn/#lesson/139)
- [140 · A Split Vote](https://stiwarilbj.github.io/BitLearn/#lesson/140)
- [141 · Matching a Log Prefix](https://stiwarilbj.github.io/BitLearn/#lesson/141)
- [142 · Commit the Current Term](https://stiwarilbj.github.io/BitLearn/#lesson/142)
- [143 · An Older Entry](https://stiwarilbj.github.io/BitLearn/#lesson/143)
- [144 · Put it together · The Isolated Leader](https://stiwarilbj.github.io/BitLearn/#lesson/144)

Interview practice · [A new boss every evening](https://stiwarilbj.github.io/BitLearn/#labs/systems-6)

#### 8. Distributed Transactions

- [145 · All or Nothing](https://stiwarilbj.github.io/BitLearn/#lesson/145)
- [146 · The Prepare Promise](https://stiwarilbj.github.io/BitLearn/#lesson/146)
- [147 · One Veto](https://stiwarilbj.github.io/BitLearn/#lesson/147)
- [148 · The Decision Record](https://stiwarilbj.github.io/BitLearn/#lesson/148)
- [149 · A Coordinator Disappears](https://stiwarilbj.github.io/BitLearn/#lesson/149)
- [150 · Recovery after Restart](https://stiwarilbj.github.io/BitLearn/#lesson/150)
- [151 · Undo with a Saga](https://stiwarilbj.github.io/BitLearn/#lesson/151)
- [152 · Put it together · The Last Seat](https://stiwarilbj.github.io/BitLearn/#lesson/152)

Interview practice · [A wedding in one click](https://stiwarilbj.github.io/BitLearn/#labs/systems-7)

#### 9. Messaging and Streams

- [153 · At Most Once](https://stiwarilbj.github.io/BitLearn/#lesson/153)
- [154 · At Least Once](https://stiwarilbj.github.io/BitLearn/#lesson/154)
- [155 · One Effect per Event](https://stiwarilbj.github.io/BitLearn/#lesson/155)
- [156 · Order within a Partition](https://stiwarilbj.github.io/BitLearn/#lesson/156)
- [157 · Save the Next Offset](https://stiwarilbj.github.io/BitLearn/#lesson/157)
- [158 · The Restart Window](https://stiwarilbj.github.io/BitLearn/#lesson/158)
- [159 · Slow Consumers](https://stiwarilbj.github.io/BitLearn/#lesson/159)
- [160 · Put it together · Replay the Batch](https://stiwarilbj.github.io/BitLearn/#lesson/160)

Interview practice · [The same email eleven times](https://stiwarilbj.github.io/BitLearn/#labs/systems-8)

#### 10. Concurrent Updates

- [161 · The Lost Update](https://stiwarilbj.github.io/BitLearn/#lesson/161)
- [162 · Check the Version](https://stiwarilbj.github.io/BitLearn/#lesson/162)
- [163 · Version Vectors in Conflict](https://stiwarilbj.github.io/BitLearn/#lesson/163)
- [164 · Last Writer Wins](https://stiwarilbj.github.io/BitLearn/#lesson/164)
- [165 · A Grow-Only Set](https://stiwarilbj.github.io/BitLearn/#lesson/165)
- [166 · A Counter That Merges](https://stiwarilbj.github.io/BitLearn/#lesson/166)
- [167 · Observed Removes](https://stiwarilbj.github.io/BitLearn/#lesson/167)
- [168 · Put it together · Last Item in Stock](https://stiwarilbj.github.io/BitLearn/#lesson/168)

Interview practice · [A packing list for thirty scouts](https://stiwarilbj.github.io/BitLearn/#labs/systems-9)

#### 11. Nobody in Charge

- [1999 · A Rumor Gets Around](https://stiwarilbj.github.io/BitLearn/#lesson/1999)
- [2000 · Are You Still There?](https://stiwarilbj.github.io/BitLearn/#lesson/2000)
- [2001 · Not Dead, Just Slow](https://stiwarilbj.github.io/BitLearn/#lesson/2001)
- [2002 · Find the One That Differs](https://stiwarilbj.github.io/BitLearn/#lesson/2002)
- [2003 · Ask the Neighbor’s Neighbor](https://stiwarilbj.github.io/BitLearn/#lesson/2003)
- [2004 · A Photo While Everyone Moves](https://stiwarilbj.github.io/BitLearn/#lesson/2004)
- [2005 · Count Without a Center](https://stiwarilbj.github.io/BitLearn/#lesson/2005)
- [2006 · Put it together · Sensors in a Forest](https://stiwarilbj.github.io/BitLearn/#lesson/2006)

Interview practice · [Five thousand servers, and who’s still there?](https://stiwarilbj.github.io/BitLearn/#labs/systems-10)

#### 12. Limits, Liars and Proofs

- [2007 · Two Generals](https://stiwarilbj.github.io/BitLearn/#lesson/2007)
- [2008 · No Clock, No Promise](https://stiwarilbj.github.io/BitLearn/#lesson/2008)
- [2009 · Promise First, Then Propose](https://stiwarilbj.github.io/BitLearn/#lesson/2009)
- [2010 · One of Us Is Lying](https://stiwarilbj.github.io/BitLearn/#lesson/2010)
- [2011 · Three Rounds Against a Traitor](https://stiwarilbj.github.io/BitLearn/#lesson/2011)
- [2012 · A Chain That’s Hard to Rewrite](https://stiwarilbj.github.io/BitLearn/#lesson/2012)
- [2013 · Put it together · Four Banks, One Ledger](https://stiwarilbj.github.io/BitLearn/#lesson/2013)

Interview practice · [Eight countries and one lake of fish](https://stiwarilbj.github.io/BitLearn/#labs/systems-11)

#### 13. Operating a Distributed Service

- [169 · The Long Tail](https://stiwarilbj.github.io/BitLearn/#lesson/169)
- [170 · Fan-Out Latency](https://stiwarilbj.github.io/BitLearn/#lesson/170)
- [171 · Queue at Capacity](https://stiwarilbj.github.io/BitLearn/#lesson/171)
- [172 · Retries Multiply](https://stiwarilbj.github.io/BitLearn/#lesson/172)
- [173 · Spread the Retry Wave](https://stiwarilbj.github.io/BitLearn/#lesson/173)
- [174 · Protect the Core](https://stiwarilbj.github.io/BitLearn/#lesson/174)
- [175 · Trace the Bottleneck](https://stiwarilbj.github.io/BitLearn/#lesson/175)
- [176 · Put it together · Recovery Spiral](https://stiwarilbj.github.io/BitLearn/#lesson/176)

Interview practice · [Slow, but only on Mondays at nine](https://stiwarilbj.github.io/BitLearn/#labs/systems-12)

#### 14. Designing a Whole System

- [177 · Design · Define the Promise](https://stiwarilbj.github.io/BitLearn/#lesson/177)
- [178 · Design · Own the Seat](https://stiwarilbj.github.io/BitLearn/#lesson/178)
- [179 · Design · The Missing Receipt](https://stiwarilbj.github.io/BitLearn/#lesson/179)
- [180 · Design · Cross a Region](https://stiwarilbj.github.io/BitLearn/#lesson/180)
- [181 · Design · Split the Shard](https://stiwarilbj.github.io/BitLearn/#lesson/181)
- [182 · Design · Publish the Sale](https://stiwarilbj.github.io/BitLearn/#lesson/182)
- [183 · Design · Rejoin Safely](https://stiwarilbj.github.io/BitLearn/#lesson/183)
- [184 · Put it together · Opening Night](https://stiwarilbj.github.io/BitLearn/#lesson/184)

Interview practice · [A wallet for nine million people](https://stiwarilbj.github.io/BitLearn/#labs/systems-13)

### Architecture lesson index

Part 27 follows Night Watch from the first capacity estimate to the first night in service. Keep the same design sketch nearby as you work through each unit. Label each arrow with what it carries, how it can fail and what a retry costs.

#### 1. Before the First Box

- [2014 · Five mountains, one sky](https://stiwarilbj.github.io/BitLearn/#lesson/2014)
- [2015 · What must never happen](https://stiwarilbj.github.io/BitLearn/#lesson/2015)
- [2016 · Numbers on a napkin](https://stiwarilbj.github.io/BitLearn/#lesson/2016)
- [2017 · Something is broken right now](https://stiwarilbj.github.io/BitLearn/#lesson/2017)
- [2018 · How far is it?](https://stiwarilbj.github.io/BitLearn/#lesson/2018)
- [2019 · Talk less](https://stiwarilbj.github.io/BitLearn/#lesson/2019)
- [2020 · Write down why](https://stiwarilbj.github.io/BitLearn/#lesson/2020)
- [2021 · Put it together · A plan for the first night](https://stiwarilbj.github.io/BitLearn/#lesson/2021)

Interview practice · [A million suitcases a day](https://stiwarilbj.github.io/BitLearn/#labs/blueprint-0)

#### 2. Shapes of a System

- [2022 · Who remembers?](https://stiwarilbj.github.io/BitLearn/#lesson/2022)
- [2023 · One boss, many, or none](https://stiwarilbj.github.io/BitLearn/#lesson/2023)
- [2024 · Share a disk, or share nothing](https://stiwarilbj.github.io/BitLearn/#lesson/2024)
- [2025 · The brain and the hands](https://stiwarilbj.github.io/BitLearn/#lesson/2025)
- [2026 · Many small copies](https://stiwarilbj.github.io/BitLearn/#lesson/2026)
- [2027 · Ask, tell, or leave a note](https://stiwarilbj.github.io/BitLearn/#lesson/2027)
- [2028 · Who holds up whom?](https://stiwarilbj.github.io/BitLearn/#lesson/2028)
- [2029 · Put it together · Three sketches on a wall](https://stiwarilbj.github.io/BitLearn/#lesson/2029)

Interview practice · [Nine hundred toll gates](https://stiwarilbj.github.io/BitLearn/#labs/blueprint-1)

#### 3. A Store for Small Things

- [2030 · A key, a value, and a promise](https://stiwarilbj.github.io/BitLearn/#lesson/2030)
- [2031 · Never look back](https://stiwarilbj.github.io/BitLearn/#lesson/2031)
- [2032 · Sorted, sealed and stacked](https://stiwarilbj.github.io/BitLearn/#lesson/2032)
- [2033 · Probably not in here](https://stiwarilbj.github.io/BitLearn/#lesson/2033)
- [2034 · Tidy up at night](https://stiwarilbj.github.io/BitLearn/#lesson/2034)
- [2035 · Who holds which star?](https://stiwarilbj.github.io/BitLearn/#lesson/2035)
- [2036 · Three copies, two answers](https://stiwarilbj.github.io/BitLearn/#lesson/2036)
- [2037 · Put it together · A store of your own](https://stiwarilbj.github.io/BitLearn/#lesson/2037)

Interview practice · [Sixty million half-full carts](https://stiwarilbj.github.io/BitLearn/#labs/blueprint-2)

#### 4. A Log for Everything

- [2038 · Only ever add at the end](https://stiwarilbj.github.io/BitLearn/#lesson/2038)
- [2039 · Files that close](https://stiwarilbj.github.io/BitLearn/#lesson/2039)
- [2040 · Lanes for the crowd](https://stiwarilbj.github.io/BitLearn/#lesson/2040)
- [2041 · Who’s really up to date?](https://stiwarilbj.github.io/BitLearn/#lesson/2041)
- [2042 · The leader goes, the log stays](https://stiwarilbj.github.io/BitLearn/#lesson/2042)
- [2043 · Readers in a team](https://stiwarilbj.github.io/BitLearn/#lesson/2043)
- [2044 · Keep only the newest](https://stiwarilbj.github.io/BitLearn/#lesson/2044)
- [2045 · Put it together · Ten million flashes a night](https://stiwarilbj.github.io/BitLearn/#lesson/2045)

Interview practice · [Forty scripts between twelve systems](https://stiwarilbj.github.io/BitLearn/#labs/blueprint-3)

#### 5. Somebody Has to Decide

- [2046 · Two telescopes, one star](https://stiwarilbj.github.io/BitLearn/#lesson/2046)
- [2047 · A small tree of truths](https://stiwarilbj.github.io/BitLearn/#lesson/2047)
- [2048 · A lock with an end](https://stiwarilbj.github.io/BitLearn/#lesson/2048)
- [2049 · The guard who fell asleep](https://stiwarilbj.github.io/BitLearn/#lesson/2049)
- [2050 · Tell me when it changes](https://stiwarilbj.github.io/BitLearn/#lesson/2050)
- [2051 · Stand in line](https://stiwarilbj.github.io/BitLearn/#lesson/2051)
- [2052 · What doesn’t belong in there](https://stiwarilbj.github.io/BitLearn/#lesson/2052)
- [2053 · Put it together · Who points the telescope?](https://stiwarilbj.github.io/BitLearn/#lesson/2053)

Interview practice · [Who prints the paychecks?](https://stiwarilbj.github.io/BitLearn/#labs/blueprint-4)

#### 6. Room for Big Pictures

- [2054 · Cut it into chunks](https://stiwarilbj.github.io/BitLearn/#lesson/2054)
- [2055 · One who knows where](https://stiwarilbj.github.io/BitLearn/#lesson/2055)
- [2056 · Where do the copies go?](https://stiwarilbj.github.io/BitLearn/#lesson/2056)
- [2057 · Any six of nine](https://stiwarilbj.github.io/BitLearn/#lesson/2057)
- [2058 · Always repairing](https://stiwarilbj.github.io/BitLearn/#lesson/2058)
- [2059 · Small things, big boxes](https://stiwarilbj.github.io/BitLearn/#lesson/2059)
- [2060 · Written once, never changed](https://stiwarilbj.github.io/BitLearn/#lesson/2060)
- [2061 · Put it together · Twenty terabytes before breakfast](https://stiwarilbj.github.io/BitLearn/#lesson/2061)

Interview practice · [The first steps of nine million children](https://stiwarilbj.github.io/BitLearn/#labs/blueprint-5)

#### 7. Work for a Thousand Machines

- [2062 · Bring the work to the data](https://stiwarilbj.github.io/BitLearn/#lesson/2062)
- [2063 · Map, shuffle, reduce](https://stiwarilbj.github.io/BitLearn/#lesson/2063)
- [2064 · Waiting for the last one](https://stiwarilbj.github.io/BitLearn/#lesson/2064)
- [2065 · Do it again, get the same](https://stiwarilbj.github.io/BitLearn/#lesson/2065)
- [2066 · One very heavy key](https://stiwarilbj.github.io/BitLearn/#lesson/2066)
- [2067 · A plan, not a list](https://stiwarilbj.github.io/BitLearn/#lesson/2067)
- [2068 · Who gets which machine?](https://stiwarilbj.github.io/BitLearn/#lesson/2068)
- [2069 · Put it together · The whole sky by Monday](https://stiwarilbj.github.io/BitLearn/#lesson/2069)

Interview practice · [The playlist on Monday morning](https://stiwarilbj.github.io/BitLearn/#labs/blueprint-6)

#### 8. Answers While It Happens

- [2070 · Two clocks on every flash](https://stiwarilbj.github.io/BitLearn/#lesson/2070)
- [2071 · Count what, until when?](https://stiwarilbj.github.io/BitLearn/#lesson/2071)
- [2072 · Is anybody still coming?](https://stiwarilbj.github.io/BitLearn/#lesson/2072)
- [2073 · A memory that survives](https://stiwarilbj.github.io/BitLearn/#lesson/2073)
- [2074 · Once, as seen from outside](https://stiwarilbj.github.io/BitLearn/#lesson/2074)
- [2075 · Too fast for the last one](https://stiwarilbj.github.io/BitLearn/#lesson/2075)
- [2076 · Two rivers meet](https://stiwarilbj.github.io/BitLearn/#lesson/2076)
- [2077 · Put it together · A flash in sixty seconds](https://stiwarilbj.github.io/BitLearn/#lesson/2077)

Interview practice · [Four hundred dollars in Lagos](https://stiwarilbj.github.io/BitLearn/#labs/blueprint-7)

#### 9. One Database, Five Mountains

- [2078 · A thousand small kingdoms](https://stiwarilbj.github.io/BitLearn/#lesson/2078)
- [2079 · Where does the leader live?](https://stiwarilbj.github.io/BitLearn/#lesson/2079)
- [2080 · A clock that admits it](https://stiwarilbj.github.io/BitLearn/#lesson/2080)
- [2081 · Clocks without atoms](https://stiwarilbj.github.io/BitLearn/#lesson/2081)
- [2082 · Read the past](https://stiwarilbj.github.io/BitLearn/#lesson/2082)
- [2083 · A change in two kingdoms](https://stiwarilbj.github.io/BitLearn/#lesson/2083)
- [2084 · What are you waiting for?](https://stiwarilbj.github.io/BitLearn/#lesson/2084)
- [2085 · Put it together · One catalog for five mountains](https://stiwarilbj.github.io/BitLearn/#lesson/2085)

Interview practice · [There can only be one “luna”](https://stiwarilbj.github.io/BitLearn/#labs/blueprint-8)

#### 10. Close to the Reader

- [2086 · The same data, turned around](https://stiwarilbj.github.io/BitLearn/#lesson/2086)
- [2087 · Where does the index live?](https://stiwarilbj.github.io/BitLearn/#lesson/2087)
- [2088 · Ask everyone, keep the best](https://stiwarilbj.github.io/BitLearn/#lesson/2088)
- [2089 · The copy that lied](https://stiwarilbj.github.io/BitLearn/#lesson/2089)
- [2090 · Now or when somebody asks?](https://stiwarilbj.github.io/BitLearn/#lesson/2090)
- [2091 · Closer than the data center](https://stiwarilbj.github.io/BitLearn/#lesson/2091)
- [2092 · Throw it away, build it again](https://stiwarilbj.github.io/BitLearn/#lesson/2092)
- [2093 · Put it together · A sky map for a million visitors](https://stiwarilbj.github.io/BitLearn/#lesson/2093)

Interview practice · [Eighty million fans and one goal](https://stiwarilbj.github.io/BitLearn/#labs/blueprint-9)

#### 11. Long Errands

- [2094 · A job that takes three weeks](https://stiwarilbj.github.io/BitLearn/#lesson/2094)
- [2095 · Write down every step](https://stiwarilbj.github.io/BitLearn/#lesson/2095)
- [2096 · Wake me in nine days](https://stiwarilbj.github.io/BitLearn/#lesson/2096)
- [2097 · When step four says no](https://stiwarilbj.github.io/BitLearn/#lesson/2097)
- [2098 · Waiting for a person](https://stiwarilbj.github.io/BitLearn/#lesson/2098)
- [2099 · Change the recipe midway](https://stiwarilbj.github.io/BitLearn/#lesson/2099)
- [2100 · Ten thousand at once](https://stiwarilbj.github.io/BitLearn/#lesson/2100)
- [2101 · Put it together · From a flash to a spectrum](https://stiwarilbj.github.io/BitLearn/#lesson/2101)

Interview practice · [A house in sixty-one steps](https://stiwarilbj.github.io/BitLearn/#labs/blueprint-10)

#### 12. Often Offline

- [2102 · The mountain without a line](https://stiwarilbj.github.io/BitLearn/#lesson/2102)
- [2103 · What did I miss?](https://stiwarilbj.github.io/BitLearn/#lesson/2103)
- [2104 · Three hours of satellite](https://stiwarilbj.github.io/BitLearn/#lesson/2104)
- [2105 · Two notes about one night](https://stiwarilbj.github.io/BitLearn/#lesson/2105)
- [2106 · Typing together](https://stiwarilbj.github.io/BitLearn/#lesson/2106)
- [2107 · Numbers for the road](https://stiwarilbj.github.io/BitLearn/#lesson/2107)
- [2108 · Trust, but check at home](https://stiwarilbj.github.io/BitLearn/#lesson/2108)
- [2109 · Put it together · The snowed-in station](https://stiwarilbj.github.io/BitLearn/#lesson/2109)

Interview practice · [Tickets in the tunnel](https://stiwarilbj.github.io/BitLearn/#labs/blueprint-11)

#### 13. Change It While It Runs

- [2110 · Two versions at one table](https://stiwarilbj.github.io/BitLearn/#lesson/2110)
- [2111 · Fields come and go](https://stiwarilbj.github.io/BitLearn/#lesson/2111)
- [2112 · Move house without closing](https://stiwarilbj.github.io/BitLearn/#lesson/2112)
- [2113 · Compare in the dark](https://stiwarilbj.github.io/BitLearn/#lesson/2113)
- [2114 · One mountain first](https://stiwarilbj.github.io/BitLearn/#lesson/2114)
- [2115 · Split while it’s full](https://stiwarilbj.github.io/BitLearn/#lesson/2115)
- [2116 · Switch it off for good](https://stiwarilbj.github.io/BitLearn/#lesson/2116)
- [2117 · Put it together · A new catalog by spring](https://stiwarilbj.github.io/BitLearn/#lesson/2117)

Interview practice · [Nine billion messages have to move](https://stiwarilbj.github.io/BitLearn/#labs/blueprint-12)

#### 14. Would It Hold?

- [2118 · Say it so a machine can check](https://stiwarilbj.github.io/BitLearn/#lesson/2118)
- [2119 · A thousand nights in a minute](https://stiwarilbj.github.io/BitLearn/#lesson/2119)
- [2120 · Break it for real](https://stiwarilbj.github.io/BitLearn/#lesson/2120)
- [2121 · It won’t come back by itself](https://stiwarilbj.github.io/BitLearn/#lesson/2121)
- [2122 · Ready before you need it](https://stiwarilbj.github.io/BitLearn/#lesson/2122)
- [2123 · Explain it to a stranger](https://stiwarilbj.github.io/BitLearn/#lesson/2123)
- [2124 · Put it together · First light](https://stiwarilbj.github.io/BitLearn/#lesson/2124)

Interview practice · [Somebody else’s plan](https://stiwarilbj.github.io/BitLearn/#labs/blueprint-13)

## Part 26 · Version Control — Git and GitHub

[Start the course](README.md#version-control--git-and-github) or go directly to the [interview guide](https://stiwarilbj.github.io/BitLearn/#labs/git-0). A unit takes a little more than an hour, and its last lesson puts the others together. Each unit prepares you for two interview cases.

### Four questions before you type anything

Somebody’s standing in your door and says that “everything’s gone”. Ask these first, in this order. Each of them decides which command you need, and the wrong command is what makes it worse.

| Question | What it decides | Lesson |
| --- | --- | --- |
| “What have you typed since then?” | If it’s nothing, nearly everything is still there. So keep it that way | 1986 |
| “Was it committed, added, or only saved?” | The reflog, a loose page, or your editor | 1982, 1986 |
| “Does anybody else have it already?” | If so, you add something new. If not, you may change the past | 1985, 1990 |
| “Which other copies are there?” | A laptop in the kitchen may hold what the server has lost | 1993 |

Practice it backward, too: let your partner name a command, and say who has to have seen what before you’d use it.

### A 45-minute rehearsal

Let your partner open the guide and read the brief to you. If you’re alone, cover the replies and say your part out loud.

| Minutes | What to do | What your partner should hear |
| --- | --- | --- |
| 0–5 | Ask what happened, and what still exists. | A question whose answer changes the plan. |
| 5–10 | Calculate: how much is lost, how often, and what does the habit cost? | One number that surprises both of you. |
| 10–25 | Draw it in four steps, from what’s in danger to what’s safe. | First a name for what’s lost, and then the repair. |
| 25–35 | Trouble. Your partner picks one of the three surprises. | What you’d look at first, and whom you’d tell. |
| 35–45 | Last questions. Say how it can’t happen again. | A rule or a habit, and nobody’s name next to it. |

### Page balance and scope

The 18 lessons have **126 pages**: 54 with text and a graphic (42.9%), 36 that mix text with something to try (28.6%) and 36 mostly hands-on (28.6%). There are no questions to answer.

The original proposal had 12 lessons, from snapshots to pull requests, and ended with this problem: reconcile two changes while preserving both authors’ intentions in a simulated history. That’s what lessons 1989 and 1998 are about now, once with two people and once with three.

Some neighbors are in other courses, and this one only points to them: robots that test every push are in [CI/CD](README.md#cicd), and the shell itself is in [Terminal Commands](README.md#terminal-commands).

## Part 25 · CI/CD

[Start the course](README.md#cicd) or go directly to the [interview guide](https://stiwarilbj.github.io/BitLearn/#labs/cicd-0). A unit takes a little more than an hour, and its last lesson puts the others together. Each unit prepares you for one interview case.

### Five sentences before you draw a pipeline

“Build, test, deploy” is three boxes and no answer. Finish these sentences first, out loud. If one of them stays empty, that’s your next question.

| Sentence | An example from the course | Lesson |
| --- | --- | --- |
| “If it goes wrong, we’re back in … minutes, because …” | Yesterday’s package still lies on the shelf, and one button is enough | 1971 |
| “Somebody waits … minutes for the light, and most of it is …” | Forty-one minutes, and 14 of them are the tests in a browser | 1948 |
| “A red light means …, and I know that from …” | Something’s broken, because the moody ones are on a bench of their own | 1951 |
| “What we test is what we ship, because …” | It’s packed once, and its fingerprint is the same at all three stations | 1957 |
| “We notice it after …, from …” | The first cabin counts troubles, and the bell rings at the fifth one | 1968 |

Begin with the first one. A team that can go back within minutes may try nearly everything else out.

### A 45-minute rehearsal

Let your partner open the guide and read the brief to you. If you’re alone, cover the replies and say your part out loud.

| Minutes | What to do | What your partner should hear |
| --- | --- | --- |
| 0–5 | Ask what hurts today, how often it happens, and what’s done by hand. | A question whose answer changes the plan. |
| 5–10 | Calculate: how many changes per ride, how long the wait, how often it goes wrong. | One number that surprises both of you. |
| 10–25 | Draw it in three or four steps, from the change to the user. | The way back, before the way up gets faster. |
| 25–35 | Trouble. Your partner picks one of the three surprises. | What you’d look at first, and whom you’d tell. |
| 35–45 | Last questions. Say how you’d see that it works. | Two numbers, before and after, and nobody’s name next to them. |

### Page balance and scope

The 48 lessons have **336 pages**: 144 with text and a graphic (42.9%), 96 that mix text with something to try (28.6%) and 96 mostly hands-on (28.6%). There are no questions to answer.

The original proposal had 12 lessons, from build artifacts to rollback, and ended with this problem: repair a pipeline and select a safe rollback after a failed release. The pipeline is repaired in lessons 1943 to 1948 now, and the way back is in 1967, 1970 and 1971.

Some neighbors are in other courses, and this one only points to them: containers and clusters are in [Docker and Kubernetes](README.md#docker-and-kubernetes), servers from a recipe are in [Cloud Computing](README.md#cloud-computing), and alarms and on-call duty are in [Scalability, Security and Reliability](README.md#scalability-security-and-reliability). Git itself has a course of its own: [Version Control — Git and GitHub](README.md#version-control--git-and-github).

## Part 24 · GPU Architecture and Parallel Computing

[Start the course](README.md#gpu-architecture-and-parallel-computing) or go directly to the [interview guide](https://stiwarilbj.github.io/BitLearn/#labs/gpu-0). A unit takes a little more than an hour, and its last lesson puts the others together. Each unit prepares you for one interview case.

### Five sentences before you order a card

“Put it on the GPU” sounds like an answer, and often it’s a very expensive one. Finish these sentences first, out loud. If one of them stays empty, that’s your next question.

| Sentence | An example from the course | Lesson |
| --- | --- | --- |
| “Everybody can do their part without asking, because …” | Each stone works out its color from its own place | 1864 |
| “The trip pays off, because …” | The wall stays on the card for a hundred rounds, and the truck only drives twice | 1867 |
| “Two of them could write to the same place, so …” | Everybody gets a bowl of their own, and the bowls are added up in the end | 1895 |
| “The crew waits whenever …” | One of the 32 has a hard stone, so the hard ones get a crew of their own | 1884 |
| “What holds it up is …, and I know that from …” | The road to the memory, because the kernel hits the sloping roof and not the flat one | 1909 |

The last one is worth the most. Nearly everybody guesses that a GPU needs faster sums. Most of the time, it’s waiting for numbers.

### A 45-minute rehearsal

Let your partner open the guide and read the brief to you. If you’re alone, cover the replies and say your part out loud.

| Minutes | What to do | What your partner should hear |
| --- | --- | --- |
| 0–5 | Ask how much there is, how often it comes, and where the numbers are now. | A question whose answer changes the plan. |
| 5–10 | Calculate: the trip, the sums, the memory. | Three times next to each other, and which one is the largest. |
| 10–25 | Draw it in three steps. Say at each arrow how many bytes go along it. | A reason why a part stays with the CPU. |
| 25–35 | Trouble. Your partner picks one of the three surprises. | What you’d measure before you change a line. |
| 35–45 | Last questions. Say what it costs. | A cheaper way, even if it needs no GPU. |

### Page balance and scope

The 72 lessons have **504 pages**: 216 with text and a graphic (42.9%), 144 that mix text with something to try (28.6%) and 144 mostly hands-on (28.6%). There are no questions to answer.

The original proposal listed threads, warps, memory access and reductions, and ended with this problem: rearrange adjacent memory reads to reduce the number of transactions. That’s lesson 1886 now, and it comes back in 1887, 1888 and 1892.

Some neighbors are in other courses, and this one only points to them: how a processor works with vectors is in [Computer Architecture](README.md#computer-architecture), races and locks are in [Concurrency](README.md#concurrency), and what a language model does with all these tables is in [Large Language Models](README.md#large-language-models). Shaders for games aren’t part of it.

## Part 23 · Concurrency

[Start the course](README.md#concurrency) or go directly to the [interview guide](https://stiwarilbj.github.io/BitLearn/#labs/concurrency-0). A unit takes about an hour, and its last lesson puts the others together. Each unit prepares you for one interview case.

### Five sentences before you reach for a lock

“Put a lock around it” is the first answer everybody gives, and sometimes it’s the right one. Finish these sentences first, out loud. If one of them stays empty, that’s your next question.

| Sentence | An example from the course | Lesson |
| --- | --- | --- |
| “Two of them can touch the same thing, and that’s …” | The list of guests that was handed in, and none of the names inside the function | 1810 |
| “Between looking and taking, somebody else could …” | Take the last free seat, although both of them saw it free | 1809 |
| “If everybody stands still, then because …” | Ivo has the crown and wants the sword, and Mara has it the other way around | 1819 |
| “I don’t hold on to anything while I wait for …” | Files, the network, or a stranger’s function that may want a lock of its own | 1812 |
| “I’d show that it can’t happen by …” | Trying every order of a small program, and not by running a big one all night | 1859 |

The last one is worth the most. “I ran it a thousand times” sounds like proof, and the first unit shows why it isn’t.

### A 45-minute rehearsal

Let your partner open the guide and read the brief to you. If you’re alone, cover the replies and say your part out loud.

| Minutes | What to do | What your partner should hear |
| --- | --- | --- |
| 0–5 | Ask what’s shared, how long somebody holds on to it, and how many want it at once. | A question whose answer changes the plan. |
| 5–10 | Calculate: how full the lock is, how long the line gets, how often two of them meet. | A rough number with its unit, and what it means. |
| 10–25 | Draw it in three steps. Say at each arrow who waits for whom. | One order of events that goes wrong, told step by step. |
| 25–35 | Trouble. Your partner picks one of the three surprises. | What you’d look at before you change anything. |
| 35–45 | Last questions. Say how you’d test it. | A test that fails with the old version. |

### Page balance and scope

The 56 lessons have **392 pages**: 168 with text and a graphic (42.9%), 112 that mix text with something to try (28.6%) and 112 mostly hands-on (28.6%). There are no questions to answer.

The original proposal had 36 lessons and ended with this challenge: find a failing schedule, repair the shared-state rule and verify a second schedule. Lesson 1860 is that challenge now. You find a bad night, change the rule, play the same night again, and then try every night there is.

Some neighbors are in other courses, and this one only points to them: how a system switches between threads is in [Operating Systems](README.md#operating-systems), locks and leaders across several computers in [Distributed Systems](README.md#distributed-systems), and transactions in [Databases & Management](README.md#databases--management). Programs for graphics cards aren’t part of it.

## Part 22 · Compiler Design

[Start the course](README.md#compiler-design) or go directly to the [interview guide](https://stiwarilbj.github.io/BitLearn/#labs/compiler-0). A unit takes about an hour and a quarter, and its last lesson puts the others together. Each unit prepares you for one interview case.

### Five sentences before you write a parser

Hardly any of these interviews says “compiler”. It says search box, price rule, slow report, or a tool that warns too often. Finish these five sentences first, out loud. If one of them stays empty, that’s your next question.

| Sentence | An example from the course | Lesson |
| --- | --- | --- |
| “What must not change is …” | The rhythm of the light, however it’s translated | 1706 |
| “This text means only one thing, because …” | A rule says which sign is stronger, so there’s one tree and not two | 1721 |
| “This mistake has to come up before …” | Before it runs for the first time, and not in the first thick fog | 1747 |
| “I know this for sure, and here I only say maybe: …” | A number that could be above or below zero gets a “maybe”, and then the line stays as it is | 1767 |
| “I’d prove it’s right by …” | Random programs, run in two ways that have to agree | 1800 |

The last one is worth the most. Making something faster is the easy half. Being able to show that it still does the same is what the other person is waiting for.

### A 45-minute rehearsal

Let your partner open the guide and read the brief to you. If you’re alone, cover the replies and say your part out loud.

| Minutes | What to do | What your partner should hear |
| --- | --- | --- |
| 0–5 | Ask who writes the text, how large it gets, and what a mistake costs. | A question whose answer changes the plan. |
| 5–10 | Calculate: steps for each letter, trips to memory, places in the machine. | A rough number with its unit, and what it means. |
| 10–25 | Draw it in three steps, from the text to the result. Say what each desk hands to the next one. | Why there’s a tree in the middle, or why there isn’t. |
| 25–35 | Trouble. Your partner picks one of the three surprises. | What you do in the first minute, and what you repair afterward. |
| 35–45 | Last questions. Say what your solution refuses, and what the message looks like. | A limit you chose on purpose. |

### Page balance and scope

The 102 lessons have **714 pages**: 306 with text and a graphic (42.9%), 204 that mix text with something to try (28.6%) and 204 mostly hands-on (28.6%). There are no questions to answer.

The original proposal had 44 lessons and ended with this challenge: trace an expression through a miniature compiler, and reject an optimization that changes its meaning. Lesson 1804 is that challenge now. Five last ideas for the same function are on the table, two of them are wrong, and you have to find a number that proves it.

Several neighbors are in other courses, and this one only points to them: pipelines and caches are in [Computer Architecture](README.md#computer-architecture), memory pages and processes in [Operating Systems](README.md#operating-systems), and query plans in [Databases & Management](README.md#databases--management). The course doesn’t teach how to use a particular compiler kit, and it leaves the proofs to a course on the theory of computation.

## Part 21 · Cloud-Native Architecture

[Start the course](README.md#cloud-native-architecture) or go directly to the [interview guide](https://stiwarilbj.github.io/BitLearn/#labs/native-0). A unit takes about an hour and a quarter, and its last lesson puts the others together. Each unit prepares you for one interview case.

### Five sentences before you draw a box

These interviews are rarely lost on a missing tool. They’re lost because somebody draws twelve boxes before asking what hurts. Finish these five sentences first, out loud. If one of them stays empty, that’s your next question.

| Sentence | An example from the course | Lesson |
| --- | --- | --- |
| “What hurts today is …” | Three teams share one release, and the slowest decides when it leaves | 1652 |
| “This may be slow or missing, that may not: …” | One of the six dishes on the start page may be missing | 1666 |
| “Whoever is asked has to answer. Whoever is only told …” | Mail and statistics can read about it later | 1667 |
| “This fact belongs to …” | The price belongs to one team, and everybody else asks or listens | 1674 |
| “I’d think again when …” | A second team joins, or we reach 50 orders a second | 1701 |

The last one is worth the most. It shows that you know the big solution, and that you’ve decided against it for now.

### A 45-minute rehearsal

Let your partner open the guide and read the brief to you. If you’re alone, cover the replies and say your part out loud.

| Minutes | What to do | What your partner should hear |
| --- | --- | --- |
| 0–5 | Ask what hurts, who waits for whom, and what may never go wrong. | A question whose answer changes the plan. |
| 5–10 | Calculate: requests a second, changes in a release, minutes in line. | A rough number with its unit, and what it means. |
| 10–25 | Draw it in three steps. The first one has to help already, even if the others never come. | Why this cut and not another, and who owns the data. |
| 25–35 | Trouble. Your partner picks one of the three surprises. | What you do in the first minute, and what you repair afterward. |
| 35–45 | Last questions. Say what you left out, and at which number you’d add it. | A limit you chose on purpose. |

### Page balance and scope

The 52 lessons have **364 pages**: 156 with text and a graphic (42.9%), 104 that mix text with something to try (28.6%) and 104 mostly hands-on (28.6%). There are no questions to answer.

The original proposal ended with this challenge: handle a burst while one of four replicas is still recovering, and keep the queue bounded. Lesson 1688 is that challenge now. It’s ten minutes to midnight before Valentine’s Day, and the fourth copy has just come back.

Several neighbors are in other courses, and this one only points to them: circuit breakers, bulkheads, canary releases and error budgets are in [Scalability, Security and Reliability](README.md#scalability-security-and-reliability), sagas and clocks in [Distributed Systems](README.md#distributed-systems), and probes, rollouts and GitOps in [Docker and Kubernetes](README.md#docker-and-kubernetes). The course doesn’t teach how to install a particular product.

## Part 20 · Docker and Kubernetes

[Start the course](README.md#docker-and-kubernetes) or go directly to the [interview guide](https://stiwarilbj.github.io/BitLearn/#labs/docker-0). A unit takes about an hour, and its last lesson puts the others together. Each unit prepares you for two interview cases.

### Four clues before you change anything

Most questions about containers are about something that doesn’t run. Whoever starts by changing a file is guessing. These four commands take a minute, and each of them rules something out. Lesson 1644 lets you practice them on four patients.

| Look | What it tells you | A typical find |
| --- | --- | --- |
| `kubectl get pods` | Which word stands behind the pod | `ImagePullBackOff`: the image has another name |
| `kubectl describe pod` | What the cluster tried, at the very end | `Insufficient memory`: no machine has that much |
| `kubectl logs --previous` | The last words of a program that crashed | A setting is missing, or has a typo |
| `kubectl get endpointslices` | Whether anybody stands behind the name | Nobody: the label or the readiness check is wrong |

Say out loud what each look rules out. That’s what your partner wants to hear, more than the name of a command.

### A 45-minute rehearsal

Let your partner open the guide and read the brief to you. If you’re alone, cover the replies and say your part out loud.

| Minutes | What to do | What your partner should hear |
| --- | --- | --- |
| 0–5 | Ask what may break, for how long, and who’s there when it does. | A question whose answer changes the plan. |
| 5–10 | Calculate: copies, machines, minutes, megabytes. | A rough number with its unit, said out loud. |
| 10–25 | Draw it, starting with the smallest thing that works. That may be a single server. | Why it takes a cluster, or why it doesn’t. |
| 25–35 | Trouble. Your partner picks one of the three surprises. | Who notices, what happens by itself, and what a person has to do. |
| 35–45 | Last questions. Say what you left out, and why. | A limit you chose on purpose. |

### Page balance and scope

The 18 lessons have **126 pages**: 54 with text and a graphic (42.9%), 36 that mix text with something to try (28.6%) and 36 mostly hands-on (28.6%). There are no questions to answer.

The original proposal ended with this challenge: replace a container while keeping one healthy replica reachable. Lesson 1643 is that challenge now. On three evenings, you bring out a good version, a broken one and a new Linux for every machine, and nobody may notice.

Why containers exist, and what a cluster does in general, is also part of the unit [Boxes in Boxes](https://stiwarilbj.github.io/BitLearn/#lesson/1581) in Cloud Computing. This course goes on from there with the real commands and files. How Linux keeps processes apart stays in [Operating Systems](README.md#operating-systems). The course doesn’t cover how to install a cluster, Helm, or service meshes.

## Part 19 · Cloud Computing

[Start the course](README.md#cloud-computing) or go directly to the [interview guide](https://stiwarilbj.github.io/BitLearn/#labs/cloud-0). A unit takes a little over an hour, and its last lesson puts the others together. It’s good preparation for the interview case with the same number.

### Five questions before you pick a service

Interviews about the cloud easily turn into a list of product names. Nobody can check whether those help. Five short questions keep the talk on the problem, and the names come by themselves.

| Ask | What the answer decides | The mistake it prevents |
| --- | --- | --- |
| How often is it busy, and how suddenly? | Rent by the hour, promise a year, or pay for each call | Forty machines that are bored on 360 days |
| What if one building goes dark? | How many houses, and how much room is free in each | A second house without room for the first one’s work |
| How long may it be gone, and how much may be lost? | A backup, a small copy, or two shops that both serve | A copy that nobody has ever tried to start |
| Who may do what, and for how long? | Roles with an end instead of keys on a whiteboard | One key that opens everything |
| Which line of the bill grows with success? | What to shrink, move or promise first | Saving on machines when it’s the traffic |

You don’t have to go through all five out loud. Pick the two that matter most for the case, and say why.

### A 45-minute rehearsal

Let your partner open the guide and read the brief to you. If you’re alone, cover the replies and say your part out loud.

| Minutes | What to do | What your partner should hear |
| --- | --- | --- |
| 0–5 | Ask who needs it, when, and what happens if it’s gone for an hour. | A question whose answer changes the plan. |
| 5–10 | Calculate: machines, terabytes, and dollars a month. | A rough number with its unit, said out loud. |
| 10–25 | Draw it, starting with the smallest thing that works. | What you rent, and what stays your job. |
| 25–35 | Trouble. Your partner picks one of the three surprises. | Who notices, what happens by itself, and what it costs. |
| 35–45 | Last questions. Say what you left out, and why. | A limit you chose on purpose. |

### Page balance and scope

The 76 lessons have **532 pages**: 228 with text and a graphic (42.9%), 152 that mix text with something to try (28.6%) and 152 mostly hands-on (28.6%). There are no questions to answer.

The original proposal below ended with this challenge: place a service in two regions and estimate response time after an outage. The last lesson (1632) is that challenge now. You choose two cities, turn one of them off in the busiest week of the year, and read how long a customer in Vienna, New York and Sydney waits. Lessons 1565 to 1572 lead up to it.

What happens inside a crowd of servers is part of [Scalability, Security and Reliability](README.md#scalability-security-and-reliability), and how packets travel in a data center is part of [Networking](README.md#networking). No lesson asks you to learn the products of one provider. The course uses names that say what a service does, and the design notes connect them to the real documentation. Containers get one unit here. [Docker and Kubernetes](#part-20--docker-and-kubernetes) goes deeper.

## Part 18 · Web Applications

[Start the course](README.md#web-applications) or go directly to the [interview guide](https://stiwarilbj.github.io/BitLearn/#labs/web-0). A unit takes a little over an hour, and its last lesson puts the others together. It’s good preparation for the interview case with the same number.

### Follow one tap from the thumb to the server and back

Interviews about web apps often start with a small wish: a search field, a form, a list. It helps to follow a single tap through the whole app and to ask one question at each stop.

| Stop | Ask | What often goes wrong there |
| --- | --- | --- |
| The page | Can somebody reach it with a thumb, a keyboard and their ears? | A painted box that only works with a mouse |
| The event | What if it happens twice, or while something else is running? | Two orders, or a page that doesn’t react |
| The data | Where does each piece live, and who has the only true copy? | Two numbers that disagree |
| The request | What if the answer comes late, twice or never? | Results for an older question |
| The server | Who’s asking, and may they? | A check that only happens in the browser |
| The next picture | What has to change, and what stays where it is? | A button that jumps away from the finger |

You don’t have to go through all six out loud. Pick the two that matter most for the case, and say why.

### A 45-minute rehearsal

Let your partner open the guide and read the brief to you. If you’re alone, cover the replies and say your part out loud.

| Minutes | What to do | What your partner should hear |
| --- | --- | --- |
| 0–5 | Ask who uses the page, on what device, and what annoys them today. | A question whose answer changes the page. |
| 5–10 | Calculate: pixels for a finger, requests a second, kilobytes on a bus. | A rough number with its unit, said out loud. |
| 10–25 | Draw the way of one tap, and sketch the page next to it. | Which part knows what, and which one decides. |
| 25–35 | Trouble. Your partner picks one of the three surprises. | What the person on the page sees in the meantime. |
| 35–45 | Last questions. Say what you left out, and why. | A limit you chose on purpose. |

### Page balance and scope

The 47 lessons have **329 pages**: 141 with text and a graphic (42.9%), 94 that mix text with something to try (28.6%) and 94 mostly hands-on (28.6%). There are no questions to answer.

The original proposal below listed the course as number 20 with 32 lessons and ended with this challenge: repair a stale view, a duplicate submission and a slow first render in one application. The last lesson (1556) is that challenge now. It’s seven o’clock, the guests come at eight, and you have 60 minutes for the right repairs.

How a page looks good is part of [UI/UX Principles](README.md#uiux-principles). What happens between browser and server is explained step by step in [Internet Fundamentals](README.md#internet-fundamentals), and what the server does with a crowd in [Scalability, Security and Reliability](README.md#scalability-security-and-reliability). No lesson asks you to learn a particular framework. The ideas behind them, such as keys in lists and data that’s never changed, are explained with a few lines of plain JavaScript.

## Part 17 · Scalability, Security and Reliability

[Start the course](README.md#scalability-security-and-reliability) or go directly to the [interview guide](https://stiwarilbj.github.io/BitLearn/#labs/scale-0). A unit takes a little over an hour, and its last lesson puts the others together. It’s good preparation for the interview case with the same number.

### Three questions for every box you draw

In a design interview, most drawings look alike after ten minutes: some servers, a cache, a database. What sets people apart is what they ask about each box.

| Section | Ask about the box | A good first number | What to say when it gets tight |
| --- | --- | --- | --- |
| Scalability | What happens if ten times as many come? | How many a second, and how long does each one take? | Find the narrowest place, and widen only that |
| Security | What would a thief want here, and who may do what? | What does the cheapest way in cost, and what’s the loot worth? | Assume that one wall falls, and count what’s behind it |
| Reliability | What if it’s gone, or just slow? | How many minutes a month may it be down? | Decide beforehand what may break, and practice it |

The three get in each other’s way. A cache that makes a page fast can show one customer’s order to another. A second factor keeps thieves out, and also someone who has lost their phone. Say so out loud, because interviewers listen for it.

### A 45-minute rehearsal

Let your partner open the guide and read the brief to you. If you’re alone, cover the replies and say your part out loud.

| Minutes | What to do | What your partner should hear |
| --- | --- | --- |
| 0–5 | Ask who comes, when, and what must never happen. | A question whose answer changes the drawing. |
| 5–10 | Calculate: people inside, storage, attempts or minutes of downtime. | A rough number with its unit, said out loud. |
| 10–25 | Draw the smallest thing that works, then add to it. | Why each new box is there, and what happens without it. |
| 25–35 | Trouble. Your partner picks one of the three surprises. | What you’d do in the first five minutes, and what can wait. |
| 35–45 | Last questions. Say what you left out, and why. | A limit you chose on purpose. |

### Page balance and scope

The 117 lessons have **819 pages**: 351 with text and a graphic (42.9%), 234 that mix text with something to try (28.6%) and 234 mostly hands-on (28.6%). There are no questions to answer.

The original proposal below listed the course as number 18 with 48 lessons and ended with this challenge: keep a design within its targets during a surge without losing control of who may do what. The last lesson (1509) is that challenge now. The biggest concert of the year goes on sale, robots want the tickets, and a building fails at 10:35. Security has a section of its own, which is one reason why the course is more than twice as long as planned.

Consensus, clocks and replication in depth stay in [Distributed Systems](README.md#distributed-systems), and complete designs in [System Design Interviews](README.md#system-design-interviews).

## Part 16 · Networking

[Start the course](README.md#networking) or go directly to the [interview guide](https://stiwarilbj.github.io/BitLearn/#labs/networking-0). A unit takes about 70 minutes, and its last lesson puts the other seven together. It’s good preparation for the interview case with the same number.

### Nine questions to have ready

“The network is slow” can mean nine different things. In an interview, it helps to say which of them you’re asking about, and which small test would rule it out.

| Ask yourself | It’s about | A quick way to check |
| --- | --- | --- |
| Does the signal arrive? | Noise, distance and weather | Count the errors, then add up the decibels |
| Does it stay in this room, or go around in circles? | Frames, switches and shouting | All lights flicker, although nobody works |
| Is it next door or out? | Masks and gateways | Compare both addresses with the mask |
| Who knows the way, and since when? | Routing tables | Cut a line on paper and follow the news |
| Where does it wait? | Queues and buffers | Ping while something large uploads |
| Who holds back, and why? | Windows, loss and delay | Divide the window by the round trip |
| What does the program expect? | Sockets, retries and byte order | Count bytes, and don’t trust “messages” |
| Which rule is read first? | Clouds, tunnels and filters | Walk through the list from the top |
| What did we change last? | Faults and repairs | Ask in the middle, and half of the places are out |

### A 45-minute rehearsal

Let your partner open the guide and read the brief to you. If you’re alone, cover the replies and say your part out loud.

| Minutes | What to do | What your partner should hear |
| --- | --- | --- |
| 0–5 | Ask who talks to whom, how much and how often. | A question whose answer changes the drawing. |
| 5–10 | Calculate: decibels, addresses, waiting time or window size. | A rough number with its unit, said out loud. |
| 10–25 | Draw the smallest network that works, then add to it. | Why each new box is there, and what happens without it. |
| 25–35 | Trouble. Your partner picks one of the three surprises. | A test that cuts the problem in half. |
| 35–45 | Last questions. Say how you’d roll it out on a Tuesday morning. | A way back that works without the network. |

### Page balance and scope

The 72 lessons have **504 pages**: 216 with text and a graphic (42.9%), 144 that mix text with something to try (28.6%) and 144 mostly hands-on (28.6%). There are no questions to answer.

The original proposal below listed the course as number 15 with 36 lessons and ended with this challenge: route a changing workload while balancing retransmissions, delay and throughput. Three lessons share that job now. A ring around a city loses a cable during a call (1352), a backup and a meeting want the same line (1360), and ten gigabits to Sydney go unused (1368). Signals, switches, sockets, data centers, clouds and finding faults are new, which is why the course is twice as long as planned.

Names, HTTP and certificates stay in [Internet Fundamentals](README.md#internet-fundamentals), QUIC included.

## Part 15 · Internet Fundamentals

[Start the course](README.md#internet-fundamentals) or go directly to the [interview guide](https://stiwarilbj.github.io/BitLearn/#labs/net-0). A unit takes about 70 minutes, and its last lesson puts the other seven together. It’s good preparation for the interview case with the same number.

### Seven questions to have ready

“What happens when you open a web page?” is probably the most common opening question there is. A list of protocols answers it badly. A better answer follows one request and says at each stop what could go wrong there. The same seven questions also find most faults.

| Ask yourself | It’s about | A quick way to check |
| --- | --- | --- |
| Does anything leave the house? | Wi-Fi and the first router | `ping` the router, then something outside |
| Do I have an address, and does the way there exist? | Addresses and routes | Look for 169.254, then `traceroute` |
| Does the name lead to the right number? | DNS and old answers | `dig`, then ask the source directly |
| Does the door open, and does everything arrive? | Ports, TCP and UDP | Refused quickly, or silent for a long time? |
| What exactly was asked, and whose move is it now? | HTTP | The verb and the first digit of the answer |
| Who can read it, and who says that’s them? | Locks, certificates and cookies | Read the certificate before you click on |
| What is everybody waiting for? | Speed, copies and dead zones | The longest chain in the network panel |

### A 45-minute rehearsal

Let your partner open the guide and read the brief to you. If you’re alone, cover the replies and say your part out loud.

| Minutes | What to do | What your partner should hear |
| --- | --- | --- |
| 0–5 | Ask what people see when it fails, and since when. | A question whose answer rules out half of the causes. |
| 5–10 | Calculate: round trips, packets a second, addresses or copies. | A rough number, and what it means for the plan. |
| 10–25 | Draw the way of one request, one part at a time. | What each part remembers, and for how long. |
| 25–35 | Trouble. Your partner picks one of the three surprises. | How you’d go back, before how you’d go on. |
| 35–45 | Last questions. Say how you’d notice the next outage first. | A check that runs without you. |

### Page balance and scope

The 56 lessons have **392 pages**: 168 with text and a graphic (42.9%), 112 that mix text with something to try (28.6%) and 112 mostly hands-on (28.6%). There are no questions to answer.

The original proposal below listed the course as number 14 with 24 lessons and ended with this challenge: rebuild the sequence behind a page load, a form submission and a cached reload. That’s now lesson 1320, where a visitor from Sydney does all three with a shop in Frankfurt. Sea cables, Wi-Fi, routes between networks, forged pages, copies around the world and pages that work offline are new. How machines agree with each other stays in [Distributed Systems](README.md#distributed-systems).

## Part 14 · Human–Computer Interaction

[Start the course](README.md#humancomputer-interaction) or go directly to the [interview guide](https://stiwarilbj.github.io/BitLearn/#labs/hci-0). A unit takes about 70 minutes, and its last lesson puts the other seven together. It’s good preparation for the interview case with the same number.

### Seven questions to have ready

Interviews about people and machines often begin with a story in which somebody made a mistake. Resist the wish to add a warning. Go through these questions first, since each one leads to a different kind of repair.

| Ask yourself | It’s about | What usually helps |
| --- | --- | --- |
| Can they see or hear it at that moment? | Senses | Two channels, and a change that stands out |
| What else are they doing? | Attention | Wait for a break, or use a sense that’s free |
| What do they have to remember? | Memory | Put it on the screen, at the place where it’s needed |
| How many steps is it, and which ones wait for each other? | Time | Remove a step from the longest chain |
| Was it a slip, a lapse or a mistake? | Errors | Space and undo, a reminder, or a better picture of what’s going on |
| What does a wrong guess of the machine cost? | Smart systems | Ask when it’s expensive, act when it can be undone |
| How would I notice that I’m wrong? | Studies | A claim with a number, and enough people to test it |

### A 45-minute rehearsal

Let your partner open the guide and read the brief to you. If you’re alone, cover the replies and say your part out loud.

| Minutes | What to do | What your partner should hear |
| --- | --- | --- |
| 0–5 | Ask who’s there, what they’re doing, and what went wrong last time. | One person at one moment, and not “the user”. |
| 5–10 | Calculate: seconds, distances, errors per day or people per study. | A number that rules out at least one idea. |
| 10–25 | Draw the plan and the screen, one part at a time. | Which human limit each part is for. |
| 25–35 | Trouble. Your partner picks one of the three surprises. | What still works, before what you’d change. |
| 35–45 | Last questions. Say how you’d test it, and with whom. | A result that would make you give up the idea. |

### Page balance and scope

The 56 lessons have **392 pages**: 168 with text and a graphic (42.9%), 112 that mix text with something to try (28.6%) and 112 mostly hands-on (28.6%). There are no questions to answer.

The original proposal below listed the course as number 29 with 24 lessons and ended with this challenge: compare two interfaces using observed behavior and choose an informative follow-up test. That’s now lesson 1264, where you have 13 days for studies of two ticket machines. The units on safety and on new ways to interact are new. Visual design, forms and accessible web pages stay in [UI/UX Principles](README.md#uiux-principles), so the two courses hardly overlap.

## Part 13 · Terminal Commands

[Start the course](README.md#terminal-commands) or go directly to the [interview guide](https://stiwarilbj.github.io/BitLearn/#labs/terminal-0). A unit takes about 70 minutes. Each ends with a practical problem. The first two units each have two interviews. Revisit the backup interview after the third unit and explain how you would prove that a restore succeeded.

### Everyday Commands in Depth

Use the [12 essentials](https://stiwarilbj.github.io/BitLearn/terminal-guides/BitLearn-first.pdf) to get started. The [command chart](https://stiwarilbj.github.io/BitLearn/terminal-guides/BitLearn-chart.pdf) groups 144 entries by task. The [complete reference](https://stiwarilbj.github.io/BitLearn/terminal-guides/BitLearn-complete.pdf) adds 15 single-page guides. Each lesson has a **Quick guide** button. Try changing just one argument in the editor and follow its effect.

1. [What did Bash actually run?](https://stiwarilbj.github.io/BitLearn/#lesson/2257) · Trace an alias and make invisible argument boundaries visible.
2. [One name, two kinds of link](https://stiwarilbj.github.io/BitLearn/#lesson/2258) · Compare a copy, a hard link and a symbolic link before and after replacing a file.
3. [Find the right files](https://stiwarilbj.github.io/BitLearn/#lesson/2259) · Vary search depth and send paths containing spaces to another command.
4. [Read a log with grep](https://stiwarilbj.github.io/BitLearn/#lesson/2260) · Measure the difference between matching lines and individual matches.
5. [Get a trustworthy ranking](https://stiwarilbj.github.io/BitLearn/#lesson/2261) · Pick a numeric key and check which visitors returned on a later line.
6. [Choose cut, awk or sed](https://stiwarilbj.github.io/BitLearn/#lesson/2262) · Handle uneven spaces, total a sales column and change a label.
7. [Where did the error go?](https://stiwarilbj.github.io/BitLearn/#lesson/2263) · Trace the order of redirects and catch a failure hidden by the last stage.
8. [Put it together · Prove the backup works](https://stiwarilbj.github.io/BitLearn/#lesson/2264) · Restore an archive in an empty folder and check the recovered orders against the original.

### Which command answers which question

In this kind of interview, you get a server that misbehaves and somebody who watches you type. Say the question out loud before you type the command. It shows that you’re looking for something, and not just trying things.

| What you want to know | Look here first | What it tells you |
| --- | --- | --- |
| Is the disk full? | `df -h`, then `df -i` | Space, and then room for more files |
| What takes the space? | `du -ah /var \| sort -rh \| head` | The largest folders and files, on top |
| Why does nothing get smaller? | `lsof +L1` | Deleted files that a program still has open |
| Who may open this? | `ls -l`, and `ls -ld` for the folder | Owner, group and nine switches |
| What keeps the machine busy? | `ps aux --sort=-%cpu \| head` | The hungriest programs and their numbers |
| Who has the port? | `ss -ltnp` | The program that listens there |
| What happens most often? | `cut … \| sort \| uniq -c \| sort -rn` | A ranking of addresses, pages or errors |
| When did it begin? | `grep`, then count by minute | The moment to compare with the list of releases |
| Did it work? | `echo $?` | 0 for yes, anything else for no |

### A 45-minute rehearsal

Let your partner open the guide and read the brief to you. If you’re alone, cover the answers, and try the commands in the [live terminal](https://stiwarilbj.github.io/BitLearn/#labs/sim-terminal).

| Minutes | What to do | What your partner should hear |
| --- | --- | --- |
| 0–5 | Ask what fails, since when, and what must never be touched. | One thing you won’t delete or restart. |
| 5–10 | Calculate how long you have, or how many people it affects. | A number, and which part of it you’re unsure about. |
| 10–25 | Look first, and change something only when you know why. | The question before each command, and what the answer rules out. |
| 25–35 | Trouble. Your partner picks one of the three surprises. | How you’d notice it, before how you’d fix it. |
| 35–45 | Last questions. Explain it to somebody who wasn’t there. | What happened, and what stops it from happening again. |

### Page balance and scope

The 24 lessons have **168 pages**. Of those, 72 pair text with a graphic (42.9%), 48 mix text with something to try (28.6%) and 48 are mostly hands-on (28.6%). There are 37 editable programs and 27 simulator pages. Practice is optional.

The original proposal below was called Terminal Use, had 10 lessons and ended with this challenge: assemble a pipeline and predict its output in a disposable virtual file system. The file system is there, and it’s disposable. Instead of predicting, you see the text between all the commands. Permissions, running programs, scripts and schedules are new. Editors, SSH and package managers need a real machine and aren’t part of the course.

## Part 12 · UI/UX Principles

[Start the course](README.md#uiux-principles) or go directly to the [interview guide](https://stiwarilbj.github.io/BitLearn/#labs/ux-0). A unit takes about 70 minutes. Its last lesson repairs a whole screen, which is good practice before the interview case with the same number.

### What to look for on a bad screen

In a design interview, you’re often shown a screen and asked what you’d change. Go from the person to the pixels, and name the reason before the repair.

| What you notice | What to ask | Where to start |
| --- | --- | --- |
| Everything is equally loud | What does somebody need within the first second? | Make that one thing big, and quiet the rest |
| People press the wrong thing | Does it look like what it does? Is it large and close enough? | Shape, size and a way to undo |
| People stop halfway | Which step asks for something they didn’t expect? | Fewer fields, and all costs early |
| The good case looks fine | What’s on the screen when it’s empty, slow or broken? | Draw those states too |
| It works for you | Does it work with keys only, in the sun, at 400%, in Arabic? | Contrast, labels and a layout that can grow |
| Everybody has an opinion | What would we see if you were right? | Five people and a task, or two versions |
| The numbers look great | What else changed? Would you be proud to explain it? | A second number that would drop if it’s a trick |

### A 45-minute rehearsal

Do it with a partner who has the guide open, or alone with a sheet of paper. The parts match the timeline at the top of each case.

| Minutes | What to do | What should be on the paper |
| --- | --- | --- |
| 0–5 | Ask who uses it, where they are, and what goes wrong for them today. | One person, one place, one task. |
| 5–10 | Calculate what the problem costs: seconds, people or money. | One number that says why this matters. |
| 10–25 | Sketch. Start with the one thing people came for, then add a part at a time. | A screen that answers the first question at a glance. |
| 25–35 | Trouble. Let your partner pick one of the three changes. | The same screen on its worst day. |
| 35–45 | Last questions. Say how you’d find out whether you were right. | What you’d test first, with whom, and what would change your mind. |

### Page balance and scope

The 40 lessons have **280 pages**: 120 with text and a graphic (42.9%), 80 that mix text with something to try (28.6%) and 80 mostly hands-on (28.6%). There are no questions to answer.

The original proposal below listed UI/UX Principles as number 30 with 24 lessons and ended with this challenge: repair a confusing interface and test it using a keyboard, a narrow screen and enlarged text. Each unit ends with a whole screen to repair, and unit four does all three tests. The fifth unit on research and testing is new. Theory about memory and attention has its own course, [Human–Computer Interaction](#part-14--humancomputer-interaction).

## Part 11 · Artificial Intelligence

[Start the course](README.md#artificial-intelligence) or go directly to the [interview guide](https://stiwarilbj.github.io/BitLearn/#labs/ai-0). A unit takes about 70 minutes. Its last lesson takes a brief like the ones in the guide apart, so you can read that first and rehearse the case afterward.

### Which method, and when does it fail?

Most interview questions about AI come down to choosing. Say what kind of world it is before you name a method.

| What the world is like | A good start | When it fails |
| --- | --- | --- |
| You know every move, and only the way counts | Search, with a guess that never exaggerates | The map changes while you plan, or it doesn’t fit in memory |
| Only the result counts, and there are too many | Start anywhere and improve | It gets stuck on a small hill, and you can’t prove it’s the best |
| Somebody plays against you | Look ahead, and skip what can’t matter | The other side isn’t playing to win, or luck decides |
| Everything has to fit at once | Fill the tightest spot first | No plan exists, and nobody has said which rule may bend |
| The rules are known and need reasons | Rules and logic | Exceptions pile up, or a fact is only probable |
| You see clues, not causes | Chances, updated with each clue | Two clues say the same thing and are counted twice |
| Actions slip, and prices are known | Work out what each place is worth | Nobody knows the prices |
| You can try things out safely | Learn from rewards | The reward isn’t what you want |
| You can’t write down the rule, but have examples | Learn from examples | Tomorrow doesn’t look like yesterday |

### A 45-minute rehearsal

Do it with a partner who has the guide open, or alone and out loud. The parts match the timeline at the top of each case.

| Minutes | What to do | What should be on the board |
| --- | --- | --- |
| 0–5 | Ask what the program can see, what it may do and what must never happen. | The kind of world, in one line. |
| 5–10 | Calculate how many states, stops or cases there are. | One number that rules a method out. |
| 10–25 | Draw. Start simple and add one part at a time. | Which part decides, and which one checks it. |
| 25–35 | Trouble. Let your partner pick one of the three changes. | The case in which your choice fails, and what takes over then. |
| 35–45 | Last questions. Sum up in a minute, then answer the rest. | What you’d build first, and how you’d notice that it no longer works. |

### Page balance and scope

The 96 lessons have **672 pages**: 288 with text and a graphic (42.9%), 192 that mix text with something to try (28.6%) and 192 mostly hands-on (28.6%). There are no questions to answer.

The original proposal below listed Artificial Intelligence as number 22 with 36 lessons and ended with this challenge: choose a strategy for a changing environment and explain a case in which it fails. The last lesson and the last interview case do exactly that. Neural networks get one unit here, because the courses on machine learning and language models go deeper.

## Part 10 · Databases & Management

[Start the course](https://stiwarilbj.github.io/BitLearn/#databases-and-management) · [Unit links and SQL instructions](README.md#databases--management) · [Rehearse an interview](https://stiwarilbj.github.io/BitLearn/#labs/db-0)

Allow about an hour for each unit. The first seven lessons take about seven minutes each, followed by a ten-minute challenge. A learner who already uses SQL can start with the [plan regression](https://stiwarilbj.github.io/BitLearn/#labs/db-6) or [flash sale](https://stiwarilbj.github.io/BitLearn/#labs/db-7) and revisit the concepts that explain a surprising result.

### What to practice

| Sequence | Main question | What a strong answer shows |
| --- | --- | --- |
| 1. Relational design | Can a retry create a second registration? | Define the meaning of one row. Separate uniqueness, references, domain checks and the transaction that protects capacity. |
| 2. Query semantics | Which receipt wins if two totals tie? | Separate unknown amounts from zero. Explain the ordering, tie breaker and empty result. |
| 3. Joins | Why did a customer disappear? | Trace the unmatched row. Move the filter between ON and WHERE. Explain why joining before counting can inflate totals. |
| 4. Reports | Which buyers return more than once? | Filter receipts, qualify groups and choose a window frame to preserve transaction detail. |
| 5. Storage | Why did a larger cache halve reads? | Trace reuse distance, eviction order and the extra cost of writing a modified page. |
| 6. Access paths | Can two reads cover six keys? | Account for the root, each leaf and any fetches from the table. Consider how adding columns changes capacity. |
| 7. Planning | What if an estimate misses by ten rows? | Compare estimated and observed work under a spill. Explain which observation would change the plan choice. |
| 8. Concurrency | Could two sales leave stock at zero when only one item existed? | Check sales plus stock. Find the stale read, choose a guard and explain how a retry acquires a fresh view. |
| 9. Recovery | When is a backup usable? | Check archive coverage, locate a safe target and replay only committed effects in this model. Verify the restored balance. |
| 10. Operations | Can a fast replica show a fresh receipt? | Set a version floor and separate catch-up time from read latency. Explain the fallback if the archive is unavailable. |

### A 35-minute mock interview

Use [Reconcile both sides](https://stiwarilbj.github.io/BitLearn/#labs/db-2). Keep the worked answer collapsed. Write your design in the scratchpad and talk through it aloud.

1. **Five minutes** to define the output. Does a customer without any receipts need a row? Is the guest purchase a valid sale? Name the keys you will preserve before choosing a join.
2. **Ten minutes** to estimate the row count and test the idea. Pin an inner join and switch to a full join. Trace the extra rows. Inspect both source tables, select **Show matching SQL** and run the generated query.
3. **Ten minutes** to change one requirement. Include only paid matches while preserving customers. Move the condition between ON and WHERE. Explain which rows no longer qualify and how you would test that invariant.
4. **Five minutes** for the follow-up. Outline a reconciliation check for duplicated IDs before totaling money. Describe which mismatch would block the report.
5. **Five minutes** to read the worked answer and score the three self-review items. Re-run the experiment with a single buyer. Explain any change in the number of unmatched orders.

### Course and lab boundaries

The original course proposal below remains in the archive. Part 10 expands it to 80 lessons and uses SQLite through sql.js for local execution. The editor can run multiple statements, show result grids and report SQLite errors. A new worker and seeded database isolate every run. Interview notes and SQL changes are temporary. Use the graded lesson when you want to save progress.

The storage and operations labs use deliberately small traces. The plan lab uses illustrative work units. The checkout lab schedules two shoppers deterministically. The recovery lab accounts for committed effects only. Replica catch-up advances one version per tick without fixing the tick duration. State those assumptions when using a result in an interview.

## Part 9 · AI Agents and Agentic Systems

[Start the course](README.md#ai-agents-and-agentic-systems) or go directly to the [interview guide](https://stiwarilbj.github.io/BitLearn/#labs/agent-0). A unit takes about 70 minutes. Its last lesson takes a brief like the ones in the guide apart, so you can read that first and rehearse the case afterward.

### A 45-minute rehearsal

Do it with a partner who has the guide open, or alone and out loud. The parts below match the timeline at the top of each case.

| Minutes | What to do | What should be on the board |
| --- | --- | --- |
| 0–5 | Ask. Only a few questions change the design, so look for those. | Who uses it, what it may do by itself, and what must never happen. |
| 5–10 | Calculate. Move the sliders in the guide and say the numbers out loud. | Cases per day, cost per case, and the one number that decides. |
| 10–25 | Draw. Start with three boxes and add one part at a time. | Which part decides, which one acts, and where ordinary code checks. |
| 25–35 | Trouble. Let your partner pick one of the three changes. | The part that breaks, and what the customer sees when it does. |
| 35–45 | Last questions. Sum up in a minute, then answer the rest. | What you’d build first, and what you’ve left out on purpose. |

Compare your drawing with the finished one, then open the simulator at the end of the case. If you can explain why its first setting fails, you’ve understood the idea.

### Page balance and scope

The 96 lessons have **673 pages**: 289 with text and a graphic (42.9%), 192 that mix text with something to try (28.5%) and 192 mostly hands-on (28.5%). There are no questions to answer.

Prices, customers and success rates in the examples are made up and rounded so that you can check them in your head. Real systems need tests with their own cases. The course explains how to set those up in the unit on evaluation.

## Part 8 · System Design Interviews

The earlier curriculum listed System Design Interviews as proposal 19 with a target of 60 lessons. The released course uses **64 lessons** so each of eight interviews has seven focused lessons and a final challenge. The original proposal remains below for context. See the [unit guide and studios](README.md#system-design-interviews) and the [visual review](DESIGN-AND-REFERENCES.md#system-design-interviews-review).

### A 45-minute rehearsal

| Time | Candidate activity | Evidence to leave on the board |
| --- | --- | --- |
| 0–5 min | Clarify the product and agree on scope. Ask the three interviewer questions in the studio. | One user action, a correctness rule and an acceptable degraded outcome. |
| 5–10 min | Estimate a peak and check units. Vary one assumption in a lesson calculator. | Requests per second, bytes or outstanding work, plus a reason the mean may mislead. |
| 10–20 min | Trace a write and a read. Name the owner of each mutable record. | A request, a storage key and the point where success can safely be acknowledged. |
| 20–30 min | Replay the incident and undo an action. | A counterexample, a revised design and the cost of enforcing its guarantee. |
| 30–40 min | Double demand and lose a node. Try a different operating point. | The limiting component, a recovery estimate and a user-visible sign of trouble. |
| 40–45 min | Answer the changed requirement out loud. Then reveal the sample. | A choice, a rejected alternative, an assumption that could change the answer and a metric to watch. |

### Lesson balance

| Screen type | Per lesson | Total | Share |
| --- | ---: | ---: | ---: |
| Information | 3 | 192 | 42.9% |
| Explanation with optional interaction | 2 | 128 | 28.6% |
| Hands-on exploration | 2 | 128 | 28.6% |

Each lesson opens with an illustrated interview situation. An explanatory page with an optional walkthrough precedes a sequencing, matching, fault-finding or calculation task. A worked estimate leads into an editable Python model and a second hands-on task that asks for a feasible boundary. The final page pairs a tradeoff card with an interview follow-up. The two guided pages also count toward the project’s explanation-page convention, giving 320 explanation pages across 448 screens. Percentages above are rounded independently.

### Self-assessment

After each round, choose one part to try again. A complete answer names the component responsible for the guarantee, shows what happens on a retry, sizes the limiting resource, explains the cost of the design and says how a user would experience a failure. The automatic checks cover concrete decisions and numerical bounds. Open-ended interview answers are for self-review.

## Revised plans

- [Bitflip · A personal computer science lab](#bitflip--a-personal-computer-science-lab)
- [The CS curriculum](#the-cs-curriculum)
- [The first 24 lessons](#the-first-24-lessons)
- [Decisions and the $0 technology plan](#decisions-and-the-0-technology-plan)

## First drafts

- [A computer science lab you can rewind](#a-computer-science-lab-you-can-rewind)
- [What should we teach?](#what-should-we-teach)
- [One concert, three mysteries](#one-concert-three-mysteries)
- [Design the platform together](#design-the-platform-together)

---

<!-- Original file: docs/01-Platform-plan.md -->
<!-- Original Markdown link targets, in order: 05-BitLearn.md, 02-Course-menu.md, 03-Opening-collection.md, 04-Decisions.md, 04-Decisions.md -->
> **Earlier planning draft** · See the [current BitLearn plan](README.md#bitlearn--parts-127) for the chosen name, desktop website, expanded catalog and Machine Learning release.

# Bitflip · A personal computer science lab

**Revised planning brief** · Bitflip is the proposed working name. The product is a free personal website for university-level computer science, professional development and technical interviews. Each visit should make it easy to understand one difficult idea through a short visual problem.

[Choose a course](#the-cs-curriculum) · [Try the first 24 lesson outlines](#the-first-24-lessons) · [Review the 13 selected features and local technology plan](#decisions-and-the-0-technology-plan)

## 1 · The product in one minute

Open the site. Three illustrated servers show versions 8, 7 and 8. A successful write is marked 8. You tap the closest server. Its reply says 7. A small timeline lets you rewind and change where the request goes. Choose the fastest server that can see your change. The diagram identifies the precise guarantee you just enforced. One short question tests it under different conditions.

The next screen offers **Continue**, **Explore freely** and **Save for review**. You can close the website at any point. Returning tomorrow brings you back to the relevant step.

[Brilliant's instructional approach](https://brilliant.org/about/) is the reference for the pace, friendly illustrations, active problem solving, explanations and visible progression. Use original CS artwork, examples, diagrams and wording. Make the main interaction immediately obvious. A hard concept should feel approachable without losing its technical meaning.

### Decisions carried forward

| You chose | Design response |
|---|---|
| University students, professionals and interview candidates | Begin with a direct problem, define unfamiliar terms on demand and offer advanced follow-ups. |
| Undergraduate coverage with graduate depth | Give each large subject a coherent sequence. Put harder counterexamples, assumptions and derivations beside the relevant lesson. |
| Very little code | Every core lesson has a visual route. Selected DSA lessons offer prefilled Python. SQL belongs in database labs. JavaScript and C++ appear only where their particular behavior matters. |
| Short, concept-driven learning | Target 1–10 minutes. Allow sub-minute observations. Replace narrative arcs with progress through the subject itself. |
| Playful artwork, both themes, no mascot | Colorful objects carry meaning. Occasional people can appear in a usability example. No recurring character or presenter. |
| Personal and entirely free | No purchase flow, account wall, hosted model, paid infrastructure, advertising or external runtime service requirement. |
| No competitive or social platform | No streaks, points, rankings, competitive programming, public profiles, friends or study groups. A manually initiated shared editor is the one collaboration tool. |

## 2 · The first screen and navigation

Skip the marketing page. Open directly into **Learn**. The initial view has one clear action and a small number of alternatives.

- **First visit** · A playable preview of “Which value comes back?” followed by three choices, Distributed Systems, DSA to Pass Interviews and Large Language Models. A search field can go straight to DNS, transformers or any published concept.
- **Returning visit** · A large illustration of your active subsection, its next lesson and time estimate. Underneath, show the next few lessons in sequence, then one useful review if available. Example resume line — “You last saw version 9. Which replicas can you read from now?”
- **Taking a break from a course** · Pin another subject without losing the first position. Keep shortcuts to recently opened labs and saved traces.
- **New content** · Add a course to the personal library as soon as it has a playable subsection. Give it a clear scope. The long-term course menu belongs in planning until the lessons exist.

| Destination | Main task | Key behavior |
|---|---|---|
| **Learn** | Resume or start | Restore the exact step and offer a quick recap if time has passed. |
| **Courses** | Search subjects, courses and lessons | Search aliases match both “Big O” and “asymptotic cost.” Results show the course and a time estimate. |
| **Map** | See how ideas relate | Open a focused neighborhood of prerequisites, applications and next topics. Offer the same links as a list. |
| **Labs** | Experiment without an assessment | Reset the starting state, change assumptions, compare two runs and save an interesting case. |
| **Review** | Revisit previously difficult ideas | Choose one to three fresh questions with reasons for the recommendation. Stop freely. |

Keep **Saved**, **Settings** and **Lesson Studio** in a secondary menu. Search remains available from each main destination. On a phone use five bottom navigation items. Inside a lesson hide global navigation behind a clear exit that saves progress.

## 3 · Course page and progression

A course opens with a distinctive illustration, a one-sentence question and a **Resume** or **Start** button. Immediately below, show the sequence of subsections. Open the current one and collapse completed ones. Each lesson shows its title, illustrated concept, time and a quiet state marker.

**Example** · Distributed Systems → Replication and stale reads. Eight nodes progress from a single write through message delays, session guarantees and a final routing challenge. A click on a completed node offers the last attempt, retry and free exploration. All later lessons are inspectable. If an advanced lesson assumes an unfamiliar skill, offer a short bridge and remember where to return.

**Map design** · Start with five broad clusters. Zoom into a course to see prerequisites and applications around one selected concept. For instance, replication leads to stale reads, consistency models and system design. Caching has separate branches for processor caches, HTTP, shared services and LLM inference. A labeled edge explains why two concepts connect. Render only the current neighborhood until the learner expands it.

## 4 · What a lesson feels like

| Moment | Learner experience |
|---|---|
| Observe | A sentence and a diagram make the question concrete. Show only variables that matter to the current step. |
| Predict | Tap an element, mark a range, move a slider or choose a possible outcome. Let the learner explore first when the idea is unfamiliar. |
| Test | Play a short state change. Offer pause, one step forward or back, reset and compare when each actually helps. |
| Understand | Highlight the first meaningful divergence. Explain the cause in a few sentences, name the formal idea and show a small counterexample. |
| Transfer | Change one premise and ask the learner to use the same reasoning. Avoid asking them to repeat a memorized answer. |
| Finish | Show what they have just learned and offer the next lesson or an open sandbox. |

A 35-second lesson can combine the first three moments into one tap and give one line of explanation. A ten-minute challenge can repeat the loop across several decisions. Never add steps just to satisfy a template.

**Hints** · Start with a pointer to the relevant observation. Then suggest a smaller case. Finally show the reasoning with a replay. A learner may reveal the answer, retry with fresh input or continue. The AI tutor is available on request. It stays out of the way of the core explanation.

**Interview mode** · After solving, answer “What assumption did you use?”, “How much work did it take?” or “When would you pick another design?” Mark parts of the diagram to justify the answer, select a reasoning chain or reveal a concise model response for self-assessment. For architecture questions, accept several designs that meet the stated constraints. Expose the trade-offs. No countdown or public scoring.

**Final challenges** · Each course ends with a new situation combining earlier concepts. A system design course might ask for a low-latency feed, then change the freshness requirement. A neural networks course might offer a dataset a linear boundary cannot separate. A long finale is divided into independently resumable decisions.

## 5 · Artwork and interaction direction

**A light, illustrated textbook with moving parts.** Leave breathing room around one central diagram. Use a rounded, legible typeface, large mathematical symbols, restrained outlines and short plain-language prompts. Technical terms and equations can expand inline. Monospace belongs on data, bit patterns and the occasional snippet.

| Subject | Recurring visual vocabulary | Example of meaningful movement |
|---|---|---|
| Distributed systems | Soft blue server blocks, numbered version tiles, coral packets | A packet arrives, then its version tile changes only when applied. |
| Algorithms | Golden tiles, movable brackets, violet comparison beams | Eliminated positions fold down while the candidate stays visible. |
| ML and language models | Colored point clouds, layered cells, token chips, numeric grids | A selected weight brightens its contribution to the output. |
| Computer architecture | Snap-together logic tiles, switches, small registers | Wires highlight in order, with the register changing on a clock edge. |
| Networking | Illustrated devices, dotted routes, envelopes and buffers | A delayed packet moves through a queue beside a latency timeline. |

**Themes** · Light mode uses warm paper, dark ink and saturated accents. Dark mode uses deep navy surfaces and softer light accents. Redraw diagram fills and outlines for both. Preserve the same visual grammar and label every important color with a symbol, number or text. Provide system, light and dark options.

**Layout** · On a laptop, center the question and experiment with contextual controls close to the object. Open an inspector or code view beside it only when requested. On mobile, keep the question, current state and main control together. Offer large tap targets and alternatives to dragging. A full circuit editor can use a focused full-screen view.

**Motion** · A changed value should be easy to follow at a glance. Keep small transitions short. Give instructional sequences a pause button and discrete steps. Respect reduced motion and provide a plain text event log. Use [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) as a design goal and test with touch, keyboard, zoom and a screen reader.

## 6 · Persistent practice without gamification

Record two things separately. A lesson can be **finished** after a worked explanation. A skill can be **demonstrated independently** when the learner applies it correctly to a fresh case. The distinction makes the review queue useful without blocking progress.

- After a hint-heavy attempt, add a changed example to the next review.
- After independent success, try a related problem a few days later, then after a longer gap. Start with approximate intervals of 1, 3, 7 and 21 days and adjust from personal experience.
- After a missed review, offer a short example exposing the particular misconception and bring the skill back sooner.
- Default to at most three suggestions at a time. Show a reason such as “You identified a stale replica but mixed up two session guarantees.” Allow snooze, skip and manual selection.
- Save a useful diagram state, explanation or challenge to revisit. Later changes to the lesson should preserve the original edition or offer a clear migration.

## 7 · Open labs

Each lab has **Guided** and **Explore** views. Guided opens the current lesson. Explore copies its starting state into an independent workspace with extra controls. Going back restores the exact lesson attempt. Saved experiments can serve as personal practice prompts.

| Lab | Change | Inspect |
|---|---|---|
| Algorithms and data structures | Input order, duplicate values, boundaries, traversal choices | Operations, retained candidates, complexity and a comparison trace |
| Replication and networks | Links, latency, message order, retries, packet loss and replica versions | Request history, read values, queue size and violated guarantees |
| Neural networks | Points, activations, weights, layers, learning rate | Activations, loss, gradient direction and decision surface |
| Attention | Tokens, scores, mask, values and head selection | Normalized weights and contributions to one vector |
| Circuits and CPU | Inputs, gates, clock ticks, registers and miniature instructions | Signals, truth tables and before-and-after registers |
| SQL | Sample data and prefilled queries | Joined rows, grouping behavior, constraints and resettable output |

## 8 · Naming directions

| Candidate | Why it could work | Visual direction |
|---|---|---|
| **Bitflip** · my recommendation | Short, recognizable and tied to a tiny interactive action. It can also suggest an error, which suits debugging exercises. | A rounded tile flips between 0 and 1. |
| **Unroll** | Suggests unfolding a difficult idea one step at a time. | A folded strip opens into a trace. |
| **Bitloom** | Suits a broad subject map with many connected ideas. | Colored paths interweave into a simple mark. |
| **Stepwise** | Makes the learning pace immediately understandable. | Three offset squares form a small staircase. |
| **Tinkerbit** | The most playful choice, especially suited to open labs. | Colorful logic blocks click together. |
| **Trace** | A concise, developer-oriented name that emphasizes inspection. | One line connects a sequence of state changes. |
| **Node & Edge** | Emphasizes how ideas connect across subjects. | Two differently shaped nodes share a link. |
| **CS in Motion** | The clearest description if immediate recognition matters most. | A small sequence of diagram frames. |

These are creative suggestions for a personal project. Name, trademark and domain availability have not been checked.

## 9 · What to prioritize

1. **Decide on the learning experience.** Try the three sample problems on paper. Identify which explanations feel too slow, too shallow or genuinely surprising.
2. **After a separate decision to build, test one lesson.** Start with the stale-read example. Verify visual polish, dark mode, phone ergonomics, instant step controls, restore and a fresh check.
3. **Create the 24-lesson pilot.** Make the basic lesson editor alongside the three simulation types. Validate the review queue, map, local backups and optional Python trace.
4. **Complete Distributed Systems.** Reuse the timeline for networking, concurrency and system design. Begin the next extended course based on which subject is most useful.
5. **Expand the labs and optional tools.** Add SQL, neural networks, circuit design, the on-device tutor and private shared editing in independently testable pieces. Follow the [technical plan](#decisions-and-the-0-technology-plan) for the mobile route and performance checks.

**Current status** · A planning draft with proposed examples and targets. No application, integrations, paid services, model downloads or deployments have been created.


---

<!-- Original file: docs/02-Course-menu.md -->
<!-- Original Markdown link targets, in order: 05-BitLearn.md, 01-Platform-plan.md, 03-Opening-collection.md, 04-Decisions.md -->
> **Earlier planning draft** · See the [current BitLearn plan](README.md#bitlearn--parts-127) for the chosen name, desktop website, expanded catalog and Machine Learning release.

# The CS curriculum

**33 proposed courses · 5 collections · 4 extended courses**

For university students, working developers and technical interview preparation. Each course stands on its own. Each collection is a way to browse. You can open a concept directly or follow a sequence.

[Website plan](#bitflip--a-personal-computer-science-lab) · [Play through the sample lessons](#the-first-24-lessons) · [Feature and technology decisions](#decisions-and-the-0-technology-plan)

## How to read the plan

The proposed lesson budgets add up to **1,358 lessons across the full library**, including 352 for the four extended courses. This is a measure of the long-term ambition. Start with the 24 outlined pilot lessons, then revise scope based on what is useful. A lesson can be a 30-second observation, a 2–5 minute experiment or a 6–10 minute challenge. An extended course stays short at the lesson level.

| Size | Typical scope | How it ends |
|---|---|---|
| Short · 8–14 lessons | A focused practical skill, often finished over a few sittings | Resolve a new situation in the simulator |
| Standard · 20–36 | A coherent undergraduate topic or applied discipline | Combine two or more concepts in one challenge |
| Long · 40–64 | A full subject, including difficult cases and practical trade-offs | Diagnose, defend and improve a design or strategy |
| Extended · 80–96 | Multiple layers of a field, with undergraduate foundations and advanced extensions | Complete a sequence of linked decisions with checkpoints no more than ten minutes apart |

Every ordered list in the tables names course **subsections**. Each subsection contains short interactive lessons. The four extended courses have more detailed breakdowns below. Course numbers are planning references only. An interview course can link to an underlying lesson without asking you to complete it twice.

## 1 · Algorithms, theory and interviewing

| Course | Proposed lessons | Subsections in order | Final interactive challenge |
|---|---:|---|---|
| **01 · Data Structures** | 48 | Arrays and links → stacks and queues → sets and maps → hashing → trees → heaps → tries → graph representations → disjoint sets | Choose representations for five changing workloads, then measure what each change costs. |
| **02 · Algorithms** | 56 | Big O → recursion → invariants → searching → sorting → graph traversal → shortest paths → greedy choices → dynamic programming → amortized analysis | Identify a broken greedy rule, produce a counterexample and compare two valid repairs. |
| **03 · DSA to Pass Interviews** | **88** | Pattern recognition → array and string patterns → trees and graphs → recursion → optimization → mixed interviews | Solve a fresh prompt visually and defend the invariant, complexity and boundary cases. |
| **04 · Theory of Computation** | 40 | Finite automata → regular languages → pumping arguments → grammars → pushdown machines → Turing machines → decidability → complexity classes | Decide which model recognizes each language and explain why a weaker model falls short. |
| **05 · Discrete Math for CS** | 24 | Logic → sets and relations → counting → induction → graphs → elementary number theory | Use counting and modular cycles to predict when two repeating schedules coincide. |
| **06 · Probability and Statistics** | 28 | Events → conditioning → Bayes' rule → random variables → expectation and variance → sampling → intervals → experiments | Change the base rate and sample size, then defend or retract a claim about an alert. |
| **07 · CS Concepts for Technical Interviews** | 24 | Memory and processes → threads → networking → databases → caches → web fundamentals → explaining trade-offs | Respond to a sequence of follow-ups by selecting evidence, drawing a diagram and defending a concise answer. |

**Three distinct goals.** Data Structures explains how representations work. Algorithms explains why procedures are correct and efficient. DSA to Pass Interviews teaches which approach to select when a prompt gives no pattern label. CS Concepts for Technical Interviews covers the short oral questions that often sit outside coding and large system design rounds.

## 2 · Systems and hardware

| Course | Proposed lessons | Subsections in order | Final interactive challenge |
|---|---:|---|---|
| **08 · Computer Architecture** | 48 | Bits and number representations → floating point → gates and adders → registers → CPU datapath → instruction cycle → pipelines → caches → locality | Assemble a small processor, execute a short instruction trace and diagnose a performance bottleneck. |
| **09 · Operating Systems** | 52 | Kernel boundary → processes → scheduling → threads → synchronization → virtual memory → paging → filesystems → I/O → isolation | Balance responsiveness and throughput under CPU and memory pressure. |
| **10 · Concurrency** | 36 | Interleavings → races → critical sections → atomics → locks → deadlock → condition variables → memory visibility → progress guarantees | Find a failing schedule, repair the shared-state rule and verify a second schedule. |
| **11 · Compiler Design** | 44 | Tokens → grammars → parsing → syntax trees → scope and types → intermediate representations → control flow → optimization → code generation | Trace an expression through a miniature compiler and reject an optimization that changes its meaning. |
| **12 · Robotics and Embedded Systems** | 28 | Inputs and outputs → sampling → interrupts → sensor noise → state estimation → feedback → motion planning | Tune a simulated controller to reach the target despite noisy measurements. |
| **13 · Cybersecurity and Privacy** | 32 | Assets and trust boundaries → identity → authorization → data protection → least privilege → privacy and retention → defensive monitoring → recovery | Adjust a fictional system's permissions and data flows to satisfy its functional and privacy requirements. |

## 3 · Internet, databases and distributed systems

| Course | Proposed lessons | Subsections in order | Final interactive challenge |
|---|---:|---|---|
| **14 · Internet Fundamentals** | 24 | URLs → DNS → IP and ports → TCP and UDP → TLS purpose → HTTP requests and responses → GET, POST and other methods → status codes → cookies and caches | Rebuild the sequence behind a page load, a form submission and a cached reload. |
| **15 · Networking** | 36 | Link layer → addressing and subnets → routing → packet loss → reliable transport → flow and congestion control → latency and jitter → QUIC overview | Route a changing workload while balancing retransmissions, delay and throughput. |
| **16 · Databases and Management** | 56 | Data models → keys and constraints → relational algebra → joins → aggregation → indexes and B+ trees → query plans → transactions → isolation → recovery → alternative stores | Fix a duplicate result and a concurrency error, then justify an index under a changed workload. |
| **17 · Distributed Systems** | **96** | Failure models → time and order → consistency → replication → partitioning → consensus → transactions → streams → recovery | Run a replicated service through retries, delay, leadership change and recovery while honoring an explicit guarantee. |
| **18 · Scalability, Security and Reliability** | 48 | Capacity and bottlenecks → load balancing → caching → queues → service boundaries → authorization → observability → reliability targets → overload → recovery | Keep an architecture within its latency and error targets during a surge without losing access controls. |
| **19 · System Design Interviews** | 60 | Clarifying requirements → estimates → interfaces → records and access patterns → architecture → bottlenecks → failures → security → trade-offs → full practice rounds | Design a notification service, then handle a changed delivery guarantee and a large traffic burst. |
| **20 · Web Applications** | 32 | Browser rendering → events and forms → client/server state → HTTP contracts → sessions → caching → asynchronous updates → performance → accessibility | Repair a stale view, a duplicate submission and a slow first render in one visual application model. |

**A useful distinction.** Internet Fundamentals follows one request. Networking explains how packets get there. Distributed Systems asks what independent machines can promise together. Scalability, Security and Reliability examines how a service behaves under pressure. System Design Interviews asks you to choose and defend an architecture under incomplete requirements.

## 4 · Data science and AI

| Course | Proposed lessons | Subsections in order | Final interactive challenge |
|---|---:|---|---|
| **21 · Data Science** | 36 | Sampling → cleaning → missingness → visualization → descriptive statistics → experiments → confounders → interpretation | Recover a trustworthy comparison from incomplete data and explain a reversal across groups. |
| **22 · Artificial Intelligence** | 36 | Agents → search spaces → heuristics → games → constraints → planning → reasoning under uncertainty → reinforcement learning | Choose a strategy for a changing environment and explain a case in which it fails. |
| **23 · Math for Machine Learning** | 24 | Vectors → dot products → matrices → transformations → projection → slopes → partial derivatives → gradients → log probabilities | Follow how changing one parameter affects a prediction and trace the direction that reduces loss. |
| **24 · Machine Learning** | **88** | Features → fitting → loss → optimization → generalization → classical models → evaluation → advanced failure cases | Select a model and threshold, then defend the decision on a shifted population. |
| **25 · Neural Networks** | 56 | Neurons → activations → layers → loss → backpropagation → optimizers → convolution → sequence models → residual connections → normalization | Build a tiny nonlinear classifier and explain where a gradient disappears. |
| **26 · Natural Language Processing** | 32 | Text structure → normalization → tokenization → language modeling → embeddings → sequence tasks → retrieval → evaluation | Build a ranking strategy that works on synonyms and identify the effect of ambiguity. |
| **27 · Large Language Models** | **80** | Tokenization → embeddings → attention → transformers → training → alignment → inference → evaluation → retrieval and tools | Trace one generated token and diagnose a failure caused by missing context, sampling or retrieval. |
| **28 · New Tech — RAG, MCP, ADK and OpenClaw** | 24 | Retrieval and reranking → grounded answers → tool contracts → MCP → agent workflows → ADK → OpenClaw → permissions, testing and failure recovery | Inspect a simulated agent trace, fix a missing source and decide which tool action needs approval. |

**Depth without a long math detour.** Teach counting, basic number theory, probability and statistics directly. Introduce vectors, gradients, logarithms and matrix operations when the relevant ML experiment needs them. Optional derivation cards can go deeper while the main sequence remains visual.

## 5 · Human-computer interaction and developer tools

| Course | Proposed lessons | Subsections in order | Final interactive challenge |
|---|---:|---|---|
| **29 · Human–Computer Interaction** | 24 | Mental models → perception and attention → memory → interaction costs → human error → user studies → evaluation | Compare two interfaces using observed behavior and choose an informative follow-up test. |
| **30 · UI/UX Principles** | 24 | Hierarchy → spacing and typography → affordances → navigation → forms → feedback → accessibility → responsive states | Repair a confusing interface and test it using a keyboard, a narrow screen and enlarged text. |
| **31 · CI/CD** | 12 | Build artifacts → checks and dependencies → continuous integration → staged release → rollback | Repair a pipeline and select a safe rollback after a failed release. |
| **32 · Version Control — Git and GitHub** | 12 | Snapshots → working tree and staging → commits → branches → merges and conflicts → remotes and pull requests | Reconcile two changes while preserving both authors' intentions in a simulated history. |
| **33 · Terminal Use** | 10 | Paths → files → streams → filters → pipes → redirection and exit status | Assemble a pipeline and predict its output in a disposable virtual filesystem. |

The tools courses use diagrams, rearrangeable operations and a simulated terminal. GitHub is a subject of study. No account, external repository, live command shell or cloud build is required.

---

# Inside the four extended courses

Each subsection below budgets eight short lessons, including a challenge. A full course deliberately revisits earlier ideas in later subsections. The order is a recommendation. An experienced learner can open a later challenge directly and follow a link back if a prerequisite is unfamiliar.

## 17 · Distributed Systems · 12 subsections, 96 lessons

**Central question** · What can machines agree on when messages take time and failures are ambiguous?

| Subsection | Progression | A lesson you can manipulate |
|---|---|---|
| 1 · Partial failure | Processes → links → timeouts → ambiguous outcomes → retry safety | Drop the reply after a successful operation and distinguish what the server did from what the client knows. |
| 2 · Time and causality | Clock skew → happens-before → logical clocks → vector clocks → concurrent events | Rearrange events that have no causal dependency while preserving every sent message. |
| 3 · Replication and stale reads | Leaders and followers → propagation → read-your-writes → monotonic reads → lag | Pause replication, save a value and choose a replica that can safely answer. |
| 4 · Consistency models | Histories → linearizability → sequential consistency → causal consistency → eventual convergence | Slide operations within their invocation and response intervals to test a candidate ordering. |
| 5 · Partitioning data | Range and hash partitioning → skew → hotspots → rebalancing → consistent hashing | Add a node, count moved keys and identify the remaining hot key. |
| 6 · Quorums and partitions | Read and write sets → overlap → version choice → partition behavior → CAP under stated conditions | Split a five-replica cluster and mark which requests the two sides can complete under a particular policy. |
| 7 · Consensus | Terms → votes → leader election → replicated logs → commit rules → recovery | Partition a simulated Raft leader and predict which log entries survive. |
| 8 · Distributed transactions | Atomic commit → two-phase commit → coordinator failure → blocking → compensation | Crash the coordinator after prepare and identify which participants are allowed to decide. |
| 9 · Messaging and streams | Delivery semantics → duplicates → idempotence → ordering → offsets → backpressure | Replay a batch after a consumer restart without double-applying its effects. |
| 10 · Concurrent updates | Lost updates → version vectors → conflict policies → mergeable data types → convergence | Edit a set in two disconnected replicas and inspect the result of different merge rules. |
| 11 · Operating a distributed service | Tail latency → overload → retry storms → backoff → observability → incident diagnosis | Compare the same trace with and without synchronized retries. |
| 12 · Final design challenge | Specify a guarantee → choose a design → inject failures → recover → explain residual risk | Maintain session guarantees under lag, a network split and a lost acknowledgment. Explain when returning “temporarily unavailable” is necessary. |

**Advanced thread** · Distinguish safety from liveness, a concrete counterexample from a universal claim, and quorum intersection from a complete consistency protocol. Optional deeper reading includes [MIT's distributed systems sequence](https://pdos.csail.mit.edu/6.824/schedule.html) and [the Raft paper](https://raft.github.io/raft.pdf).

## 03 · DSA to Pass Interviews · 11 subsections, 88 lessons

**Central question** · What property of the input allows me to discard work without discarding a correct answer?

| Subsection | Progression | A lesson you can manipulate |
|---|---|---|
| 1 · Reading the question | Clarify assumptions → work examples → brute force → estimate cost → Big O | Change the input limit and compare the operation budgets of three strategies. |
| 2 · Arrays, strings and maps | Counting → membership → prefix sums → grouping → frequency differences | Replace a repeated scan with one remembered fact per value. |
| 3 · Pointers and windows | Opposing pointers → same-direction pointers → fixed windows → variable windows | Introduce a negative number that breaks a simple sum-window rule. |
| 4 · Binary search and boundaries | Exact search → lower bound → duplicates → monotone predicates → answer-space search | Move one boundary until the interval stops shrinking, then repair it. |
| 5 · Stacks, queues and linked structures | Parsing → monotonic stacks → deque → pointer updates → cycles | Rearrange links without losing reachability, then locate a cycle visually. |
| 6 · Trees and recursion | Base cases → return values → traversal → subtree information → ancestry | Decide what a recursive call must return to its parent to compute a diameter. |
| 7 · Heaps, intervals and greedy choices | Top k → merging → overlaps → scheduling → proof sketches | Break a tempting interval rule with three well-chosen inputs. |
| 8 · Graphs and grids | BFS → DFS → components → topological order → union-find → weighted paths | Add one edge that invalidates the original scheduling order. |
| 9 · Backtracking | Decision trees → constraints → pruning → restoring state → duplicate choices | Mark branches that can be skipped and justify why they cannot contain a solution. |
| 10 · Dynamic programming | Subproblem → recurrence → base case → evaluation order → space reduction → reconstruction | Build a table one dependency at a time and recover the choices behind the best value. |
| 11 · Mixed interview rounds | Unlabeled prompts → clarify → select → defend → test → handle follow-ups | Solve an unfamiliar problem, then respond to “What if the input arrives as a stream?” |

**Code policy** · Start with diagrams and movable operations. Selected lessons add a ready-to-run Python solution after an attempt. Change one line, inspect a failing input and compare the trace. Blank editors, timed rankings and competition scoring are outside this course.

## 24 · Machine Learning · 11 subsections, 88 lessons

**Central question** · What did the model learn, and under which conditions should we trust it?

| Subsection | Progression | A lesson you can manipulate |
|---|---|---|
| 1 · Problem formulation | Features → labels → supervised vs. unsupervised learning → objective | Change the target definition and see which predictions become useless. |
| 2 · Data and leakage | Sampling → train, validation and test splits → preprocessing → leakage | Remove a future-only feature and watch a suspiciously good score fall. |
| 3 · Regression | Residuals → squared and absolute loss → fitting → outliers | Drag an outlier and compare two fitted lines. |
| 4 · Optimization | Slope → gradient → step size → batches → convergence | Select a step size that converges on one surface and oscillates on a steeper one. |
| 5 · Classification | Scores → probabilities → thresholds → decision boundaries → costs | Move a threshold and count which decisions change. |
| 6 · Generalization | Capacity → bias and variance → cross-validation → regularization | Resample a dataset and compare the stability of simple and flexible models. |
| 7 · Trees and ensembles | Splits → impurity → pruning → bagging → boosting | Compare averaging unstable trees with fitting a sequence of corrections. |
| 8 · Neighbors and margins | Distance → scaling → nearest neighbors → margins → feature maps | Change a feature's units and see which points become neighbors. |
| 9 · Unsupervised learning | Clusters → initialization → distance assumptions → PCA → projection loss | Rotate a projection until two distinct groups become indistinguishable. |
| 10 · Evaluation | Precision and recall → ROC and PR curves → calibration → subgroup evaluation | Pick an operating point under an explicit cost for missed and false alerts. |
| 11 · ML in changing conditions | Drift → monitoring → retraining choices → uncertainty → final review | Explain why a formerly reliable decision rule fails after the population changes. |

**Advanced thread** · Use geometric and statistical reasoning to connect regularization, stability, optimization and evaluation. Make optional derivations inspectable one step at a time. [Stanford CS229](https://cs229.stanford.edu/) is a useful depth reference.

## 27 · Large Language Models · 10 subsections, 80 lessons

**Central question** · How does a sequence of text become a distribution over the next token, and what can go wrong along the way?

| Subsection | Progression | A lesson you can manipulate |
|---|---|---|
| 1 · Tokens | Text → bytes → subwords → vocabulary → context budget | Apply successive merges to a tiny corpus and compare sequence lengths. |
| 2 · Embeddings and position | Lookup → similarity → context → positional information | Swap two tokens and investigate what the representation remembers about order. |
| 3 · Attention | Queries, keys and values → scores → causal masking → softmax → weighted values | Remove a mask and catch a future token influencing an earlier position. |
| 4 · Transformer blocks | Multiple heads → residual paths → normalization → feed-forward layers → stacked blocks | Trace two parallel information paths and inspect the vectors where they recombine. |
| 5 · Pretraining | Prediction targets → cross-entropy → batches → optimization → data mix and scale | Compare the penalty for a confident wrong prediction with an uncertain one. |
| 6 · Post-training | Instruction examples → preferences → reward signals → optimization → limitations | Observe how a scoring rule can reward verbosity over correctness. |
| 7 · Decoding | Logits → temperature → top-k → nucleus sampling → stopping | Hold the random draw fixed and compare outcomes as the distribution changes. |
| 8 · Efficient inference | Prefill → decoding → KV cache → batching → quantization → memory cost | Trade context length for batch size within a fixed memory budget. |
| 9 · Retrieval and tools | Missing knowledge → retrieval → context construction → tool selection → evidence | Move one relevant document outside the retrieved set and diagnose the resulting answer. |
| 10 · Evaluation and limits | Factuality → robustness → long context → benchmarks → failure analysis | Inspect the path from text to output and decide which intervention a specific failure warrants. |

**Advanced thread** · Work with small explicit matrices before exploring multiple heads, KV-cache size and inference trade-offs. Teach a decoder-only example and identify which choices differ across architectures. See [Attention Is All You Need](https://arxiv.org/abs/1706.03762) for the original transformer architecture and [Stanford CS336](https://cs336.stanford.edu/) for deeper language modeling topics.

## Where specific topics live

These should open directly from search, even if you have never started the parent course. Where a term has several meanings, search shows the context next to it.

| Search for | Main home | Related view |
|---|---|---|
| Big O, asymptotic cost | 02 Algorithms | 03 interview time and space trade-offs |
| Recursion | 02 Algorithms | 03 subtree returns, backtracking and the call stack |
| Counting, probability, statistics, number theory | 05 and 06 | 23 and 24 for ML applications |
| Floating-point arithmetic | 08 Computer Architecture | 27 precision and quantization |
| DNS, TCP, UDP, HTTP, GET, POST | 14 Internet Fundamentals | 15 transport behavior and 20 web state |
| Caching | 18 Scalability, Security and Reliability | 08 CPU cache, 14 HTTP cache, 17 stale replicas and 27 KV cache |
| Git and GitHub | 32 Version Control | 31 CI/CD |
| Transformers | 27 Large Language Models | 25 neural network components and 26 language tasks |
| RAG, MCP, ADK, OpenClaw | 28 New Tech | 27 model behavior and 13 permission boundaries |

## Course 28 should be easy to update

Treat product names as replaceable case studies inside a stable conceptual course. List the date and version used by each case study when it is authored. Split the 24 lessons across six four-lesson units.

1. **RAG.** Break a document into passages, retrieve candidates, rerank them and decide which answer is grounded in the evidence. [Original RAG paper](https://arxiv.org/abs/2005.11401)
2. **Tools and context.** Match a request to a tool description, identify missing inputs, inspect the result and choose a safe response to failure.
3. **MCP.** Place the host, client and server on a diagram, distinguish resources from tools, discover capabilities and trace a mock exchange. [MCP architecture](https://modelcontextprotocol.io/docs/learn/architecture)
4. **Agent workflows.** Compare a fixed sequence with an agent deciding what to do next. Set a stopping condition and a boundary for actions that require approval.
5. **ADK.** Use Google's Agent Development Kit as the example framework. Arrange agents, tools and session state, then interpret an evaluation trace. [ADK documentation](https://adk.dev/)
6. **OpenClaw.** Trace a synthetic message through a gateway and session, inspect routing choices and flag which actions need confirmation. [OpenClaw gateway architecture](https://docs.openclaw.ai/concepts/architecture)

All exercises can use authored examples, local datasets and mock responses. No agent installation, connected inbox, developer account or external model service is part of taking the course.

## Suggested paths through the library

| Goal | Suggested sequence |
|---|---|
| Prepare for a DSA interview | Open 03 first → use 01 and 02 for targeted refreshers → return to mixed prompts in 03 |
| Prepare for a systems interview | 14 → 16 → 17 → 18 → 19, with 07 for short verbal questions |
| Strengthen university CS | 05 → 01 → 02 → 04, then 08 → 09 → 10 → 11 |
| Understand modern AI deeply | 06 → 23 → 24 → 25 → 26 → 27 → 28. Visit 22 for search, planning and decision-making. |
| Understand what happens behind a web application | 14 → 15 → 20 → 16 → 13 → 18 |
| Improve engineering workflow | 33 → 32 → 31, with 29 and 30 for interface design |

**Recommendation for the first collection.** Pilot one eight-lesson subsection each from 17, 03 and 27. This tests three quite different forms of visual reasoning. Then complete Distributed Systems first. Keep the rest of this long-term menu out of the learner-facing catalog until a playable unit exists.


---

<!-- Original file: docs/03-Opening-collection.md -->
<!-- Original Markdown link targets, in order: 05-BitLearn.md, 02-Course-menu.md, 01-Platform-plan.md, 04-Decisions.md -->
> **Earlier planning draft** · See the [current BitLearn plan](README.md#bitlearn--parts-127) for the chosen name, desktop website, expanded catalog and Machine Learning release.

# The first 24 lessons

**Three independently playable subsections.** Each contains eight lessons. They sample the long courses before we invest in a full catalog. All 24 core activities are visual. Two optional code panels in the DSA subsection arrive prefilled. Nothing requires an empty editor.

[Course catalog](#the-cs-curriculum) · [Website plan](#bitflip--a-personal-computer-science-lab) · [Technology and feature decisions](#decisions-and-the-0-technology-plan)

## 17.3 · Distributed Systems — Replication and stale reads

**Visual language** · Three rounded server blocks hold cards stamped with version numbers. A small triangle marks the leader. A packet slides between blocks only when the learner presses Step or Play. The screen always shows the last version each server applied.

**Assumptions for this unit** · One fixed leader, two followers, one record and an ordered stream of committed versions. A write can be acknowledged before every follower applies it. Reads ask for the latest value of a single record at the chosen replica. No failover or conflicting writers in this unit.

| Lesson | Target time | What you do | What you should see |
|---|---:|---|---|
| 1 · One write, three copies | 40 sec | Tap a new value at the leader. Predict how many replicas already have it. | A committed write can precede propagation to a follower. |
| 2 · Received versus applied | 2 min | Deliver a packet to B, then advance its application separately. | A message in a queue does not yet change the readable version. |
| 3 · Which value comes back? | 2 min | Pick a read destination while B and C lag by different amounts. | The same request can reach different versions. |
| 4 · I just saved that | 4 min | Reproduce a stale read after a successful write. Rewind and change only the read destination. | A client's observed value can go backward. |
| 5 · Remember the minimum | 3 min | Attach the acknowledged version to the next read. Select all eligible replicas. | A follower can safely serve this session once it has caught up enough. |
| 6 · Read twice, go backward | 3 min | Read a version written by someone else, then read from a lagging follower. | Monotonic reads protect earlier observations, including other people's writes. |
| 7 · What if the leader is unreachable? | 5 min | Try waiting, routing elsewhere or reporting that a fresh-enough read is unavailable. | The required guarantee determines which options are honest. |
| 8 · Final challenge — Keep the promise | 7 min | Route four reads through changing replica states. Meet the requested guarantee and explain one wait. | Freshness, latency and availability can require different decisions. |

**Estimated first pass** · 26 minutes 40 seconds, spread over as many sessions as desired.

### Play lesson 4 now

A label has changed from **Draft** to **Ready**. Your write succeeded at version 8. The application sends the next read to whichever server responds fastest.

| Replica | Last applied | Value | Response time |
|---|---:|---|---:|
| A · leader | 8 | Ready | 80 ms |
| B · follower | 7 | Draft | 12 ms |
| C · follower | 8 | Ready | 25 ms |

**First prediction** · Which value will the fastest response show? Choose A, B or C, then name the value.

**Experiment** · The fastest response comes from B. A blue line connects the successful write at A to the request that read Draft at B. Slide the timeline back. All three servers keep their current state. You may change the read destination exactly once.

**Second prediction** · Which server gives the quickest response that reflects at least your successful write?

**Feedback by choice**

- **A** — “Your change is visible. Another replica already has version 8. Can you save 55 ms?”
- **B** — “B answered in 12 ms. Its card still says 7. What number did the write confirmation give you?”
- **C** — “C has applied version 8 and answers in 25 ms. You kept the promise without returning to the leader.”

**Name the concept** · Read-your-writes means a later read in this session should reflect your completed write or a subsequent version. The version check works under the single ordered history assumed here. It does not ensure the newest global value.

**New case** · A holds version 10. B holds 8. C holds 9. Your last successful write was version 8 and you have since read version 9. Is B sufficient if you require only read-your-writes? What if you also require monotonic reads?

**Answer** · B meets the write floor of 8. Monotonic reads require at least 9 because you have already observed it. A and C qualify for both. The lesson tests the distinction by changing a single fact about the session. [Read-your-writes reference](https://jepsen.io/consistency/models/read-your-writes)

**Open sandbox** · Alter replication delays, choose what the session remembers, change destinations and compare response times. A text view lists versions in order. Any replay can become a fresh challenge by hiding the returned value.

---

## 03.4 · DSA to Pass Interviews — Binary search and boundaries

**Visual language** · Each tile shows its index above its value. Brackets mark the remaining interval. A hatched region marks discarded positions. A separate marker records the best answer still under consideration.

| Lesson | Target time | What you do | Interview skill |
|---|---:|---|---|
| 1 · Can I discard this half? | 45 sec | Inspect one sorted value and shade the impossible side. | Say what assumption makes elimination safe. |
| 2 · The search must shrink | 2 min | Repair an update that keeps revisiting the same midpoint. | Explain progress and termination. |
| 3 · One interval convention | 3 min | Move left-inclusive and right-exclusive brackets around a small array. | Keep the search range and insertion position distinct. |
| 4 · Equal is not enough | 4 min | Find the first matching value among duplicates. | Recognize a boundary problem inside an exact-match prompt. |
| 5 · Missing targets | 3 min | Insert a missing number at the beginning, middle or end. | Return an insertion point and check existence separately. |
| 6 · Binary search on the answer | 5 min | Find the smallest capacity that allows a fixed-order shipment within a day limit. | Identify and defend a monotone feasibility test. |
| 7 · Catch the boundary bug | 4 min | Find the smallest input that breaks a proposed rule. Optionally run prefilled Python. | Explain the bug using an invariant and a counterexample. |
| 8 · Final challenge — Choose and defend | 7 min | Solve an unlabeled minimum-feasible-speed prompt. Select an invariant, state the cost and answer a follow-up. | Defend the strategy under changed assumptions. Optional Python reveal. |

**Estimated first pass** · 28 minutes 45 seconds.

### Play lesson 4 now

**Prompt** · Find the first index whose value is at least 5.

| Index | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Value | 1 | 3 | 5 | **5** | 5 | 8 | 11 |

**You looked at index 3 and found 5. What next?**

- Return index 3.
- Keep index 3 as a possible answer and investigate smaller indices.
- Throw away indices 0 through 3 and continue right.

Choosing the first answer lights up a second 5 at index 2. “You found a match. Which word in the prompt are we still checking?” Choosing the third answer highlights the discarded candidates. The middle choice is correct.

**Step through the reasoning.** We use a range that includes its left end and excludes its right end. The right boundary can still be the eventual insertion position.

| Step | Indices still to inspect | Inspect | Fact learned | Next boundaries |
|---|---|---|---|---|
| 1 | 0 through 6 | Index 3 holds 5 | The first qualifying position is at or before 3. | Left 0, right 3 |
| 2 | 0 through 2 | Index 1 holds 3 | Positions 0 and 1 are too small. | Left 2, right 3 |
| 3 | 2 only | Index 2 holds 5 | Position 2 qualifies. | Left 2, right 2 |

**Answer** · The boundaries meet at index 2. Every value to its left is below 5. Every existing value from that index onward is at least 5.

**Interview follow-up** · Change the target to 6. The answer is index 5, where the value is 8. The target need not occur in the array. Change it to 12 and the insertion point is 7, just after the final item. An empty input gives 0.

**Cost check** · With constant-time indexed access, each comparison cuts the remaining search roughly in half. The iterative approach uses logarithmic time and constant auxiliary space. In lesson 6 a feasibility check can itself require a complete scan, so learners must account for that additional cost.

**Optional code surface** · A later lesson opens the corresponding working Python example. Edit the numbers or one comparison, run, then inspect each midpoint. The visual solution stays available for reference. Typing and reading code are optional.

---

## 27.3 · Large Language Models — Attention

**Visual language** · A single row of token tiles above a grid. Selecting a token highlights one row of scores. A shutter covers positions the token cannot use. Selecting an output reveals the contributions from each allowed value. Weight labels and numbers accompany the color scale.

**Assumptions** · A single causal self-attention head in a decoder-only model. Start with scalar values and precomputed scores. Later expose the small vectors. Keep the output of this head distinct from the eventual next-token probabilities.

| Lesson | Target time | What you do | What it teaches |
|---|---:|---|---|
| 1 · Where can this token look? | 40 sec | Select the current position and mark which earlier or current positions it may use. | A causal dependency has a direction. |
| 2 · Queries, keys and values | 3 min | Hold the keys fixed and change the query. Then change only a value. | How weights are chosen and what information is mixed are separate questions. |
| 3 · From similarity to a score | 4 min | Multiply paired coordinates, add them and apply the scale factor. | Where one attention score comes from. |
| 4 · The future token | 3 min | Move a mask over a three-token example and compare the output. | An unavailable position must contribute no probability mass. |
| 5 · Turning scores into weights | 4 min | Compare equal and unequal scores, then shift all visible scores by the same amount. | Softmax normalizes relative scores. |
| 6 · Mix the values | 3 min | Change one value and predict how much the output moves. | Weighted contributions can be traced numerically. |
| 7 · All positions at once | 5 min | Fill the allowed cells of a causal grid and inspect each row. | Parallel training can respect the order constraint. |
| 8 · Final challenge — Find the leak | 6 min | Diagnose a wrong mask, repair it and compute a new row with different scores. | Separate masking, weight normalization and value mixing. |

**Estimated first pass** · 28 minutes 40 seconds.

### Play lesson 4 now

**Prompt** · At position 2, this decoder should use positions 1 and 2, including itself. During training the full sequence is on screen. Can position 3 influence the result?

| Position | 1 | 2 · current | 3 · future |
|---|---:|---:|---:|
| Precomputed score | 0 | 0 | 0 |
| Value | 2 | 4 | 12 |
| Weight with the mask missing | ⅓ | ⅓ | ⅓ |

**Try it without the mask.** Equal scores give equal weights. The output is 6. Change only the future value from 12 to 30. The output becomes 12. The current position can now depend on information that should be unavailable.

**Repair it.** Cover the third score before normalization. The two allowed positions each receive half the weight. The output is 3, independent of the hidden value.

**A tempting mistake.** Set the future contribution to zero after normalization and leave the other weights unchanged. That gives 2. Ask the learner to add the remaining weights. They sum to two thirds. Removing the masked position before normalization or correctly renormalizing the allowed weights yields 3.

**Fresh check.** Give the first two visible positions normalized weights of one quarter and three quarters, with values 8 and 4. Hide a future value of 900. The correct output is 5. Ask which input can change without changing this row. Then ask whether 5 is the probability of the next token. It is a scalar head output in this simplified model.

**Go deeper.** Reveal how the scores arise from a scaled query–key dot product. Show different values for the same attention weights, then place two heads side by side in the next subsection. [Transformer architecture and masking](https://arxiv.org/abs/1706.03762)

## What the editor needs to capture

| Field | Distributed Systems | DSA | LLMs |
|---|---|---|---|
| Starting state | Replica versions, delays, session floor | Sorted input, target, bounds | Tokens, visible scores, values, mask |
| Allowed actions | Step, route, deliver, apply, wait | Inspect, move bounds, mark a candidate | Cover, uncover, adjust a score or value |
| Evidence of a misconception | Picks the fastest stale replica | Stops at any equal element | Zeros a value and keeps the wrong denominator |
| Correctness test | Required version and stated objective | First qualifying position and justified elimination | Visible weights and output, within a stated rounding tolerance |
| Accessible alternative | Ordered event log with status table | Numbered list with explicit bracket controls | Numeric grid with labeled visibility toggles |
| Explore freely | Change delays and requirements | Edit the array or target | Change scores, masks and values |

**Total guided time estimate** · 84 minutes 5 seconds across 24 lessons. These are planning estimates. Optional explanations, coding, repeated attempts and open labs are outside the estimates.

## What makes the pilot a useful test

- Can you start each investigation from its first sentence and picture?
- Can you predict the result, undo an action and explain why the answer changed?
- Does a second example expose memorization of the earlier answer?
- Can every core activity be completed on a phone, without a keyboard or account?
- Can the same editor produce a second example using different content and the same interaction?
- Does the interface stay responsive when a large optional module is unavailable or loading?

A full course ends with a cumulative interactive challenge. These three subsection challenges provide an earlier test of that format. They do not imply completion of the corresponding full courses.


---

<!-- Original file: docs/04-Decisions.md -->
<!-- Original Markdown link targets, in order: 05-BitLearn.md, 01-Platform-plan.md, 02-Course-menu.md, 03-Opening-collection.md, 01-Platform-plan.md -->
> **Earlier planning draft** · See the [current BitLearn plan](README.md#bitlearn--parts-127) for the chosen name, desktop website, expanded catalog and Machine Learning release.

# Decisions and the $0 technology plan

[Product brief](#bitflip--a-personal-computer-science-lab) · [Curriculum](#the-cs-curriculum) · [Pilot lessons](#the-first-24-lessons)

**Constraint** · The complete learning experience should run on hardware you already own. No paid service, cloud backend, third-party runtime request, hosted model, user account or API key should be required. This plan interprets “no APIs” as no external service dependency. The application would use the device's own browser capabilities and bundled libraries internally.

The first installation needs a way to obtain the app and optional packages. These can be delivered as local files. The regular learning flow must work without internet access after setup. Avoid runtime downloads from public content delivery networks, third-party fonts, tracking scripts, remote grading and cloud-based fallbacks. External reading links are optional.

## 1 · Selected features

All 13 choices from the original technology list are retained. The order below separates decisions about scope from recommendations about which part to try first.

| ID | Selected feature | What it means in this product | First useful milestone |
|---|---|---|---|
| **T1** | AI teaching assistant | Ask a local model to explain a selected step using curated lesson material. Keep non-generative hints available independently. | Compare answers on the same three misconceptions as the pilot. |
| **T2** | Python execution | Open a ready-to-run example, edit a small part, run, stop and reset. | Two optional examples in binary search. |
| **T3** | Interactive SQL | Query a small disposable local database, inspect results and restore the original rows. | Databases and Management, joins and grouping. |
| **T4** | Live code visualization | Highlight the active line beside bounds, variable values and the simulator on supported examples. | Trace one search, then rerun a changed input. |
| **T5** | Rewindable execution | Pause, step back, branch from a past state and compare outcomes. | First distributed systems lesson. |
| **T9** | Neural network playground | Move examples and weights, change activation, train a tiny network and inspect loss. | A two-feature nonlinear classification problem. |
| **T10** | Circuit and CPU designer | Link gates and registers, pulse the clock, inspect a truth table and execute tiny instructions. | An adder, then a four-bit teaching processor. |
| **T11** | Network and distributed systems simulator | Schedule local simulated events, delay messages, inspect replicas and inject failures. | The replica timeline grows into a network lab. |
| **T15** | Knowledge graph | Navigate concepts, prerequisites and uses in other courses. | A graph of the three pilot subsections and their dependencies. |
| **T17** | Spaced review | Revisit a changed example using locally stored skill evidence. | A review queue with reasons, snooze and no penalties. |
| **T21** | Collaborative editor | Manually pair two editors for a private session on a compatible local network. | Share one prefilled Python buffer with separate Run buttons. |
| **T24** | Mobile app | Install the app on a phone, continue lessons offline and use touch controls. | Test a home-screen install on the target phone. Consider a local wrapper if needed. |
| **T25** | Visual lesson editor | Assemble steps, configure diagrams, write feedback, test outcomes and save a course locally. | Recreate a second version of a pilot lesson without editing application source. |

**Explicit exclusions** · Language courses, competitive programming, compulsory blank-editor tasks, mascots, story campaigns, XP, streaks, social feeds, public profiles, friends, billing and a hosted back office. T21 is a deliberate private utility. GitHub, MCP, ADK and OpenClaw are course topics. They do not require connected services.

## 2 · My recommended stack

| Area | Choice | Why it fits |
|---|---|---|
| Application | React, TypeScript and [Vite](https://vite.dev/guide/build) producing static files | One interactive personal app with no need for a server-rendered catalog, accounts or an application backend. |
| Local installation | A stable local address on the computer, a bundled app shell and [service workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API) for offline assets where supported | Keep the installed experience independent of paid hosting. Avoid relying on double-clicking an HTML file for advanced browser features. |
| Lesson content | Versioned local course bundles, typed activity settings, illustrations and reference cases | The same bundle feeds the lesson player, editor, map and review queue. |
| Personal data | [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) plus exportable backup files | Keep history and authored work under personal control. Browser storage can be [evicted or cleared](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria). |
| Drawing and motion | Semantic controls, SVG, CSS transitions and Canvas for dense plots. Consider [React Flow](https://reactflow.dev/) only for editable diagrams. | Most lessons involve a handful of labeled objects. Keep large rendering packages off the normal path. |
| Computation | Small deterministic simulators, [web workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers) for expensive work, optional WebAssembly packages | Keep playback controls usable during execution or training. |
| Verification | Recorded reference runs, tests for simulator rules and [Playwright](https://playwright.dev/docs/intro) browser tests | Check both reasoning and interaction. Include a manual pass on the actual laptop and phone. |

A local file server can serve the packaged app on the same computer. It needs no remote backend or keys. Keep its origin stable so that the browser can find existing data. A fresh installation on another device imports a backup explicitly. No automatic cross-device sync is assumed.

## 3 · What “rewind” and “live code” mean

**Simulations.** Record the starting state, content edition, controlled randomness and ordered actions. A rewind restores an earlier step. Changing an action creates a second trace so the original result can remain visible. A packet's delivery and its application are separate events. The timeline states which one changed the result.

**Python.** Use [CodeMirror](https://github.com/codemirror/dev) for a small editor and [Pyodide running in a worker](https://pyodide.org/en/stable/usage/webworker.html) for selected examples. Package the interpreter locally and load it only after the learner requests code. Keep examples short and use a limited supported library set. [Pyodide compatibility details](https://pyodide.org/en/stable/usage/wasm-constraints.html)

**Visualization.** For a search example, capture the active line and selected local values. The diagram follows that recorded trace. When a user changes the example, record a new run. If an edit no longer produces the expected variables, show ordinary output with a clear message and a restore option. Recorded playback covers observed states. Rewinding an arbitrary program with external effects is outside the design.

**Run controls.** Preserve unfinished edits. Provide stop, timeout, output limits, a disposable environment and restrictions on network and personal storage access. Use a separately isolated execution context and review its boundaries before enabling arbitrary edits. A worker helps responsiveness. It still needs a separate isolation design. See [MDN on sandboxed frames](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe) and [content restrictions](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP).

**SQL.** [PGlite](https://pglite.dev/) can run Postgres in WebAssembly. Give every exercise its own synthetic tables, editable prefilled query and reset. Compare result sets while respecting whether the task requires ordering. Use the event simulator for multi-client transaction schedules so their order remains controllable.

## 4 · A tutor that runs without a service

The tutor has two independently usable parts.

1. **Always available explanations.** Every authored mistake can carry a pointer, a smaller worked example and the full explanation. A local index finds related definitions. These are deterministic lesson features. Label them “Hint” and “Show why.”
2. **Optional local AI.** Load a small, license-compatible model from a local package on supported devices. Start with [Transformers.js configured for local assets](https://huggingface.co/docs/transformers.js/en/custom_usage) and [ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/deploy.html). Disable remote model fetching and package model weights, tokenizer and runtime files together. Evaluate [WebLLM](https://webllm.mlc.ai/docs/) as an alternative on devices with suitable WebGPU support if generation speed is a problem.

**Example prompt available to the learner** · “I can see version 8. Why did it tell me my read was wrong?” The tutor can receive the selected replica, session's last write and last read, the lesson's guarantee and an approved reference explanation. It should identify the missing distinction in two or three sentences. The answer checker still comes from the simulator.

**Cost and speed rule** · Never download model weights in the background during a normal lesson. Show the package size and device requirements before installation. Initialize only on request. Allow cancel and unload. Choose an actual model only after measuring quality, memory and first-response time on the intended machine. If the machine cannot run a useful model well, keep the written explanations available and label the AI feature unavailable. No hosted fallback.

**Separate the two ML experiences.** A neural network playground needs only a tiny, inspectable local calculation. Teaching transformers can use precomputed matrices and small deterministic examples. Neither depends on installing the AI tutor.

## 5 · Private collaborative editor, without a social platform

**Proposed scope for T21** · Two devices, one ephemeral shared text buffer, local network only, entered deliberately from a coding exercise. No directory, accounts, room service, messaging or matchmaking.

- Both devices open their installed editor. One creates an offer and the other sends an answer back. Exchange the complete connection details manually by copy or local transfer. A scan option can be added if the payload and devices permit it.
- Use [WebRTC data channels](https://developer.mozilla.org/en-US/docs/Web/API/RTCDataChannel) for the peer link, with manual [signaling](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Connectivity) and no public STUN or TURN servers. Without those servers [connection attempts are limited to local peers](https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/RTCPeerConnection).
- Use [Yjs](https://docs.yjs.dev/) to merge simultaneous edits. Share only the open buffer. Each person decides whether to run a snapshot locally. A peer edit must never trigger execution automatically.
- School Wi-Fi, client isolation, browser restrictions and device firewalls can prevent pairing. Keep standalone editing usable and offer local file exchange as a fallback. This design cannot promise cross-internet live collaboration.

## 6 · Mobile without subscriptions

Start with an **installable web app** that can run offline. Use the same content and simulators on both screen sizes. A saved home-screen icon alone is insufficient. Test an offline relaunch, restoring a trace and touch input.

[Installable web apps require HTTPS or a local loopback origin](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable). A laptop's localhost refers to the laptop. A phone opening the laptop's ordinary HTTP LAN address does not get the same installation conditions. Plan either a locally trusted HTTPS setup for installation or a local device package that embeds the assets. A trusted local setup requires configuration on the user's devices.

If a web install is unsuitable, assess a [Capacitor wrapper](https://capacitorjs.com/docs) for the target operating system. Check local installation and signing requirements before committing to native packaging. App-store distribution and paid developer programs are outside the budget. The mobile delivery method depends on the phone. The design can still be tested at small sizes from the outset.

**Device handoff** · Export a portable file containing the progress records, saved experiments and content editions. On import show the changes, retain differing attempts and keep both drafts on conflict. Exclude tutor model files and transient collaboration data from normal backups.

## 7 · Visual Lesson Studio

The editor is for one author. It should make routine content changes possible without touching application code.

| Stage | Author action | Preview or validation |
|---|---|---|
| Organize | Select course and subsection, title a lesson, pick one skill and link prerequisites | Preview placement in the course and knowledge map. |
| Compose | Add a prompt, illustration, prediction, interaction, explanation and fresh check | Reorder steps and see the student view immediately. |
| Configure | Choose an existing simulation, set starting values and decide which controls are visible | Step through the exact initial state and reset it. |
| Assess | Mark accepted outcomes, reasoning checks and alternative correct cases | Run a correct attempt, a common mistake and an edge case. |
| Teach | Attach feedback and progressive hints to observed mistakes | Preview what happens after each wrong turn. |
| Adapt | Add labels, text equivalent, reduced-motion sequence, review variant and optional code | Check phone width, keyboard controls, both themes and code-free completion. |
| Save | Publish to the personal library, keep a prior edition and export a backup | Reopen from Learn, resume, then test rollback without erasing progress. |

**Example authoring test** · Duplicate “I just saved that.” Set the write floor to 14, replica versions to 15, 13 and 14, and response times to 45, 9 and 20 ms. The editor should show why the 9 ms option fails and accept 20 ms as the fastest eligible reply. A completely new interaction type still requires a new simulator. Reusing an existing one should require only content and settings.

## 8 · Proposed performance and reliability checks

These are design targets for future measurement on the actual devices. No performance claims have been tested.

| Check | Initial target |
|---|---|
| Returning to a normal installed lesson | Ready for input within 1 second on the primary laptop and 2 seconds on the target phone, with the lesson already local |
| Ordinary taps, stepping and scrubbing | Visible response within 100 ms for at least 95% of sampled actions |
| Diagram movement | Aim for 60 frames per second on the main device. Reduce decorative motion before sacrificing input responsiveness. |
| First screen | Zero model, Python, SQL, collaboration or authoring modules initialized unless the destination requires them |
| Slow optional tools | Show an immediate loading or cancel state. A cold model or interpreter can take longer. Keep the rest of the lesson available. |
| Offline check | Start with the external network disconnected. Open a lesson, run a stored lab, save, quit and restore. Inspect for zero third-party runtime requests. |
| Data durability | Export and reimport into a separate profile. Compare progress, notes, saved traces and authored lessons. Confirm a version change preserves earlier progress. |
| Input and display | Complete pilot lessons with touch and keyboard, dark and light themes, reduced motion and large text. |
| Local tutor | Test all built-in wrong turns and a correct alternative. If the model contradicts the checker or invents facts, narrow the task or disable generation for that case. |
| Shared editor | Pair supported devices on the same network, type concurrently, disconnect and recover. Verify that peer text cannot trigger a run. |

## 9 · Remaining choices

The thirty original answers are incorporated. These are useful refinements for a future conversation. None blocks the planning draft.

1. **Name.** Keep Bitflip as the working name, choose another name from the [shortlist](#bitflip--a-personal-computer-science-lab), or try a different direction?
2. **First complete course.** After the samples, should Distributed Systems, DSA to Pass Interviews, Machine Learning or Large Language Models be the first full course?
3. **Mobile target.** Which phone and browser should define the installation and speed tests? This affects T24.
4. **Private pairing.** Does T21 mean sharing a code editor with someone on the same Wi-Fi, or primarily moving your own work between devices? The latter can start with local backup transfer.
5. **Tutor priority.** Would a high-quality offline tutor on the laptop plus authored hints on the phone meet the goal if the phone cannot run the model smoothly?


---

<!-- Original file: docs/archive/first-draft/01-Platform-plan.md -->
<!-- Original Markdown link targets, in order: 02-Course-menu.md, 03-Opening-collection.md, 04-Decisions.md, 04-Decisions.md, 03-Opening-collection.md, 04-Decisions.md -->
# A computer science lab you can rewind

**Planning draft** · No implementation decisions are final. The concept is a CS-only learning website where learners can predict what a computer will do, run a small experiment, rewind it, change one rule and prove their understanding in a new situation.

| To make this decision | Read this |
|---|---|
| What should the platform feel like, and how should it work? | This plan |
| Which subjects are worth teaching? | [Course menu · 20 areas and 16 standalone ideas](#what-should-we-teach) |
| Could the actual lessons be fun and rigorous? | [One concert, three mysteries · 36 lessons and three worked examples](#one-concert-three-mysteries) |
| Which features, technologies and integrations should we choose? | [Decision sheet · start with the first eight questions](#design-the-platform-together) |

## 1 · The pitch

**Homepage headline** · *Two people just bought the last ticket.*

**Next line** · *You control the order of events. Can you find out how it happened?*

The first thing a visitor sees is a seat, two phones and a button for each buyer's next action. In under a minute, the visitor can cause or avoid a double booking. When two confirmations appear, the page offers **Rewind one step**. When only one appears, it asks **Can you get both phones to say yes?** The rest of the site opens from that experiment.

[Brilliant's CS offering](https://brilliant.org/cs/) and its [learning paths](https://brilliant.org/help/features/what-are-learning-paths/) are useful references for guided sequences, short interactive problems and checks. Our distinctive feature would be letting a learner **inspect the history of a system and branch from any decision**. A person who learns the controls in a ticket puzzle should recognize them in an algorithm, a processor and a neural network.

### The people to design for first

| Learner | Question they bring | First route | What a good outcome looks like |
|---|---|---|---|
| Curious beginner | “Could I understand programming?” | No-code gate puzzle → F1 → optional Python | They change a rule and predict the result on a new case. |
| CS student | “I have seen binary search. Why do my bounds keep breaking?” | Search for a concept → A1 boundary challenge → targeted review | They explain which positions remain possible and why the range shrinks. |
| Working developer | “How did the app sell one seat twice?” | C1 challenge → counterexample → B3 or S1 when available | They reproduce the failure and defend a fix under stated assumptions. |

**Recommended primary audience** · Curious beginners and early CS students. Offer experienced learners a “Try the challenge” shortcut. Advanced depth is a separate choice from reading level. A demanding lesson can still use plain language.

**Scope rule** · Every lesson should teach a computational idea or a skill needed to build, reason about or evaluate computing systems. Math earns a place when it explains something concrete, such as why a dot product changes lighting. Ethics earns a place through choices such as how a ranking rule distributes attention.

## 2 · How the library fits together

| Level | Job | Example |
|---|---|---|
| Subject area | Groups related courses and explains how to start | Algorithms |
| Course | A promise a learner can complete and a final task | Search Without Guessing |
| Subsection | One coherent cluster of skills | Halving the search space |
| Lesson | One playable investigation | Five looks before showtime |
| Step | A single meaningful action | Reveal a card and indicate which positions are impossible |
| Skill | Reusable evidence across lessons | Preserve all possible answers when narrowing a range |

**Standalone topics** · A topic ending in @ becomes one course with its own subsections, lessons and completion. It can appear in several collections. For example, Recursion@ could appear in Programming, Algorithms and Languages while keeping one progress record. The @ is planning shorthand. Learners see the course title.

**Paths** · A path is an ordered playlist of existing courses for a goal such as “Understand a web request.” It can include a standalone course. Assign prerequisites to specific skills, offer a short bridge when one is missing and allow learners to proceed. Avoid creating a second copy of the lesson for another path.

**Search vocabulary** · A search for “off by one,” “less than or equal” or “last index” can surface a specific boundaries lesson. Show why the result matched, its parent course and the smallest useful prerequisite. A result that requires typing should indicate that before a mobile learner opens it.

## 3 · The website, screen by screen

Start with four learner destinations, **Home**, **Explore**, **Practice** and **Notebook**. Keep global search and account controls nearby. Add a separate Labs destination when several open-ended simulations exist. The first version can keep experiments within their courses.

| Screen | What appears first | Primary action | A detail worth getting right |
|---|---|---|---|
| Public home | Playable ticket puzzle, then three course previews and a sample result | Try a move | Offer “Browse all courses” immediately for learners with a specific goal. |
| Optional welcome | Goal, comfort level and preferred activity | Get a starting point | Ask after the first useful action. Make the questions skippable and editable. |
| Learner home | Resume card with the exact paused problem, one small review and one next choice | Continue | If new, show one recommended starting problem. If caught up, offer a new challenge. |
| Explore | Search, subject areas, standalone courses and goal paths | Preview a course | Filters for depth, estimated time, coding requirement, language and device needs. Keep the learner's filter state on return. |
| Subject page | What the area helps you explain, starter course and related choices | Find my level | Show full courses and focused electives. Only advertise content that exists. |
| Course overview | A working miniature, outcomes, assumed skills, approximate time, four subsections and a preview of the finale | Start, resume or try the challenge | Expand the current subsection and show completed, skipped and available lessons distinctly. |
| Subsection | One goal, its three lessons and a short readiness check | Enter the next problem | Let a learner revisit any step without losing their current place. |
| Lesson | One question, the experiment, the current state and controls | Predict, step or check | Keep the task visible during feedback. Preserve the learner's work after an error. |
| Course finale | Unfamiliar problem, success criteria, scratch space and a test panel | Test a solution | Accept multiple valid strategies. Explain what the tests covered and what remains untested. |
| Practice | A short mix of due concepts, reasons and estimated duration | Start a set | Let the learner swap a problem, review the lesson or stop after one. |
| Notebook | Saved replays, personal explanations, bookmarks and projects | Reopen an experiment | Save the lesson version and starting conditions. Mark older examples clearly after revisions. |
| Progress | Skills demonstrated, evidence still needed and next suggested challenges | Inspect a skill | Link every label to a specific task. Make completion and independent performance separately visible. |
| Account and help | Save or sync, accessibility, reminders, privacy, export, deletion and issue reporting | Adjust preferences | Put a short “Report a problem” action on every lesson, with a preview of what gets sent. |
| Author workspace | Drafts, reviewers, interactive preview, test cases, versions and learner reports | Preview as a learner | Begin with a structured editorial template. Build a dedicated editor only when authoring volume warrants it. |

### Four journeys worth rehearsing

1. **Guest to learner.** A visitor follows a link to a puzzle, finishes a trial, sees one related course and chooses whether to save across devices. Preserve the attempt either way. Explain that guest progress belongs to this browser and can disappear if local data is cleared.
2. **Returning learner.** “You had narrowed 31 possible passes to 7.” Resume at that state, with a two-action recap or restart. Keep the earlier attempt available for comparison.
3. **Experienced learner.** A learner opens A1 directly, solves a fresh challenge and gets credit for demonstrated skills. Offer the two missing boundary lessons. Leave every skipped lesson available.
4. **Stuck learner.** After a repeated mistake, offer to replay the first divergence, work a smaller example or visit a prerequisite. Return them to the exact original state after the detour.

### What the interface should feel like

**Recommended direction** · A calm, illustrated technical workbench. Warm light background, ink-dark text, restrained blues for the learner's actions and amber for changed state. Pair every color with a label, shape or icon. Keep code and counters in a legible monospace face. Give each course a visual object such as a wristband, stack of cards or pair of phones.

**Wide screens** · The experiment takes roughly two thirds of the workspace. The prompt, current prediction, hints and explanation take the rest. Pin step controls below the experiment. A small history strip lets the learner select any past decision. Show a second run only on request.

**Phones** · Stack the prompt, experiment and primary action. Use one move per tap, a list alternative to diagrams and an expandable history. Collapse code into an optional panel. If a future project genuinely needs a keyboard, offer an equivalent reasoning exercise plus a way to save the typing task for later.

**Motion and access** · Animate a changed value only when it helps explain causality. Provide pause, single-step, undo, reduced motion and a text account of changes. Avoid drag-only interactions, time pressure, sound-only cues and color-only state. Set [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) as the design target and test the core interactions with keyboard, screen reader, zoom and touch.

## 4 · How to make lessons worth playing

**Default length to test** · Five to ten minutes for a concept, fifteen to twenty-five for a final challenge. A subsection has two guided investigations and a third lesson that asks the learner to use the idea with less help. The opening collection ends each course with a project in that third slot. Adjust durations after observing learners.

| Moment | What the learner sees or does | Why it is there |
|---|---|---|
| Hook | A specific failure, mystery or goal | Gives the learner a reason to care about the concept. |
| Predict | Choose an outcome or mark a region before running anything | Makes the learner's current model visible. Allow “I don't know yet.” |
| Experiment | Advance, stop, change one choice and replay | Connects a decision to its consequence. |
| Explain | Point to the first relevant change, then see the formal concept and a concise example | Connects intuition to vocabulary and, where helpful, notation. |
| Repair or create | Update a rule, route, program or structure | Requires constructing a solution. |
| Use elsewhere | Solve the same underlying problem with a new surface story and different values | Checks whether the idea travels beyond the tutorial. |
| Save | Choose a replay or write a one-line takeaway | Leaves something personal to return to. |

The [Institute of Education Sciences practice guide](https://ies.ed.gov/ncee/wwc/PracticeGuide/1) informs the use of worked examples, retrieval, later review and explanation. The lesson lengths, thresholds and review intervals here are hypotheses to test.

### A small library of interactions

| Reusable format | Learner action | First use | Later reuse |
|---|---|---|---|
| **State table and rule editor** | Step, inspect values and change one rule | Gate scanner | CPU registers, lifetime diagrams, function calls |
| **Ordered collection** | Reveal, select a range, reorder or partition | Sorted pass IDs | Queues, sorting, memory pages |
| **Event timeline** | Advance one actor, drop an event or compare orderings | Double booking | Threads, networks, event loops, distributed systems |
| Graph builder | Connect nodes and watch a signal propagate | Route around a closed link | Logic circuits, syntax trees, neural networks |
| Query workbench | Predict rows, run a query and trace where each row came from | Duplicate guest counts | Analytics, indexes, data cleaning |
| Parameter experiment | Turn one control and compare runs against a goal | Fit a line to points | Rendering, audio, sensors, queueing |
| Code and test bench | Edit real code, run visible cases and inspect a failing input | Python version of a gate rule | Data structures, testing, small projects |
| Counterexample challenge | Find the smallest input that defeats a claim | Unsorted guest list | Proofs, algorithm design, testing, model evaluation |

Start with the first three formats. Share prediction controls, history, hints and accessible text between them. Each new format should have a second plausible course that will use it. A strong one-off can still be worth it if it teaches something the existing formats cannot.

**Replay contract** · A replay remembers the lesson edition, initial values, random seed where applicable and ordered choices. Rewinding then changing a choice creates a second run and keeps the original. A recorded simulation can be replayed exactly under the same rules. For unrestricted code with variable timing or external input, keep a recorded trace and label fresh executions separately.

### Feedback that helps without taking over

- **Mistake specific.** If the learner discards the wrong half, bring back the last visible comparison and ask which values could still match. Explain a correct guess when the reasoning is incomplete.
- **Three hint levels.** Draw attention to a fact, suggest an operation, then work a smaller example. A learner can request the full explanation. Offer a fresh independent attempt afterward.
- **Multiple correct answers.** Grade the conditions that must hold. A route-finding exercise can have several equally short paths. A search lesson can distinguish finding the item from guaranteeing a limit on comparisons.
- **Unexpected answers.** Show a concrete failed case if one is known. If the checker cannot judge a novel approach, say so and offer comparison with a worked example plus an issue report. Keep open reflection separate from automatically scored tests.
- **Failure recovery.** An interrupted run or broken widget never counts as an incorrect answer. Save the last stable step and provide restart, retry or a simpler equivalent view.

## 5 · Progress, practice and motivation

Keep two records. **Course progress** tells a learner where they have been. **Skill evidence** tells them what they have demonstrated. A learner can finish with hints, skip ahead by proving a skill or revisit an old concept without losing progress.

| Skill label | Proposed evidence | Next recommendation |
|---|---|---|
| Seen | Tried the idea or watched an example | One guided attempt |
| Practicing | Solved with help or repeated the same example | A new problem with fewer prompts |
| Independent | Solved an unfamiliar case and answered the key reasoning check unaided | Another context after a delay |
| Retained | Solved a different case independently in a later session | Occasional mixed practice or a harder application |

**Scheduling experiment** · Offer one review at the next session, another around a week later and a later mixed review if it still seems useful. On difficulty, offer a smaller case, then a fresh one. Cap the default set at three items. Display reasons such as “You found the pass, but the last two positions were tricky.” Let the learner dismiss or reschedule.

**Weekly loop** · Choose a personal goal, complete a few investigations, revisit a skill and save a project or explanation. A personal gallery of “things I can explain” is a fitting reward. Keep reminders opt-in. Test optional streaks only if learners want them. Avoid lives, penalties for hints and public rankings in the pilot.

**Social layer, later** · Start with a link to a clean puzzle that opens at the same starting state. A separate opt-in action can share a reviewed replay. Ask for a preview before sharing. Keep notebooks private by default. Private pairs are a more manageable next step than public comments, which bring moderation and safeguarding work.

## 6 · Producing the curriculum

**Ownership** · One person can hold several roles, but make the passes distinct. A subject author specifies the idea, an interaction designer chooses the action, a reviewer tries to disprove the checker, and a learner tests comprehension. Track authorship, review date and the lesson edition.

### The brief every lesson needs

1. One observable learning outcome and the minimum prerequisite skills.
2. A scenario, opening question, initial state and list of permitted actions.
3. The correct reasoning, valid alternative answers, two likely misconceptions and the evidence that separates them.
4. Three graduated hints, an explanation, a fresh check and a later review variant.
5. A reference run, a common wrong run, edge cases and expected outcomes.
6. Text and keyboard equivalents, narrow-screen behavior and a reduced-motion version.
7. A rough time estimate, a method for saving progress and a record of which evidence the learner earns.
8. A source or derivation for technical claims and an explicit note on what a simplified model leaves out.

**Editorial workflow** · Pitch → paper test → interactive draft → subject review → accessibility and device checks → small pilot → publish → revise. Preview the answers and each hint path. Check empty lists, repeated values, interrupted lessons, restart, previous attempts after a content update and alternative correct solutions. Keep an earlier published edition available for old replays or offer an explained migration.

**Scope reality** · Thirty-six lessons imply 36 independent checks and at least 36 review variants if every lesson gets one of each. Those need authoring and review. Measure the hours for the first three representative lessons before estimating the full release. Separate time spent building a reusable simulator from time spent authoring its next example.

## 7 · How the parts would fit together

**Technology is a choice for later.** The [decision sheet](#design-the-platform-together) pairs specific tools with experiences they would enable. These are the responsibilities to plan for regardless of the stack.

| Part | What it owns | Important boundary |
|---|---|---|
| Content library | Courses, subsection order, steps, skill links, variants and published editions | Store lesson meaning separately from its visual presentation. |
| Lesson player | The current prompt, experiment, history, hints and navigation | A page refresh can restore a stable checkpoint. |
| Simulation or code environment | The rules, visible state, controlled inputs and outputs | A simplified model states its assumptions. A real program is labeled as such. |
| Assessment | Valid outcomes, reasoning checks, known misconceptions and hint use | Explain why a case failed. Never treat a timeout of the platform as learner failure. |
| Learner records | Attempts, resume point, independent checks, review queue and saved work | A skill can serve several courses. Keep the learner's notes separate from aggregate analytics. |
| Recommendations | Missing prerequisites, requested goals, recent trouble and due reviews | Begin with transparent rules. Every recommendation should explain itself. |
| Publishing and quality | Review state, reports, test fixtures, rollback and accessibility checks | A correction should preserve earned progress and explain material changes. |

**Account policy to try** · Start as a guest. Offer an account for sync when there is progress worth saving. On sign-in merge completed work, preserve divergent attempts and ask which unfinished run to resume. Give people an export and deletion route. Decide the target age range and launch regions before collecting personal data or enabling classroom, AI or community features.

**Running code** · Begin with authored simulations. If Python is selected, plan a separate, restricted execution environment without access to account data, an interrupt button, resource limits, controlled network behavior and resettable storage. A worker can keep the interface responsive. Treat isolation as its own design and review task. The relevant platform references are [MDN on workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers), [frame sandboxing](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe) and [content security policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP). Client results are appropriate for personal practice. Revisit assessment integrity separately before offering verified credentials.

**Optional AI tutor** · First author the most common hints. Later, let learners explicitly ask for a different explanation of the current step. Show what context would be sent, omit account details and unrelated notebook content, and provide a non-AI route. Require the tutor to use the actual state and lesson objective. Keep the simulator or tests responsible for correctness. Evaluate against known wrong turns, plausible alternate solutions, misleading prompts and requests to reveal the answer. Track cost and instructor corrections before expansion.

## 8 · A release sequence with stopping points

| Stage | Deliverable | Evidence to move on |
|---|---|---|
| **0 · Plan and playtest** | Choose audience, course set and interaction style. Run the three paper activities in [the opening collection](#one-concert-three-mysteries). | People can start a puzzle, describe a discovery and use the idea elsewhere. Confusing instructions have been revised. |
| **1 · One great lesson** | After approval to build, make C1 lesson 04 with step, rewind, a hint, a fresh check, reset, text alternative and resume. | Learners can recover from an error on phone and desktop and identify why two confirmations occurred. |
| **2 · Private mini-library** | Three connected lessons per course, nine total. Add Explore, course pages, guest progress, one short practice set and issue reporting. | A new visitor finds a relevant lesson, finishes a short sequence and resumes it later. At least one author besides the original designer can prepare a variant from the brief. |
| **3 · Opening release** | Expand to 36 lessons, including three finales. Add a notebook, optional sync, review variants and a stable publishing process. | Each complete course passes technical and accessibility review. Returning learners can solve changed cases. Support and authoring effort are understood. |
| **4 · Grow by demand** | Choose D1, B1 and N1, a deeper Python path or a different set based on learner requests. Introduce one new kind of lab at a time. | A new course fills a documented gap and justifies the ongoing maintenance of its tools. |
| **5 · Optional audiences** | Choose one expansion such as classrooms, professional projects, paired play or an AI tutor. | A defined audience asks for it and someone owns privacy, support, reliability and recurring cost. |

**Nine-lesson pilot detail** · Use F1 lessons 01, 04 and 05 with a short introduction to updating a count. Use A1 lessons 01, 04 and 05, ending with a changed deck. Use C1 lessons 01, 02 and 04 with a recap of valid orderings. Each is a short sampler. Name it as such until the remaining subsections are ready.

### What to measure

| Question | Suggested measure | Decision it should inform |
|---|---|---|
| Can people begin? | Visitors who take a meaningful first action divided by visitors who see the playable prompt | Revise the opening prompt, controls or loading experience. |
| Did the explanation help? | Among learners who missed a concept, proportion solving a fresh related case after feedback | Rewrite the feedback or change the exercise. |
| Can they transfer it? | First independent successes on a changed exit problem divided by learners who attempt it. Report non-attempts separately. | Decide whether a lesson is ready to publish. |
| Does it stick? | Later independent successes among those offered and attempting a delayed check. Also report return and attempt rates. | Adjust review frequency and difficulty. |
| Is the experience equitable? | Compare completion issues by input method and device where volunteered or observable without sensitive profiling. Include direct usability sessions. | Prioritize accessibility and performance fixes. |
| Can we keep producing this? | Author and reviewer hours per tested lesson, broken steps, support reports and runtime cost per completed lab | Reuse, narrow or retire costly interactions. |

**Primary outcome** · How many learners independently solve a new problem using an idea they encountered in an earlier session each week? Pair the count with the success rate and the number offered the check. A weekly count alone can rise simply because traffic grew.

### Business and operating choices

**Start with a free pilot.** If the goal is a public resource, make the content easy to link, budget for ongoing review and consider grants or sponsorship with editorial separation. If the goal is a subscription, keep at least one complete course and its practice free. A paid tier could offer deeper projects, optional coaching or additional collections. If schools are the goal, first test teacher-assigned links and a simple explanation of skill evidence. Save rostering, grade exchange and institutional sales for a real partner.

**Budget drivers** · Authoring and reviewing lessons, building each new simulator, maintaining devices and browsers, optional code execution, AI usage, media delivery and learner support. Put a monthly ceiling on variable services before choosing them. A credible timeline needs the team size, polish target and measured time for the pilot lessons.

**What I would defer** · A large custom authoring platform, native apps, unrestricted server-side execution, public forums, leaderboards, formal certificates, billing and a general-purpose chatbot. Each can be reconsidered when a chosen audience or course requires it.

**Next decision** · Choose a primary learner, three courses, a preferred lesson style and one feature you want people to remember. The first eight prompts in [the decision sheet](#design-the-platform-together) are enough for that conversation.


---

<!-- Original file: docs/archive/first-draft/02-Course-menu.md -->
<!-- Original Markdown link targets, in order: 03-Opening-collection.md, 04-Decisions.md -->
# What should we teach?

**A menu of 20 subject areas, 80 courses within them and 16 standalone course ideas.** Pick freely across levels. This is a long-term menu. The proposed opening collection has three courses.

## How to pick

- Choose an **area** such as **A** or write “Algorithms” to request a family of courses. The four entries are a suggested starting set.
- Pick an **individual course** such as **A2** to prioritize only that course. Use **@** after any topic you want to keep as a single independently browsable course. For example, “Operating systems, Recursion@, Git@” requests a family and two standalone courses.
- Give any pick a priority of **first**, **next**, **someday** or **skip**. If I suggest an area and you want it condensed, your @ takes priority. If you promote a subsection to a course, keep a short introduction in the parent and link to the deeper course.
- Each row in a subject table is one course. Read the middle column left to right as its ordered subsections. Each subsection would contain several interactive lessons. The last column gives you a sample activity. See [the opening collection](#one-concert-three-mysteries) for a fully expanded example.

**Level key** · **1** starts from everyday experience · **2** assumes a few basic ideas or the suggested bridge · **3** expects prior study or programming experience. These are entry recommendations. A learner can try an example before committing.

I checked breadth against [ACM, IEEE-CS and AAAI's CS2023 knowledge areas](https://csed.acm.org/knowledge-areas/). The grouping, course titles, sequences and activities here are original proposals. The menu deliberately includes theory, hardware, human factors and the social consequences of computing alongside programming.

## Choose a destination

| If you want to… | Start here | Then explore | Final challenge |
|---|---|---|---|
| Learn from scratch | F1 → F2 | D1 → A1 → E1 | Build a ticket scanner and catch a regression |
| Understand how a computer works | H1 → H2 | H3 → O1 → O2 | Explain why a tiny change made a program slow |
| Get good at solving problems | F2 → M1 → D1 | A1 → A2 → D3 → A3 → A4 | Solve an unfamiliar routing puzzle and defend the trade-off |
| Build an app people can use | F1 → W1 → U1 | W2 → W3 → B1 → Y1 → E2 | Ship a usable booking flow in a practice environment |
| Understand a production outage | N1 → W3 → B1 | C1 → B3 → S1 → S4 | Rebuild a timeline from traces and pick a recovery plan |
| Build an AI feature | F2 → M3 → M4 | V1 → I1 → I2 → I3 → I4 | Make a search tool and demonstrate a case where it fails |
| Make games and visual tools | F1 → M4 → G1 | G2 → G3 → G4 → U2 | Make a tiny playable scene with accessible controls |
| Study how languages work | F2 → D1 → T1 | L1 → L2 → L3 → L4 | Design a language for lighting a stage |
| Learn physical computing | F1 → H1 | R1 → R2 → R3 → R4 | Direct a simulated robot through unreliable readings |

These are optional routes across shared courses. A course keeps its progress everywhere it appears. The full routes become available as the catalog grows. The first three courses stand alone.

## F · Programming foundations

| Course and level | Subsections in order | One activity |
|---|---|---|
| **F1 · How Programs Think** · 1 | State → decisions → loops → functions and tests | Run an entrance scanner and find the first person it lets in by mistake. |
| **F2 · Python by Experiment** · 1 | Values and types → strings and lists → dictionaries → functions and files | Turn a messy set list into running times, then add a song with a missing duration. |
| **F3 · JavaScript and Events** · 2 | Values and scope → event handlers → promises → event loop | Reorder two responses so the most recent search wins. |
| **F4 · Modeling with Objects** · 2 | Identity → state and methods → composition → interfaces | Swap two payment simulators without changing the ticket desk. |

## D · Data structures

| Course and level | Subsections in order | One activity |
|---|---|---|
| **D1 · Choose a Data Structure** · 1 | Lists → stacks and queues → sets → maps | Choose different storage for undo, a waitlist and duplicate check-ins. |
| **D2 · How Collections Work** · 2 | Memory layouts → resizing → links → hashing and collisions | Move a capacity slider and see the cost of copying a growing list. |
| **D3 · Trees and Priority Queues** · 2 | Traversals → search trees → balancing → heaps | Repair a skewed search tree and compare the longest search before and after. |
| **D4 · Structures for Big Inputs** · 3 | Tries → disjoint sets → range queries → approximate membership | Choose a structure for autocomplete under a memory limit. |

## A · Algorithms

| Course and level | Subsections in order | One activity |
|---|---|---|
| **A1 · Search Without Guessing** · 1 | Linear search → halving → boundaries → cost and strategy | Find a guest among 31 sorted pass IDs using no more than five comparisons. |
| **A2 · Sorting and Growth** · 2 | Counting operations → insertion → partition and merge → stability | Sort runners by time while preserving registration order for ties. |
| **A3 · Routes Through Graphs** · 2 | Graph models → breadth and depth → weighted routes → heuristics | Add a slow bridge and watch the route with the fewest hops lose. |
| **A4 · Designing Algorithms** · 3 | Greedy choices → counterexamples → dynamic programming → reconstruction | Break a tempting packing rule, then recover the items in the best solution. |

## M · Mathematics for computer science

| Course and level | Subsections in order | One activity |
|---|---|---|
| **M1 · Logic and Sets** · 1 | Boolean rules → quantifiers → sets → relations | Expose a faulty eligibility rule with the smallest possible guest list. |
| **M2 · Proofs for Programmers** · 2 | Counterexamples → direct proofs → induction → loop invariants | Rearrange a proof that a search never discards a possible answer. |
| **M3 · Counting and Probability** · 1 | Sample spaces → counting → conditional probability → expected cost | Decide whether an alert is useful after changing the base rate. |
| **M4 · Linear Algebra in Motion** · 1 | Vectors → dot products → matrices → bases and projections | Turn a square into a stage in perspective with two transformations. |

## T · Theory of computation

| Course and level | Subsections in order | One activity |
|---|---|---|
| **T1 · Machines That Recognize Patterns** · 1 | States → transitions → regular languages → equivalent machines | Wire a turnstile that accepts only valid tap sequences. |
| **T2 · Grammars and Parsing** · 2 | Productions → derivations → parse trees → ambiguity | Make one expression produce two trees and fix the precedence rules. |
| **T3 · What Can Computers Decide?** · 3 | Abstract machines → encodings → simulation → limits of decidability | Run a paper machine and distinguish a long run from a proof of nontermination. |
| **T4 · Thinking About Complexity** · 3 | Input size → growth → verification → tractability | Compare checking a proposed timetable with finding one from scratch on tiny instances. |

## L · Programming languages and compilers

| Course and level | Subsections in order | One activity |
|---|---|---|
| **L1 · How Languages Handle Values** · 2 | Names and scope → references → closures → evaluation order | Watch two closures remember different environments. |
| **L2 · Build a Tiny Interpreter** · 2 | Tokens → syntax trees → evaluation → error messages | Invent commands for stage lights and highlight the exact ambiguous instruction. |
| **L3 · Types as Design Tools** · 2 | Product and sum types → inference → generics → exhaustive cases | Remove an impossible ticket state by redesigning its type. |
| **L4 · Inside a Compiler** · 3 | Intermediate forms → control flow → optimization → code generation | Remove redundant work while preserving all observable outputs of a small program. |

## H · Digital logic and computer architecture

| Course and level | Subsections in order | One activity |
|---|---|---|
| **H1 · From Bits to Circuits** · 1 | Representation → gates → adders → memory cells | Connect switches to build a four-bit counter and predict overflow. |
| **H2 · Build a Tiny CPU** · 2 | Registers → arithmetic unit → instructions → fetch and execute | Route one instruction through a working model and explain every changed register. |
| **H3 · Why Memory Is Slow** · 2 | Memory hierarchy → cache lines → locality → misses | Paint the same image in two traversal orders and count cache misses. |
| **H4 · Modern Processor Design** · 3 | Pipelines → hazards → prediction → parallel execution | Reorder independent instructions to remove bubbles in a simplified pipeline. |

## O · Operating systems and systems programming

| Course and level | Subsections in order | One activity |
|---|---|---|
| **O1 · Who Gets the CPU?** · 1 | Processes → context switches → scheduling → fairness | Give an audio player enough time without starving a background task. |
| **O2 · Virtual Memory** · 2 | Address spaces → pages → translation → eviction | Translate a virtual address and decide which page to evict under pressure. |
| **O3 · Files That Survive a Crash** · 2 | Blocks → directories → buffering → recovery | Pull simulated power between two writes and recover a consistent directory. |
| **O4 · Systems Programming in C** · 3 | Layout → pointers → allocation and lifetimes → file I/O | Trace which object is still alive when a function returns. |

## N · Networking and the internet

| Course and level | Subsections in order | One activity |
|---|---|---|
| **N1 · Where Does a Click Go?** · 1 | Names and addresses → routes → requests and responses → caches | Follow a poster image from a browser to its origin, then reload it. |
| **N2 · Reliable Delivery** · 2 | Packets → acknowledgments → loss and reordering → flow control | Drop a packet and reconstruct a message without duplicate bytes. |
| **N3 · Routing a Network** · 2 | Local links → prefixes → route choice → convergence | Disconnect a link and predict which routers change their next hop. |
| **N4 · Real-Time Media** · 3 | Latency → jitter → buffering → adaptation | Balance smooth audio against delay during a simulated live concert. |

## B · Databases

| Course and level | Subsections in order | One activity |
|---|---|---|
| **B1 · SQL Detective** · 1 | Rows and filters → joins → groups → missing values | Find who attended without counting a guest twice after a join. |
| **B2 · Design a Database** · 2 | Entities → keys → normalization → constraints | Redesign a booking sheet so editing a venue changes exactly one record. |
| **B3 · Transactions in Practice** · 2 | Atomicity → isolation → conflicts → retries | Reproduce a double booking, then test a transaction that rejects one buyer. |
| **B4 · Inside a Query Planner** · 3 | Scans → indexes → join strategies → plan estimates | Change a filter's selectivity until a scan becomes the better choice in the model. |

## C · Concurrency and parallel computing

| Course and level | Subsections in order | One activity |
|---|---|---|
| **C1 · The Last Ticket** · 1 | Event order → races → safe claims → retries | Act as the scheduler and make two buyers receive the same seat. Then prevent it. |
| **C2 · Threads and Locks** · 2 | Shared state → critical sections → lock ordering → deadlock | Freeze a kitchen with two cooks and two tools, then change the borrowing rules. |
| **C3 · Asynchronous Programs** · 2 | Tasks → queues → cancellation → backpressure | Stop a slow autocomplete result from overwriting a newer one. |
| **C4 · Thinking in Parallel** · 3 | Splitting work → dependencies → reductions → speedup limits | Add workers to an image processor until coordination dominates. |

## S · Distributed systems and cloud infrastructure

| Course and level | Subsections in order | One activity |
|---|---|---|
| **S1 · Design a Service** · 2 | Traffic estimates → balancing → queues → caches | Handle a ticket drop within a budget while keeping a latency target. |
| **S2 · Copies That Disagree** · 3 | Replication → stale reads → partitions → reconciliation | Let two offline devices edit a playlist and decide what a merge should preserve. |
| **S3 · Containers and Deployment** · 2 | Images → processes → health checks → rollouts | Roll out a faulty version, read health signals and choose when to roll back. |
| **S4 · Reliability Engineering** · 3 | Service goals → metrics and traces → overload → incident response | Locate a slow dependency in a trace and compare two mitigations under the same load. |

## E · Software engineering and developer tools

| Course and level | Subsections in order | One activity |
|---|---|---|
| **E1 · Debugging by Evidence** · 1 | Reproduction → observations → hypotheses → regression tests | Shrink a broken playlist to the smallest input that still fails. |
| **E2 · Working in a Codebase** · 2 | Version history → branches → reviews → continuous integration | Use a commit graph to isolate the edit that broke a build. |
| **E3 · Testing Beyond Examples** · 2 | Boundaries → properties → doubles → integration tests | Design a test suite that catches five subtly broken implementations. |
| **E4 · Software Design Trade-offs** · 3 | Boundaries → dependencies → contracts → refactoring | Replace the alert system while minimizing the modules that must change. |

## W · Web and application development

| Course and level | Subsections in order | One activity |
|---|---|---|
| **W1 · Build a Web Page** · 1 | Semantic HTML → cascade → layout → responsive design | Make a festival schedule readable at three widths and with enlarged text. |
| **W2 · Interactive Interfaces** · 2 | Events → state → rendering → asynchronous views | Repair a seat map that loses the selected seat on refresh. |
| **W3 · APIs That Make Sense** · 2 | Resources → HTTP semantics → validation → pagination | Design an API for a changing waitlist and test page boundaries. |
| **W4 · Mobile and Offline Apps** · 2 | Touch input → lifecycle → local storage → synchronization | Take a simulated train underground and reconcile queued edits on arrival. |

## Y · Security and privacy

| Course and level | Subsections in order | One activity |
|---|---|---|
| **Y1 · Who Should See This?** · 1 | Identity → permissions → least privilege → audit records | Configure fictional staff roles so a snack vendor cannot read attendee addresses. |
| **Y2 · Designing for Privacy** · 1 | Data inventory → minimization → retention → consent | Remove fields from a sign-up form while preserving every necessary feature. |
| **Y3 · Secure Software Design** · 2 | Trust boundaries → validation → safe storage → dependency hygiene | Review a fictional data-flow map and put checks at the correct boundaries. |
| **Y4 · Defending a Service** · 2 | Baselines → alerts → triage → recovery | Use synthetic logs to separate a legitimate traffic surge from a service failure. |

## V · Data science and data engineering

| Course and level | Subsections in order | One activity |
|---|---|---|
| **V1 · Data You Can Trust** · 1 | Types → missingness → duplicates → provenance | Reconcile gate counts with sales and explain the unexplained rows. |
| **V2 · Visualize a Question** · 1 | Comparisons → distributions → scales → uncertainty | Fix a chart that makes a small change appear dramatic. |
| **V3 · Experiments and Inference** · 2 | Sampling → randomization → intervals → interpretation | Re-run a simulated experiment and explain why two estimates disagree. |
| **V4 · Streaming Data Pipelines** · 3 | Ingestion → transformations → event time → late arrivals | Recompute a minute-by-minute audience count after delayed events arrive. |

## I · Artificial intelligence and machine learning

| Course and level | Subsections in order | One activity |
|---|---|---|
| **I1 · How Machines Decide** · 1 | Search → rules → features → basic classifiers | Compare a hand-written sorting rule with a learned boundary on unfamiliar shapes. |
| **I2 · Training a Model** · 2 | Data splits → loss → gradient descent → overfitting | Fit noisy points and watch the validation error change as the model grows. |
| **I3 · Neural Networks by Hand** · 2 | Weighted sums → activations → layers → backpropagation | Move one weight and follow its effect through a tiny network. |
| **I4 · Language Models and Retrieval** · 3 | Tokens → representations → attention → retrieval and evaluation | Build a set-list assistant and identify an answer unsupported by its retrieved notes. |

## G · Graphics, games and simulation

| Course and level | Subsections in order | One activity |
|---|---|---|
| **G1 · From Pixels to Pictures** · 1 | Color → coordinates → rasterization → blending | Paint a triangle by deciding which pixel centers lie inside it. |
| **G2 · A Camera in 3D** · 2 | Transforms → camera → projection → depth | Frame a stage from the balcony and fix a clipping problem. |
| **G3 · Light and Shaders** · 2 | Normals → materials → texture sampling → shading | Turn a matte sphere into brushed metal by adjusting a lighting model. |
| **G4 · Game Systems** · 2 | Game loop → fixed time steps → collision → state machines | Keep a bouncing puck on the same trajectory at different frame rates. |

## U · Human-computer interaction, ethics and society

| Course and level | Subsections in order | One activity |
|---|---|---|
| **U1 · Design for Humans** · 1 | Mental models → affordances → feedback → usability testing | Diagnose why people tap a noninteractive seat label. |
| **U2 · Accessible by Design** · 1 | Semantics → keyboard access → visual contrast → alternatives to motion | Buy a ticket with a keyboard and repair the step where focus gets lost. |
| **U3 · Fairness in Algorithms** · 2 | Labels → subgroup errors → thresholds → competing objectives | Compare two allocation policies and explain who benefits from each. |
| **U4 · Technology and Power** · 1 | Incentives → persuasive design → ranking → accountability | Change the ranking goal of a music feed and observe whose work disappears. |

## R · Embedded systems, robotics and the physical world

| Course and level | Subsections in order | One activity |
|---|---|---|
| **R1 · Meet a Microcontroller** · 1 | Inputs → digital outputs → timing → interrupts | Program a simulated crossing light that responds to a button during a countdown. |
| **R2 · Reading Noisy Sensors** · 2 | Sampling → calibration → filtering → thresholds | Stop a stage light flickering when the sensor hovers near its cutoff. |
| **R3 · Feedback and Control** · 2 | Setpoints → error → proportional control → oscillation | Tune a motor to reach a mark quickly without overshooting it. |
| **R4 · Robot Navigation** · 3 | Coordinates → localization → planning → replanning | Guide a delivery rover around a moving obstacle with imperfect position data. |

## Standalone course candidates

These @ marks are suggestions you can accept, remove or replace. Each entry has its own page, progress, prerequisites and final challenge. “Link from” shows where it would also be discoverable. An introductory concept may appear in another course, but the detailed lessons have one home.

| Pick and level | Subsections in order | Final challenge | Link from |
|---|---|---|---|
| **X01 · Recursion@** · 1 | Smaller problems → base cases → call stack → backtracking | Recover a lost file in nested folders while tracing every return. | F, A |
| **X02 · Big O@** · 1 | Count work → compare growth → combine costs → cases | Find the input size at which a higher setup cost starts to pay off. | A, D |
| **X03 · Dynamic Programming@** · 2 | States → recurrence → caching → reconstruction | Recover the best sequence of non-overlapping shows with different values. | A |
| **X04 · Git Without Fear@** · 1 | Snapshots → branches → merge conflicts → recovery | Preserve two teammates' edits in a simulated repository. | E |
| **X05 · Regular Expressions@** · 1 | Characters → repetition → grouping → anchors | Extract valid seat references from messy text without matching partial IDs. | T, L |
| **X06 · Unicode and Emoji@** · 1 | Code points → encoding → graphemes → normalization | Fix a counter that splits a flag or a family emoji in half. | F, W |
| **X07 · Floating Point@** · 2 | Binary fractions → rounding → accumulated error → tolerances | Repair a simulation that stops one tick late. | H, M |
| **X08 · The Shell@** · 1 | Paths → streams → pipes → composition | Build a pipeline over a disposable collection of fictional logs. | O, E |
| **X09 · DNS@** · 1 | Hierarchy → recursion → records → caching | Explain why two visitors still see different versions of a site after a move. | N |
| **X10 · Caching@** · 2 | Hits and misses → eviction → invalidation → freshness | Keep a schedule fast without displaying a canceled show beyond a stated limit. | S, H, N |
| **X11 · Rust Ownership@** · 2 | Moves → borrowing → mutable access → lifetimes | Route a shared music buffer through readers and a single editor. | L, O |
| **X12 · How Search Engines Work@** · 2 | Crawling a toy web → inverted indexes → ranking → evaluation | Build a tiny search engine for a festival guide and test ambiguous queries. | I, D |
| **X13 · Attention in Transformers@** · 3 | Embeddings → query and key scores → masking → weighted values | Calculate one toy attention head and spot where future information leaked. | I |
| **X14 · Procedural Generation@** · 2 | Seeds → noise → constraints → playability | Generate a cave and guarantee a path between entrance and exit. | G, A |
| **X15 · Audio Programming@** · 1 | Waveforms → sampling → mixing → filters | Rebuild a short sound by matching a displayed waveform, with sound optional. | G, R |
| **X16 · Quantum Computing Basics@** · 2 | Qubit states → single-qubit gates → measurement → entanglement | Predict and compare measurement distributions on a tiny circuit simulator. | H, M |

## Three ways to narrow the menu

| Direction | First three | What makes it a coherent choice | What it postpones |
|---|---|---|---|
| **One concert, three mysteries** · recommended | F1, A1, C1 | Three entry points into the same world. Broad enough to test different interests. | A continuous programming-language sequence |
| **Learn to program** | F1, F2, E1 | One skill grows across the three courses. A learner ends with a working, tested program. | The more unusual systems simulations |
| **Computer science for developers** | C1, B3, S1 | The same failure is examined as an event order problem, a data problem and a service design problem. | A gentle general introduction for absolute beginners |

**My first additions to the recommended set** would be D1, B1 and N1. These extend the scanner, ticket ledger and web request into a connected six-course path. If people mainly ask for coding practice, move F2 ahead of all three.

To make your selection, use [the decision sheet](#design-the-platform-together) or just send names in chat.


---

<!-- Original file: docs/archive/first-draft/03-Opening-collection.md -->
<!-- Original Markdown link targets, in order: 01-Platform-plan.md, 02-Course-menu.md -->
# One concert, three mysteries

**Proposed opening collection** · Three independently playable courses · Four subsections per course · Three lessons per subsection · 36 lessons total, including three final projects.

The venue is an old planetarium hosting its first live show. Doors open in an hour. The team needs to fix a gate scanner, search the guest list and explain a double booking. Each course opens with a problem a curious beginner can investigate. The optional coding extensions can go deeper.

Use one recurring detail, **seat C7**, across the courses. In F1, C7 is the value read by a scanner. In A1, it is a record to find. In C1, it is a resource two people want. At the end, let the learner explain why finding a seat, checking its availability and claiming it are three different operations.

The setting is an experiment. The underlying lessons should also work with a library loan, a multiplayer lobby or a shared bicycle. Prove that by switching contexts for the independent checks.

## F1 · How Programs Think

**Promise** · Follow a small program, predict what it will do and change a rule with confidence. No prior code. Start with movable rules and offer a Python view. The final project has a complete visual route and an optional written version.

| Subsection | Lesson | What the learner does | Evidence of understanding |
|---|---|---|---|
| 1 · State | **01 · Before doors open** | Set capacity and attendance, then advance three arrivals. | Distinguish what can change from the fixed capacity. |
| 1 · State | **02 · The borrowed number** | Copy a count to a sign, admit a guest and predict both displays. | Explain why the copied number is stale. |
| 1 · State | **03 · One out, two in** | Reconstruct a missing event from the final attendance. | Find a valid sequence and recognize another valid answer. |
| 2 · Decisions | **04 · Choose a gate** | Route passes using a single yes/no rule. | Predict both branches, including the rejected case. |
| 2 · Decisions | **05 · The 101st guest** | Adjust the admission test at the exact limit. | Pass the cases below, at and above capacity. |
| 2 · Decisions | **06 · Staff or guest?** | Combine a valid credential check with two possible entrance types. | Find a counterexample to an overly permissive rule. |
| 3 · Loops | **07 · Scan the line** | Advance one scan at a time and mark the current position. | Predict whether an empty line runs even once. |
| 3 · Loops | **08 · Count the accepted passes** | Put the counter update in the correct branch. | Count accepted passes across mixed input. |
| 3 · Loops | **09 · Stuck at the gate** | Fix a loop that never moves past a rejected pass. | Explain what changes on every iteration and why it stops. |
| 4 · Functions and tests | **10 · Two gates, one rule** | Replace duplicated decisions with a named rule. | Predict how changing one rule affects both gates. |
| 4 · Functions and tests | **11 · Try to break it** | Choose a short set of inputs to expose three faulty rules. | Cover an empty line, a rejected pass and the final free place. |
| 4 · Functions and tests | **12 · Open the doors** | Build and test the entrance controller for a new venue. | Admit only eligible people up to capacity and keep the count accurate. |

### Lesson 05 in full · The 101st guest

**What appears first** · A counter shows 99 people inside. The sign says capacity 100. Two visitors have valid passes. “How many people should the gate admit?” The learner taps 0, 1 or 2. No syntax appears yet.

1. **Commit to a prediction.** Keep it visible. Play the existing rule, which admits a valid visitor whenever the current count is at most 100. The counter advances to 100, then 101. Pause at the second decision.
2. **Inspect the moment of failure.** Show two columns, “Before checking” and “After admitting.” Ask which number the gate actually compared with capacity. Stepping backward should reveal 100 immediately before the error.
3. **Repair the rule.** Offer “below capacity,” “at capacity” and “at or below capacity.” Also allow “the new count would be at most capacity” as an equivalent repair when testing one arrival at a time.
4. **Respond to the exact mistake.** For “at capacity,” show that the gate refuses a guest at 99. For “at or below,” freeze the gate at 100 and ask, “How many free places are there right now?” A correct answer gets a replay of the two runs side by side.
5. **Change the setting.** An elevator permits eight people. Seven are inside and a party of two must travel together. Ask the learner to change the rule. One empty place is insufficient. Check that the current count plus the entire party fits.
6. **Offer real code.** Reveal the matching Python comparison in a future coding version. Let the learner change one operator and run the same tests. A successful visual solution already completes the core lesson.

**Hint sequence** · “Look at the count before the gate opens.” → “What happens when the count already equals capacity?” → Show one worked example with a capacity of three, then return to a fresh case.

**Exit check** · At seven of eight, a party of one succeeds and a party of two fails. A learner who has only memorized “less than” will need to reconsider the size of the incoming group.

**Author note** · This gate processes one arrival at a time. State that assumption. C1 deliberately removes it.

## A1 · Search Without Guessing

**Promise** · Choose a search strategy, keep track of what is still possible and explain when sorting helps. Use distinct numeric pass IDs first. Introduce duplicate keys only after a successful exact search.

| Subsection | Lesson | What the learner does | Evidence of understanding |
|---|---|---|---|
| 1 · Linear search | **01 · Find guest 42** | Reveal one wristband at a time in an unordered tray. | Find the ID and count inspections. |
| 1 · Linear search | **02 · Are they missing?** | Decide when an absence claim is justified. | Explain why an unseen card might still match. |
| 1 · Linear search | **03 · The lucky first card** | Compare the same strategy on three orders. | Distinguish a lucky run from a worst case. |
| 2 · Halving | **04 · The list is sorted** | Reveal one value and shade only impossible positions. | Point to the ordering fact that justifies each elimination. |
| 2 · Halving | **05 · Five looks before showtime** | Find a pass among 31 sorted IDs in five inspections. | Keep the target in the remaining range at every step. |
| 2 · Halving | **06 · One card out of order** | Move one card and reproduce a false absence. | State the condition under which halving is safe. |
| 3 · Boundaries | **07 · Keep the middle?** | Repair bounds that repeat the same comparison. | Make the range shrink on every unsuccessful step. |
| 3 · Boundaries | **08 · The empty interval** | Search for a missing ID between two adjacent IDs. | Stop at the right time and identify an insertion point. |
| 3 · Boundaries | **09 · First matching wristband** | Find the earliest of several equal group IDs. | Continue in the correct direction after an equal comparison. |
| 4 · Cost and strategy | **10 · Double the crowd** | Compare inspection counts as the tray grows. | Predict a worst-case bound for 63 sorted IDs. |
| 4 · Cost and strategy | **11 · Worth sorting?** | Spend a fixed budget on sorting, then run repeated searches. | Pick a strategy using the supplied setup and lookup costs. |
| 4 · Cost and strategy | **12 · Run the help desk** | Route one-off, repeated and changing lookup requests. | Defend a strategy for each workload and diagnose a broken assumption. |

### Lesson 05 in full · Five looks before showtime

**The physical puzzle** · Give someone 31 face-down index cards sorted by distinct pass ID, smallest on the left. They know the target ID is present. One inspection reveals a card and lets them compare it with the target. They must identify the target by revealing it. Which position would they choose first if the target could be anywhere?

1. **Let them try.** A learner can open any card. Use a fixed deck for a run and reveal it after the attempt. Never move the target to punish a choice.
2. **Show the risk of the first move.** Choosing position 8 leaves up to 23 cards on the right. Choosing position 16 leaves at most 15 on either side. Ask which choice gives the smaller worst case. A lucky hit on card 8 still counts as a hit.
3. **Work one path.** In this particular sorted deck the target is at position 23. Revealing positions 16, 24, 20, 22 and 23 gives “too small, too large, too small, too small, found.” After each comparison the learner marks the remaining positions. Make the distinction between a position and the ID printed there explicit.
4. **Catch a reasoning error.** If the learner removes the higher half after seeing a value below the target, keep their choice visible. Ask, “Could a smaller card to the left possibly hold the larger ID?” Let them undo the decision.
5. **Challenge the guarantee.** Show the worst possible remaining counts after each miss, starting at 31 and falling to 15, 7, 3, 1 and 0. Ask why four inspections can guarantee success for 15 cards and cannot do so for 31.
6. **Transfer.** A sorted archive contains 63 numbered tapes. The learner gets six inspections. In a second archive, one tape is out of order. Ask for a safe strategy and a reason.

**Alternative controls** · A numbered list with “inspect here,” “keep lower positions” and “keep higher positions” exposes the same puzzle without precise pointing. Announce the remaining range after each move.

**Exit check** · Require a justified elimination on a new deck and recognition that an unordered tray breaks the guarantee. A lucky five-click result alone is inconclusive.

## C1 · The Last Ticket

**Promise** · Explain how correct-looking individual actions can give an incorrect result together. The learner controls time. No knowledge of databases or threads is required.

| Subsection | Lesson | What the learner does | Evidence of understanding |
|---|---|---|---|
| 1 · Event order | **01 · Two phones, one seat** | Compare the seat ledger with the two phones. | Distinguish a screen's remembered value from the current record. |
| 1 · Event order | **02 · Take the next step** | Advance either buyer while keeping each buyer's own steps in order. | Produce two different valid orderings. |
| 1 · Event order | **03 · Can this happen?** | Reconstruct a timeline from partial receipts. | Identify an impossible ordering and the missing prerequisite. |
| 2 · Races | **04 · Both saw available** | Create two confirmations for C7 from one seat. | Point to the precise decision that used stale information. |
| 2 · Races | **05 · One line lies** | Compare a final ledger with the history of confirmations. | Explain why a single final owner does not prove only one success. |
| 2 · Races | **06 · Faster is still fallible** | Shrink a delay and hunt for a failing ordering. | Distinguish less frequent failure from prevention. |
| 3 · Safe claims | **07 · Check and claim** | Replace two separate steps with one indivisible conditional claim. | Predict both possible winners and the losing response. |
| 3 · Safe claims | **08 · Lock the right thing** | Compare a lock per phone, per seat and per venue in the model. | Preserve the one-winner rule while allowing independent seat sales. |
| 3 · Safe claims | **09 · Test every order** | Explore all orderings of a tiny two-step model. | Explain what exhaustive checking establishes within that model. |
| 4 · Retries | **10 · The reply went missing** | Drop a confirmation after a successful claim. | Explain why a timeout leaves the result unknown. |
| 4 · Retries | **11 · One request, twice** | Attach a stable request ID to repeated submissions and store the outcome with the claim. | Replay an existing result without issuing a second reservation. |
| 4 · Retries | **12 · Reopen the box office** | Protect a two-seat sale against overlap and a lost reply. | Demonstrate one owner per seat, correct confirmations and safe retries in the model. |

### Lesson 04 in full · Both saw available

**Opening line** · “Ada and Jo have confirmations for seat C7. The venue has exactly one C7. Can you make that happen again?”

**Play it on paper** · Use one seat card, two buyer cards and two slips of paper for confirmations. Each buyer gets two actions in order. First, read the seat card and remember what it says. Second, if that earlier reading was “available,” write the buyer's name on the card and take a confirmation slip. Otherwise, report sold out. The flawed second action never rechecks the card.

| Move | Seat card after move | Ada remembers | Jo remembers | Confirmations |
|---|---|---|---|---|
| Start | Available | — | — | None |
| Ada reads | Available | Available | — | None |
| Jo reads | Available | Available | Available | None |
| Ada acts | Ada | Available | Available | Ada |
| Jo acts | Jo | Available | Available | Ada and Jo |

**The teaching moment** · Pause before Jo's final action. Ask two different questions. “Who owns the seat right now?” and “What does Jo's phone remember?” If the answers match, replay only the earlier read and Ada's write. If the learner blames the display, hide both screens and count the two confirmation slips.

**Rewind** · Return to just after Ada's read. Let Ada act before Jo reads. The second buyer now sees “taken.” Keep both histories side by side and ask for the first point where the histories diverge. Introduce the term *race condition* after the learner has made both outcomes happen.

**Later repair in lesson 07** · Each buyer now asks one shared desk to claim the seat only if it is still free. In this simplified model the desk finishes checking and assigning before it accepts another claim. It issues a confirmation only for success. Either buyer can win. Two buyers cannot both win.

**Author's answer key for lesson 09** · Write A for Ada's next action and J for Jo's. The original two-action model has six possible sequences. AAJJ and JJAA give one confirmation. AJAJ, AJJA, JAAJ and JAJA give two. The repaired model has two single-action orderings, AJ and JA. Both succeed for the first buyer only. These counts describe possible orders, with no assumption that all are equally likely.

**What the model leaves out** · One desk, one authoritative record, no cancellations, no payment processor and no server crash. Lesson 10 adds a missing reply. B3 later asks how a database can enforce a claim. S2 asks what changes when there are multiple copies.

**Exit check** · Two library patrons request the last copy of a book. Give the learner three proposed fixes, refreshing the screen faster, disabling a single patron's button, or making the shared desk check and claim in one step. Ask them to produce a failing order for one of the weaker fixes and defend the stronger one.

## What remains after each course

| Course | Keep in the learner's notebook | Try later with fresh data |
|---|---|---|
| F1 | A working entrance rule, its edge cases and an optional Python version | Route groups onto a ferry with limited capacity. |
| A1 | Two search replays annotated with which positions were impossible | Locate the earliest version of an app with a persistent bug, given that the bug stays present once introduced. |
| C1 | A before-and-after timeline and a one-sentence safety rule | Allocate the final shared bike when two kiosks request it. |

**Optional finale after all three** · The show moves to a smaller auditorium. Find a guest's reservation, verify that their party fits and handle two desks offering the same replacement seats. Let learners choose to fix one layer at a time. A final report shows which assumption each repair depends on. This follow-on project is outside the 36-lesson count.

## First playtest, before building a lesson engine

1. **Invite people from the intended audience.** Try a complete beginner, a CS student and someone who writes software. If one audience is the clear priority, recruit more from that group. Ask before recording anything.
2. **Prepare three cheap props.** Two counters and two passes for F1, 31 numbered cards for A1 and a seat card with confirmation slips for C1. Give each learner one or two activities, changing the order across sessions.
3. **Read only the opening prompt.** Observe their first action. If they ask how the rules work, record the exact question before explaining. Distinguish a confusing control from a confusing concept.
4. **Withhold the names of the concepts.** Ask “What changed?” and “What would break your fix?” before introducing the terms. Record whether the learner can explain a cause in their own words.
5. **Give the new setting.** Track independent success, success after a hint, or still stuck. If volunteers return, use a new example after a delay. Treat an early handful of sessions as design feedback.
6. **Choose the first digital lesson.** Prefer a puzzle people can start unassisted, where the replay changes their explanation and where several can solve a fresh problem. If a popular puzzle teaches little, repair the exit check before expanding it.

Return to [the site plan](#a-computer-science-lab-you-can-rewind) or [choose a different opening collection](#what-should-we-teach).


---

<!-- Original file: docs/archive/first-draft/04-Decisions.md -->
<!-- Original Markdown link targets, in order: 02-Course-menu.md, 01-Platform-plan.md, 02-Course-menu.md, 03-Opening-collection.md -->
# Design the platform together

**Start with the first eight.** The other questions are a menu for later conversations. Feel free to disagree with every suggestion, mix options, use your own wording or say “decide later.” Your topic list can be as short as “Algorithms, Operating Systems, Recursion@, Git@.”

## Round one · What would make this worth building?

| # | Question | Directions to consider | My provisional pick |
|---|---|---|---|
| 1 | Who is the first person you want to delight? | A curious teen, a complete beginner, a university CS student, a self-taught developer, an interview candidate, a professional engineer, a teacher | Beginners and early CS students, with challenge shortcuts |
| 2 | What should that person be able to do after a month? | Explain unfamiliar systems, write small programs, pass a class, solve interviews, build a project, explore for fun | Explain and fix a small program or system they haven't seen before |
| 3 | Which broad subjects and which standalone topics are must-haves? | Use names or [course IDs](#what-should-we-teach). Put @ after each standalone topic. Pick as many as you like. | Start with programming, algorithms and concurrency |
| 4 | Which three courses should open first? | One shared story, a continuous coding path, a systems deep dive or your own set | F1 How Programs Think, A1 Search Without Guessing, C1 The Last Ticket |
| 5 | How much actual coding should a beginner encounter? | Visual only, optional code after each puzzle, mandatory short edits, full programs from lesson one | Optional Python after the visual puzzle, with required coding in language courses |
| 6 | What should the site feel like? | Curious science museum, playful adventure, elegant technical notebook, professional engineering console | Welcoming science museum with a calm workspace |
| 7 | Which one feature should someone show a friend? | Rewind and branch, live code changing a diagram, two-player mysteries, build-your-own labs, personal AI tutor | Rewind and branch |
| 8 | What do you ultimately want to own? | A personal learning project, free public resource, subscription business, school platform, open-source community | A free public pilot while we learn which direction fits |

### Quick reply sheet

- **First learner and age range** —
- **One-month outcome** —
- **Broad subjects** —
- **Standalone topics ending in @** —
- **First three courses** —
- **Code preference and language** —
- **Visual feel and signature feature** —
- **Long-term goal and any firm constraints** —

## Round two · What belongs in the curriculum?

9. If someone finishes the first collection, should the next recommendation deepen the same discipline or show how it connects to another area?
10. Should there be a systematic “CS degree foundations” route, goal-based paths such as “Build an app,” or both? Which route deserves the most editorial attention?
11. Which topics do you wish someone had taught you visually? Which topic do you personally find hard to explain with words?
12. Would you make programming languages separate tracks, or teach each concept once with switchable examples in Python, JavaScript, C++, Java or Rust?
13. For algorithms, do you want intuition, correctness proofs, implementation, interview patterns or competitive programming under constraints? Rank your top two.
14. How much mathematical notation feels appropriate on the main path? Would an expandable derivation satisfy learners who want more rigor?
15. Should mathematical prerequisites get their own courses, short just-in-time refreshers, or both?
16. How deep should AI go, from visual intuition through training small models to implementing pieces of a transformer?
17. Would you prioritize classic CS subjects or emerging areas such as model evaluation, edge AI and GPU programming when two ideas compete for time?
18. Are there courses you definitely want to exclude, even if they are popular?
19. Should courses map to a particular school syllabus, college sequence, interview curriculum or professional role?
20. Should learners see all courses immediately, receive recommendations with optional shortcuts, or demonstrate prerequisites first?

## Round three · How should a lesson feel?

21. Which sample would you try first, catching the 101st guest, finding a pass in five looks or double-booking C7?
22. Should a learner normally discover the rule, see a short worked example first or choose either approach?
23. Is a typical session closer to a five-minute phone break, fifteen minutes at a desk or a full project hour?
24. Do you like the shared concert setting? Would you prefer a space station, a little city, real engineering incidents or independent mini-worlds for each idea?
25. Would you enjoy a recurring guide, a direct human teaching voice, learner-controlled narration or very little story?
26. How should a learner respond when asked “why,” by choosing an explanation, marking a relevant event, drawing an example, writing a sentence or recording an explanation?
27. Should learners ever have to type an answer on a phone? Which activities absolutely must work one-handed?
28. Where should the code appear, beside the diagram, in a switchable tab or after the visual solution?
29. Would you rather debug a broken system, build from an empty workspace or optimize a working one? How often should we change formats?
30. Should asking for a solution reveal the whole answer immediately, reveal a smaller example first or let learners choose?
31. Should each course end with a new puzzle, a creative project, a mixed assessment or a project plus a short explanation?
32. Would you want advanced challenges to include a timer as an optional mode? Is accessibility without time pressure a firm requirement for normal lessons?

## Round four · Progress, identity and community

33. What should count as completing a course, finishing lessons, passing a fresh challenge, demonstrating the skills later or some combination?
34. Should the home screen prioritize continuing, practicing weak skills or a daily mystery?
35. Which reward would bring you back, a collection of working projects, a personal skill map, a streak, XP, badges or none?
36. Would you prefer adjustable weekly learning goals, a daily schedule or completely self-directed exploration?
37. What should a learner see after an extended break, a recap, an easy warm-up or the exact paused step?
38. How soon should an account be requested? Which sign-in choices matter, email, Google, GitHub or a school account?
39. Should learners share a clean challenge, a solution replay, a private project link or a public portfolio? Which should remain private?
40. Would you want private study groups, asynchronous peer challenges, live pair work or public discussion? Who could moderate them?
41. Do teachers, parents or organizations need a separate view? What evidence should they be able to see?
42. Should the first release support more than one language? If so, which languages, and should technical terms appear in English alongside the translation?

## Round five · Technology and integration choices

Mark each **first**, **later**, **skip** or **tell me more**. The questions are about what learners should be able to do. The suggested tools are candidates for a future implementation. The links go to the relevant technical references.

| # | Would you want this experience? | How it could work | My pick and the main trade-off |
|---|---|---|---|
| 43 | **Rewind and branch** · Can learners jump back three events and compare a different decision? | Use explicit state transitions, potentially [XState](https://stately.ai/docs/xstate), plus our own saved history and comparison views. | **First.** Design the replay rules before adding elaborate animation. XState itself is optional. |
| 44 | **Live code** · Should changing a line of Python change what the scanner does? | A [CodeMirror](https://github.com/codemirror/dev) editor and [Pyodide in a worker](https://pyodide.org/en/stable/usage/webworker.html) can run Python in a browser. We'd connect a defined set of outputs to the simulator. | **First coding course.** Budget for loading, interruption, isolation and [package limitations](https://pyodide.org/en/stable/usage/wasm-constraints.html). A general-purpose visual debugger is additional work. |
| 45 | **Real SQL** · Can a learner run a query on the ticket ledger, change rows and reset the exercise? | [PGlite](https://pglite.dev/) brings a WebAssembly build of Postgres into the lesson. Use synthetic data and a fresh database per exercise. | **With B1.** Use it for queries and constraints. Keep the two-buyer concurrency lesson in a controlled simulator. |
| 46 | **Wire a system** · Could learners connect routers, circuits or nodes, then watch a signal travel? | Use [SVG](https://developer.mozilla.org/en-US/docs/Web/SVG) for focused diagrams and consider [React Flow](https://reactflow.dev/) for editable graphs. | **SVG first.** Add free editing when a course needs it. Budget for [keyboard controls](https://reactflow.dev/learn/advanced-use/accessibility) and an equivalent list view. |
| 47 | **See syntax grow** · Would a changing syntax tree help explain compilers? | [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) can update a concrete syntax tree as a learner edits an expression. | **With L2.** Show only relevant nodes at first. Explaining meaning and executing the program require separate lesson logic. |
| 48 | **Train or inspect a model** · Should a learner run an actual small model on their device? | Use a transparent toy model for training. Consider [Transformers.js](https://huggingface.co/docs/transformers.js/en/index) for inference and [WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API) when available. | **Later.** Offer small examples or recorded outputs where model downloads, device power or browser support get in the way. |
| 49 | **Two-player debugging** · Could one person play each buyer, then swap roles? | [Yjs](https://docs.yjs.dev/) could synchronize the shared workspace. A separate referee orders game actions and validates the run. | **Later.** First test turn-taking on one device. Rooms introduce access control, reconnection and moderation work. |
| 50 | **AI hints** · Would you want a tutor to answer “Why did my attempt fail?” using the current diagram? | Start with authored feedback. Trial an opt-in tutor that receives only the problem, selected state and approved explanation. | **Later.** Compare it against written hints on fresh problem success, errors, privacy and cost. Decide if model requests may leave the device. |
| 51 | **Full web projects** · Should a learner run a small Node app in the lesson? | [WebContainers](https://webcontainers.io/guides/introduction) is a candidate for browser-based project execution. | **With advanced web courses.** Check [browser and isolation requirements](https://webcontainers.io/guides/browser-support), current commercial terms and a fallback before committing. |
| 52 | **GitHub projects** · Should finishers be able to keep building outside the site? | Offer a [template repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template) and optionally [Codespaces](https://docs.github.com/en/codespaces/developing-in-a-codespace/creating-a-codespace-from-a-template). | **Later.** Templates provide a starting point. Exporting personal progress needs a separate explicit step. Keep account and usage costs visible. |
| 53 | **Offline lessons** · Should a learner download a chapter for a commute? | Use [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) for progress and [service workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API) for selected assets. | **Local resume first.** Offline chapters add version management, storage limits and sync conflicts. |
| 54 | **Hear an algorithm** · Would you try listening to swaps, CPU scheduling or a sampled waveform? | [Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) could sonify events alongside a visual timeline. | **Optional experiment.** Start muted and preserve an equivalent visual and text experience. |
| 55 | **Physical computing** · Could a real sensor or board drive a lesson? | Try a simulated device first. [Web Serial](https://developer.mozilla.org/en-US/docs/Web/API/Web_Serial_API) could later connect supported devices with permission. | **With R1 if requested.** Hardware access and browser compatibility constrain the audience. |
| 56 | **School integrations** · Should instructors be able to assign lessons inside a learning management system? | Pilot simple links, then investigate [1EdTech LTI Advantage](https://www.1edtech.org/standards/lti) with a partner institution. | **Later.** Confirm which systems, grade exchange expectations, policies and administrator support actually exist. |
| 57 | **Character animation** · Would you want an illustrated guide that responds to learner actions? | [Rive's web runtime](https://rive.app/docs/runtimes/web/web-js) could support purpose-built animated states. | **Later.** Worth testing only if reactions teach or clarify. Allow reduced motion and account for illustration time. |
| 58 | **Cross-device sync** · Should a learner pause mid-experiment on a phone and resume on a laptop? | A candidate is [Supabase](https://supabase.com/docs) for accounts and Postgres, with [per-user access policies](https://supabase.com/docs/guides/database/postgres/row-level-security) and our own conflict handling. | **Opening release if needed.** Local progress is enough for the first test. Sync adds data handling and recovery work. |

**If you want me to choose the engineering starting point later** · I would shortlist TypeScript, React and the [Next.js App Router](https://nextjs.org/docs/app) for a public catalog and interactive lesson pages, native controls and SVG for the first labs, a small versioned content library, local progress, and [Playwright](https://playwright.dev/docs/intro) for repeatable browser checks. I would test the hardest interaction on a lower-powered phone before committing to that combination. Existing team experience could change the choice.

## Round six · Real-world constraints

59. Is there a team, budget range, target date or existing stack to plan around? Which is least flexible?
60. Are you primarily the curriculum author, designer, developer, product owner or a learner helping choose topics? What work would you like to do yourself?
61. Who can check the technical accuracy of advanced lessons? Would it help to invite instructors or subject specialists?
62. Do authors need a visual course editor early, or would a well-structured writing template and preview suffice?
63. Is there an existing name, domain, brand, logo or visual reference beyond Brilliant? Which part of Brilliant should we particularly preserve or avoid?
64. What is the least powerful device or slowest connection we should design around? Are school Chromebooks or shared computers important?
65. Which countries and age ranges are you considering? Could minors, classrooms or public sharing be part of the first release?
66. Which features would you feel comfortable charging for? Would you keep all core lessons free, offer a subscription or sell to schools?
67. What limits should we set on AI usage, third-party data sharing, accounts, telemetry and monthly operating costs?
68. What result would make you want to invest in the next ten courses? What result would tell you to change direction?

**A compact example answer** · “College beginners. Help them debug. Algorithms, computer architecture, databases, Recursion@ and Git@. Start F1, D1 and A1. Python optional. A technical notebook with rewind. Free pilot for phones and laptops. Try 43 and 44 first, 45 and 52 later, skip AI for now.”

Back to [the platform plan](#a-computer-science-lab-you-can-rewind) · [Browse topics](#what-should-we-teach) · [Read the worked lessons](#one-concert-three-mysteries)
