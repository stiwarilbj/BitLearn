import {
  choose,
  columns,
  compare,
  dial,
  flip,
  formula,
  lesson,
  page,
  steps,
  story,
  table,
  tiles,
  walk,
} from '../../read/model.ts'
import { bars, bits, cells, lines, pixels, row, shape, web } from '../../structures/draw.ts'
import { bookMode, counterMode, moved } from '../crypt.ts'
import { birdKey, stork } from '../pictures.ts'

// Pieces of 4 × 4 pixels, scrambled one by one or with a counter
const veiled = (how: 'book' | 'counter') => {
  const at = Array.from({ length: 192 }, (_, n) =>
    Array.from({ length: 16 }, (_, k) =>
      stork[Math.floor(n / 16) * 4 + (k >> 2)][(n % 16) * 4 + (k % 4)] === '#' ? 1 : 0,
    ),
  ).flat()
  const out = how === 'book' ? bookMode(at, birdKey) : counterMode(at, birdKey, Array(12).fill(9))
  return stork.map((r, y) =>
    [...r]
      .map((_, x) =>
        String.fromCharCode(80 - (out[((y >> 2) * 16 + (x >> 2)) * 16 + (y % 4) * 4 + (x % 4)] >> 4)),
      )
      .join(''),
  )
}
const words = 'henrike has the key'

export default {
  3101: lesson(
    [
      page(
        'A letter under the door',
        `Henrike finds a note: \`khqulnh kdv wkh nhb\`. No language looks like that. But Henrike smiles, takes each letter, and goes three places back in the alphabet: k becomes h, h becomes e.

Julius Caesar is said to have written to his generals like this. Text that everybody can read is called [[plaintext]], and what comes out is [[ciphertext]]. The method is the *cipher*, and the number 3 is the *key*. These four words will stay with us for a long time.`,
        shape([
          row('h e n r i k e', '', { from: false, name: 'Plaintext' }),
          row('k* h* q* u* l* n* h*', '', { from: false, name: 'Ciphertext, three places further on' }),
        ]),
      ),
      page(
        'Only 25 keys',
        `You don’t need to be a genius to read this without the key. Just try all of them, one after the other.`,
        dial(
          'Places back',
          [1, 8, 1],
          (n) =>
            `Going {} back: “${moved(moved(words, 3), -n)}.” ${n === 3 ? 'That’s it. It took three tries.' : 'No.'}`,
          (n) => shape(lines(n === 3 ? `{${words}}=` : `{${moved(moved(words, 3), -n)}}-`)),
        ),
      ),
    ],
    [
      page(
        'So mix the alphabet',
        `Why move all letters by the same number? Let a become q, b become d, c become z, in any order you like. Now there are 26 × 25 × 24 … ways to do that. That’s a number with 27 digits, and nobody will ever try them all.

And still, it’s broken in an evening. In the 9th century, al-Kindi described how in Baghdad: count. In English, about 13 of 100 letters are an “e.” Whatever you turn the e into, it’ll still be the most common sign on the page.`,
        shape(
          bars('e:12.7* t:9.1* a:8.2* o:7.5 i:7 n:6.7 s:6.3 h:6.1 r:6 d:4.3 l:4 u:2.8 c:2.8 m:2.4'),
          'How many of 100 letters in English are an e, a t, and so on',
        ),
      ),
    ],
    [
      page(
        'What gives a letter away?',
        `The counts are only the beginning. Language has many habits, and each of them leaves a trace. Pick one and see what it tells you.`,
        choose('a single letter|a double letter|three letters, again and again', [
          'If {} stands alone, it’s “a” or “I.” There aren’t many others.',
          'If there’s {} at the end of a word, it’s often “ll,” “ss” or “ee.”',
          'If you see {}, it’s probably “the.” Now you know three letters at once.',
        ]),
      ),
      page(
        'The lesson of the first thousand years',
        `A huge number of keys isn’t enough. The cipher failed because something from the text was still visible in the result. So that’s what a good cipher has to hide: not only the words, but every *pattern*.`,
        compare(
          ':letters: Many keys=The mixed alphabet has more keys than there are grains of sand on all beaches. It was broken with paper and a pencil.',
          ':wipe: No patterns=In a good ciphertext, every sign is equally common. There’s nothing left to count.',
        ),
      ),
    ],
  ),
  3102: lesson(
    [
      page(
        'A new number for each letter',
        `With Caesar, all letters move by the same number. That’s why the patterns survive. So take a die with 26 sides and roll it again for *every single letter*. The first one moves by 7, the second one by 22, the third one by 3.

Write the numbers down twice, keep one sheet, and give the other one to your friend. This is a [[one-time pad]]. The e at the beginning turns into something else than the e at the end. There’s nothing to count anymore.`,
        shape(
          cells('r o o m 1 2/7* 22* 3* 14* 9* 0*/y k r a 0 2', '', 'text the_pad sent'),
          'Every letter gets its own number. The digits move, too',
        ),
      ),
      page(
        'With bits, it’s even simpler',
        `Computers don’t count through the alphabet. They compare two bits: if they’re the same, a 0 comes out, and if they’re different, a 1. This is called [[XOR]], and it has a lovely property.`,
        walk(
          'The text=Eight bits, for the letter R.|The pad=Eight coin tosses.|Put them together=Different is 1, same is 0. This goes into the hallway.|And once more=Lay the same pad on top again, and the text is back. Locking and unlocking are the same move.',
          (i) =>
            shape([
              bits('01010010', '', '', { name: 'text', from: false }),
              ...(i > 0 ? [bits('11001101', '', '', { name: 'pad', from: false })] : []),
              ...(i > 1 ? [bits('10011111', '0 1 2 3 4 5 6 7', '', { name: 'sent', from: false })] : []),
              ...(i > 2
                ? [bits('01010010', '', '', { name: 'sent, and the pad again', from: false })]
                : []),
            ]),
        ),
      ),
    ],
    [
      page(
        'Really unbreakable',
        `“Unbreakable” is a big word, and mostly it’s advertising. Here, it’s a proof. Claude Shannon published it in 1949. For each text of the same length, there’s exactly one pad that leads to the ciphertext you see. And all pads are equally likely.

So you could try every key in the world. You’d find the real message, and also every other message of that length, and nothing would tell you which one it is. It isn’t hard to break. There’s nothing to find.`,
        shape(
          web(
            'mkq:0:1.5* yes:2:0 not:2:1 tea:2:2 run:2:3',
            'yes-mkq:14·6·24 not-mkq:25·22·23 tea-mkq:19·6·16 run-mkq:21·16·3',
          ),
          'Each of these texts has a pad that turns it into “mkq”',
        ),
      ),
    ],
    [
      page(
        'Why doesn’t everybody use it?',
        `If there’s a perfect cipher, why is there a whole unit about others? Look at what it costs, and at what people use instead.`,
        flip(
          'What you get=Nobody can ever read it. Not in a thousand years, and not with any computer.',
          'What you pay=The pad has to be as long as everything you’ll ever say. To send a film, you first have to bring a film full of random numbers to your friend’s house.',
          shape(bars('message:5 pad:5*'), 'Gigabytes'),
          shape(
            bars('message:5 pad:5* other_ciphers:0.1='),
            'Other ciphers need 16 or 32 bytes, for anything',
          ),
        ),
      ),
      page(
        'It has been used, though',
        `When two governments had to be sure, they did pay that price. From 1963 on, Washington and Moscow were connected by a line for emergencies. What went over it was locked with one-time tapes, and each side brought its tapes to the other one’s embassy.

Three rules have to hold, and each of them has been broken in real life: the pad is truly random, it’s as long as the message, and it’s used exactly *once*. The next lesson is about the last one.`,
        steps('Really random|As long as the message|Never, ever used again'),
      ),
    ],
  ),
  3103: lesson(
    [
      page(
        'It’s only this one time',
        `Making pads is hard work. During the Second World War, somebody in a Soviet printing house was behind schedule and made two copies of thousands of pages. They ended up in different books, for different people, far apart. Who would ever notice?

Starting in 1943, a small American team looked through piles of old telegrams and searched for pairs. They found some. Over the next decades, the project called *Venona* read parts of about 3,000 messages that should’ve been unreadable forever.`,
        shape(
          row('page_17* page_18 page_19 page_17* page_20', '0:to_New_York 3:to_Canberra', {
            from: false,
          }),
          'The same page in two books',
        ),
      ),
      page(
        'The pad cancels out',
        `Why is a second use so bad? Put the two secret letters together with XOR, step by step, and see what’s left.`,
        walk(
          'Letter one=The first text, with the pad on top.|Letter two=The second text, with the same pad on top.|Both together=The pad is in there twice, and twice is the same as not at all. What’s left is only text on text.',
          (i) =>
            shape(
              lines(
                [
                  'sent 1  =  text 1  {⊕ pad}*',
                  'sent 1  =  text 1  {⊕ pad}*\nsent 2  =  text 2  {⊕ pad}*',
                  'sent 1  =  text 1  {⊕ pad}~\nsent 2  =  text 2  {⊕ pad}~\nboth    =  {text 1 ⊕ text 2}!',
                ][i],
              ),
              '⊕ means XOR',
            ),
        ),
      ),
    ],
    [
      page(
        'One word opens the next one',
        `Two texts on top of each other still look like a mess. But now you can guess. Almost every letter contains “the” somewhere. Assume that it’s at the beginning of the first one, take it away, and look at what’s left. If it’s garbage, you were wrong. If it says “bri,” you’ve got something.

“bri”? Perhaps “bring.” So put “bring” into the second letter, and two more signs of the first one appear. Back and forth it goes, like a crossword in which every answer gives you a hint for another one.`,
        shape(
          lines(
            'first    {the }*······················\nsecond   {brin}=······················\n\nsecond   {bring}*·····················\nfirst    the {m}=·····················',
          ),
          'Yellow is a guess, and green is what follows from it',
        ),
      ),
    ],
    [
      page(
        'Has this happened since?',
        `The rule is simple. You’d think that it never goes wrong anymore. But computers reuse pads, too, and usually without anybody noticing.`,
        choose('Wi-Fi in 1999|an office program in 2005|Wi-Fi in 2017', [
          'With {}, the number in front of each packet was so short that it came back after a few hours on a busy network. This is one of the reasons why WEP is dead.',
          'With {}, every saved version of a document was locked with the same stream. Two versions of one file were enough.',
          'With {}, a trick made devices start over with a number they’d already used. It was called KRACK, and nearly every phone needed an update.',
        ]),
      ),
      page(
        'A number used once',
        `Nobody brings pads to the other side of the world for each message. Instead, one short key and a fresh number make a new pad every time. This number is called a [[nonce]], for “number used once.” It doesn’t have to be secret, so it travels in front of the message.

It only has to be *new*. Count upward, or take a long random one. And if you ever find a program in which the nonce is always zero, you’ve found a pad with two copies.`,
        formula('key:secret, stays the same|+|nonce:public, always new|→|pad:different every time'),
      ),
    ],
  ),
  3104: lesson(
    [
      page(
        'Roll me a key',
        `A key should be something that nobody can guess. “Think of a number between 1 and 100.” Surprisingly many people say 37 or 73. People are terrible dice.

Computers are worse. They do exactly what they’re told, every time. Ask one for a random number, and it has to *calculate* it. So where’s the chance supposed to come from? From outside: the time between two key presses, tiny jumps in a voltage, noise. The system collects it, stirs it, and hands it out.`,
        shape(
          web(
            'keyboard:0:0 network:0:1 heat:0:2 pool:1:1* keys:2:0= nonces:2:2=',
            'keyboard>pool network>pool heat>pool pool>keys pool>nonces',
          ),
          'The pool belongs to the operating system',
        ),
      ),
      page(
        'Two kinds of dice',
        `Every programming language has both, and they look nearly the same. Both print numbers that seem random to you. Here’s what’s different.`,
        flip(
          'For games=It starts with one number, the [[seed]], and calculates all others from it. It’s fast, and the same seed always gives the same row. Great for a game or a test.',
          'For keys=It takes real noise from the system. Even if you’ve seen a million numbers, you don’t know anything about the next one.',
          shape(lines('random.random()          Python\nMath.random()            JavaScript')),
          shape(lines('secrets.token_bytes(32)  Python\ncrypto.getRandomValues   JavaScript')),
        ),
      ),
    ],
    [
      page(
        'The key was long, the chance was short',
        `In 2008, somebody noticed that a popular Linux system had been making bad keys for nearly two years. Two lines had been removed because a tool complained about them. After that, the only thing that still changed from key to key was the number of the running program, and that one is at most 32,768.

The keys had 2,048 bits and looked wonderful. But of each kind, there were only 32,767 different ones in the whole world. You could download them all in an afternoon. How long a key *is* doesn’t matter. What matters is how many it *could’ve been*. That’s its [[entropy]].`,
        shape(
          bars('what_it_looked_like:2048 what_it_really_was:15!'),
          'Bits. And 15 of them are tried in seconds',
        ),
      ),
    ],
    [
      page(
        'How many coins are in it?',
        `Count in coin tosses. Each bit doubles the work for somebody who has to try them all. How many are enough?`,
        dial(
          'Bits of real chance',
          '17|*40|64|128',
          (n) =>
            ({
              17: 'With {} bits, such as “some second of this day,” a laptop is done before you’ve let go of the key.',
              40: 'With {} bits, one good computer needs a quarter of an hour. In the 1990s, this was the limit for exported programs.',
              64: 'With {} bits, it takes a large company and some patience. That’s not comfortable anymore.',
              128: 'With {} bits, all computers on earth together wouldn’t be done before the sun burns out. That’s enough.',
            })[n]!,
        ),
      ),
      page(
        'A wall of lamps',
        `In the lobby of an internet company in San Francisco, a hundred lava lamps stand on a wall, with a camera in front of them. Nobody can calculate how the blobs will move, and people who walk by change the light. The pictures are stirred into the company’s random numbers.

It’s a nice idea, and it’s also advertising. For your own programs, something simpler is true: don’t invent anything. Ask the operating system. It has been collecting noise since you switched it on.`,
        tiles(
          ':check: Do=Ask the system for random bytes.|:x: Don’t=Take the time, the date or a counter.|:x: Don’t=Mix three bad sources, and hope that one good one comes out.',
        ),
      ),
    ],
  ),
  3105: lesson(
    [
      page(
        'A cocktail for 16 bytes',
        `How do you turn 32 readable letters into something without any pattern? You shake them, like a cocktail. Everything gets in contact with everything else, and nobody can tell afterward what went in first.

The most widely used recipe is [[AES]]. It takes a block of 16 bytes, lays them out as a small square, and does four simple things with it. Then it does them again, ten times in total. Each of the four alone would be a joke. Together, they’ve survived more than twenty years of attacks.`,
        story(
          'Swap=each byte for another|Shift=the rows sideways|Mix=each column|Add=a piece of the key',
        ),
      ),
      page(
        'The four moves',
        `One round of AES does the same four things each time. Watch one byte that’s different, and where the difference goes.`,
        walk(
          'Swap=A fixed table says what each byte becomes. Close neighbors end up far apart. This is the only move that can’t be written as a simple sum, and without it, AES would fall apart.|Shift=The second row goes one place to the left, the third one two, the fourth one three. Now the bytes of each column live in four different columns.|Mix=Each column is stirred. What was in one byte is now in four.|Add=XOR with a part of the key. Only this move depends on the secret.',
          (i) =>
            shape(
              cells(
                [
                  '· · · ·/· 7c! · ·/· · · ·/· · · ·',
                  '· · · ·/7c! · · ·/· · · ·/· · · ·',
                  'a1! · · ·/3e! · · ·/90! · · ·/5b! · · ·',
                  'd4! · · ·/07! · · ·/c2! · · ·/e8! · · ·',
                ][i],
              ),
              'Red: this byte is different from what it would’ve been',
            ),
        ),
      ),
    ],
    [
      page(
        'One bit changes half of it',
        `After one round, one different byte has become four. After two, it’s all sixteen. After ten, each bit of the result depends on each bit of the text *and* of the key, in a way nobody can follow.

Change a single bit of the text, and about half of the 128 bits are different. This is the [[avalanche effect]]. It’s what was missing in the mixed alphabet, where the same letter always led to the same sign. Here, a guess that’s *nearly* right looks exactly as wrong as any other.`,
        columns(
          'Before:1|Round 1:17|Round 2:54|Round 3:55|Round 10:57',
          '',
          'Different bits out of 128, for one example',
        ),
      ),
    ],
    [
      page(
        'Could you try all the keys?',
        `The shortest AES key has 128 bits. Let’s see how far you get if you simply try one after the other.`,
        choose('one laptop|all computers on earth|a much better computer', [
          'With {} that tries a billion keys per second, you’d need ten thousand billion billion years.',
          'With {}, let’s say ten billion of them, it’s still about a thousand billion years. The universe is 14 billion years old.',
          'With {} that’s a million times faster again, you’d be done in a million years. Nobody attacks AES like this. They look for the note with the password.',
        ]),
      ),
      page(
        'Which one do I take?',
        `You’ll meet two names nearly everywhere. Both are public, both are fast, and both are fine. What matters more is how you *use* them, and that’s what the next two lessons are about.`,
        table(
          'Name|Key|Where you’ll find it\nAES|16 or 32 bytes|disks, Wi-Fi, web. Most processors have it built in\nChaCha20|32 bytes|phones and small devices, VPNs, web. Fast without special hardware',
        ),
      ),
    ],
  ),
  3106: lesson(
    [
      page(
        'The letter is longer than 16 bytes',
        `AES takes exactly 16 bytes. A photo has five million. What now? The obvious answer: cut it into pieces, and lock them one after the other with the same key. It’s the first example in many manuals, and it’s called ECB.

Look at the picture. Every single block was encrypted with real AES. Nobody in the world can undo even one of them without the key. And you still know which bird it is.`,
        shape(
          pixels({ 'The picture': stork, 'Block by block': veiled('book') }),
          'Locked, and still a stork',
        ),
      ),
      page(
        'Same in, same out',
        `A block cipher works like a huge dictionary. For a given key, each block of 16 bytes has one translation, and it’s always the same.`,
        flip(
          'Block by block=White paper, white paper, beak, white paper. Every piece of white paper turns into the same gray square. You can’t read it, but you can see where the white ends.',
          'With a counter=Number the blocks. Encrypt the *number*, and lay the result over the block like a pad. Number 1 and number 2 give completely different pads.',
          shape(cells('white white beak white/a7f! a7f! 03c a7f!')),
          shape(cells('white white beak white/1 2 3 4/e91= 5b0= c4d= 2a8=')),
        ),
      ),
    ],
    [
      page(
        'A cipher that makes pads',
        `This second way is called [[counter mode]], and it’s clever. AES never sees your picture at all. It only scrambles 1, 2, 3, 4, together with a nonce, and out comes a long row of numbers that look like dice. Then it’s a simple XOR, like with the one-time pad.

You also get something for free. To read block 5,000 of a film, you don’t need the 4,999 before it. And all blocks can be done at the same time.`,
        formula('AES(key, nonce + 1):looks random|⊕|block 1:your picture|=|sent:looks random, too'),
      ),
    ],
    [
      page(
        'Where else you can see the bird',
        `It isn’t only about pictures. Wherever something repeats, this way of locking gives it away. Nobody needs the key for that.`,
        choose('salaries in a table|passwords|an order form', [
          'With {}, equal amounts look equal. You don’t know how much your colleague gets, but you know that it’s as much as you.',
          'With {}, everybody who chose the same one has the same entry. In 2013, a company lost about 150 million records that looked like this. People solved them like a crossword.',
          'With {}, somebody could swap whole blocks. The amount from one order goes into another one, and everything still opens without an error.',
        ]),
      ),
      page(
        'What to look for in a program',
        `If you ever read code that encrypts something, these are the three things to check first. None of them is about math.`,
        table(
          'You see|What it means\nECB|block by block. Hardly ever right\nCTR or GCM, and a new nonce each time|good\nCTR or GCM, and nonce = 0|a pad that’s used twice\nno mode at all|look it up. In some libraries, that means ECB',
        ),
      ),
    ],
  ),
  3107: lesson(
    [
      page(
        'Secret, but is it correct?',
        `The desk sends an order to the bank, locked with a good cipher, in counter mode, with a fresh nonce. Nobody can read it. Done? Remember the first lesson: secret is only *one* of three promises.

Somebody in the hallway can’t read the letter, but can still scratch something on it. And with a pad, each bit stands on its own. Flip bit 30 in the secret, and bit 30 of the text is flipped. No noise, no error. If you know that there’s usually a “1” at this place, you can turn it into a “9.”`,
        shape(
          [
            bits('00110001', '', '', { name: 'the sign for 1', from: false }),
            bits('00111001', '4', '', { name: 'the sign for 9', from: false }),
          ],
          'They only differ in one bit',
        ),
      ),
      page(
        'A seal that needs a key',
        `So the letter also needs a seal: a short number that’s calculated from the whole letter *and* a key. This is a [[message authentication code]].`,
        walk(
          'Lock=First, the text is encrypted.|Seal=Then the seal is made from what came out. It’s 16 bytes long, no matter how long the letter is.|Check=The bank calculates the seal once more. Is it the same? Only then does it open the letter.|Or not=One bit has changed, and the two seals have nothing in common anymore. The bank doesn’t even begin to read.',
          (i) =>
            shape(
              row(
                ['nonce locked*', 'nonce locked seal*', 'nonce locked seal=', 'nonce locked! seal!'][i],
                '',
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Two in one',
        `For a long time, every programmer put these two parts together on their own, and many got it wrong. Some sealed the text before locking it, and had to open letters from strangers in order to check them. Others forgot the nonce.

Today you take both in one piece. It’s called [[authenticated encryption]], and the usual names are AES-GCM and ChaCha20-Poly1305. One call locks and seals, and the other one checks and opens. If anything’s wrong, you get an error instead of a text. There’s nothing in between, and that’s exactly what’s good about it.`,
        compare(
          ':lock: lock(text, key)=Gives you nonce, secret text and seal in one piece.',
          ':key: unlock(box, key)=Gives you the text, or nothing at all. Never a text that’s “probably right.”',
        ),
      ),
    ],
    [
      page(
        'What the seal doesn’t see',
        `Nobody can change the letter now. But somebody can keep it, and send it again. The seal still fits, because nothing was changed.`,
        choose('again tomorrow|in a different order|to somebody else', [
          'If “open room 214” arrives {}, the seal is perfect. So put a number or a time inside, and never accept the same one twice.',
          'If two letters arrive {}, each of them is fine on its own. Count them, and seal the number along with the text.',
          'If a letter for the kitchen goes {}, and everybody has the same key, nobody notices. Put the name of the receiver inside.',
        ]),
      ),
      page(
        'Your card for this unit',
        `That’s everything you need for a letter between two people who *already share a key*. In the next unit, they’ve never met.`,
        table(
          'Question|Answer\nWhich cipher?|a public one: AES or ChaCha20\nWhere does the key come from?|from the system’s random numbers\nAnd the nonce?|new for each message, and it may be public\nIs that enough?|no, take the version with a seal\nAnd old letters?|number them',
        ),
      ),
    ],
  ),
}
