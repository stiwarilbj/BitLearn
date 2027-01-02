import {
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  labels,
  lengths,
  lesson,
  page,
  story,
  table,
  tiles,
  walk,
} from '../../read/model.ts'
import { bits, row, shape, slots, tree } from '../draw.ts'

export default {
  2934: lesson(
    [
      page(
        'A dictionary on the floor',
        `Imagine someone had drawn letters on the floor of the office. You stand at the entrance and walk from letter to letter. H, then A, then T, and you’re at the hats. If you turn to M after the A, you’re at the ham that somebody forgot on line 4.

“hat” and “ham” have the same first two steps. So there’s only one path for both, and it forks where they become different.`,
        shape(tree('(• (h (a m= t=)) (k (e y=)))'), 'hat, ham and key'),
      ),
      page(
        'Where does a word end?',
        `You can walk to H-A-R. Is “har” a word, or only half of “harp”? The path alone doesn’t tell you that. So every node has a small mark: *a word ends here*, or it doesn’t.

It’s easy to forget. “ham” is completely inside “hammer”. Without the mark, nobody would ever know that it’s there, too.`,
        shape(tree('(h (a (m= (m_ (e r=)))))', 'm:ham r:hammer'), 'Two words on one path'),
      ),
    ],
    [
      page(
        'Put in a harp',
        `To add a word, walk as far as you can. Where the path ends, build the rest. Nothing that’s already there has to change or move, and nobody else’s word gets longer or shorter.`,
        walk(
          'h, a=Both are there already, thanks to the hat.|r=No R after the A. So build one.|p=The rest is new as well. At the end, set the mark.',
          (i) =>
            shape(
              tree(
                [
                  '(• (h* (a* m= t=)) (k (e y=)))',
                  '(• (h* (a* m= r+ t=)) (k (e y=)))',
                  '(• (h* (a* m= (r* p+) t=)) (k (e y=)))',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'The size doesn’t matter',
        `How long does it take to find “umbrella”? Eight steps, one for each letter. And if there are a million words? Still eight. It only depends on *your* word, and not on how many others there are.

A search tree would ask about twenty times. And each time, it would compare two whole words with each other.`,
        dial(
          'Words',
          '100|10000|*1000000|100000000',
          (n) =>
            `With {} words, a search tree compares about **${Math.ceil(Math.log2(n))}** words. The path of letters takes **8** steps for “umbrella”, as always.`,
          (n) =>
            columns(
              `Search tree:${Math.ceil(Math.log2(n))}|Letter by letter:8`,
              '',
              'Whole words on the left, single letters on the right',
            ),
        ),
      ),
    ],
    [
      page(
        'It’s called a trie',
        `Edward Fredkin took the name from the middle of the word *retrieval* in 1960, and most people say it like “try”. It’s one of the few structures that look *into* the thing you’re looking for instead of comparing it as a whole.

The price is the number of nodes. We put all 11,019 different words from the pages of this website into a [[trie]]. It took 27,380 nodes for their 76,566 letters.`,
        lengths(
          'Letters in all words:76566|Nodes in the trie:27380',
          'letters',
          'Nearly two thirds of all letters are shared',
        ),
      ),
    ],
  ),
  2935: lesson(
    [
      page(
        'Everything below is an answer',
        `You type “ha”, and the computer suggests “hat”, “hammer” and “handbag”. How does it know? It walks to H, then to A, and then it looks at what’s *below*. That’s all. Every word that begins with “ha” is there, and nobody else.

A hash table can’t do this. To find all words with “ha”, it would have to open every single locker.`,
        shape(
          tree('(• (h* (a* (m mer=) (n dbag=) t=) elmet=) (key= ring=))'),
          'What you’ve typed, and what’s below',
        ),
      ),
    ],
    [
      page(
        'One letter, and half of it is gone',
        `Each letter throws away everything that isn’t in its branch. That’s why the list gets short so quickly, and why you rarely have to type more than three or four of them.`,
        choose(
          'h|ha|han',
          [
            'After {}, four words are still possible.',
            'After {}, only three are left.',
            'After {}, it must be the handbag.',
          ],
          (i) =>
            shape(
              tree(
                [
                  '(•* (h* (a mmer= ndbag= t=) elmet=) key-)',
                  '(•* (h* (a* mmer= ndbag= t=) elmet-) key-)',
                  '(•* (h* (a* mmer- ndbag= t-) elmet-) key-)',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'Write the best ones on the door',
        `After a single letter, a hundred thousand words may be below. You can’t look at all of them on every keystroke just to find the three most popular ones.

So don’t. Each node remembers *its own* three best. Then you walk to H, read the note on the door, and that’s it.`,
        flip(
          'Without notes=Visit everyone below, every time.',
          'With notes=One look. The note on “h” already says it.',
          shape(tree('(h* (a* (mmer/12* _) ndbag/60* t/40*) elmet/25*)')),
          shape(tree('(h/60,_40,_25= (a/60,_40,_12 mmer/12 ndbag/60 t/40) elmet/25)')),
        ),
      ),
    ],
    [
      page(
        'Who changes the notes?',
        `Nothing’s free. If “helmet” suddenly becomes popular, its number changes. Then the note at E might be wrong, and the one at H, and the one at the entrance. All nodes on the path, and *nobody else*.

It’s a good deal. People type a thousand times more often than the favorites change. So do the work when something changes, and not when somebody asks.`,
        story(
          'helmet gets popular=From 25 to 70, because it’s bicycle season.|The path=Go from “helmet” up to the entrance.|At each door=Is it one of the three best here? Then write it down.|Done=Six doors, and all others stay as they are.',
        ),
      ),
      page(
        'Faster than your fingers',
        `Between two letters, there’s about a fifth of a second when you type quickly. In this time, the question has to travel to a computer, be answered, and travel back. What’s left for the search itself is next to nothing.

Here, it *is* next to nothing. That’s why suggestions can appear while you’re still typing.`,
        lengths(
          'Between two letters:200|The trip there and back:60|A walk of eight steps:1',
          'ms',
          'Where the time goes, roughly. The walk takes much less than 1 ms',
        ),
      ),
    ],
  ),
  2936: lesson(
    [
      page(
        'A hallway without doors',
        `U, M, B, R, E, L, L, A. If there’s only one word with U, you walk through eight rooms in a row, and in none of them do you have to decide anything.

That’s the normal case! In our 11,019 words, four out of five rooms with a way on have only *one*. So most of the trie is hallway.`,
        columns(
          '1 way on:80|2 ways:12|3 ways:4|4 or more:4',
          '%',
          'Nodes with a way on, in all words of this website',
        ),
      ),
    ],
    [
      page(
        'Make it a single room',
        `Where there’s no fork, put the letters together. “umbrella” becomes one node with eight letters. What’s left are the places where something is *decided*, and the ends of words.

This is called a [[radix tree]], or a compressed trie.`,
        flip(
          'Before=Each letter has a room of its own. 12 of them.',
          'After=Only four rooms. The fork between “bag” and “le” is still there.',
          shape(tree('(• (h (a (n (d (b (a_ g=)) (l e=))))) (k (e_ y=)))')),
          shape(tree('(• (hand bag= le=) key=)')),
        ),
      ),
      page(
        'When somebody gets off in the middle',
        `Now “handy” arrives. And then “hat”, and it gets interesting, because it wants to leave in the middle of “hand”. So you split the room: “ha” stays at the top, and “nd” gets its own.`,
        walk(
          'hat arrives=“ha” fits, and then there’s a T instead of an N.|Split=The room “hand” becomes “ha” and “nd”. Everything else hangs on “nd”.|Add the new one=“t” is a second way on from “ha”.',
          (i) =>
            shape(
              tree(
                [
                  '(• (hand* bag= le= y=) key=)',
                  '(• (ha* (nd* bag= le= y=)) key=)',
                  '(• (ha* (nd bag= le= y=) t+) key=)',
                ][i],
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Never more than twice as many',
        `How many nodes can there be now? Each one is either the end of a word or a fork. And there can’t be more forks than words, because each fork needs a new word to get a second way.

So with *n* words, there are never more than 2 × *n* nodes, no matter how long the words are. Our website’s words went from 27,380 to 13,476.`,
        lengths('One letter each:27380|Squeezed:13476', 'nodes', '11,019 words'),
      ),
      page(
        'Addresses on the web',
        `A web server has the same problem with addresses. Somebody asks for \`/orders/17\`, and the server has to find the function that answers. Hundreds of addresses begin with the same piece.

Many web servers keep them in exactly this kind of tree. One walk from left to right, and no matter how many addresses there are, it only takes as long as the address.`,
        shape(
          tree('(• (orders {id}= new=) (hats ({id}_= photo=)) about=)'),
          'Each step is one piece of the address',
        ),
      ),
    ],
  ),
  2937: lesson(
    [
      page(
        'A drawer for each letter',
        `How does a node know which ways go on from it? The quickest way is 26 drawers, one for each letter. For the M, go to the 13th drawer. One look, and you don’t have to search for anything.

But most nodes have only one way on. So 25 of 26 drawers are empty, and each of them takes up 8 bytes. That’s 200 bytes of nothing, in nearly every node.`,
        shape(
          row('_ _ _ _ _ _ _ _ _ _ _ _ _ n* _ _ _ _ _ _ _ _ _ _ _ _', '', {}),
          '26 drawers, and one is in use',
        ),
      ),
    ],
    [
      page(
        'Three ways to build a fork',
        `You can save room, or you can save looks. Most nodes have a single way on, and a few have nearly all of them. So look at both ends before you decide.`,
        choose(
          'a drawer for each letter|a short chain|a small dictionary',
          [
            'With {}, a step is one look, and a node takes 208 bytes, no matter what.',
            'With {}, a node with one way on takes 24 bytes. But at a wide fork, you may need 26 looks.',
            'With {}, it’s somewhere in between. That’s what people usually write in Python.',
          ],
          (i) =>
            columns(
              [
                'Bytes, 1 way on:208|Bytes, 26 ways:208',
                'Bytes, 1 way on:24|Bytes, 26 ways:624',
                'Bytes, 1 way on:224|Bytes, 26 ways:1168',
              ][i],
              '',
              'Roughly, for a single node',
            ),
        ),
      ),
      page(
        'And what if it isn’t only letters?',
        `26 drawers sound like a lot. But names have accents, and there are commas, digits and emoji. If you go byte by byte, each node needs 256 drawers. Then an empty hallway costs as much as a whole page of text.`,
        dial(
          'Nodes',
          '1000|*27380|1000000',
          (n) =>
            `{} nodes with 256 drawers each take **${Math.round((n * 2048) / 1e6).toLocaleString('en-US')}** MB. What’s really in use would fit into **${Math.max(1, Math.round((n * 24) / 1e6)).toLocaleString('en-US')}** MB.`,
          (n) =>
            columns(
              `256 drawers:${Math.round((n * 2048) / 1e6)}|In use:${Math.max(1, Math.round((n * 24) / 1e6))}`,
              'MB',
            ),
        ),
      ),
    ],
    [
      page(
        'Nodes that grow',
        `Here’s a beautiful idea from 2013. Don’t decide at all. Start each node with *four* drawers. If a fifth letter comes, replace it with a node for 16. Then 48, and then 256.

Since nearly all nodes stay tiny, the whole tree does, too. And the few wide ones get the drawers they need. It’s called an adaptive radix tree, and DuckDB, a popular database, uses it for its indexes.`,
        labels(
          'stack',
          '4=Nearly everybody. Just look through them.|16=Still small enough to compare all at once.|48=A table says which drawer belongs to which letter.|256=One drawer for each. Only for the busiest forks.',
        ),
      ),
      page(
        'The rule behind it',
        `You’ll meet this again and again: don’t choose *one* way for everybody. Look at who’s actually there. If nearly all are small and a few are huge, give the small ones a small box and the huge ones a large one.

In unit 13, the same idea turns up with numbers, and there it has three kinds of boxes.`,
        compare(
          'One size for all=Every node is ready for the worst case.',
          'The size that fits=Small by default, and larger when it has to be.',
          shape([
            row('_ _ _ _ a* _ _ _', '', { from: false }),
            row('_ b* _ _ _ _ _ _', '', { from: false }),
          ]),
          shape([row('a*', '', { from: false }), row('b*', '', { from: false })]),
        ),
      ),
    ],
  ),
  2938: lesson(
    [
      page(
        'Any number is a word',
        `A trie needs letters. What are the letters of a number? In a computer, there are only two: 0 and 1. The number 13 is the word “1101”.

So you can walk through a number, too. At each fork, there are only two ways. 0 means left, and 1 means right. After four steps, you’re at one of 16 places. After 32 steps, at one of four billion.`,
        shape(bits('1101', '', '', { name: '13 as a word' })),
      ),
      page(
        'The most precise rule wins',
        `Each parcel in the city has an address of zeros and ones, and the trams have rules. “Everything that begins with 10 goes to the harbor.” “Everything that begins with 101 goes to the museum.”

What about 1011? Both rules fit. Then the *longer* one wins, because it says more. This is called the [[longest prefix]].`,
        table(
          'Begins with|Goes to|1011 fits?\n(anything)|head office|yes\n10|harbor|yes\n101|museum|yes, and it’s the longest!!\n1101|zoo|no',
        ),
      ),
    ],
    [
      page(
        'Walk, and remember the last sign',
        `In the tree, that’s no extra work at all. Walk down the address, bit by bit. Whenever you pass a rule, remember it, and forget the one before. When there’s no way on, the last one you remembered is the answer.`,
        walk(
          'At the entrance=There’s a rule for everything: head office. Remember it.|1, then 0=Here’s a sign: harbor. That’s more precise.|1=Another one: museum.|1=No way on. So it goes to the museum.',
          (i) =>
            shape(
              tree(
                [
                  '(office* north (• (harbor _ museum) (•_ zoo _)))',
                  '(office= north (•* (harbor* _ museum) (•_ zoo _)))',
                  '(office= north (•= (harbor= _ museum*) (•_ zoo _)))',
                  '(office= north (•= (harbor= _ museum+) (•_ zoo _)))',
                ][i],
              ),
              'Left is 0, and right is 1',
            ),
        ),
      ),
      page(
        'How many steps?',
        `As many as the address has bits, and never more. It doesn’t matter how many rules there are, because you only walk down your own path. And if that’s still too slow, you can take several bits in one step.`,
        dial(
          'Bits',
          '8|16|*32|128',
          (n) =>
            `An address with {} bits takes at most **${n}** steps, and there are ${n > 40 ? 'more addresses than grains of sand on earth' : `**${(2 ** n).toLocaleString('en-US')}** addresses`}.`,
          (n) => columns(`One bit at a time:${n}|Eight bits at a time:${n / 8}`, '', 'Steps'),
        ),
      ),
    ],
    [
      page(
        'Every packet on the Internet',
        `Every router between you and this page did exactly this. It took the address on the packet, found the longest rule that fits, and sent it on. The large ones know around a million rules, and they do it hundreds of millions of times each second.

To be that fast, they take several bits at once. Eight bits together are a fork with 256 ways. You know that one from the last lesson.`,
        tiles(
          ':send: Routers=Where does this packet go next?|:phone: Phone numbers=Which country, which city?|:shield: Firewalls=Is this address on a blocked list?|:database: Databases=Numbers and dates as keys.',
        ),
      ),
    ],
  ),
  2939: lesson(
    [
      page(
        'Somewhere in the middle',
        `A trie is great if you know how a word *begins*. But what if somebody asks for all lost letters that contain “nana”? It could be anywhere.

Here’s a trick that sounds like a joke. Any piece of a text is the *beginning* of one of its endings. “nana” is in “bananas”, so there must be an ending that begins with it. And there is: “nanas”.`,
        shape(
          slots('0=bananas|1=ananas|2=nanas+|3=anas|4=nas|5=as|6=s'),
          'All endings of bananas, and where they start',
        ),
      ),
    ],
    [
      page(
        'Put the endings in order',
        `Now sort them, as in a phone book. All endings that begin with the same letters are next to each other. And in something sorted, you can search by halving.`,
        walk(
          'Sorted=All seven, from A to S.|In the middle=Looking for “na”. The middle one is “bananas”. Too early, so the upper half is out.|Found=“nanas” and “nas” begin with it. So “na” is at 2 and at 4.',
          (i) =>
            shape(
              slots(
                [
                  '1=ananas|3=anas|5=as|0=bananas|2=nanas|4=nas|6=s',
                  '1=ananas-|3=anas-|5=as-|0=bananas*|2=nanas|4=nas|6=s',
                  '1=ananas-|3=anas-|5=as-|0=bananas-|2=nanas=|4=nas=|6=s',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'Only the numbers',
        `But isn’t that a terrible waste? A book with a million letters has a million endings, and the first one is the whole book!

You don’t have to write them down. An ending is just a *place* where you start to read. So you keep the text once, and next to it a list of numbers in the right order. That’s called a [[suffix array]].`,
        dial(
          'Letters',
          '1000|*1000000|3000000000',
          (n) =>
            `For a text of {} letters, you keep just as many numbers, and you find any piece with about **${Math.ceil(Math.log2(n))}** looks.`,
          (n) =>
            columns(
              `Read everything:${n}|With the list:${Math.ceil(Math.log2(n))}`,
              '',
              'Looks. The right one is hardly visible',
            ),
        ),
      ),
    ],
    [
      page(
        'Reading three billion letters',
        `The human genome is a text of about three billion letters, and there are only four of them: A, C, G and T. A machine reads it in millions of tiny snippets, and for each one, somebody has to find out where it belongs.

Reading the whole text for each snippet would take years. With sorted endings, it’s 32 looks. The tools that do this in laboratories are built on a close relative of this list.`,
        shape(slots('3=ACGT|2=CACGT|4=CGT|1=GCACGT|5=GT|6=T|0=TGCACGT'), 'Snippets, sorted'),
      ),
      page(
        'Made for texts that stay as they are',
        `The list only works for *this* text. If you change one letter in the middle, all endings before it are different, and you can sort again.

So it’s for texts that stay as they are: books, genomes, old letters. For a text that somebody’s still writing, you need something else. That’s what comes next.`,
        table(
          '|Find a piece|Change a letter\nJust the text|read everything!!|move the rest\nSorted endings|a few looks|sort again!!',
        ),
      ),
    ],
  ),
  2940: lesson(
    [
      page(
        'One letter, and everybody moves',
        `You’re writing a long letter. Now you go back to the first line and add a comma. If the text is a plain shelf of letters, everything behind it has to move over by one. Then you type a space. Everybody moves again.

With a book of a million letters, that’s a million moves for *each* key you press. But your editor doesn’t stutter. Why not?`,
        shape(row('H i B* r a m', '2:a_comma_here'), 'Everybody from the B on has to move'),
      ),
    ],
    [
      page(
        'Keep the free space where you are',
        `A growing list has free space at the end, in case something’s added. But you don’t write at the end. You write at the *cursor*.

So that’s where the free space should be. The text is split in two: one half at the far left, one half at the far right, and in between is the gap. This is a [[gap buffer]].`,
        flip(
          'Space at the end=The cursor’s in the middle, and the space is somewhere else.',
          'Space at the cursor=You can type five letters without moving anybody.',
          shape(row('H i B r a m _ _ _ _ _', '2:cursor', { from: false })),
          shape(row('H i _ _ _ _ _ B r a m', '2:cursor', { from: false })),
        ),
      ),
      page(
        'The gap comes with you',
        `And when the cursor moves? Then the gap moves along. For each step to the left, one letter jumps from the left side of the gap to its right side.`,
        walk(
          'Type=The comma goes into the first free place. Nobody moved.|One step left=The comma jumps over the gap.|One more=So does the I. Now the gap is right after the H.',
          (i) =>
            shape(
              row(
                ['H i ,+ _ _ _ _ B r a m', 'H i _ _ _ _ ,* B r a m', 'H _ _ _ _ i* , B r a m'][i],
                ['3:cursor', '2:cursor', '1:cursor'][i],
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'When does it hurt?',
        `Only when you jump. From the last page to the first one, the whole text has to hop over the gap. But how often does that happen? And after that, you’ll probably type a few words in the same place.

It’s a bet on how people behave: they don’t write one letter here and one letter there. And it’s a good bet.`,
        table(
          '|Space at the end|Gap at the cursor\nType a letter|all behind it!!|nobody\nOne step aside|nothing|1 letter\nJump to the front|nothing|the whole text!!',
        ),
      ),
      page(
        'Old, simple, and still in use',
        `Emacs, an editor from the seventies, does it this way to this day. If the gap is full, it makes a larger one. That’s the same trick as with the shelf that outgrows its room, and it costs as little.

But two cursors in two places? Or “undo” a hundred times? For that, you need a different idea.`,
        story(
          'The gap is full=The next letter has nowhere to go.|Find more room=Get a shelf that’s a good deal larger.|Move both halves=The left one to the far left, the right one to the far right.|Go on typing=It takes a long time until that happens again.',
        ),
      ),
    ],
  ),
  2941: lesson(
    [
      page(
        'Never change anything',
        `Odile gets a letter of 500 pages that has to be corrected. But nobody’s allowed to write on it. So everything new goes on a *separate* sheet.

And then there’s a list: “Read the letter from 0 to 210. Then read the sheet, the first 30 letters. Then go on with the letter at 211.” Whoever follows the list reads the corrected text, although nobody has ever written it down.`,
        shape([
          row('D e a r O d i l e', '', { name: 'the letter, never changed' }),
          row('o+ l+ d+', '', { name: 'the sheet, where new things are added' }),
        ]),
      ),
    ],
    [
      page(
        'A list of pieces',
        `The text isn’t stored anywhere as a whole. It’s whatever you get when you read the pieces one after the other. That’s called a [[piece table]].

To write something in the middle, cut one piece in two and put a new one in between. No letter moves, and it takes just as long in a short note as in a thick book.`,
        walk(
          'At first=One piece: the whole letter.|Write “old ” in the middle=The piece becomes two, and a new one from the sheet goes in between.|Delete “Dear ”=The first piece isn’t used anymore. But it’s still in the letter!',
          (i) =>
            shape(
              slots(
                [
                  'letter=Dear_Odile',
                  'letter=Dear_|sheet=old_+|letter_=Odile',
                  'sheet=old_|letter_=Odile',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'Undo is a gift',
        `Since nothing’s ever deleted, all versions of the text are still there. You only need the old *list of pieces*, and it’s tiny. Undo means: take the list from before.

Saving a hundred versions of a 500-page letter? A hundred short lists, and one letter.`,
        flip(
          'After deleting=Two pieces.',
          'Undo=The list from before. Three pieces, and the “Dear” is back.',
          shape(slots('sheet=old_|letter=Odile')),
          shape(slots('letter=Dear_+|sheet=old_|letter_=Odile')),
        ),
      ),
    ],
    [
      page(
        'And where’s line 500,000?',
        `After a day of writing, there are thousands of pieces, and you’d have to walk through all of them to find a place. You know what to do. Put the pieces into a *balanced tree*, and let each node know how many letters are in its branch.

VS Code has done exactly this since 2018: pieces in a red-black tree. Before that, a file of 35 MB with 13.7 million lines was too much for it.`,
        shape(
          tree('(sheet/25^b (letter/12^r _ _) (letter_/9^r _ _))'),
          'Below each piece: how many letters are in its branch',
        ),
      ),
      page(
        'Letters on a card',
        `You’ve seen words from the front, from behind and from the middle. The structure always follows the *question*. Here’s the whole unit on one card.

Next, we go back to the shelf with numbers, and ask about whole stretches of it at once.`,
        cheat(
          'Words and texts',
          'Trie: how does it begin?|Radix tree: the same, without hallways|Bits as letters: which rule is the most precise?|Suffix array: where is this piece?|Gap buffer: typing in one place|Piece table: long texts, many changes, undo',
        ),
      ),
    ],
  ),
}
