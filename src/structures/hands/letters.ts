import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shapes } from '../../run/model.ts'

const nodes = `class Node:
    def __init__(self, letter=""):
        self.letter, self.kids, self.end = letter, {}, False
`
const planted = `${nodes}def make(*words):
    root = Node()
    for word in words:
        node = root
        for letter in word:
            if letter not in node.kids: node.kids[letter] = Node(letter)
            node = node.kids[letter]
        node.end = True
    return root
def count(node):
    return 1 + sum([count(k) for k in node.kids.values()])
`
export default {
  2934: [
    hands(
      'Words that share a beginning',
      'Add the suggested words, or type your own. New nodes are bright green for a moment. How much do your words share?',
      sim('dsWords', {}, 'Choose your words so that at least *ten* letters are saved.', 'saved>=10'),
      'hat, hats, hatbox: the more your words have in common, the less room they need.',
    ),
    hands(
      'Forgotten on the way',
      'This program adds words letter by letter. But it builds a new node each time, even if there’s one already. Look at what’s lost.',
      shapes(
        `root = Node()

def add(word):
    node = root
    for letter in word:
        if True:                     # change: if letter not in node.kids
            node.kids[letter] = Node(letter)
        node = node.kids[letter]
    node.end = True                  # a word ends here
    show(root, "added " + word)

def has(word):
    node = root
    for letter in word:
        if letter not in node.kids:
            return False
        node = node.kids[letter]
    return node.end

words = ["hat", "ham", "harp", "key"]
for word in words: add(word)
print("found:", *[word for word in words if has(word)])`,
        'Only build a node if the letter isn’t there yet.',
        'if True:                     # change: if letter not in node.kids ~> if letter not in node.kids:',
        'found: hat ham harp key',
        nodes,
      ),
      'The new H had no idea of the old one, and all words below it were gone. Now they share it.',
    ),
  ],
  2935: [
    hands(
      'Type, and see what’s left',
      'Type a few letters with the buttons. Yellow is your path, green are the three best words below it.',
      sim(
        'dsSuggest',
        {},
        'Get the *helmet* to the first place with only *two* letters.',
        'helmet>=1 letters<=2',
      ),
      'Two letters, and one word is left. The helmet isn’t popular, but after two letters, it only has one rival left.',
    ),
    hands(
      'A sorted list can do it, too',
      'You don’t always need a tree. In a sorted list, all words with the same beginning are neighbors. But this loop starts at the very front.',
      python(
        `from bisect import bisect_left

words = sorted("""bag ball belt boots camera coat comb drum glove guitar
hammer handbag harp hat helmet key keyring kite laptop map mitten
novel phone ring scarf shoe suitcase umbrella wallet watch""".split())

typed = "ha"
start = 0                            # try bisect_left(words, typed)
looks = 0
for word in words[start:]:
    looks += 1
    if word.startswith(typed):
        print(word)
    elif word > typed:
        break                        # too far

print("looks:", looks)`,
        'Jump to the first word that could fit.',
        'start = 0                            # try bisect_left(words, typed) ~> start = bisect_left(words, typed)',
        'looks: 5',
      ),
      'Four words and one look too many, to know where to stop. Change “ha” and try a few others.',
    ),
  ],
  2936: [
    hands(
      'Squeeze the hallways',
      'Switch back and forth, and watch the long straight pieces. Then add more words.',
      sim(
        'dsSqueeze',
        {},
        'Fit at least *six* words into at most *eleven* nodes.',
        'words>=6 nodes<=11 tight>=1',
      ),
      'However long the words are, there are never more than two nodes for each of them.',
    ),
    hands(
      'Two rooms become one',
      'The function looks for hallways: a node with only one way on, where no word ends. At the moment, it finds them and does nothing.',
      shapes(
        `root = make("handbag", "handle", "key", "keys")
show(root, "before: " + str(count(root)) + " nodes")

def squeeze(node):
    for letter in node.kids:
        kid = node.kids[letter]
        while len(kid.kids) == 1 and not kid.end:
            only = list(kid.kids.values())[0]
            if True: break           # delete this line
            kid.letter += only.letter
            kid.end = only.end
            kid.kids = only.kids
        squeeze(kid)

squeeze(root)
show(root, "after")
print("nodes:", count(root))`,
        'Delete the line that stops the loop.',
        'if True: break           # delete this line\\n            kid.letter += only.letter ~> kid.letter += only.letter',
        'nodes: 6',
        planted,
      ),
      '“key” didn’t swallow the S of “keys”. A word ends there, and that has to stay visible.',
    ),
  ],
  2937: [
    hands(
      'Room or looks?',
      'Two thousand invented words, and three ways to build a fork. Watch the memory and the looks for each letter.',
      sim(
        'dsForks',
        {},
        'Store *all 2,000* words in less than *300* KB, with at most *two* looks for each letter.',
        'words>=2000 kb<=300 looks<=2',
      ),
      'The chain is even smaller, but it has to search. The full drawers are even quicker, but they’re nearly all empty.',
    ),
    hands(
      'How empty are the drawers?',
      'Each node gets 26 drawers, and the program counts how many of them are in use. Then give it a dictionary that only grows when needed.',
      js(
        `const words = ['handbag', 'handle', 'hat', 'key', 'keyring', 'umbrella']

function makeNode() {
  return new Array(26).fill(null)    // try new Map()
}

const root = makeNode()
const nodes = [root]
for (const word of words) {
  let node = root
  for (const letter of word) {
    if (!look(node, letter)) {
      const fresh = makeNode()
      put(node, letter, fresh)
      nodes.push(fresh)
    }
    node = look(node, letter)
  }
}
const drawers = nodes.reduce((sum, node) => sum + (node.size ?? 26), 0)
console.log('nodes:', nodes.length, 'drawers:', drawers)
console.log('empty:', drawers - (nodes.length - 1))`,
        'Use a `Map`, which only has what you put into it.',
        'return new Array(26).fill(null)    // try new Map() ~> return new Map()',
        'empty: 0',
        `const place = (letter) => letter.charCodeAt(0) - 97
const look = (node, letter) => (node instanceof Map ? node.get(letter) : node[place(letter)])
const put = (node, letter, next) => (node instanceof Map ? node.set(letter, next) : (node[place(letter)] = next))`,
      ),
      'More than nine out of ten drawers were empty. A `Map` isn’t free either, but it only pays for what’s there.',
    ),
  ],
  2938: [
    hands(
      'Flip the address',
      'Tap the four switches to change the address. Yellow is the way through the tree, and green is the rule that wins.',
      sim('dsParcel', {}, 'Find an address whose path passes *three* rules.', 'rules>=3'),
      'All three fit, and the longest one wins. The head office only gets what nobody else wants.',
    ),
    hands(
      'The first sign isn’t the best',
      'The program walks down the address and looks for a rule. But it takes the first one that fits, and that’s the least precise.',
      shapes(
        `root = make({"": "office", "0": "north", "10": "harbor",
             "101": "museum", "1101": "zoo"})

def where(address):
    node, best = root, "nobody"
    for bit in address:
        if node.rule:
            best = node.rule
            break                    # delete this line
        if bit not in node.kids:
            break
        node = node.kids[bit]
    show(root, here=node)
    return node.rule or best

for address in ["1011", "1101", "1111"]:
    print(address, "goes to the", where(address))`,
        'Don’t stop at the first rule. Remember it, and walk on.',
        'best = node.rule\\n            break                    # delete this line ~> best = node.rule',
        '/1011 goes to the museum[^]*1101 goes to the zoo[^]*1111 goes to the office/',
        `class Node:
    def __init__(self):
        self.kids, self.rule = {}, ""
    def __getattr__(self, name):
        if name == "name": return self.rule or "·"
        raise AttributeError(name)
def make(rules):
    root = Node()
    for bits in rules:
        node = root
        for bit in bits:
            if bit not in node.kids: node.kids[bit] = Node()
            node = node.kids[bit]
        node.rule = rules[bits]
    return root
`,
      ),
      'Each new rule on the way replaces the one before. Your packets find their way through the Internet like this.',
    ),
  ],
  2939: [
    hands(
      'Any piece of any text',
      'Change the text, and change what you’re looking for. Green are the endings that begin with it.',
      sim(
        'dsEndings',
        {},
        'Make a text in which a piece of *two* letters appears *three* times.',
        'found>=3 piece>=2',
      ),
      'They’re always next to each other, however far apart they are in the text. That’s what the sorting is for.',
    ),
    hands(
      'Where does it say “ana”?',
      'The list holds the places where the endings start. The search halves it again and again. But halving only works if it’s sorted.',
      shapes(
        `text = "bananas and ananas"

def ending(place): return text[place:]
places = list(range(len(text)))      # try sorted(range(...), key=ending)

def find(piece):
    low, high, looks = 0, len(places), 0
    while low < high:
        middle = (low + high) // 2
        looks += 1
        if ending(places[middle]) < piece:
            low = middle + 1
        else:
            high = middle
    found = []
    while low < len(places) and ending(places[low]).startswith(piece):
        found.append(places[low])
        low += 1
    return found, looks

found, looks = find("ana")
print("places:", sorted(found), "looks:", looks)`,
        'Sort the places by the ending that begins there.',
        'places = list(range(len(text)))      # try sorted(range(...), key=ending) ~> places = sorted(range(len(text)), key=ending)',
        'places: [1, 3, 12, 14]',
      ),
      'Four places with five looks, and only 18 numbers next to the text. Try other pieces, like “nas” or “d a”.',
    ),
  ],
  2940: [
    hands(
      'Write in the middle',
      'Move the cursor a few letters to the left, and type there. Do it once with the space at the end, and once with the space at the cursor.',
      sim(
        'dsGap',
        {},
        'Type *eight* letters in front of “hat”, with at most *three* moves.',
        'typed>=8 moves<=3 behind>=3',
      ),
      'With the space at the end, it would have been 24 moves. The gap only costs something when it travels.',
    ),
    hands(
      'How large should the gap be?',
      'The program writes a sentence into the middle of a word. When the gap is full, it makes a new one, and everybody has to move.',
      shapes(
        `NEW_GAP = 1                      # change this number: 8

before, gap, after = list("lost"), 0, list("hat")
moves = 0

for letter in "redwooly":
    if gap == 0:
        gap = NEW_GAP
        moves += len(before) + len(after)
        shown = before + [None] * gap + after
        show(shown, "a new gap", cursor=len(before))
    before.append(letter)
    gap -= 1

show(before + [None] * gap + after, cursor=len(before))
print("text:", "".join(before + after))
print("moves:", moves)`,
        'Make the new gap *eight* letters wide.',
        'NEW_GAP = 1                      # change this number: 8 ~> NEW_GAP = 8',
        'moves: 7',
      ),
      'A gap of one means that everybody moves for every letter. Real editors make the new gap larger and larger.',
    ),
  ],
  2941: [
    hands(
      'Write without changing',
      'Put the cursor somewhere, write something, delete something. Then press Undo until you’re back at the start.',
      sim(
        'dsLetter',
        {},
        'Cut the letter into *five* pieces, and then take everything back.',
        'most>=5 undone>=1',
      ),
      'Look at the notes at the end: everything you’ve written is still there. Only the list of pieces has changed.',
    ),
    hands(
      'The rest of the letter is gone',
      'To write in the middle, this program cuts a piece in two. But it forgets to put the second half back into the list.',
      js(
        `const letter = 'Dear Odile, thank you for the hat.'
let notes = ''
let pieces = [['letter', 0, letter.length]]     // where, from, length

function insert(place, text) {
  const [where, from, length] = pieces[0]
  pieces = [
    [where, from, place],
    ['notes', notes.length, text.length],
    // add this line: [where, from + place, length - place],
  ]
  notes += text
}

insert(30, 'old green ')

const source = (where) => (where === 'letter' ? letter : notes)
const text = pieces.map(([where, from, length]) =>
  source(where).slice(from, from + length)).join('')
console.log(text)
console.log('the letter itself:', letter)`,
        'Add the second half: it starts after the cut, and it’s as long as what’s left.',
        '// add this line: [where, from + place, length - place], ~> [where, from + place, length - place],',
        'Dear Odile, thank you for the old green hat.',
      ),
      'The letter itself was never in danger. You only had to say how it goes on.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
