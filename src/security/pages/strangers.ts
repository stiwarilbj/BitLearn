import {
  choose,
  columns,
  compare,
  dial,
  flip,
  formula,
  lesson,
  page,
  story,
  table,
  tiles,
  walk,
} from '../../read/model.ts'
import { bars, lines, pixels, row, shape, slots, tree, web } from '../../structures/draw.ts'
import { bytes, print, sha } from '../crypt.ts'
import { sameDay } from '../sims/strangers.ts'

// 256 bits as a square
const square = (text: string) => {
  const b = sha(bytes(text))
  return Array.from({ length: 16 }, (_, y) =>
    Array.from({ length: 16 }, (_, x) => ((b[y * 2 + (x >> 3)] >> (7 - (x % 8))) & 1 ? '#' : '.')).join(
      '',
    ),
  )
}

export default {
  3108: lesson(
    [
      page(
        'Is it still the same book?',
        `Somebody borrowed the guest book overnight, and Henrike wants to know if anything was changed. Comparing 400 pages takes the whole morning. So Samir has an idea: put the book into a machine that makes a short number out of it. Yesterday’s number is on a slip of paper. Is today’s the same?

Such a machine is called a [[hash function]], and the number is its *fingerprint*. Whether you put in one letter or a whole film, the fingerprint always has the same length. With SHA-256, that’s 32 bytes.`,
        shape(
          pixels(
            {
              tea: square('tea'),
              Tea: square('Tea'),
              'a whole novel': square('It was a dark and stormy night'),
            },
            120,
          ),
          'The same size for everything. Each square is one bit',
        ),
      ),
      page(
        'Four promises of a good fingerprint',
        `Not every short number will do. Adding up all the letters gives you a number, too, but anybody could cheat with it.`,
        walk(
          'Always the same=The same book gives the same fingerprint on every computer in the world.|Never back=From the fingerprint, nobody gets back to the book. It isn’t a compressed version. There’s simply not enough in it.|No second one=If you have a book, you can’t write another one that fits its fingerprint.|No pair at all=Nobody can find *any* two texts with the same fingerprint, even if they’re free to choose both.',
          (i) =>
            shape(
              [
                web('book:0:0 a7f3:2:0=', 'book>a7f3', '', 70),
                web('book:0:0 a7f3:2:0*', 'a7f3>book:?!', '', 70),
                web('book:0:0 a7f3:2:0.5= other_book:0:1', 'book>a7f3 other_book>a7f3:?!', '', 120),
                web(
                  'this:0:0* same_number:2:0.5 that:0:1*',
                  'this>same_number:?! that>same_number:?!',
                  '',
                  120,
                ),
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What you can do with 32 bytes',
        `It’s surprising how many problems get smaller if you have a short name for everything. Git gives each version of a project its fingerprint as a name. A backup program only stores a file if it has never seen this fingerprint before. And a website keeps fingerprints instead of your passwords, although it needs a slow kind for that.

None of these programs has to compare whole files. They compare 32 bytes, and they can rely on it.`,
        tiles(
          ':box: Is it complete?=Compare the download with the number that the maker has published.|:copy: Do I have it?=Same number, same file. Store it only once.|:search: What’s different?=If the folders have the same number, you don’t even have to look inside.',
        ),
      ),
    ],
    [
      page(
        'Which ones can you still use?',
        `Fingerprints get old. When somebody finds two texts with the same one, the method is finished, and everybody has to move on.`,
        choose('MD5|SHA-1|SHA-256', [
          'With {}, from 1991, your phone finds such a pair in less than a minute. You still see it everywhere, and it’s only good against accidents.',
          'With {}, from 1995, it took as much work as one processor does in 6,500 years. Then, in 2017, there were two different PDFs with the same fingerprint.',
          'With {}, from 2001, nobody has ever found a pair. Take this one, if nothing else is asked for.',
        ]),
      ),
      page(
        'A tree of fingerprints',
        `Say you have a film in a thousand pieces, from a thousand strangers. Take the fingerprint of each piece. Then take the fingerprint of two fingerprints, and so on, until only one is left at the top. This is a [[Merkle tree]].

If you know the top, you can check any single piece with about ten numbers. You don’t need the whole film for that. And if two trees are different, you walk down the side where they differ, and find the broken piece in ten steps.`,
        shape(tree('(top= (ab= a* b=) (cd* c d))'), 'To check piece b, you only need the yellow ones'),
      ),
    ],
  ),
  3109: lesson(
    [
      page(
        'Twenty-three guests and a cake',
        `There’s an evening with 23 guests at the Marabou. The kitchen has made one birthday cake, just in case. Then it turns out that *two* guests have their birthday on the same day. What a coincidence!

Or is it? With 23 people, the chance is already more than a half. It feels wrong because you’re thinking of *your own* birthday. For that one, you’d really need hundreds of people. But here, any two of them may match.`,
        columns('10:12|23:51|30:71|40:89|57:99', '%', 'How likely two guests share a birthday'),
      ),
      page(
        'Count the pairs',
        `The cake isn’t about the number of guests. It’s about the number of pairs, and those grow much faster. Invite a few more.`,
        dial(
          'Guests',
          [5, 50, 23],
          (n) =>
            `{} guests don’t sound like many. But that’s ${(n * (n - 1)) / 2} pairs, and each of them could be a match. The chance is ${Math.round(100 * sameDay(365, n))}%.`,
          (n) => shape(bars(`guests:${n} pairs:${(n * (n - 1)) / 2}*`, undefined, 1225)),
        ),
      ),
    ],
    [
      page(
        'Half the length is gone',
        `What do birthdays have to do with security? A fingerprint is a birthday, too. There are just more days. And whoever wants to cheat doesn’t need a *certain* fingerprint. Any pair will do.

So they make lots of harmless contracts and lots of nasty ones, each with a few spaces more or less, until one of each kind matches. For a fingerprint with \`n\` bits, that takes about 2 to the power of \`n/2\` tries. This is a [[birthday attack]]. It cuts the length in half, and that’s why fingerprints are twice as long as keys.`,
        shape(
          bars('wanted:128 in_the_fingerprint:256*'),
          'To be as strong as a key of 128 bits, it has to be twice as long',
        ),
      ),
    ],
    [
      page(
        'When is a coincidence likely?',
        `There’s a rule of thumb that works everywhere: it gets dangerous at the square root. Let’s see what that means for names that programs make up.`,
        choose('4 digits|8 characters in hex|a random name with 122 bits', [
          'With {}, there are 10,000 possibilities. After about 120 guests, two have the same door code.',
          'With {}, there are four billion. But after about 77,000 names, there are two alike.',
          'With {}, as in a UUID, you could make a billion every second for about 86 years before you’d have to expect a pair.',
        ]),
      ),
      page(
        'Two kinds of finding',
        `These two sound alike, and they’re worlds apart. Keep them separate, and half of the discussions about “broken” fingerprints become easy.`,
        compare(
          ':target: One that fits this one=You have a letter and need a second one with the same fingerprint. Even with the old MD5, nobody can really do that.',
          ':users: Any pair=You make both letters yourself. That’s much easier, and it’s enough to have one signed and show the other one.',
        ),
      ),
    ],
  ),
  3110: lesson(
    [
      page(
        'The problem that seemed impossible',
        `Everything in the last unit needed a key that both sides already have. But how does it get there? You can’t send it through the hallway. For thousands of years, the answer was a messenger with a locked bag.

In 1976, Whitfield Diffie and Martin Hellman described something that sounds like a riddle: two people who’ve never met talk loudly in a crowded room. Everybody hears every word. In the end, the two of them share a secret, and nobody else does.`,
        shape(
          web(
            'Ana:0:0* Ben:2:0* listener:1:1!',
            'Ana-Ben:everything_aloud Ana>listener! Ben>listener!',
            '',
            130,
          ),
          'No secret meeting, no messenger, no bag',
        ),
      ),
      page(
        'It works with paint',
        `Mixing two colors is easy. Getting them apart again is hopeless. That’s all you need for a shared secret. Follow the cans.`,
        walk(
          'A common color=Both agree on yellow. Everybody may know that.|A secret one=Ana picks red, and Ben picks blue. They tell nobody.|Mix and swap=Each mixes the secret color with yellow, and sends the mixture. The listener sees orange and green.|Add your own=Ana adds red to the green, and Ben adds blue to the orange. Both have all three colors in the can now, and get the same brown.',
          (i) =>
            shape(
              slots(
                [
                  'Ana=yellow*|In_the_hallway=yellow*|Ben=yellow*',
                  'Ana=yellow* red!|In_the_hallway=yellow*|Ben=yellow* blue',
                  'Ana=yellow* red! green=|In_the_hallway=orange! green=|Ben=yellow* blue orange!',
                  'Ana=brown|In_the_hallway=orange! green=|Ben=brown',
                ][i],
                true,
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Paint for computers',
        `The paint is made of numbers on a clock. Take a clock with 23 hours and start at 5. Multiply by 5 again and again, and always look only at the hand: 5, 2, 10, 4, 20, 8. The hand jumps around without any order.

Ana does this 6 times and says “8.” How many times was it? You’d have to try. This one-way road is called the *discrete logarithm*. Ben does it 15 times and says “19.” Now Ana takes the 19 and multiplies it 6 times, and Ben takes the 8, 15 times. Both land on 2. This is a [[key exchange]].`,
        shape(
          row('5 2 10 4 20 8*', '5:“8”', {
            from: 1,
            name: 'Ana multiplies by 5, on a clock with 23 hours',
          }),
          'Each number is five times the one before it, minus full turns of the clock',
        ),
      ),
    ],
    [
      page(
        'Why do they both get the same?',
        `It looks like magic, but there’s only one small rule behind it: it doesn’t matter in which order you take your turns.`,
        flip(
          'Ana’s way=Ben’s 5 has been multiplied 15 times already. Ana does it 6 more times with the result. That’s 5, multiplied 15 × 6 times.',
          'Ben’s way=Ana’s 5 has been multiplied 6 times already, and Ben does it 15 times with that. That’s 5, multiplied 6 × 15 times. The same number.',
          shape(lines('{5^15}=  then ^6   →  5^90\nin the hallway: 5^15')),
          shape(lines('{5^6}=   then ^15  →  5^90\nin the hallway: 5^6')),
        ),
      ),
      page(
        'The clock has become a curve',
        `Today, hardly anybody uses clocks. The jumping is done on a curve, where you go from point to point. It’s harder to walk back there, so the numbers can be much shorter: 32 bytes instead of 256 or more. The most common curve is called X25519, and your phone uses it hundreds of times a day.

By the way, Diffie and Hellman weren’t the first. Three people at a British secret service had found it a few years earlier. They weren’t allowed to tell anybody until 1997.`,
        columns('Clock:384|Curve:32', 'bytes', 'How long the numbers are for the same strength'),
      ),
    ],
  ),
  3111: lesson(
    [
      page(
        'A lock that hangs in the hallway',
        `Ben buys a hundred padlocks that all fit the same key. The open locks hang in the hallway, and everybody may take one. The key stays in Ben’s pocket. Now anyone can put a letter in a box, snap the lock shut, and not even they could open it again.

With that, one key has become two. The [[public key]] is the lock, and everybody gets it. The [[private key]] opens it, and nobody gets that one. Ana doesn’t have to agree on anything with Ben. A lock from the hallway is enough.`,
        shape(
          web(
            'Ana:0:0 Hedda:0:1 Yara:0:2 locks:1:1* Ben:2:1=',
            'Ana>locks Hedda>locks Yara>locks locks>Ben:only_Ben_opens',
          ),
          'Many can close it. One can open it',
        ),
      ),
      page(
        'Where’s the lock made?',
        `In 1977, Ron Rivest, Adi Shamir and Leonard Adleman found a way to build such a lock from two prime numbers. It’s called RSA, after their initials.`,
        walk(
          'Two primes=Ben picks two large primes and keeps them secret: 61 and 53.|Multiply=61 × 53 = 3,233. This goes into the hallway, together with the number 17.|The key=From 61 and 53, Ben calculates the number that undoes the 17. It’s 2,753. Without the two primes, you can’t do that.|In use=Ana locks the number 65 with 17, and 2,790 comes out. Ben applies 2,753 to it, and there’s the 65 again.',
          (i) =>
            shape(
              slots(
                [
                  'Ben=61= 53=',
                  'Ben=61= 53=|In_the_hallway=3233* 17*',
                  'Ben=61= 53= 2753=|In_the_hallway=3233* 17*',
                  'Ana=65|In_the_hallway=2790!|Ben=65=',
                ][i],
                true,
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Multiplying is easy. And back?',
        `Try it: 61 × 53 takes you half a minute on paper. And now the other way around: which two numbers give 2,021? That takes longer, and with each digit, it gets much worse.

In 1977, a magazine printed a number with 129 digits and a secret message locked with it. The inventors thought it would take 40 quadrillion years. It took 17: in 1994, 600 volunteers with about 1,600 computers split it. The message was: “The magic words are squeamish ossifrage.” Today, people use numbers with more than 600 digits.`,
        columns(
          '1994:129|2009:232|2020:250|Used today:617',
          'digits',
          'The largest numbers that were split, and what’s in use',
        ),
      ),
    ],
    [
      page(
        'Slow locks, quick locks',
        `So why not use this for everything? Because it’s slow, and because only short messages fit inside. Put both kinds next to each other.`,
        flip(
          'Everything with RSA=A film would have to be cut into millions of pieces, and each of them would need a huge multiplication. It’d take hours.',
          'Only the key=Ana makes a fresh key for AES, 32 bytes long. Only *that* goes into the slow box. The film is locked with the quick cipher. This is called *hybrid encryption*, and everybody does it this way.',
          shape(row('slow! slow! slow! slow! slow! slow! slow! slow!', '', { from: false })),
          shape(
            row('slow* quick= quick= quick= quick= quick= quick= quick=', '0:the_key', { from: false }),
          ),
        ),
      ),
      page(
        'Two ways to start a conversation',
        `You know two methods now. Both solve the same problem, and it’s worth knowing what makes them different. Nearly every website agrees on a key today.`,
        table(
          'Question|Agree on a key|A box with a lock\nWho makes the key?|both together|one side\nDo both have to be there?|yes, or leave a half behind|no\nIf the long-lived key is stolen|old talks stay secret|old talks can be read\nGood for|calls, web pages|letters, backups',
        ),
      ),
    ],
  ),
  3112: lesson(
    [
      page(
        'The seal that only one can make',
        `The seal from the last unit had a weakness: whoever can check it can also make one. Between two friends, that’s fine. But if Kaspar says “I never ordered 400 eggs,” then the seal proves nothing. The supplier could’ve made it, too.

Now turn the two keys around. Kaspar calculates something with the *private* key, and everybody can check it with the *public* one. That’s a [[digital signature]]. Anybody can see that it fits, and only one person in the world can have made it.`,
        shape(
          web(
            'Kaspar:0:1* signature:1:1= Ana:2:0 Ben:2:1 judge:2:2',
            'Kaspar>signature signature>Ana signature>Ben signature>judge',
          ),
          'One makes it, and everybody can check it',
        ),
      ),
      page(
        'What’s being signed?',
        `Nobody signs the whole contract with these huge numbers, because that would take far too long. Look at what really happens.`,
        walk(
          'Fingerprint=The contract becomes 32 bytes.|Sign=The private key turns these 32 bytes into a signature of 64 bytes.|Send=Contract and signature travel together. Neither of them has to be secret.|Check=The other side takes the fingerprint again, and asks: does this signature fit this number and this public key? Yes or no.',
          (i) =>
            shape(
              lines(
                [
                  `order    400 eggs, Kaspar\nprint    {${print('400 eggs, Kaspar').slice(0, 16)}…}*`,
                  `print    ${print('400 eggs, Kaspar').slice(0, 16)}…\nsign     {5c0e 91d7 …}=  with the private key`,
                  'order    400 eggs, Kaspar\nsign     {5c0e 91d7 …}=',
                  'order    {900 eggs, Kaspar}!\nsign     5c0e 91d7 …\nfits?    {no}!',
                ][i],
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'The number that came twice',
        `Many kinds of signatures need a fresh random number each time. You already know what comes next. In 2010, a few people looked at the signatures of a popular game console. This random number was supposed to be different for each game. It was always the same.

With two signatures and a bit of school math, they calculated the maker’s private key. From then on, anybody could sign games as if they came from the maker. Newer methods, such as [[Ed25519]], take this number from the message itself, so nobody can forget it.`,
        formula('signature 1:number k|,|signature 2:number k, too|→|private key:calculated'),
      ),
    ],
    [
      page(
        'What does it prove?',
        `A signature proves less than people think. It knows something about a key, and nothing about a person. Point at a claim.`,
        choose('the text is unchanged|this key was used|Kaspar wanted this', [
          'That {}? Yes. One changed comma, and it doesn’t fit anymore.',
          'That {}? Yes. Nobody else can make a signature that fits this public key.',
          'That {}? No. Perhaps somebody has copied the key, or Kaspar clicked on “OK” without reading. Math knows nothing about that.',
        ]),
      ),
      page(
        'You’ve used it today',
        `Hardly anybody ever sees a signature, and it’s still everywhere. Your phone checks one before it starts, one for each app, and one for each website.`,
        table(
          'Where|Who signs|What it prevents\nupdates|the maker|an update from a stranger\nwebsites|an office that everybody trusts|a false bank\ncode in Git|the author|changes in somebody’s name\npayment cards|the chip in the card|copied cards\npasskeys|your phone|stolen passwords',
        ),
      ),
    ],
  ),
  3113: lesson(
    [
      page(
        'A perfect secret with the wrong person',
        `Ana and the bank agree on a key, in public, as you’ve learned. But everything goes past room 12. The guest doesn’t just listen this time. The guest *answers*: “Hello, I’m the bank,” and then turns to the bank: “Hello, I’m Ana.”

Now there are two conversations with two keys, and both are perfectly encrypted. The guest opens each letter, reads it, locks it again and passes it on. This is the [[machine in the middle]]. No cipher helps against it, because nothing is wrong with the ciphers.`,
        shape(
          web('Ana:0:0 room_12:1:0! bank:2:0', 'Ana-room_12:key_9 room_12-bank:key_10', '', 70),
          'Two locks, both closed, and somebody with both keys',
        ),
      ),
      page(
        'Somebody has to vouch for it',
        `Ana needs to know that this public half really belongs to the bank. But asking in the same hallway is no use.`,
        walk(
          'An office=There are offices that your browser has trusted since it was installed. Their public keys came along with it.|A paper=The bank shows the office that it owns the name `bank.example`, and hands in its public half.|Signed=The office signs: “This half belongs to this name, until June.” That’s a [[certificate]].|Checked=The bank shows it to everybody who comes by. Ana’s browser checks the signature, without having to ask anybody.',
          (i) =>
            shape(
              web(
                [
                  'office:1:0* bank:2:1- Ana:0:1=',
                  'office:1:0* bank:2:1 Ana:0:1-',
                  'office:1:0* bank:2:1= Ana:0:1-',
                  'office:1:0- bank:2:1= Ana:0:1=',
                ][i],
                [
                  'office>Ana:built_in',
                  'bank>office:name,_half',
                  'office>bank:signed',
                  'bank>Ana:certificate',
                ][i],
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'What’s written on it',
        `Click on the small lock in your browser, and you can read one yourself. It’s a dull little paper with four important lines. And the browser checks each of them: does the *name* fit the one in the address bar? Is the *date* fine? Is the *signature* right? And do I know whoever has signed it?

Usually there are two signatures on top of each other. The best key of the office lies in a safe and signs only the keys for everyday work. So your browser climbs up a short chain until it finds a name that it knows.`,
        shape(
          lines(
            'name       {marabou.example}*\npublic     04 a1 9f 3c …\nvalid      Jan 2 to Apr 2\nsigned by  {Everyday office R11}=\n   signed by  {Root office X1}=  in every browser',
          ),
          'A certificate, without the boring parts',
        ),
      ),
    ],
    [
      page(
        'And if the office makes a mistake?',
        `More than a hundred offices can sign for *any* name in the world. That’s the weak point of the whole idea, and it has gone wrong.`,
        flip(
          '2011=Somebody broke into a Dutch office called DigiNotar, and signed certificates for hundreds of names, one of them for Google. They were used to read the mail of about 300,000 people in Iran. The office was gone within weeks.',
          'Today=Each new certificate has to be written into public books where nothing can be erased, or browsers won’t accept it. So the owner of a name can see if anybody has signed for it. This is called *certificate transparency*.',
          shape(slots('the_real_one=google.com=|a_false_one=google.com!', true)),
          shape(
            slots('the_real_one=google.com= in_the_book=|a_false_one=google.com! in_the_book*', true),
            'The false one is in the book as well, where everybody sees it',
          ),
        ),
      ),
      page(
        'What the lock doesn’t say',
        `The small lock in the address bar says: you’re talking to *exactly this name*, and nobody is listening. It doesn’t say that the name belongs to good people. Since 2015, certificates are free and take a minute, also for thieves.`,
        compare(
          ':check: marabou-hotel.example=Lock, encrypted, and it’s the hotel.',
          ':bug: marabou-hote1.example=Lock, encrypted, and it isn’t the hotel. Look at the last letter.',
        ),
      ),
    ],
  ),
  3114: lesson(
    [
      page(
        'A tenth of a second',
        `You type an address and press Enter. Before the first letter of the page appears, your browser and a computer you’ve never met do everything from this unit: agree on a key, show a certificate, sign, check, and lock.

This is [[TLS]], the “s” in https. In the current version, from 2018, both sides put so much into the first message that a *single* trip there and back is enough. After that, everything’s encrypted with the quick cipher from the last unit.`,
        story(
          'Ana=my fresh half, and the ciphers I know|Bank=my fresh half, my certificate, my signature|Ana=checks it, and sends the first question, locked',
        ),
      ),
      page(
        'Who sees what?',
        `Go through the first messages, and look at them with the eyes of room 12. At which point does it go dark?`,
        walk(
          'Hello=Ana’s fresh half, and the name of the website. Both are still in the open.|Hello back=The bank’s fresh half. From now on, both have the key, and the rest is locked.|Papers=Certificate and signature. They’re locked already, so the guest can’t even read which certificate it is.|Talk=The question and the answer. The guest sees how long they are, and when they come.',
          (i) =>
            shape(
              lines(
                [
                  '→  {half of Ana, “bank.example”}!',
                  '→  half of Ana, “bank.example”\n←  {half of the bank}!',
                  '→  half of Ana, “bank.example”\n←  half of the bank\n←  {▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒}=',
                  '→  half of Ana, “bank.example”\n←  half of the bank\n←  ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒\n→  {▒▒▒▒▒▒▒}=\n←  {▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒}=',
                ][i],
              ),
              'Red can be read by everybody',
            ),
        ),
      ),
    ],
    [
      page(
        'Burn the key in the evening',
        `The guest in room 12 is patient. Everything gets recorded, and perhaps one day, somebody will steal the bank’s key. If each conversation were locked in a box for that key, they’d *all* be open then, going back for years.

So the halves are made fresh for each conversation and thrown away right after it. The long-lived key only *signs*. It proves who the bank is, and it never locks anything. What’s gone can’t be stolen. This is [[forward secrecy]].`,
        compare(
          ':key: The long-lived key=Says who you are. If it’s stolen, somebody can pretend to be you from then on.',
          ':flame: The fresh key=Locks one conversation, and exists for a few minutes.',
        ),
      ),
    ],
    [
      page(
        'The computer that doesn’t exist yet',
        `In 1994, Peter Shor showed that a large quantum computer could split numbers and walk back on the clock. Nobody has built one that’s large enough. So is there any hurry?`,
        choose('keys for ciphers|halves and boxes|signatures', [
          'For {} such as AES, there’s hardly any danger. Take 32 bytes instead of 16, and you’re done.',
          'For {}, it’s urgent *today*, because somebody may be recording today. That’s why browsers now mix in a second method, ML-KEM, that’s built on a different kind of problem.',
          'For {}, there’s more time. Nobody can forge a signature in the past. They have to be replaced before the computer is there, not before the recording.',
        ]),
      ),
      page(
        'The whole unit on one card',
        `You know what each part does, and what happens without it. That’s the best way to remember it: take one away, and ask what room 12 would do.`,
        table(
          'Part|Without it, room 12 …\nfresh halves|reads along\ncertificate|answers as the bank\nsignature|shows a copied certificate\nseal|changes what’s on its way\nforgetting the key|reads everything later',
        ),
      ),
    ],
  ),
}
