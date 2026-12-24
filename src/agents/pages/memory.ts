import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  sim,
  versus,
  branch,
  cheat,
  thread,
  wire,
  links,
  strip,
  stack,
  map,
  note,
  box,
  lines,
  machine,
  tiles,
  compare,
  story,
  lengths,
} from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  905: lesson(
    [
      page(
        'A desk and a cellar',
        `Your desk holds what you're working on today. Everything else is in the cellar. That's not a problem, as long as you know what's down there and can fetch it.

For a model, the desk is the [[context window]]: all the text it gets to see in one call. It can't remember anything beyond that. When people say that an agent “remembers” you, a program has gone down to the cellar and put a note on the desk.`,
        versus(
          'On the desk: The question; The last few messages; Two notes that fit',
          'In the cellar: All old conversations; Documents; What it knows about you',
        ),
      ),
      page(
        'The desk fills up by itself',
        `An agent lays every tool result on the pile. After a dozen searches, the desk is covered in paper, and at some point nothing more fits. Then the run breaks off in the middle of the work. See how far this one gets.`,
        sim('window', { limit: 16000, keep: 'all' }, 'Let it plan until the window is full.', 'over=1'),
      ),
    ],
    [
      page(
        'More paper, less overview',
        `You might think: then give it a bigger desk. That helps, but only up to a point. The more text there is, the harder it gets to find the one line that matters. Models tend to use the beginning and the end of a long text better than the middle. The curve is only a sketch, but tests keep showing this shape.

So the art isn't to fit in as much as possible. It's to put the right five things in front of the model.`,
        lines('Finds the fact:98 97 95 90 83 74 66', 'Text in the window', 'Percent'),
      ),
      page(
        'What belongs on the desk?',
        `A window usually holds five kinds of text. They're not equally important, and they don't grow at the same speed. If you know which is which, you know where to save.`,
        parts(
          'stack',
          'Rules=Who the agent is and what it may do. Short, and always there.|Tools=Names and descriptions. Fifty tools can take up a lot of room.|Notes=What it knows about this person or this job.|Conversation=What was said. Grows slowly.|Tool results=By far the largest part, and the one that gets old fastest.',
        ),
      ),
    ],
    [
      page(
        'Four things called memory',
        `It helps to keep a few things apart that people like to throw into one pot. All of them get called memory, and each needs its own place and its own way of being cleaned up.`,
        tiles(
          'Now=What’s in the window. Gone after the run.|Facts=“Lind is allergic to nuts.” In a database, one line per fact.|Experience=“This airline’s site needs two tries.” Recipes for next time.|Documents=Manuals and policies. They belong to the company and not to the agent.',
        ),
      ),
    ],
  ),
  906: lesson(
    [
      page(
        'Open book exam',
        `In an open book exam, you don't have to know everything by heart. You have to find the right page quickly.

That's how agents deal with knowledge that isn't in the model, such as your price list or yesterday's policy. A search picks the few passages that fit the question, they're placed in front of the model, and it answers from them. The usual name for this is [[retrieval augmented generation]], or RAG.`,
        machine('Question|Two passages from the manual', 'Model', 'Answer with a source'),
      ),
      page(
        'The same words or the same meaning?',
        `A search can compare *words*. That's precise and finds an error number at once, but “refund” won't find “money back”. Or it can compare *meaning*, using numbers that a model has calculated for each text. Then “refund” and “money back” are close together, but E-417 and E-471 look alike.`,
        sim(
          'search',
          { query: 'can I get a refund', want: 'Returns', how: 'words' },
          'Get the passage “Returns” into first place without changing the question.',
          'place=1',
        ),
      ),
    ],
    [
      page(
        'Meaning as a place on a map',
        `How can a computer compare meaning? Imagine a map on which every text has its place. Texts about the same thing are close together, even if they share no words. The question gets a place as well, and the search takes the nearest neighbors.

Real maps like this don't have two directions but hundreds. The idea stays the same.`,
        map(
          '“refund”:2.2:8|money back:3.2:6|broken parcel:6.6:7.4|password:8:3.4|login:6.8:1.4|E-417:1.8:2',
          '“refund”>money back',
        ),
      ),
      page(
        'Ask in a way that finds something',
        `The first question of a user is often a poor search. “And what about the other one?” finds nothing at all. An agent can do better: it turns the sentence into a proper query, looks at the results, and searches again with other words if they don't fit.

That's the difference between a search box and an agent that searches.`,
        flip(
          'Search once=The user’s sentence goes straight into the search.',
          'Let the agent search=It fills in what’s missing, and tries again if the first results are poor.',
          thread('user: And for the blue one?|call: search("And for the blue one?")|result: []'),
          thread(
            'user: And for the blue one?|call: search("blue lamp return period")|result: ["Lamps: 30 days"]',
          ),
        ),
      ),
    ],
    [
      page(
        'Search in three stages',
        `In practice, many teams combine both. First, words and meaning each bring fifty candidates, fast and rough. Then a second model reads them more carefully and puts them in order. In the end, five passages go to the agent.

Each stage gets slower and more thorough, and has less to look at. It's the same way a company goes through a stack of applications.`,
        story(
          'Everything=20,000 passages in the archive|Rough search=100 candidates in a few milliseconds|Careful reading=A second model picks the best 5|Answer=The agent reads only those',
        ),
      ),
    ],
  ),
  907: lesson(
    [
      page(
        'Half a sentence can be a lie',
        `“You can return any item within 30 days.” Great! On the next page, it says: “This doesn't apply to underwear.” If you only copy the first page, you've got a wrong rule.

Long documents are cut into pieces before they can be searched, because nobody wants to send a whole handbook to the model. These pieces are called [[chunks|chunk]]. Where you cut decides what the model gets to know.`,
        compare(
          'Cut by length=The exception ends up in the next piece, and nobody finds it.',
          'Cut by meaning=Rule and exception stay together.',
          box('You can return any item within 30 days.|This doesn’t ap'),
          box('You can return any item within 30 days.|This doesn’t apply to underwear.'),
        ),
      ),
      page(
        'Try the scissors yourself',
        `This program cuts a short text into pieces of the same length and then searches for the one that mentions underwear. Look at what it finds, and what the piece doesn't say.`,
        python(
          `text = ("Items can be returned in 30 days. "
        "Underwear is an exception. "
        "It can only be returned unopened.")
by_sentence = False  # try True

if by_sentence:
    parts = [p.strip() + "." for p in text.split(".") if p.strip()]
    # Neighbors go together, so nothing loses its context.
    pieces = [" ".join(parts[i:i + 2]) for i in range(len(parts) - 1)]
else:
    pieces = [text[i:i + 40] for i in range(0, len(text), 40)]

for piece in pieces:
    if "Underwear" in piece:
        print("found:", piece)`,
          'Cut between sentences: set `by_sentence` to `True`.',
          'by_sentence = False ~> by_sentence = True',
          'Underwear is an exception. It can only be returned unopened.',
        ),
      ),
    ],
    [
      page(
        'Big pieces or small ones?',
        `Small pieces are found precisely, but they lack context. Large ones bring the context along, but a single good sentence drowns in them. For ordinary texts, a few paragraphs are a decent start. After that, only a test with real questions helps.`,
        dial('Sentences per piece', '1|3|*8|40', (n) =>
          n === 1
            ? 'With {} sentence per piece, the search hits the bull’s-eye, but “it” and “this rule” point **nowhere**.'
            : n === 3
              ? 'With {} sentences per piece, most rules keep **their exceptions**. A good start for short texts.'
              : n === 8
                ? 'With {} sentences per piece, there’s **plenty of context**, and five pieces still fit easily.'
                : 'With {} sentences per piece, each one is about **everything and nothing**. The search can’t tell them apart.',
        ),
      ),
      page(
        'Find small, hand over big',
        `You don't have to choose. Search with small pieces, because they're easy to hit. Then don't hand over the small piece, but the section it comes from.

It also helps to write a short line above each piece that says where it's from: *Returns policy, chapter 3, underwear*. That way, a sentence like “it must be unopened” still makes sense when it stands alone.`,
        links(
          'Underwear|30 days|Only unopened',
          'Section 3: Returns|Section 4: Shipping',
          '0>0|1>0|2>0',
          'Search here|Hand this over',
          [0],
        ),
      ),
    ],
    [
      page(
        'Tables, code and lists',
        `Plain text is the easy case. A table that's cut in the middle loses its header, and then 14.90 could be a price or a weight. A function in a program without its first line has no name.

So cut by the kind of content. Good cutting is unexciting work, and it often brings more than a better model.`,
        cheat(
          'Where to cut',
          'Text: Between paragraphs, with the heading on top|Tables: By rows, and repeat the header each time|Code: Whole functions, plus the file name|Chats: Question and answer together|Contracts: By clause, with its number and exceptions',
        ),
      ),
    ],
  ),
  908: lesson(
    [
      page(
        'A form with a small box',
        `Some forms have three pages of questions and then a tiny box for the answer. You start writing, and halfway through the space runs out.

The window of a model is one single sheet for everything. What the question and the documents take up is missing for the answer. If nobody has thought of that, the reply just stops in the middle of a sen`,
        strip('Rules|Tools|Documents|Documents|Question|Answer', [5], '|||||what’s left'),
      ),
      page(
        'Plan from the back',
        `So calculate backward. First set aside the space for the answer, then for whatever always has to be there. Only what remains is available for documents.`,
        dial(
          'Tokens set aside for the answer',
          '500|*2000|8000|30000',
          (n) =>
            `If you reserve {} of 32,000 tokens for the answer and need 4,000 for rules and tools, **${(32000 - 4000 - n).toLocaleString('en-US')}** are left for documents. That's about **${Math.floor((28000 - n) / 1500)}** passages.`,
        ),
      ),
    ],
    [
      page(
        'What gets thrown out first?',
        `When it gets tight, something has to go. A sensible order: old tool results first, because they can be fetched again. Then small talk. Then the older part of the conversation, summed up in a few lines.

The rules and the user's current question never go. That sounds obvious, but a program that simply cuts off the top throws out exactly those.`,
        stack(
          'Rules and current question|Facts about this case|Last few messages|Older conversation|Old tool results',
          4,
        ),
      ),
      page(
        'Let it overflow once',
        `Both facts have to be in the window, and so does the answer. Together, they need more than there is. Turn the dials so that it really overflows. You'll see how little it takes.`,
        sim(
          'pack',
          { index: 67 },
          'Pack only the current fare and the rule, and reserve so much for the answer that it doesn’t fit anymore.',
          'resolved=1',
        ),
      ),
    ],
    [
      page(
        'How much is a token, anyway?',
        `Windows are measured in [[tokens|token]], which are short pieces of words. In English, 100 tokens are roughly 75 words. Other languages, tables and program code need more for the same content.

Don't rely on estimates when it gets close. Every provider has a way to count exactly, and it's cheaper to count beforehand than to get half an answer.`,
        lengths(
          'A short email:200|One page of text:700|A long web page:9000|A novel:130000',
          'tokens',
          'Rough values for English',
        ),
      ),
    ],
  ),
  909: lesson(
    [
      page(
        'Two notes on the fridge',
        `“Train leaves at 9:10”, says one note. “Train leaves at 9:40”, says the other. Which one do you believe? You look at the date, at the handwriting, and maybe you remember that the one from the station is the reliable one.

An agent finds two memories like this as well. Without any information about where they come from, it can only guess. So every note needs a label. Its origin and history are called its [[provenance]].`,
        compare(
          'Two notes=Which one is right?',
          'Two notes with labels=Now it’s easy.',
          note('Memory', 'Train: 9:10|Train: 9:40'),
          note('Memory', 'Train, chat: 9:10|Train, railway: 9:40'),
        ),
      ),
      page(
        'Newer doesn’t always win',
        `“Take the newest” is a good rule with one weakness. A summary from this morning may repeat an old mistake, and then it's new and wrong. So look at *who* said it first, and at the date only if both come from an equally good source.`,
        js(
          `const notes = [
  { says: '9:10', from: 'chat', day: 3 },
  { says: '9:40', from: 'railway', day: 1 },
]
const trust = { railway: 2, person: 1, chat: 0 }
const bySource = false // try true

notes.sort((a, b) => {
  // First the better source, then the newer date
  const source = trust[b.from] - trust[a.from]
  return bySource ? source || b.day - a.day : b.day - a.day
})
console.log('Train leaves at', notes[0].says, 'says', notes[0].from)`,
          'Sort by source first: set `bySource` to `true`.',
          'bySource = false ~> bySource = true',
          '9:40 says railway',
        ),
      ),
    ],
    [
      page(
        'True until',
        `“Lind lives in Berlin” was true in March. In June, Lind moved. The old line isn't wrong, it has just expired. If you overwrite it, you lose the answer to “Where did Lind live in April?” If you keep both without a date, you get a contradiction.

So give facts a beginning and an end. A new one doesn't delete the old one, it closes it.`,
        story(
          'March=Lives in Berlin, from March 1, no end|June=Moved to Rome. The Berlin line gets an end date|Today=Only the line without an end counts|Looking back=In April, it was Berlin',
        ),
      ),
      page(
        'What the agent does with a conflict',
        `There are three honest ways to deal with two facts that disagree. Just picking one without saying so isn't among them.`,
        parts(
          'row',
          'Decide=If one source is clearly better, use it, and note why.|Check=If it can be looked up, look it up now. That settles it.|Ask=If only the person can know, show both and let them choose.',
        ),
      ),
    ],
    [
      page(
        'Write less down',
        `The best way to avoid contradictions is to have fewer notes. Agents like to keep everything: “user said hello”, “user seems to be in a hurry”. Six months later, nobody can make sense of it.

Before anything is saved, it should pass a few questions. A single good line is worth more than twenty that somebody has to clean up.`,
        branch(
          'Will it matter next month?{no~Don’t keep it;yes~Do we have it already?{yes~Update that line;no~Save it with source and date}}',
        ),
      ),
    ],
  ),
  910: lesson(
    [
      page(
        '“Please forget that”',
        `You tell a friend something and ask them to forget it. They nod. But they've written it in their diary, told their partner, and it's in the group chat.

For a program, forgetting is just as tricky. You delete the one line, and copies of it live on: in a summary, in the search index, in a backup, in the log. Whoever builds an agent with a memory has to know where the copies are.`,
        map(
          'Note:1.4:5|Summary:4.6:8|Search index:4.6:5|Log:4.6:2|Weekly report:8.4:8',
          'Note>Summary|Note>Search index|Note>Log|Summary>Weekly report',
        ),
      ),
      page(
        'Keep a family tree',
        `The solution begins when something is written, not when it's deleted. Each derived text notes what it was made from. Then you can follow the lines later and take out everything that hangs on them.`,
        python(
          `made_from = {
    "summary": ["note 7", "note 8"],
    "weekly report": ["summary"],
    "packing list": ["note 9"],
}
gone = {"note 7"}

# Repeat until nothing new turns up.
while True:
    more = {t for t, src in made_from.items()
            if t not in gone and any(s in gone for s in src)}
    if not more:
        break
    gone |= more
print("remove or rewrite:", sorted(gone))`,
          'The person takes back note 9 instead. What has to go now?',
          'gone = {"note 7"} ~> gone = {"note 9"}',
          "['note 9', 'packing list']",
        ),
      ),
    ],
    [
      page(
        'Forgetting on schedule',
        `Not everything has to be deleted by hand. Many notes can simply expire. The code for a hotel door is useless after checkout, and nobody needs to remember what the weather was like last Tuesday.

If each note gets an end date when it's written, the memory cleans itself up. It stays small, searches stay fast, and there's less that can get lost.`,
        lengths(
          'Door code:2|Travel plans:30|Preferences:365',
          'days',
          'One possible choice. Laws and contracts may set other limits.',
        ),
      ),
      page(
        'What can be forgotten, and what can’t',
        `If somebody asks for their data to be deleted, that usually has to happen. Some records have to stay anyway, for instance a receipt for the tax office. So the honest answer isn't always “all gone”. It says what was deleted, what stays, and why.`,
        choose('A favorite color|An invoice|A line in a log', [
          '{}: **delete it**, along with every summary that mentions it.',
          '{}: the law may demand that it stays for years. **Lock it away**, and tell the person.',
          '{}: **remove the name** and keep the rest, so errors can still be traced.',
        ]),
      ),
    ],
    [
      page(
        'Prove that it’s gone',
        `After deleting, ask the agent about the thing it's supposed to have forgotten. Does the search still find it? Does it show up in a summary? A test like that takes five minutes, and it finds the copies nobody had thought of.

And one more thing: a fact that a model was *trained* on can't be crossed out like a line in a file. That's a good reason to keep personal data in a database and out of the training.`,
        cheat(
          'After a request to delete',
          'Notes: The line itself and everything made from it|Search: Both indexes, words and meaning|Copies: Caches, exports and backups with an end date|Test: Ask for it by name, and in other words|Answer: Say what’s gone and what has to stay',
        ),
      ),
    ],
  ),
  911: lesson(
    [
      page(
        'Minutes of a meeting',
        `Nobody writes down every word of a meeting. Good minutes hold the decisions, the open points and who does what. “We talked about the budget” is useless. “Budget: $4,000 at most, decided by Ada” can be used a year later.

When an agent's window gets full, it does the same and sums up the older part. This is called *compaction*. What it leaves out is gone for good, so it pays to be picky about what must stay.`,
        compare(
          'Too smooth=“The user is planning a trip and has some wishes.”',
          'Usable=“Rome, May 4 to 6. No nuts. At most $400. Still open: the hotel.”',
        ),
      ),
      page(
        'Sum up, and keep notes on the side',
        `A summary keeps the thread, but it likes to lose details from tool results. A small notes file helps against that. The agent writes important facts into it as soon as it finds them, and the file is always loaded. Combine the two.`,
        sim(
          'window',
          { limit: 8000, keep: 'all', notes: false },
          'Finish all 12 turns in the small window without losing any of the five facts.',
          'finished=1 lost=0',
        ),
      ),
    ],
    [
      page(
        'Four things that must survive',
        `Before the model sums anything up, tell it what has to be in there word for word. Numbers, names and prohibitions suffer most. A summary turns “not before Friday” into “on Friday” more easily than you'd think.`,
        tiles(
          'Goal=What the person wanted, in their own words|Decisions=What’s settled, and who settled it|Numbers=Prices, dates and IDs, copied exactly|Limits=Everything that begins with “not” or “at most”',
        ),
      ),
      page(
        'Check the short version',
        `You can check part of this with ordinary code. Collect the numbers and the important little words in the original, and see whether they turn up again. It's a rough net, but it catches the worst losses.`,
        js(
          `const talk = 'Max $400, not before Friday, room K7'
const summary = 'Budget $400, on Friday, room K7'

const must = talk.match(/\\$?[A-Z]?\\d+|not|max/gi)
const short = summary.toLowerCase()

// Numbers and limits have to survive.
const lost = must.filter((word) => !short.includes(word.toLowerCase()))

console.log('checked:', must.join(', '))
console.log(lost.length ? 'LOST: ' + lost.join(', ') : 'nothing lost')`,
          'Write a better summary: `’Max $400, not before Friday, room K7’`.',
          "const summary = 'Budget $400, on Friday, room K7' ~> const summary = 'Max $400, not before Friday, room K7'",
          'nothing lost',
        ),
      ),
    ],
    [
      page(
        'Three ways to make room',
        `Summing up is only one of several tools, and it's the most delicate one. Try the others first. Old tool results can often be thrown out without any loss, since the agent can get them again if it needs them.`,
        cheat(
          'When the window gets full',
          'Throw out: Old tool results. Leave a line that says what was there|Write down: Facts go into a file that’s always loaded|Hand off: A second agent reads the long text and returns ten lines|Sum up: Last resort, with a list of what must stay|Fetch again: Keep links and not contents',
        ),
      ),
    ],
  ),
  912: lesson(
    [
      page(
        'The brief: every sentence with proof',
        `“Travelers ask our assistant about fares and rules. The answer has to be right, and it has to show where it's from.” There are 40,000 pages of rules, they change every week, and some are only meant for certain companies.

Three words in there are worth asking about: *right*, *change* and *certain*. Who checks whether an answer is right? How fast does a change have to arrive? And who may see what?`,
        note(
          'What you find out',
          'Pages: 40,000|A change is live in: 1 hour|Company rules: strictly apart',
        ),
      ),
      page(
        'Rights come before the search',
        `The most important decision is where you check who may see what. If you do it after the search, the closed document has already been in the running. If you leave it to the prompt, it's in the window, and then it's only a matter of time.`,
        sim(
          'search',
          { query: 'money', want: 'Returns', how: 'both', guard: false },
          'Two closed files are among the results. Get them out without changing the question.',
          'leaks=0',
        ),
      ),
    ],
    [
      page(
        'From question to proven answer',
        `Draw the path from left to right. The part that many people forget is at the end: a check that every sentence has a source, and a polite “I didn't find anything on that” if it doesn't.`,
        wire(
          'Traveler:0:0|Agent:1:0|Rights check:2:0|Search:2:1|Passages:1:1|Source check:0:1',
          '0>1 “Can I cancel?”|1>2 Who’s asking?|2>3 Only what this person may see|3>4 The five best passages|4>1 Text, page and version|1>5 Draft|5>0 Answer with sources',
          [2],
        ),
      ),
      page(
        '“How do you know it works?”',
        `Don't say “we test it”. Say what you count. With a list of fifty real questions and the passage that answers each, you can measure two things separately, and then you know where to look.`,
        walk(
          'Search=Is the right passage among the first five? If not, the best model won’t help.|Answer=Does the sentence say what the passage says? If not, it’s the model or the prompt.|Silence=Does it say “not found” if there’s nothing? Put questions without an answer in the test.',
        ),
      ),
    ],
    [
      page(
        '“A rule has changed this morning”',
        `The follow-up is about old copies. A weak answer rebuilds the entire index every night. A strong one processes only the changed page, gives it a new version, and has the answer show the version it used.

Then “your assistant told me something else yesterday” can be explained. Yesterday, version 12 was valid.`,
        thread(
          'user: Can I cancel the light fare?|call: search("cancel light fare")|result: {"text": "Light fares can’t be canceled.", "page": 212, "version": 13}|model: No, light fares can’t be canceled (page 212, version of May 4).',
        ),
      ),
    ],
  ),
}
