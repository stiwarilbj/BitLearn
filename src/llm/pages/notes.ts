import type { Taught } from '../../read/model.ts'

// Text shown above the two questions of a lesson, and a reason for each piece of the first.
export const notes: Record<number, Pick<Taught, 'notes' | 'reasons'>> = {
  273: {
    notes: [
      'The network’s work ends when every token it knows has a score. Whatever happens after that, happens outside it. Keep that line in mind while you sort.',
      'Three prompts, one model. Nothing inside the model changes when you switch between them, so any difference in the bars comes from the words it was given.',
    ],
    reasons: [
      'Every token in its list gets a score, including this one.',
      'Unlikely words are scored too, just lower.',
      'A model has no window to look out of.',
      'Something outside the network reads the list and picks.',
    ],
  },
  274: {
    notes: [
      'Each position gets its own little quiz. The model may use everything up to and including that position, and nothing after it.',
      'A prefix is whatever comes before the word you want to predict. Move the slider and watch how the target moves with it, always one step ahead.',
    ],
  },
  275: {
    notes: [
      'A share is a count divided by a total. Find both numbers in the question before you touch the slider.',
      'The model starts with some examples already on its tally. Every one you add raises the count for *falls*, and it raises the total too.',
    ],
  },
  276: {
    notes: [
      'Most words in a sentence would fit in many stories. You are after the one that wouldn’t. It’s fine if it sits far away from the word it explains.',
      'Some words push the meaning one way or the other. Others would be at home in either sentence. Only the ones that push count as evidence.',
    ],
  },
  277: {
    notes: [
      'Two flips, three flips, four flips. Every extra word multiplies the total by one half, so think about what halving again and again does to a curve.',
      'Each step cuts what is left in half. Count the halvings from 100% and stop as soon as you drop under the line.',
    ],
  },
  278: {
    notes: [
      'One turn of the loop is small. Ask yourself which of these things you could point to on the page after a single token has been written.',
      'Think about what each step needs. You can’t pick a token before the scores exist, and you can’t score anything before the text has been read.',
    ],
  },
  279: {
    notes: [
      'One test works for every item here: would a brand new chat with the same model still know it?',
      'Parameters are the numbers that training left behind. Anything you typed, and anything the model has written, came later.',
    ],
    reasons: [
      'Learned over many documents, so it goes with the model everywhere.',
      'You supplied it a moment ago.',
      'A fact it met many times during training.',
      'Gone as soon as the chat is.',
      'Once written, it is part of the text in front of the model.',
    ],
  },
  280: {
    notes: [
      'Each part takes what the one before it hands over. Follow the data as it changes form: text, then numbers, then better numbers, then scores.',
      'This is the whole pass, from raw text to one chosen ID. If you get stuck, ask what kind of thing each step needs as its input.',
    ],
    reasons: [
      'It turns text into ID numbers.',
      'It swaps each ID for a list of learned numbers.',
      'They rewrite those lists using the words around them.',
      'It turns the last list into one score per token.',
    ],
  },
  281: {
    notes: [
      'A rare word costs as many tokens as the pieces it takes to build it. Long pieces are cheaper, as long as they are on the list.',
      'A piece can be a letter, part of a word or a whole word. Look for the cut where each part still means something by itself.',
    ],
  },
  282: {
    notes: [
      'Computers were built around English letters, so those got the short codes. The further a character is from that starting point, the more bytes it tends to need.',
      'Every character has a price in bytes. Pick a set that adds up to the limit exactly, the way you would make change for a payment.',
    ],
  },
  283: {
    notes: [
      'You are the counting step of BPE. Go through the text once, look at every pair of neighbors, and keep a tally.',
      'A pair can appear more than once in a word. The index of a pair is the position of its first letter, and counting starts at zero.',
    ],
  },
  284: {
    notes: [
      'Merges run in the order they were learned. Each one can use whatever the earlier ones have made.',
      'The word starts as separate letters. Add merges one at a time and watch which pieces join, and which are left waiting.',
    ],
  },
  285: {
    notes: [
      'A tokenizer compares characters, and a space is a character. If even one is different, it has to look for a different entry.',
      'The symbol ␠ stands for a space here. Look for the entries that bring their own.',
    ],
    reasons: [
      'Nothing comes before it, so the plain entry fits.',
      'A bracket isn’t a space, so the plain entry still fits.',
      'That is a different entry, the one that starts with a space.',
      'The capital letter makes it a different entry.',
    ],
  },
  286: {
    notes: [
      'Read the lines as stage directions. Every turn that has finished needs its marker, and the turn still being written doesn’t have one yet.',
      'A turn opens with a marker that says who is speaking, and closes when they are done. The last thing on the page has to be an opening.',
    ],
  },
  287: {
    notes: [
      'The book never changes. You are only changing how big the pieces are allowed to be, and the most useful pieces are added first.',
      'The table has one row per entry, and every row holds 256 numbers. Raise the slider until the next step would go over the budget.',
    ],
  },
  288: {
    notes: [
      'The window is a fixed number of seats. The template and the question have already sat down, and the reply gets what is left.',
      'Add evidence until the reply would lose one of its seats. The best setting is the last one before that happens.',
    ],
  },
  289: {
    notes: [
      'The table holds the meaning, and the ID only says where to look. For each fact, ask which of the two it is about.',
      'Each row belongs to one word. Match the pair of numbers with a row first, then read off which ID leads there.',
    ],
    reasons: [
      'Close numbers mean they are used in similar ways.',
      'Pointing the same way is another form of close.',
      'Neighboring tickets, unrelated coats.',
      'Arithmetic on IDs means nothing at all.',
    ],
  },
  290: {
    notes: [
      'One switch is on. The rest are off, and those are the ones you are counting.',
      'The switch that is on decides which row comes through. Find the word’s row in the table and turn on the switch with that number.',
    ],
  },
  291: {
    notes: [
      'The cards are finished products, so all you have to do is add. Pick one card for the first pair of numbers and one for the second.',
      'Only the first coordinate moves. The second product is already fixed, so work out how much is still missing.',
    ],
  },
  292: {
    notes: [
      'Making an arrow longer doesn’t turn it. Ask of each measurement whether it cares about length at all.',
      'The direction is settled, so length is your only control. Watch which number answers when you change it.',
    ],
    reasons: [
      'Stretching doesn’t turn an arrow.',
      'It divides the length away.',
      'It doubles, because one of its factors doubled.',
      'That is the thing you changed.',
    ],
  },
  293: {
    notes: [
      'Distance here is an ordinary ruler on an ordinary map. Compare both coordinates with those of *cat*, and trust the bigger gap.',
      'Every word is zero away from itself. That’s enough to tell the starting points apart, once you also check the other distance.',
    ],
  },
  294: {
    notes: [
      'The recipe has two lines. Work out each one on its own, and mind the order of the subtraction.',
      'The second output only measures the difference between the inputs. Move y until there is no difference left to measure.',
    ],
  },
  295: {
    notes: [
      'A lookup is a lookup. Nothing that came earlier in the sentence can change which row is copied out.',
      'Positive x means the arrow points right, and negative y means it points down. Try each phrase and see where the dot lands.',
    ],
  },
  296: {
    notes: [
      'Keep an eye on the first number, which counts tokens. It should survive every step here, whatever happens to the width.',
      'The output has one row per token, so its size is tokens times width. Fix the four rows and look for the width.',
    ],
  },
  297: {
    notes: [
      'A bag keeps the words and forgets their places. Two sentences look alike to it when they hold the same words the same number of times.',
      'The average of three words doesn’t care who comes first. Keep the same words and give them different jobs.',
    ],
    reasons: [
      'Same three words, so the totals match.',
      'Moving *only* changes the meaning and leaves the total alone.',
      '*cats* and *birds* are different vectors.',
      'One bag has *not* in it.',
    ],
  },
  298: {
    notes: [
      'Think about what goes into the next layer. Adding two lists of the same length gives you another list, and it has the same length.',
      'The token’s own vector never changes. The tag for each seat does, so step through the seats until the sum matches.',
    ],
  },
  299: {
    notes: [
      'A hand that has gone all the way around looks as if it never moved. Count forward from position 1 in full turns.',
      'The two hands turn at different speeds. Step forward and wait for the moment when the fast one is home and the slow one is halfway.',
    ],
  },
  300: {
    notes: [
      'The two arrows agree completely at the start and at the end. Think about where the moving one points a quarter of the way around, and then halfway.',
      'You need the opposite direction from the one it starts in. Count the quarter turns that takes.',
    ],
  },
  301: {
    notes: [
      'RoPE compares by gap. Work out how far apart the two words are now, then keep that distance.',
      'Slide both words along together. The gap and the score are locked in, so only the key’s position can settle it.',
    ],
  },
  302: {
    notes: [
      'Pick a row and stop at the diagonal. Whatever lies to its right hasn’t been written yet from that word’s point of view.',
      'You are standing at C. Letters that come later in the alphabet come later in the text as well.',
    ],
  },
  303: {
    notes: [
      'The window counts the word itself. Put a finger on E and move back until the window is used up.',
      'E has to see itself, D and C. Make the window just wide enough for that and no wider.',
    ],
  },
  304: {
    notes: [
      'Each layer carries a clue back by the window minus one, because the word itself takes up one place. Then the layers add up.',
      'Count the steps from I back to A. Every layer covers two of them, and a clue that falls one step short never arrives.',
    ],
  },
  305: {
    notes: [
      'The visit to the library has three things in it: what you want, what helps you find it, and what you take home.',
      'The word doing the looking is *it*. Try the patterns and see which one leans on the animal.',
    ],
    reasons: [
      'It drives the search and never leaves your head.',
      'They only have to match well enough to be found.',
      'This is what you wanted all along.',
    ],
  },
  306: {
    notes: [
      'Follow the library visit once more, this time with the proper names. One word has no part in it.',
      'A score comes from comparing two things. The third is only used after the scores are done.',
    ],
  },
  307: {
    notes: [
      'One multiply-and-add per key gives you the scores. The query has a 2 in second place, so that coordinate counts double.',
      'Only the first number of the query moves, so only keys with something in that place will respond.',
    ],
  },
  308: {
    notes: [
      'Up steps and down steps partly cancel. The typical total still grows with more terms, only much more slowly than the number of terms.',
      'The key width is 64. Dividing by its square root should leave a clear winner and still let the others be heard.',
    ],
  },
  309: {
    notes: [
      'A share of exactly zero is the goal. Think about when in the calculation you still have control over that.',
      'Look at the two future words. Tiny isn’t good enough here, and the shares of the remaining words still have to add up to 100%.',
    ],
  },
  310: {
    notes: [
      'Only the gaps between scores matter to softmax. Check whether any of the gaps have changed.',
      'Find the largest score in the row. Taking away exactly that much puts the top at zero.',
    ],
  },
  311: {
    notes: [
      'Each word hands over its value times its share, and the shares have to add up to 100%. So you need one contribution from each word.',
      'The output slides from the smaller value to the larger one as the share moves. Work out how far along it has to be.',
    ],
  },
  312: {
    notes: [
      'Anything that compares words with words is a square. Anything that describes one word at a time has a row per word.',
      'Start with what has to exist before a score can be computed, and finish with the mixture. The mask has only one place where it works.',
    ],
    reasons: [
      'One score for every pair of words.',
      'It covers the score table cell by cell.',
      'Softmax changes the numbers and keeps the shape.',
      'One query for each word.',
      'One value for each word.',
      'One result for each word, ready for the next layer.',
    ],
  },
  313: {
    notes: [
      'The text going in is the same for both. Look for something the heads don’t share.',
      'The word *fox* is further away than its neighbors. Find the head that reaches over them.',
    ],
  },
  314: {
    notes: [
      'Laying things end to end adds their lengths. Nothing is averaged and nothing is lost.',
      'Every head brings three numbers. Add heads until the joined vector is exactly as wide as it should be.',
    ],
  },
  315: {
    notes: [
      'The original isn’t replaced. It’s still there after the layer, with something on top of it.',
      'The starting point and the direction of the push are fixed. Only the strength is yours to set, so follow the arrow until it arrives.',
    ],
  },
  316: {
    notes: [
      'LayerNorm looks at one word and nothing else. Find the numbers that belong to it.',
      'Check two things here: whether the numbers balance around zero, and how far they spread out from it.',
    ],
  },
  317: {
    notes: [
      'Two parts, two jobs. One moves information between words, and the other works on a single word by itself.',
      'Everything at or below the threshold goes silent, and the rest is measured from there. Watch C and D as you move it.',
    ],
    reasons: [
      'A link between two words.',
      'It has to read another position to copy from it.',
      'It never looks at the neighbors.',
      'That is the first thing it does.',
      'This is the kink that ReLU adds.',
    ],
  },
  318: {
    notes: [
      'A gate is just a multiplier. Take the signal of 8 and keep that fraction of it.',
      'The product is zero when either side is zero. Move the input until this curve crosses the line exactly.',
    ],
    reasons: [
      'Fully closed, so nothing gets through.',
      'A quarter of the signal is left.',
      'Half of the signal passes.',
      'Fully open, so nothing changes.',
    ],
  },
  319: {
    notes: [
      'The clue is in the name. *Pre* tells you what the norm comes before, so picture the side street and where it starts.',
      'You’re building the side street: tidy up, do the work, then join the main road again.',
    ],
  },
  320: {
    notes: [
      'A block does two things in turn. One lets the words exchange information, and the other works on what each of them has gathered.',
      'Begin with IDs and end with scores. In between, words gather first and think second.',
    ],
  },
  321: {
    notes: [
      'Each word gets one dot product with the final vector. Negative numbers in a row pull its score down, so keep an eye on the signs.',
      'Two of the words tie at a certain point. You are looking for the first whole step after that.',
    ],
  },
  322: {
    notes: [
      'Every extra point multiplies the odds by the same number. Start from an even match and multiply once per point.',
      'You’re looking for the gap that multiplies the odds by about 2.7, and then by 2.7 again.',
    ],
    reasons: [
      'With no gap, neither word has an edge.',
      'One factor of *e*, about 2.7.',
      '2.7 times 2.7 is about 7.4.',
      'One more factor brings it to about 20.',
    ],
  },
  323: {
    notes: [
      'A higher temperature squeezes the scores together. Think about who gains and who loses, and about the things that don’t take part at all.',
      'Flattening takes from the leader and gives to the rest. Find the setting where the leader no longer holds half.',
    ],
    reasons: [
      'The favorite gives up some of its lead.',
      'Long shots gain when the gaps shrink.',
      'Dividing by the same number never changes the order.',
      'Only training changes those.',
    ],
  },
  324: {
    notes: [
      'Each draw is a fresh throw. Over a thousand of them, a word turns up about as often as its strip is wide.',
      'Lay the strips end to end: tea first, then juice, then water. A strip includes its left edge, so look for where water’s begins.',
    ],
  },
  325: {
    notes: [
      'Rank decides everything here. Check who makes the cut before you think about what happens to the shares.',
      'The dart doesn’t move. What moves are the strips under it, which grow when others are removed.',
    ],
  },
  326: {
    notes: [
      'Go down the list and keep a running total. The word that carries you past the line is still in.',
      'Tea and juice cover the first stretch between them. Water is only needed once the target goes beyond what they have.',
    ],
  },
  327: {
    notes: [
      'Chances along a path multiply. Compare your result with path A when you have it.',
      'One view shows only the first step. The other shows what each start is worth once it has been finished.',
    ],
  },
  328: {
    notes: [
      'The model can end things in one way and you can end them in others. Everything else is just more text.',
      'There are three tokens of content first, and then the ending needs a seat of its own.',
    ],
    reasons: [
      'This is the model saying that it’s done.',
      'The loop is cut off from outside.',
      'You asked for that, and the loop obeys.',
      'Plenty of replies have more than one sentence.',
      'Nobody in the loop knows whether it’s correct.',
    ],
  },
  329: {
    notes: [
      'During training, the model never reads its own guesses. Pick from the real text, up to the point where the fourth guess is made.',
      'In one of these modes a wrong word gets corrected right away. In the other, the model has to carry on from it.',
    ],
  },
  330: {
    notes: [
      'Halving the chance always costs the same extra amount. So ask yourself what happens as the chance creeps toward zero.',
      'Every halving adds one bit. Count how many it takes to get from 100% down to the target.',
    ],
  },
  331: {
    notes: [
      'An average of *b* bits feels like a choice between 2 multiplied by itself *b* times. Zero bits means there is no choice left.',
      'Eight equally likely doors take three bits. The three losses have to average out to that.',
    ],
    reasons: [
      'No doubt at all, so there’s only one door.',
      'One halving, two doors.',
      'Two halvings, four doors.',
      'Three halvings, eight doors.',
    ],
  },
  332: {
    notes: [
      'Only one word was right. All the others were given some chance that they didn’t deserve.',
      'A push of −0.8 means the word had 20% and should have had 100%. See which word has that share.',
    ],
    reasons: [
      'It held half the chance and wasn’t the answer.',
      'It took 30% that belonged elsewhere.',
      'This is the word that really came next.',
      'Even a small undeserved share gets trimmed.',
    ],
  },
  333: {
    notes: [
      'There is one path here, with two links in it. Effects multiply along a path, and the signs come along.',
      'Two routes add up. The first pushes one way, so the second has to push back just as hard.',
    ],
  },
  334: {
    notes: [
      'One step moves the weight against the slope, by the slope times the learning rate. Mind the direction.',
      'Each update moves the chance a little less than the last. Step forward until it crosses the line for the first time.',
    ],
  },
  335: {
    notes: [
      'In this bowl, a rate of 1 takes you exactly to the bottom. Think about what less than that does, and what twice as much does.',
      'Every rate moves you. Only one of them lands on the floor with the first step.',
    ],
    reasons: [
      'Safe and slow.',
      'In a bowl this simple, it’s a perfect fit.',
      'You jump to the other side, just as high up.',
      'Each jump lands higher than the last.',
    ],
  },
  336: {
    notes: [
      'The pieces are added up before anything moves. So all of them count toward the same step.',
      'Start by wiping the slate. After that, each part needs what the one before it has produced.',
    ],
  },
  337: {
    notes: [
      'Imagine that you have to read every page yourself and live with its influence. For each item, ask what a model would learn from it.',
      'Every slot holds the same amount of text. Count how many slots of code you need for three times as much.',
    ],
    reasons: [
      'Clean, varied and carefully checked.',
      'People explaining things to people is just what you want.',
      'One copy is plenty.',
      'There’s nothing to learn from a cookie banner.',
      'A test the model has seen measures nothing.',
    ],
  },
  338: {
    notes: [
      'Every document has the same chance of being picked, copies included. Count the pages and not the ideas.',
      'Look at the fingerprints and not at the letters. Two equal fingerprints mean two equal documents.',
    ],
  },
  339: {
    notes: [
      'The chip works through every slot in the rectangle. Find the ones where no word is sitting.',
      'Read a row of text B from left to right. It should be able to see its own words and nothing in front of them.',
    ],
  },
  340: {
    notes: [
      'Work from the outside in: how many chips, how many texts on each, and how long each text is.',
      'You know what one round gives. Count how many rounds it takes to reach the total.',
    ],
  },
  341: {
    notes: [
      'The last hint points the other way, but it’s weak and it’s alone. Think about what a rolling ball does with a small bump.',
      'The blend is part history and part news. Find the mix where a +2 and a −3 cancel exactly.',
    ],
  },
  342: {
    notes: [
      'The bill is a product, so changes multiply. Two times one factor and three times another don’t add up to five.',
      'You know the budget and the number of tokens. Six operations for each weight and each token, then find the size that uses it up.',
    ],
    reasons: [
      'One factor doubled, and so did the bill.',
      'Two times two.',
      'Half the reading, half the cost.',
      'Two times three.',
    ],
  },
  343: {
    notes: [
      'It improves until checkpoint 3 and gets worse after that. The question tells you roughly how high it ends.',
      'Ignore the training loss, since it always looks good. Follow the other curve to its lowest point.',
    ],
  },
  344: {
    notes: [
      'Two kinds of loss are described: one you can hear about in the logs, and one that stays quiet. Follow the runner idea through the sentence.',
      'Ask of each item whether the next training step would come out differently without it.',
    ],
  },
  345: {
    notes: [
      'Each model carries on in the style of whatever it read last. Match the reading with the voice.',
      'A useful example shows somebody asking, somebody answering, and a clear end. Two of these are missing something.',
    ],
    reasons: [
      'In a quiz, one question follows another.',
      'In an argument, the reply is a jab.',
      'It has seen what a helpful answer looks like.',
    ],
  },
  346: {
    notes: [
      'Being graded on a word and being able to read a word are different things. Think about the exam.',
      'The model should learn to produce the reply and then to stop. Which tokens show it both?',
    ],
  },
  347: {
    notes: [
      'Nobody has stated the rule. Compare each left side with its right side and see what they have in common.',
      'The task and the answer have fixed seats. Fill whatever is left over with whole examples.',
    ],
  },
  348: {
    notes: [
      'There are four numbers per weight and four bytes per number. Multiply, and mind the billions.',
      'The weights always take their full space. Add the extra for one block at a time until the next one wouldn’t fit.',
    ],
  },
  349: {
    notes: [
      'Work out 16 × r for each adapter and compare with the full grid. One of them ends up costing more than the thing it was meant to replace.',
      'The full change needs 64 numbers. You want to stay under that, not match it.',
    ],
    reasons: [
      'It trains 16 numbers.',
      'It trains 32 numbers.',
      'It trains all 64 of them.',
      'It trains 96, more than changing everything.',
    ],
  },
  350: {
    notes: [
      'The frozen weights still do their job. The adapter’s result joins theirs a moment later.',
      'The base output is fixed at one point, and the adapter pushes along a fixed direction. Turn the dial until you get there.',
    ],
  },
  351: {
    notes: [
      'The damage is in everyday writing. A check only helps if that is where it looks.',
      'Two targets have to be met at once. Raise the share until writing passes, and look at code before you stop.',
    ],
    reasons: [
      'It measures the very thing you worry about.',
      'Slower, but it looks in the right place.',
      'That tells you about code only.',
      'This too is about code only.',
      'That says how long it trained, not what it lost.',
    ],
  },
  352: {
    notes: [
      'Ask the question from the last page of each case: is a fact missing, or a habit wrong? And if it happened once, is there anything to fix?',
      'Know where you stand before you change anything. The final check uses examples that nobody trained on.',
    ],
    reasons: [
      'A fact that changes daily belongs in a lookup.',
      'Once isn’t a pattern. A clearer request is enough.',
      'A stubborn habit across thousands of replies is worth training.',
      'A calculator is never wrong about this.',
    ],
  },
  353: {
    notes: [
      'A choice between two says something about those two. Be careful not to read more into it than that.',
      'Think about what a model would need in order to learn from one comparison, and what has nothing to do with it.',
    ],
  },
  354: {
    notes: [
      'At a gap of zero it’s a toss-up. Think about what happens far to the left and far to the right, and whether it can ever go past 100%.',
      'B stays at 3. Only the lead counts, so raise A one step at a time and watch the chance.',
    ],
  },
  355: {
    notes: [
      'The scorer counts sentences and nothing else. It doesn’t read them, and it doesn’t check them.',
      'Every sentence is worth two points, whether it says something or not. Work out how much padding gets you to ten.',
    ],
  },
  356: {
    notes: [
      'The reference splits evenly. Check how far each new version has moved from that, in either direction.',
      'There’s only one way to pay nothing. The two sets of chances have to be the same.',
    ],
  },
  357: {
    notes: [
      'The usual score for this prompt is your measuring stick. Compare each try with that and not with zero.',
      'The advantage is the score minus what this prompt normally earns. You want it to come out at plus two.',
    ],
    reasons: [
      'Far above the usual, so a strong push toward it.',
      'A little above, so a small push.',
      'Below the usual, even though 4 isn’t zero.',
      'Well below, so it becomes a lot rarer.',
    ],
  },
  358: {
    notes: [
      'One reply should become more likely and the other less. The sentence also says what the change is measured against.',
      'The loser has already moved a bit. Find out how far the winner has to move for the gap to be two.',
    ],
  },
  359: {
    notes: [
      'A single answer tells you what the teacher chose. Its full set of chances tells you something more.',
      'All three students get the top answer right. Compare the other bars as well before you choose.',
    ],
  },
  360: {
    notes: [
      'Each suspicion needs a test that changes just that one thing. If the verdict moves along with it, you’ve found your bias.',
      'A fair judge doesn’t care which reply comes first. Look for the rows where the winner changed along with the order.',
    ],
    reasons: [
      'Order is the only thing that changes.',
      'With equal length, only quality is left.',
      'A neutral style takes away the home advantage.',
      'The last word on what people like belongs to people.',
    ],
  },
  361: {
    notes: [
      'One phase has the whole text in front of it. The other has to make its text as it goes.',
      'The first new token comes out of the prefill itself. Everything after that costs one more call each.',
    ],
    reasons: [
      'That’s what lets the chip read them side by side.',
      'Reading takes longer, writing doesn’t.',
      'You can’t write before you’ve read.',
      'That’s the loop from the first unit.',
      'Reading is finished before the stream begins.',
    ],
  },
  362: {
    notes: [
      'Add up the steps: 1, then 2, then 3, all the way to 8. There’s a quick way if you pair the first with the last.',
      'The new token has to make its own notes. The others can be looked up.',
    ],
  },
  363: {
    notes: [
      'Every thousand tokens costs 16 MiB. Turn each chat into memory and find a set that adds up to exactly 64.',
      'Memory grows in a straight line with length. Work out how much one step costs, then see how many of them fit.',
    ],
  },
  364: {
    notes: [
      'The cache holds keys and values only. Halve the notebooks and the cache is halved, whatever the queries do.',
      'A quarter of eight. The questions stay as they are, and only the notebooks get fewer.',
    ],
    reasons: [
      'Every head has its own notes.',
      'Two heads share a notebook.',
      'Four heads share a notebook.',
      'Everyone reads the same notes.',
    ],
  },
  365: {
    notes: [
      'The batch runs for as long as its longest reply. Look for the slots where a reply has already ended.',
      'Look at what happens to a slot in the step right after its reply is done.',
    ],
  },
  366: {
    notes: [
      '0.7 has to land on the nearest mark. Work out how far away that mark is for each ruler.',
      'Try each step and compare the weight with where it lands. The smallest miss wins.',
    ],
  },
  367: {
    notes: [
      'Bits divided by 8 gives you bytes. Then multiply by the 8 billion weights, and one pair of numbers cancels nicely.',
      'Out of 8 GB, 3 are taken. See which version fits into what’s left, and prefer the one with the most detail.',
    ],
    reasons: [
      'Four bytes for each weight.',
      'Two bytes for each weight.',
      'Exactly one byte for each weight.',
      'Half a byte for each weight.',
    ],
  },
  368: {
    notes: [
      'You have 160 MiB to fill and five requests of fixed size. Look for a set that lands exactly on the total.',
      'Take the weights and buffers off the limit first. Then see how many full-length requests fit in the rest.',
    ],
  },
  369: {
    notes: [
      'Twice the text gives you about four times the pairs. A straight line would only give you twice.',
      'A text of n tokens has n × (n + 1) ÷ 2 valid pairs. Try a few lengths until you pass the limit.',
    ],
  },
  370: {
    notes: [
      'Two of these words are about what gets saved. The others are about what stays as it was.',
      'The tile size times six queries gives the scores held at once. Stay at 12 or below, and take as few trips as you can.',
    ],
  },
  371: {
    notes: [
      'Everything so far was measured against a maximum of 2. Against the new maximum it’s all two points lower. What does that do to a power of *e*?',
      'Going from 1 down to 0.135 means multiplying by *e* to the power of minus something. Find the something, then add it to 2.',
    ],
  },
  372: {
    notes: [
      'F can use its window and the anchor. Count the word itself as one of the two places in the window.',
      'F needs its neighbor and the very first word, and should skip everything in between. Compare the last rows.',
    ],
  },
  373: {
    notes: [
      'The router chooses two of eight equal parts. The rest sit in memory and do nothing for this token.',
      'Only the scores of the chosen experts count, and they’re scaled up until they fill 100%.',
    ],
  },
  374: {
    notes: [
      'There are seven tokens and four seats. Add up group sizes until exactly enough have left.',
      'One expert is over its limit and the other has room. Move tokens until both are fine, and not one more.',
    ],
  },
  375: {
    notes: [
      'Compare word by word from the left. As soon as one differs, everything after it was written for a different sentence.',
      'The big model’s choices are A, B and X. Count how far the draft agrees before the first difference.',
    ],
  },
  376: {
    notes: [
      'Read each complaint and ask what exactly is running out: space for scores, space for notes, time for comparing, or time for writing.',
      'Two of these leave the mathematics alone. The other two change what the model computes.',
    ],
    reasons: [
      'Tiles mean the table never has to be stored.',
      'Fewer notebooks mean fewer notes.',
      'Fewer links mean fewer comparisons.',
      'Checking a draft is quicker than writing.',
    ],
  },
  377: {
    notes: [
      'Training covers what many public documents repeat. Ask whether each item is public, stable and widely written about.',
      'The search needs a question first, and the answer needs the passages. Put each step after the thing it depends on.',
    ],
    reasons: [
      'It appears in countless texts.',
      'It’s in every biology textbook.',
      'Your handbook was never on the public web.',
      'It changed after training ended.',
      'Only the contract knows what’s in the contract.',
    ],
  },
  378: {
    notes: [
      'Imagine that you receive just one of these chunks and have to answer the customer. Which one would mislead you?',
      'The second chunk has to contain the start of the rule. Pull it back only as far as you must.',
    ],
  },
  379: {
    notes: [
      'A good meaning-based search ignores shared words. Ask how close each page is to getting money back.',
      'A score of 1 means the same direction, and 0 means a right angle. Turn the question until both hold.',
    ],
  },
  380: {
    notes: [
      'For some questions only one exact string will do. For others, the person can’t know which words the page uses.',
      'Two things pull at the ranking: the exact word and the general meaning. Raise the first until the right part leads.',
    ],
    reasons: [
      'One character off is a different part.',
      'Codes have no synonyms.',
      'The page probably says *comfortable* or *wide fit*.',
      'The page might say *soothing* and *infant*.',
    ],
  },
  381: {
    notes: [
      'The model only gets what was passed on to it. Think about where rank three is when the cut falls after two.',
      'The notice sits at a certain rank in the list. Take just enough results to reach it.',
    ],
  },
  382: {
    notes: [
      'The cost per document is fixed, so the total is just a multiplication. Keep an eye on the units.',
      'The two rounds disagree about the order. Find the one that puts the notice in first place.',
    ],
  },
  383: {
    notes: [
      'A calculator wants a tool that exists, an operation it knows, and two real numbers. Check the lines one by one.',
      'Nothing should run before it has been checked, and nothing can be answered before the result is back.',
    ],
  },
  384: {
    notes: [
      'Cover up everything you know about museums. Only the notice counts, and it’s allowed to be silent.',
      'Check each claim against the notice. Contradicted and not mentioned both mean that you leave it out.',
    ],
    reasons: [
      'The notice says so directly.',
      'The notice says the opposite.',
      'Weekdays start at 9, so 8 is wrong.',
      'Prices aren’t mentioned at all.',
      'There’s nothing about food either.',
    ],
  },
  385: {
    notes: [
      'If the model has read the answer, getting it right proves nothing. Watch for the same question in other words too.',
      'The bars show how similar each test item is to something in the training text. Take every one that crosses the line.',
    ],
  },
  386: {
    notes: [
      'Each rule accepts a bit more than the one before. Find the strictest one that still lets the reply through.',
      'The reply is right and a strict checker says no. Loosen the rule only as far as you have to.',
    ],
    reasons: [
      'Identical, letter by letter.',
      'Only the capitals differ.',
      'A nickname needs a list of nicknames.',
      'No simple rule catches this. A person has to look.',
    ],
  },
  387: {
    notes: [
      'A well-calibrated model that says 70% is right 70% of the time. Do that for every mark on the axis and see what shape you get.',
      'All ten answers came with 80% confidence. Work out how many should be right if that number is honest.',
    ],
  },
  388: {
    notes: [
      'Skipped questions aren’t wrong answers. Leave them out and look only at the ones it tried.',
      'The questions are sorted from sure to unsure. Go down the list and stop before accuracy drops below the line.',
    ],
  },
  389: {
    notes: [
      'You want to know whether the wording matters. So keep everything else exactly as it was.',
      'Compare the two columns row by row. You’re after the rows where the result changes, in either direction.',
    ],
  },
  390: {
    notes: [
      'Think of the list of twenty names. Which ones did you remember, and which ones got away?',
      'Move the needle through the text and look for the place where this model finds it least often.',
    ],
  },
  391: {
    notes: [
      'Find out how often both attempts fail, then take that away from 100%. What is left is your answer.',
      'Every extra attempt halves the chance that all of them fail. Keep halving until less than 10% is left.',
    ],
  },
  392: {
    notes: [
      'Think of a race. Anything that gives both runners the same track is good. Anything that favors one of them isn’t.',
      'One option gives an advantage to a single model, and another turns the final exam into practice. The rest are fine.',
    ],
    reasons: [
      'The same track for both.',
      'The same number of tickets in the raffle.',
      'Now readers can tell a win from a wobble.',
      'One runner had a coach.',
      'That measures your patience.',
    ],
  },
  393: {
    notes: [
      'A well-formed prompt has one opening, one message and one turn waiting to be written. Look for the odd one out.',
      'Check two things in each version: how many headers there are, and how many IDs come out in total.',
    ],
  },
  394: {
    notes: [
      'The rule links two directions in time. One of them may change, and the other must not notice.',
      'Go up layer by layer and stop at the first one where the bar is no longer flat.',
    ],
  },
  395: {
    notes: [
      'The current word has appeared before. Look at what came right after it the last time.',
      'The current word is the second *red*. You don’t want the first *red* itself, but the word that followed it.',
    ],
  },
  396: {
    notes: [
      'Some of these change something and watch what happens. Others only look. Which kind can show you a cause?',
      'Compare each bar with the one where nothing was removed. A small dip isn’t what you’re looking for.',
    ],
    reasons: [
      'You took it out, and the result broke.',
      'You changed only this part, and the answer followed.',
      'That tells you where it looks, not what it does.',
      'A picture can convince without proving anything.',
    ],
  },
  397: {
    notes: [
      'Notes depend on everything before them. So look for the first change, and think about what comes after it.',
      'Keep as many notes as you can, but stop before the first token that no longer matches.',
    ],
  },
  398: {
    notes: [
      'The search did its job, and the evidence still never arrived. Ask what you’d have to look at to see that.',
      'Follow the notice from station to station. The last place where it’s present and the first where it’s missing are neighbors.',
    ],
  },
  399: {
    notes: [
      'Two of these only change how the model picks. One changes what it has to go on, and one changes nothing but the tone.',
      'Changing the temperature never changes the order. Look for the option that touches the scores themselves.',
    ],
    reasons: [
      'The favorite wins even more often, right or wrong.',
      'Other answers get a turn, right ones and wrong ones alike.',
      'New evidence can put a different word on top.',
      'It will sound surer and know nothing more.',
    ],
  },
  400: {
    notes: [
      'Walk along the chain from search to marking. For each case, find the last station where everything was still fine.',
      'Start with finding the evidence and end with checking it. In between comes the path you’ve followed since the first unit.',
    ],
    reasons: [
      'It never got into the building.',
      'It was found and then lost on the way.',
      'Everything arrived, and the model didn’t use it.',
      'The answer was fine. The marking wasn’t.',
    ],
  },
}
