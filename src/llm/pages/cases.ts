import { python } from '../../run/model.ts'
import { bars, budget, curve, fan, probs, ribbon, softmax, swap, tune } from '../model.ts'
import { fill, match, place, sort, spot } from '../../play/model.ts'
import {
  arcs,
  choose,
  compare,
  dial,
  labels,
  lengths,
  lines,
  loop,
  machine,
  page,
  stack,
  steps,
  story,
  strip,
  talk,
  teach,
  tiles,
  versus,
} from '../../read/model.ts'

export const cases = [
  teach(
    [
      page(
        'Start at the front door',
        `A chat assistant worked fine on Friday. On Monday its answers are strange, and every request costs twice as many tokens. Nobody touched the model.

When something breaks, it is tempting to look at the most complicated part first. Resist that. Walk through the system in the order the data does, and begin with the very first step: what exactly went in?`,
        steps('Exact text sent|Token IDs|Model|Settings|Output'),
      ),
      page(
        'Print it, don’t assume it',
        `The prompt in your code and the prompt that reaches the model aren't always the same. Templates get added, sometimes twice. A library update might swap the tokenizer.

Compare the three versions above. They all contain the same user message, and the model sees three different things. You would never notice by looking at the chat window.`,
        swap('Friday|Header twice|Wrong tokenizer', 0, (i) =>
          ribbon(
            'What the model receives',
            ['USER|sunrise|END', 'USER|USER|sunrise|END', 'USER|s|un|ri|se|END'][i],
            ['3 tokens', '4 tokens, with a repeated marker', '6 tokens, and the word is in pieces'][i],
          ),
        ),
      ),
    ],
    [
      page(
        'Keep a known-good example',
        `Save a few requests from when everything worked, along with their exact token IDs. After each change, run them again and compare. If the IDs differ, stop there. Nothing further down the line can be trusted until they match.

A test like this takes minutes to write, and it catches a whole family of bugs that otherwise look like "the model got worse".`,
        python(
          `version = 2  # of the tokenizer, try 1
saved = [7, 12, 3, 9]  # from the day everything worked
now = [7, 12, 3, 9] if version == 1 else [7, 5, 6, 3, 9]

if now == saved:
    print("nothing changed")
else:
    # Stop here. Everything after this depends on it.
    first = [a == b for a, b in zip(saved, now)].index(False)
    print("first difference at", first, saved[first], now[first])`,
          'Undo the update: use version `1`.',
          'version = 2 ~> version = 1',
          'nothing changed',
        ),
      ),
      page(
        'Why it still half works',
        `The nasty part of input bugs is that the model copes. It has seen so much messy text that a doubled header doesn't stop it. It answers, just a bit worse, a bit longer, and more expensively.

So there's no error message and no crash. You get a slow decline that people blame on the model, the weather or their imagination.`,
        lines('Quality:9 9 9 7.8 7.7 7.9 7.6|Cost:4 4 4 8 8 8 8', 'Days', 'Score'),
      ),
    ],
    [
      page(
        'Three things to print',
        `When you suspect the input, print these three, in this order. The first shows what you *think* you're sending. The second shows what is really sent. The third shows how it gets cut.

In nine cases out of ten, one look is enough. The surprise usually sits right at the beginning or right at the end.`,
        story(
          'Your message=What the user typed. It looks fine, as it nearly always does.|The full text=With all headers and markers. Look for doubles and gaps.|The IDs=Count them and compare with your saved example.',
        ),
      ),
    ],
    [
      'A template mistake shows up in the exact text sent, long before the model does any work.',
      'The number of tokens and the repeated markers point to different faults, so read both.',
    ],
    spot(
      'This is the raw text that reached the model. Tap the line that a bug has added.',
      'BEGIN|USER|BEGIN|When is sunrise?|END|ASSISTANT',
      '2',
      1,
      'How many times should a conversation begin?',
      'The template was applied twice, and a second BEGIN landed in the middle of the user’s turn. In the chat window, everything would look normal.',
    ),
  ),
  teach(
    [
      page(
        'The past can’t depend on the future',
        `Here is a rule that a model writing left to right must never break. Change a *later* word, and everything computed for the *earlier* words must stay exactly as it was. After all, those positions aren't supposed to know that the later word exists.

A rule that must always hold is called an [[invariant]]. Invariants are a gift, because you can test them without knowing the right answer.`,
        ribbon(
          'Change only the last word',
          'The|cat|sat|→ ran',
          'The first three positions must not notice',
          [3],
        ),
      ),
      page(
        'Find the first crack',
        `Run the model twice, changing only a later word, and compare the earlier positions layer by layer. They should match everywhere.

In this example they match up to layer 1, and at layer 2 they don't. The later layers differ even more, but they are only passing the problem along. The place to look is where the difference *first* appears.`,
        tune('Layer', 5, 0, (i) =>
          curve(
            [0, 0, 0.24, 0.41, 0.4, 0.7],
            i,
            'Difference at the earlier positions: ' + [0, 0, 0.24, 0.41, 0.4, 0.7][i],
            'Layer',
          ),
        ),
      ),
    ],
    [
      page(
        'The first fault, not the biggest',
        `Your eye goes to the highest point, at layer 5. That would be a mistake. A burst pipe on the second floor does its worst damage in the basement, and that's not where you send the plumber.

This holds well beyond language models. In any chain of steps, look for the earliest one that went wrong. Fix it, then check whether the others recover by themselves.`,
        stack('Layer 1: dry|Layer 2: burst pipe|Layer 3: wet|Layer 4: wet|Layer 5: very wet', 1),
        lengths(
          'Layer 2:4|Layer 5:31',
          'size of the difference',
          'Layer 5 looks far worse, but layer 2 came first. Fix layer 2 and see what is left of the rest.',
        ),
      ),
      page(
        'Build the smallest failing case',
        `A thousand tokens and forty layers are hard to stare at. Shrink the problem until it's tiny. Three tokens, two layers, and the leak still shows? Good, keep those and throw away the rest.

A small case runs in an instant, fits on the screen, and leaves very few places to hide. Most of the work of debugging is getting there.`,
        story(
          'Start=1,000 tokens, 40 layers. Something leaks.|Halve the text=500 tokens. Still leaks.|Keep going=3 tokens. Still leaks.|Halve the layers=Only layer 2 is left, and it leaks by itself. Now read its code.',
        ),
      ),
    ],
    [
      page(
        'Rules you can test without answers',
        `This way of thinking is useful far beyond one bug. You rarely know what a layer *should* output, but you often know something that must be true about it.

Shares add up to 1. A softmax ignores a constant shift. Running texts together in a batch gives the same results as running them alone. Each of these is a free test, and you can run it on any input you like.`,
        tiles(
          'Shares=Every row of attention adds up to 1.|Order=Changing a later word leaves earlier ones alone.|Batching=Alone or in a crowd, a text gives the same result.|Cache=With or without saved notes, the next token is the same.',
        ),
      ),
    ],
    [
      'Editing the future must leave the past unchanged. If it doesn’t, information is leaking backward.',
      'The first layer that differs is the suspect, even when later layers differ more.',
    ],
    fill(
      'State the rule that a left-to-right model must obey.',
      'If you change only a [later] word, the results for all [earlier] words must stay the [same].',
      'first|random',
      'Which words are allowed to know about which?',
      'It is a test you can run on any model without labels or right answers. If it fails, check the mask first.',
    ),
  ),
  teach(
    [
      page(
        'I’ve seen this before',
        `Read *Mrs. Potter smiled at the crowd. Then Mrs.…* and you know what comes next. You remember that the last *Mrs.* was followed by *Potter*, and you copy it.

Researchers found small circuits in transformers that do just this. They look for an earlier copy of the current word and then predict whatever came after it. They are called [[induction heads|induction head]].`,
        arcs('Mrs.|Potter|smiled|then|Mrs.', 4, [1]),
      ),
      page(
        'It takes two',
        `The trick needs teamwork between layers. In an early layer, each word notes who stood before it. *Potter* now carries a little label saying "I came after Mrs."

Later, a second head at the new *Mrs.* searches for that very label. It finds *Potter* and copies it. Compare the patterns above, where the current word is the second *red*.`,
        swap('Looks at itself|Looks at the same word|Looks one past it', 0, (i) =>
          fan(
            'red|fox|blue|red',
            3,
            softmax(
              [
                [0, 0, 0, 4],
                [4, 0, 0, 0],
                [0, 4, 0, 0],
              ][i],
            ),
            ['No help here', 'Finds the match but not what followed', 'Finds what came next: fox'][i],
          ),
        ),
      ),
    ],
    [
      page(
        'Why this small circuit matters',
        `Copying a pattern from earlier in the text is the simplest form of [[in-context learning]]. Follow a format, reuse a name, continue a list: all of them lean on it.

During training, these heads tend to appear quite suddenly, and at around the same time models get noticeably better at using their context. It is one of the few places where we can point at a mechanism and say what it is doing.`,
        curve(
          [2, 2.1, 2.2, 2.3, 5.8, 8.2, 8.8, 9],
          4,
          'A sketch of how the ability arrives: slowly, then all at once',
        ),
        choose('A list of names|A code file|A few-shot prompt', [
          '{}: after the second *Mrs.*, the head points to *Potter*.',
          '{}: a variable called `total_price` gets reused with exactly the same spelling.',
          '{}: after the third *Label:*, the head points to what followed the earlier ones.',
        ]),
      ),
      page(
        "Copying isn't so simple",
        `Copying looks like the least impressive thing a model could do. Think about what it takes, though. The model has to notice that the current word appeared before, find that place among thousands, step one word ahead, and bring back what it finds.

And it has to work for words it has never seen in training. Make up a name, use it once, and the model will spell it correctly the next time.`,
        python(
          `name = "Smith"  # try "Zorbel"
memory = {"Smith", "Jones"}  # names from the training text
prompt = "Ask for " + name + " at the desk."

# Copying doesn't need to know the word at all.
print("from memory:", name if name in memory else "?")
print("from the prompt:", prompt.split()[2])`,
          'Change the name to one it can’t know: `"Zorbel"`.',
          'name = "Smith" ~> name = "Zorbel"',
          'from memory: ?',
        ),
      ),
    ],
    [
      page(
        'When it copies too well',
        `The same circuit explains an old annoyance. Once a model has repeated a sentence, the pattern *this sentence is followed by this sentence* is right there in the text. The head finds it and suggests it again. Each repetition makes the next more likely.

That's how small models end up saying the same line forever. The penalties for repetition you met earlier exist to break this loop.`,
        loop('Say a line|Find the same line above|Suggest it again'),
      ),
    ],
    [
      'An induction head finds an earlier copy of the current word and copies what came after it.',
      'Finding the match isn’t enough. The useful information is one place further on.',
    ],
    spot(
      'The model has just read the last word and must predict the next one. Tap the earlier word that an induction head would copy.',
      'Mrs.|Potter|smiled|and|then|Mrs.',
      '1',
      3,
      'Find the earlier copy of the last word, then look one place to its right.',
      'The head matches the earlier “Mrs.” and copies the word after it. It would do the same with a made-up name it has never seen before.',
    ),
  ),
  teach(
    [
      page(
        'A guess about a part',
        `A heat map shows that one head pays 90% of its attention to the city name whenever the model names a country. Surely that head finds the country?

Perhaps. Or the information may arrive by another route, and this head has nothing to do with the answer. The map shows where it *looks*. It doesn't show what would happen without it.`,
        fan('Lima|is|in', 2, [0.9, 0.06, 0.04], 'A strong hint, but not proof'),
      ),
      page(
        'Take it out and see',
        `If you want to know what a fuse does, you can pull it and see which light goes off. Switching off a part of a network to see what changes is called [[ablation]].

Try removing one head at a time. Without A or C, the right answer hardly suffers. Without B, it collapses. Now you have evidence, and not just a picture.`,
        swap('Nothing removed|Without A|Without B|Without C', 0, (i) =>
          probs(
            'Right country|Something else',
            [
              [0.9, 0.1],
              [0.86, 0.14],
              [0.33, 0.67],
              [0.84, 0.16],
            ][i],
            'Example experiment on one prompt',
          ),
        ),
      ),
    ],
    [
      page(
        'Still not the whole story',
        `Pulling a part out is a rough thing to do. The network was never trained with a hole in it, so some of the damage may come from the shock. The opposite can happen too: you remove an important part and a backup takes over, so it looks unimportant.

A gentler method swaps in the part's output from another prompt, and leaves everything else alone. Try several prompts before you believe any single result.`,
        versus(
          'Remove it: Simple; Can break other things',
          'Swap it: Gentler; Shows what the part carries',
        ),
        story(
          'Prompt A=*The Colosseum is in the country of…* and the model says *Italy*.|Prompt B=*The Louvre is in the country of…* and it says *France*.|Swap one part=Run prompt A, but give this one head its output from prompt B.|Look=If the answer turns into *France*, this head carried the country.',
        ),
      ),
      page(
        'A map is not a cause',
        `Every morning the rooster crows and then the sun comes up. The timing is perfect. Nobody believes that the rooster does it, because on the days when the rooster is ill, the sun still shows up.

That's the test in one sentence: take away the suspect and see whether the effect stays. Without it, a pattern is only a pattern.`,
        compare(
          'Looking=The head pays attention to the city whenever a country is named. Suspicious.',
          'Testing=Without the head, the country is still right 9 times out of 10. It was the rooster.',
        ),
      ),
    ],
    [
      page(
        'One result is a hint',
        `Suppose removing the head ruins the answer for *Paris*. Before you announce that you've found the geography head, try *Tokyo*, *Lima* and *Oslo*. Then try something unrelated, such as grammar. If that breaks too, you've found a part that everything depends on, which is far less interesting.

A real finding is specific. It breaks what you predicted and leaves the rest alone.`,
        bars(
          'Countries|Grammar|Arithmetic',
          [71, 2, 3],
          'How much worse without the head, in %. Example values.',
        ),
      ),
    ],
    [
      'You learn that a part matters by changing it and watching the result, not by looking at it.',
      'A big drop after a removal points to the part that the answer depends on.',
    ],
    sort(
      'You suspect that one head supplies the country’s name. How strong is each piece of evidence?',
      'Shows that it matters|Only a hint',
      'Removing the head ruins the answer>0|Swapping in its output from another prompt changes the country>0|It pays 90% attention to the city>1|Its heat map looks convincing>1',
      'Did somebody change something, or did they only look?',
      'The first two changed the head and saw the answer change. The other two describe what the head does, which may or may not affect the answer.',
    ),
  ),
  teach(
    [
      page(
        'Yesterday’s notes, today’s question',
        `To save time, a service keeps the cache from your last request. Then someone edits a line in the instructions, and the assistant goes on obeying the *old* version. Clear the cache and the problem is gone.

A [[stale cache]] is one of the classic bugs of computing. The notes were right when they were made. They just describe a text that no longer exists.`,
        talk('Editor: New rule: answer in French.|User: What time is it?|Assistant: It is noon.'),
      ),
      page(
        'Only the matching beginning is safe',
        `Each token's notes depend on everything *before* it. So when you change one token, its own notes are out of date, and so are the notes of all tokens after it, even though those words look the same.

What you can keep is the stretch from the start up to the first change. Slide the reuse limit and see where it goes wrong.`,
        tune('Tokens reused', 6, 1, (x) =>
          ribbon(
            'Old: A B C D E F · New: A B X D E F',
            'A|B|X|D|E|F',
            x > 2 ? 'Too many: position 3 has changed' : 'Safe to reuse',
            Array.from({ length: x }, (_, i) => i),
          ),
        ),
      ),
    ],
    [
      page(
        'Order your prompt for reuse',
        `This leads to a tip that saves money. Put what never changes at the *front*, such as the instructions and long documents, and what always changes at the *end*, such as today's date and the user's question.

Put the date in the first line and nothing after it can ever be reused, because every new day changes the beginning.`,
        versus(
          'Easy to reuse: Rules; Documents; Date and question',
          'Never reused: Date; Rules; Documents and question',
        ),
        compare(
          'Date first=*Today is May 3.* Then 2,000 tokens of instructions. Tomorrow nothing can be reused.',
          'Date last=2,000 tokens of instructions, then *Today is May 3.* Tomorrow all 2,000 can be reused.',
          strip('date|rules|rules|rules|question', [0, 1, 2, 3, 4]),
          strip('rules|rules|rules|date|question', [3, 4]),
        ),
      ),
      page(
        'What else belongs on the label',
        `The same text isn't enough. The notes were made by a certain model, with certain weights and a certain adapter. Change any of them and the notes are wrong, even though not one letter of the prompt has changed.

So the label on a saved cache should list everything that went into making it. When a cache returns something odd, the usual cause is a detail that nobody wrote on the label.`,
        labels(
          'grid',
          "Exact token IDs=The text itself, after it has been cut up.|Model version=New weights make new notes.|Adapter=The sticky notes from fine-tuning count too.|Precision=Notes from a rounded model don't fit the full one.",
        ),
      ),
    ],
    [
      page(
        'Slow and right beats fast and wrong',
        `Whenever a cache is involved, you own two ways of getting an answer: from the notes, or from scratch. They should agree. So let a program compare them now and then on real requests.

If they differ, turn the cache off first and investigate second. A slow assistant is annoying. One that follows last week's instructions is a real problem.`,
        dial('Share of requests you double-check, in %', '0|*1|100', (n) =>
          n === 0
            ? 'At {}%, you save everything and never find out when it goes wrong.'
            : n === 1
              ? 'At {}%, the cost hardly shows, and a systematic mistake is caught **within hours**.'
              : 'At {}%, you catch everything and have **no savings left**.',
        ),
      ),
    ],
    [
      'Cached notes are valid only up to the first difference. Everything after it depends on what changed.',
      'Matching words after an edit can’t be reused, because their notes were made in a different context.',
    ],
    place(
      'A 1,000-token prompt is in the cache. The new prompt is identical for the first 600 tokens, differs in one, and then matches again. How many tokens’ notes can be reused?',
      [0, 1000, 600],
      ' tokens',
      'What does each token’s note depend on?',
      'Only the first 600. The 399 tokens after the change look the same, but their notes were made with the old word in view.',
      50,
    ),
  ),
  teach(
    [
      page(
        'The evidence that vanished',
        `A support assistant gives the wrong opening hours. You check the search, and the right notice was there, in second place. So the model must have ignored it?

Not so fast. Between the search and the model, there is a step that fits everything into the window. If the text is too long, something gets cut. Perhaps it was the notice.`,
        machine('Search results', 'Fit to the window', 'What the model sees'),
      ),
      page(
        'Follow one item through',
        `Pick the one thing you need, in this case the notice, and check for it at every stage. It is like tracking a lost parcel. You don't question every driver. You find the last scan that worked.

Step through the stages and find the first one where the notice is missing.`,
        swap('In the library|After search|After packing|In the answer', 0, (i) =>
          ribbon(
            'Is the notice here?',
            ['Guide|Notice|Map|Archive', 'Guide|Notice|Map', 'Guide|Map', 'Guide'][i],
            ['Yes', 'Yes, in second place', 'No', 'No, so the answer is wrong'][i],
            i < 2 ? [1] : [],
          ),
        ),
      ),
    ],
    [
      page(
        'Give the important things a seat',
        `The fix is to decide in advance who gets a reserved seat. Instructions, the user's question and the best two passages are always in. Whatever is left goes to history, starting with the newest messages.

Write that order down in one place in the code. If it's scattered over several functions, somebody will change one of them, and you'll be back here next month.`,
        python(
          `size = {"chat": 700, "question": 100, "page": 300}
order = ["chat", "question", "page"]  # who sits down first?

free = 1000
for part in order:
    if size[part] <= free:
        free -= size[part]
        print(part, "is in")
    else:
        # Whoever comes last may find no seat.
        print("left out:", part)`,
          'Let the old chat go last in line: `order = ["question", "page", "chat"]`.',
          'order = ["chat", "question", "page"] ~> order = ["question", "page", "chat"]',
          'left out: chat',
        ),
      ),
      page(
        'Packing a small suitcase',
        `Fitting text into the window is like packing. You have a fixed size, and everything wants to come. Many programs start at the top and stop when it's full, so whatever comes last stays at home.

That's harmless if the list is sorted by importance. If the chat history goes in first, a talkative user can push out the one passage that holds the answer.`,
        dial(
          'Tokens of chat history',
          '1000|3000|*6000',
          (n) =>
            `In a window with room for 8,000, {} tokens of history and 1,500 of instructions leave **${(6500 - n).toLocaleString('en-US')}** for evidence.${n === 6000 ? ' The notice needs 600.' : ''}`,
        ),
      ),
    ],
    [
      page(
        'Log what matters',
        `You can only trace what was recorded. Save the final prompt, exactly as sent, with every request you may want to investigate. It is the most useful thing to have in the log, and the most often missing.

Then fix the earliest broken stage. Here, that means reserving room for the top passages before adding anything optional. Changing the model would have cost far more and fixed nothing.`,
        budget(
          'Rules|Top passages|Question|Older chat',
          [6, 12, 4, 10],
          32,
          'Reserve the important parts first, then fill up',
        ),
      ),
    ],
    [
      'Finding a passage and showing it to the model are different steps. Only the final prompt tells you what it saw.',
      'The first stage where the evidence is missing is the one to repair.',
    ],
  ),
  teach(
    [
      page(
        'Surer, not righter',
        `The model keeps giving a wrong answer, and somebody suggests lowering the temperature to "make it more accurate". It sounds reasonable. What will it do?

Temperature sharpens whatever preference is already there. If the wrong word is on top, a lower temperature puts it there *more often*. You get the same mistake, now with great consistency.`,
        bars(
          'At temperature 1|At temperature 0.5',
          [73, 98],
          'How often the wrong word is picked',
          '%',
          100,
        ),
      ),
      page(
        'What changes the ranking',
        `To get the right word on top, the *scores* have to change. New evidence in the prompt can do that. So can a clearer question, or more training. Settings that act after the scores can't.

Compare the options and look at which word leads.`,
        swap('As it is|Lower temperature|Higher temperature|Add the source', 0, (i) =>
          probs(
            'Wrong word|Right word',
            [softmax([3, 2]), softmax([3, 2], 0.25), softmax([3, 2], 3), softmax([3, 6])][i],
            ['The wrong word leads', 'It leads by more', 'It leads by less', 'The right word leads'][i],
          ),
        ),
      ),
    ],
    [
      page(
        'Fluent is not the same as sure',
        `A model writes a false sentence with the same smooth grammar as a true one. There's no hesitation in its voice, because it has no voice. We are used to judging people by how certain they sound, and that habit works against us here.

So judge the answer by its support and not its tone. Where does it come from? Can you check it? If it matters, do.`,
        talk(
          'Model: The bridge was opened in 1874.|You: Which source says so?|Model: I don’t have one for that date.',
        ),
        tiles(
          "A smooth, certain sentence=It tells you that the model writes well. Nothing more.|A link to a page=A good sign, once you've opened it and read it.|The same answer five times=It is stable. It may be a stable mistake.",
        ),
      ),
      page(
        "Three knobs that don't fix facts",
        `When an answer is wrong, there are three popular reactions: lower the temperature, tighten top-p, ask again. All three work on the *picking*. None of them gives the model anything it didn't know.

If the right word is far down the list, no way of picking will bring it to the top. You have to change the list.`,
        versus(
          'Changes the picking: Temperature; Top-p; Another try',
          'Changes the list: Better evidence; A clearer question; More training',
        ),
      ),
    ],
    [
      page(
        'What to do with a wrong answer',
        `Before you change anything, find out which kind of wrong it is. Ask the same question ten times. If you get ten different answers, the model is guessing. If you get the same wrong answer ten times, it has learned something false or misread something in the prompt.

The first calls for evidence. The second calls for a look at the prompt, and then for evidence that speaks directly against the mistake.`,
        compare(
          "Ten different answers=It doesn't know. Give it a source.",
          'One wrong answer, ten times=It "knows" something false. Find out where that comes from.',
          bars('1912|1908|1921|1915', [3, 3, 2, 2], 'Ten tries'),
          bars('1912|1908', [10, 0], 'Ten tries'),
        ),
      ),
    ],
    [
      'Each fix acts at a different point, and only one that changes the scores can change which word leads.',
      'Sharpening or flattening keeps the order. Evidence can reverse it.',
    ],
    match(
      'A model prefers a wrong answer. Match each change with what it does.',
      'Lower the temperature=The same mistake, more often|Raise the temperature=The right answer now and then, by luck|Add the missing source=A real reason to prefer the right answer|Tell it to sound confident=A new tone and nothing else',
      'Does the change give the model any new information?',
      'Only the source tells the model something it didn’t have. The others change how it picks or how it sounds.',
    ),
  ),
  teach(
    [
      page(
        'One wrong answer, many suspects',
        `An assistant with access to your documents gives a wrong answer. The fault could be in the search, the packing, the tokens, the model, the settings, or even in the check that marked it wrong.

Trying fixes at random might work, eventually. A detective would do better, and asks which single experiment rules out the most suspects.`,
        steps('Search|Packing|Tokens and template|Model|Settings|The check itself'),
      ),
      page(
        'Cut the problem in half',
        `Put the correct passage straight into the prompt, by hand, and ask again. This one test splits the case in two. If the answer is now right, the fault lies *before* the model, in searching or packing. If it is still wrong, the fault lies in the model or after it.

Then split the remaining half again. A long chain can be searched in very few steps this way.`,
        versus(
          'Right with the passage: Check search and packing',
          'Still wrong: Check template, model, settings, marking',
        ),
      ),
    ],
    [
      page(
        'Change one thing',
        `Under pressure, people change the prompt, the model and the search settings all at once. If it gets better, they don't know why. If it gets worse, they don't know that either.

One change, one measurement, one note about what happened. It feels slow, and it is the fastest way there is. The note matters as well, since you'll meet this bug again in three months.`,
        loop('Guess the cause|Change one thing|Measure|Write it down'),
        dial(
          'Stations in the chain',
          '4|8|*16|64',
          (n) =>
            `With {} stations, checking one by one takes up to **${n}** tests. Cutting the chain in half each time takes **${Math.log2(n)}**.`,
        ),
      ),
      page(
        'Write down what you expect',
        `Before you run an experiment, say out loud what you think will happen. *If the search is to blame, pasting the passage by hand will fix it.* Then run it.

It sounds like a formality, and it protects you from a very human habit. Whatever the result is, we're good at explaining afterward why it makes sense. A prediction on paper doesn't let you.`,
        story(
          "Guess=The search misses the page.|Predict=Then pasting the page by hand will give the right answer.|Test=Paste it and ask again. The answer is still wrong.|Learn=So the search wasn't the problem, or not the only one. Move on down the chain.",
        ),
      ),
    ],
    [
      page(
        'You can see the whole machine now',
        `You began with a tally of words that follow *rain*. Since then you've cut text into tokens, given them places, built attention from dot products, trained a model, put it to work and caught it making mistakes.

There is no magic left in it, and it's no less remarkable for that. Next time a model surprises you, for better or worse, you'll have a good idea of where to look.`,
        stack(
          'Check|Choose a token|Scores|Many rounds of attention|Vectors with places|Tokens|Your text',
        ),
      ),
    ],
    [
      'Each kind of failure belongs to a stage, and the symptoms tell you where to look first.',
      'The answer is the end of a chain, from finding evidence to checking it, and any link can fail.',
    ],
    sort(
      'Four systems gave bad results. Where did each one go wrong?',
      'Search|Packing|Model|Checking',
      'The right page was never found>0|The page was found, then cut to save space>1|The page was in the prompt, and the answer ignores it>2|“NYC” was marked wrong for “New York City”>3',
      'Follow the page from the library to the final score.',
      'Four failures that all look like “a wrong answer” from the outside. Each needs a different repair, so finding the stage comes first.',
    ),
  ),
]
