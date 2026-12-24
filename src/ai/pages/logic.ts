import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  versus,
  branch,
  cheat,
  thread,
  wire,
  lanes,
  links,
  strip,
  map,
  code,
  table,
  lines,
  compare,
  story,
  steps,
  ruler,
  gate,
} from '../../read/model.ts'

export default {
  1105: lesson(
    [
      page(
        'The key must be in the car',
        `“It's in my jacket or in the car. It isn't in my jacket.” So it's in the car. You don't have to go and look. The two sentences together say more than each of them alone, and a machine can work that out as well.

That a sentence *has to* be true if others are is called [[entailment]]. It isn't a guess, and it isn't “probably”. If the first two are right, there's no way for the third one to be wrong.`,
        steps('Jacket or car|Not the jacket|So: the car'),
      ),
      page(
        'All worlds that are left',
        `How does a computer check that? By listing every possible world, and crossing out those that contradict what it knows. Whatever holds in *all* the worlds that are left must be true. Follow it for the key.`,
        walk(
          'Four worlds=Jacket yes or no, car yes or no. That makes four combinations.|“Jacket or car”=The world where it’s in neither one is out. Three are left.|“Not the jacket”=Both worlds with the jacket are out. One is left.|Look at what’s left=In the last world, the key’s in the car. So that’s certain.',
        ),
      ),
    ],
    [
      page(
        'Yes, no, and can’t tell',
        `Ask about something, and there are three possible answers. If it's true in all remaining worlds, it's yes. If it's true in none, it's no. And if it's true in some of them, then you simply don't know yet.

People like to skip the third answer. “I haven't heard anything, so it must be fine” isn't a conclusion. A machine that reasons cleanly says: I can't tell from this.`,
        table(
          'Question, In the worlds left, So/Is it in the car?, true in all, yes/Is it in the jacket?, true in none, no/Is the car locked?, true in some, can’t tell',
        ),
      ),
      page(
        'What does “if” really mean?',
        `“If it rains, the street gets wet.” In logic, that only rules out *one* world: rain with a dry street. Everything else is allowed. Go through the cases.`,
        choose('It rains.|The street is wet.|The street is dry.', [
          '“{}” So **the street is wet**. That’s how you’d usually use the sentence.',
          '“{}” That tells you **nothing for sure**. Maybe somebody washed a car.',
          '“{}” So **it isn’t raining**. Reading it backward works, but only with a *not*.',
        ]),
      ),
    ],
    [
      page(
        'Certain, but only as good as the start',
        `Logic never adds anything new. It only brings out what was already in the sentences. That's its strength: whatever comes out is as reliable as what you put in. And it's its weakness, for if one sentence at the start is wrong, everything built on it is worthless.

So a system like this needs two things: facts that are right, and rules that really hold without exception. In the next lessons, you'll see how far you can get with that, and where it ends.`,
        cheat(
          'Drawing conclusions',
          'True in all worlds: Yes, it follows|True in none: No, it’s ruled out|True in some: Can’t tell yet|No world left: The sentences contradict each other',
        ),
      ),
    ],
  ),
  1106: lesson(
    [
      page(
        'One rule wakes the next',
        `Dominoes don't know the pattern they're part of. Each one only knows: if the one before me falls, I fall, too. Rules can work the same way.

“If the pedals turn and the wheel stands still, the chain is off.” Now there's a new fact, and it wakes up the next rule: “If the chain is off and worn, you need a new one.” This is called [[forward chaining]]. You start with what you know and keep going until nothing new comes up.`,
        steps('Pedals turn, wheel stands still|Chain is off|Chain is worn|New chain|To the shop'),
      ),
      page(
        'What a system like this is made of',
        `In the eighties, thousands of these systems were built, and they were called [[expert systems|expert system]]. They have three parts, and the clever thing is that they're separate.`,
        parts(
          'row',
          'Facts=What’s known about this one case. “The patient has a fever.” They change all the time.|Rules=What always holds. “Fever and a stiff neck: call a doctor.” An expert writes them.|Engine=Applies the rules to the facts. It knows nothing about medicine or bicycles and works for both.',
        ),
      ),
    ],
    [
      page(
        'Ten thousand rules for one computer',
        `The most successful one was called XCON. The computer maker DEC used it to check orders: do the cables fit, is the power supply strong enough, is a board missing? It started with about 750 rules and had more than 10,000 in 1988. It's said to have saved the company around 25 million dollars a year.

And then? Every new product needed new rules, and hardly anybody could say anymore what would happen if you changed one of them.`,
        lines('Rules:750 2500 4200 6200 10129', 'Over the years, up to 1988', ''),
      ),
      page(
        'What comes in, and what comes out?',
        `The same three rules, but different facts to start with. Watch what's triggered. The rules are: feathers mean it's a bird. A bird that swims is a penguin. Milk means it's a mammal.`,
        choose('feathers|feathers and swims|milk and swims', [
          'Known: {}. It wakes up one rule: **it’s a bird**. More can’t be said.',
          'Known: {}. First: it’s a bird. Then: **it’s a penguin**. Two rules, one after the other.',
          'Known: {}. **It’s a mammal.** Swimming alone doesn’t help, because the rule for penguins needs a bird.',
        ]),
      ),
    ],
    [
      page(
        'It’s still everywhere',
        `The name “expert system” went out of fashion, but the idea didn't. Your bank blocks a card if somebody pays in two countries within an hour. A smart home closes the blinds when the sun's shining and nobody's at home. A tax program works out what you're entitled to.

Whenever a rule is *known* and somebody has to be able to look it up, writing it down beats learning it from examples.`,
        versus(
          'Write rules: Tax law; Safety limits; Prices and discounts; Somebody has to explain it',
          'Learn from examples: Recognize faces; Understand speech; Nobody can say how they do it',
        ),
      ),
    ],
  ),
  1107: lesson(
    [
      page(
        'The doctor asks back',
        `You come to the doctor with a headache. They don't ask you for everything you know about yourself. They have a suspicion and ask only for what could confirm it: “Does it hurt when you bend forward?”

A program can do that too. It starts with a *question* and looks for a rule that answers it. If the rule needs something it doesn't know yet, that becomes the next question. This is [[backward chaining]].`,
        branch(
          'A tiger?{needs~A hunter?{needs~A mammal?{ask~Does it give milk?};needs~Does it eat meat?};needs~Does it have stripes?}',
        ),
      ),
      page(
        'From the goal down to the facts',
        `Follow one run. The question is whether you'll get help with the rent. The program only asks three things, although there'd be ten it could ask.`,
        walk(
          'Question=Do you get support? There’s a rule: income fits, and you pay rent.|First part=Does the income fit? There’s a rule for that as well: you work, and your income is low.|Ask=Do you work? Yes. Is your income low? Yes. So it fits.|Second part=Do you pay rent? There’s no rule for that, so ask. Yes.|Answer=You get support. Nobody asked about your shoe size.',
        ),
      ),
    ],
    [
      page(
        'Forward or backward?',
        `Both ways use the same rules and get to the same conclusions. They only differ in where they start, and that decides how much is done for nothing.

Going forward, everything that can be concluded is concluded, whether it matters or not. Going backward, only what helps with this one question is looked at. A fire alarm has to work forward. A visit to the doctor works backward.`,
        versus(
          'Forward: New data comes in all the time; You want to know everything; Alarm, monitoring, prices',
          'Backward: There’s one question; Asking is expensive; Diagnosis, forms, advice',
        ),
      ),
      page(
        'How many questions are left?',
        `A form asks 40 questions, and most of them don't apply to you. Say a clear “no” in one of them settles a whole group of others. See what that's worth.`,
        dial('Questions a single “no” makes unnecessary', [0, 8, 3], (n) => {
          const k = Math.round(40 / (1 + n * 0.75))
          return `If each clear answer rules out {} more, you’re only asked about **${k}** of the 40 questions.${n === 0 ? ' That’s the paper form.' : ''}`
        }),
      ),
    ],
    [
      page(
        'Why do you want to know?',
        `Systems like this have a nice side effect. At every moment, they can say why they're asking: “I'm asking about your rent because support depends on it.” And at the end, they can say how they got to the answer, rule by rule.

Many modern methods can't do that. A neural network gives you an answer and no reason. If somebody has a *right* to a reason, for instance with a benefit or a loan, that's a real problem.`,
        thread(
          'model: Do you pay rent?|user: Why do you ask?|model: Support needs an income that fits, and a rent. The first is settled.|user: Yes, I do.|model: Then you get support, by rule 3.',
        ),
      ),
    ],
  ),
  1108: lesson(
    [
      page(
        'Let’s assume you’re right',
        `There's an old trick for winning arguments. You say: “All right, suppose you're right.” Then you calmly go on thinking, until something comes out that can't be. So the assumption was wrong.

Detectives do this too: “Suppose the gardener did it. Then he was at the train station at nine. But there he is in the photo from the party, at nine.” This is [[proof by contradiction]], and for computers, it's the most practical way of all to prove something.`,
        story(
          'Assume the opposite=“The key is NOT in the car.”|Keep going=Then it has to be in the jacket.|That can’t be=But we know that it isn’t there.|So=The assumption was wrong. It’s in the car.',
        ),
      ),
      page(
        'Two sentences cancel out',
        `The computer needs only a single rule for this, called [[resolution]]. If one sentence says “A or B” and another one “not A or C”, then the A drops out: “B or C” must hold. Follow it to the end.`,
        walk(
          'What we know=“Jacket or car” and “not jacket”.|Assume=“Not car”, the opposite of what we want to prove.|First step=“Jacket or car” and “not jacket”: the jacket drops out, “car” is left.|Second step=“Car” and “not car”: both drop out, and nothing is left.|The empty sentence=That’s the contradiction. So “car” is proven.',
        ),
      ),
    ],
    [
      page(
        'A search for a world',
        `You can also turn the question around. Instead of a proof, look for a world in which all sentences hold. If there's one, they fit together. If there's none, you've got your contradiction.

This question is known as [[satisfiability]], or SAT for short, and it's one of the most famous ones in computer science. In the worst case, nobody knows a quick way. In practice, today's programs handle millions of sentences, because real problems have a lot of structure.`,
        gate('AND', '11', 'Sentence 1|Sentence 2', 'Fits'),
      ),
      page(
        'What’s it good for?',
        `Hardly anybody deals with keys in jackets for a living. But many questions can be written as “is there a world in which…”. Look at what companies use it for.`,
        choose('two chip designs|a list of software packages|a train crossing', [
          'For {}: is there an input where they give *different* results? If not, they’re **the same**, proven.',
          'For {}: is there a choice of versions where nothing clashes? That’s what happens when you **install something**.',
          'For {}: is there a moment when the gate’s open and a train is coming? If not, it’s **safe**.',
        ]),
      ),
    ],
    [
      page(
        'Testing and proving',
        `A test says: in these 10,000 cases, it worked. A proof says: there's no case where it doesn't. For an app that sorts vacation photos, a test is plenty. For the control system of an airplane, you'd like to have the proof.

It's only as good as the sentences, though. If you forget to write down that trains can also come from the *left*, the proof is flawless, and the crossing is still dangerous.`,
        compare(
          'Tested=10,000 cases tried, all of them fine. The next one is unknown.',
          'Proven=No case can go wrong, as long as the sentences describe the real world.',
        ),
      ),
    ],
  ),
  1109: lesson(
    [
      page(
        'A sentence for everybody',
        `So far, each sentence was about one particular thing. “Ana is a student, so Ana pays less.” Then Ben comes along, and you'd need a new one. With 30,000 students, that gets tedious.

What's missing is a word for *anyone*. In [[first-order logic]], you write: for each x, if x is a student, x pays less. One sentence for everybody, including those who aren't even born yet.`,
        versus(
          'Without: Ana is a student, so Ana pays less; Ben is a student, so Ben pays less; and 29,998 more',
          'With x: For each x: if x is a student, x pays less',
        ),
      ),
      page(
        'Everyone and someone',
        `There are two such words, and mixing them up causes a surprising amount of trouble. Swap them and see what's left of the meaning.`,
        flip(
          'For each, there’s some=Everybody has somebody they like. Each person can have somebody else.',
          'There’s some for each=There’s one person whom everybody likes. That’s a much bigger claim.',
          links('Ana|Ben|Cy', 'Dee|Eli|Fay', '0>0|1>2|2>1', 'Who', [0]),
          links('Ana|Ben|Cy', 'Dee|Eli|Fay', '0>1|1>1|2>1', 'Who', [0, 1, 2]),
        ),
      ),
    ],
    [
      page(
        'Things, properties, relations',
        `With this, you can describe quite a lot of the world. There are *things*, like Ana or the bridge. They have *properties*: Ana is a student. And they have *relations*: Ana is older than Ben.

If this reminds you of a database, that's no accident. A table is a list of facts, and a query is a question with an x in it: “Which x are students and live in Austin?”`,
        table(
          'Fact, Kind/student(Ana), property/older(Ana → Ben), relation/lives(Ana → Austin), relation/lives(Ben → Austin), relation',
        ),
      ),
      page(
        'What does x stand for?',
        `To apply a rule, the program has to find out what x is in this case. It puts the rule next to the facts and looks for something that fits. That's called [[unification]].`,
        walk(
          'Rule=If x is a parent of y and y is a parent of z, x is a grandparent of z.|Facts=parent(Ana, Ben) and parent(Ben, Cy).|First match=parent(x, y) fits parent(Ana, Ben), with x = Ana and y = Ben.|Second match=Now y is taken: we need parent(Ben, z). That fits, with z = Cy.|Result=grandparent(Ana, Cy).',
        ),
      ),
    ],
    [
      page(
        'How far does it go?',
        `You can say almost anything with it, and that has its price. If you allow everything, there's no program that can answer every question in the end. This was proven in 1936, and it's not a matter of faster computers.

So the systems people use do a bit less on purpose. Databases, rules without loops, tidy categories. You can say less with them, but you always get an answer.`,
        ruler('1:single sentences|3:rules|5:database|8:everything with x|10:no guarantee', ''),
      ),
    ],
  ),
  1110: lesson(
    [
      page(
        'Knowledge has threads',
        `Ask someone about Paris. “Capital of France, on the Seine, the Eiffel Tower, that time it rained the whole weekend.” It doesn't come like an entry in a dictionary. One thing leads to the next.

You can write knowledge down just like that: things as dots, relations as arrows between them. This is a [[knowledge graph]]. When a search engine shows you a box next to the results with birthday, height and spouse, that's where it comes from.`,
        wire(
          'Eiffel Tower:0:0|Paris:1:0|France:2:0|Seine:1:1|Europe:2:1',
          '0>1 stands in|1>2 capital of|1>3 lies on|2>4 part of',
          [1],
        ),
      ),
      page(
        'Facts in three words',
        `Each arrow is a tiny sentence with three parts: who, what, whom. That's all you need, and it's why facts from very different sources can be joined together. Take one apart.`,
        parts(
          'row',
          'Paris=The thing it’s about. It needs an unmistakable name, since there’s also a Paris in Texas.|is the capital of=The relation. It should mean the same everywhere.|France=The other thing. Next time, it can be the first one: “France is part of Europe.”',
        ),
      ),
    ],
    [
      page(
        'What nobody wrote down',
        `The Eiffel Tower stands in Paris, and Paris is in France. Is the Eiffel Tower in France? It isn't written down anywhere, but you can follow the arrows. One rule is enough: what's in something that's in something else is in there as well.

So a few facts turn into many more. With a hundred towns, ten states and one country, you save yourself hundreds of entries, and there's nothing that could contradict itself.`,
        map('Tower:1:2|Paris:4:4|France:7:6|Europe:9.3:8.6', 'Tower>Paris|Paris>France|France>Europe'),
      ),
      page(
        'Properties are handed down',
        `Most things are a kind of something. If you know that a robin is a bird, you already know a lot about it that nobody has to write down for robins.`,
        walk(
          'Robin=Is a bird. Sings. Has a red breast.|Bird=Is an animal. Has feathers, lays eggs, can fly.|Animal=Breathes. Eats.|A question=Does a robin breathe? There’s nothing about it at “robin”. So go up: bird, animal. Yes!|Saved=For 10,000 kinds of birds, “breathes” is written down only once.',
        ),
      ),
    ],
    [
      page(
        'Where the mess comes in',
        `It looks so tidy on the drawing. In reality, one source writes “USA” and another one “United States”. Someone's birthday is missing. Two people have the same name. And some facts have an expiration date, like “is president of”.

Most of the work isn't in the reasoning, then. It's in finding out what's the same thing and what isn't. Even so, it's worth it: a graph can say *where* it knows something from. A language model often can't.`,
        cheat(
          'Before you build a web of facts',
          'Names: What’s the unmistakable name of each thing?|Relations: Few, and clearly defined|Source: Where does each fact come from?|Time: Since when, and until when?|Missing: Not written down doesn’t mean false',
        ),
      ),
    ],
  ),
  1111: lesson(
    [
      page(
        'Tweety can fly, right?',
        `Tweety is a bird. Can Tweety fly? Of course, you say. Then you find out that Tweety is a penguin, and you take it back without blinking.

For strict logic, that's a disaster. There, a conclusion holds forever, no matter what else you find out. People don't think like that. They work with what's *normal*, and change their minds if they find out more. This is a [[default]]: it holds as long as nothing speaks against it.`,
        story(
          'Tweety is a bird=So Tweety can fly.|Tweety is a penguin=Oh. So Tweety can’t.|Tweety is in a plane=Well, in a way.',
        ),
      ),
      page(
        'The closer one wins',
        `How does a program decide when two rules contradict each other? A simple principle goes a long way: the more specific rule beats the more general one. Look at who decides.`,
        choose('a robin|a penguin|a penguin with a jetpack', [
          'For {}: only the rule for birds applies. **It flies.**',
          'For {}: birds fly, penguins don’t. The penguin rule is more specific. **It doesn’t fly.**',
          'For {}: now there’s a rule that’s even more specific. **It flies**, and probably too fast.',
        ]),
      ),
    ],
    [
      page(
        'Everyday life is full of exceptions',
        `“The store is open on weekdays.” Except on holidays. “Shipping is free above $50.” Except for furniture, and except to Alaska, unless you're a member.

If you write that as a list of rules, the order suddenly matters, and at some point nobody can see through it. It's better to say for each rule what it's an exception *to*. Then the order doesn't matter, and you can still read it in a year.`,
        code(
          'free shipping above $50\n    except furniture: $79\n        except members: free\n    except Alaska: $25',
          [1, 2],
          'Exceptions belong to a rule, like branches to a tree',
        ),
      ),
      page(
        'Not written down means no?',
        `The timetable doesn't list a train at 3:12. So there's no train at 3:12. You conclude that from something that's *not* there. Is that allowed? It depends on the list.`,
        flip(
          'The list is complete=Timetable, guest list, menu. What isn’t there doesn’t exist.',
          'The list has gaps=Allergies in a patient’s file. “Nothing written down” only means that nobody asked.',
          strip('3:02|3:12|3:22', [1], 'listed|not listed: no train|listed'),
          strip('nuts: no|cats: yes|penicillin: ?', [2], 'asked|asked|never asked'),
        ),
      ),
    ],
    [
      page(
        'The million little things',
        `If you push a table, the lamp on it moves along. If you tear up a dollar bill, you don't have two dollars. Nobody has ever told you that, and it's not in any book, because it goes without saying.

For decades, people have tried to write this [[common sense]] down, rule by rule. There are always more exceptions. It's one of the reasons why, in the end, people let machines learn from examples and text instead.`,
        cheat(
          'Rules with exceptions',
          'Default: Holds until something speaks against it|Conflict: The more specific rule beats the more general one|Exceptions: Each one is attached to its own rule|Gaps: Only a complete list lets you conclude from what’s missing',
        ),
      ),
    ],
  ),
  1112: lesson(
    [
      page(
        'A reason for each decision',
        `A city wants to help people pay their rent. There are 40 rules, 60,000 applications a year, and a law that says: whoever is refused has a right to a reason. They ask you whether AI can do that.

The first idea in the room is usually to train a network on old decisions. That's the moment to raise your hand. The rules are *known*. They're in the law. There's nothing to learn here, only something to apply, cleanly.`,
        wire(
          'Form:0:0|Facts:1:0|Rules:2:0|Decision:1:1|Case worker:0:1|Law:2:1',
          '0>1 Answers|1<>2 Apply|2>3 With reasons|3>4 Unclear ones|5>2 Written by experts',
          [2, 3],
        ),
      ),
      page(
        'Four parts and a person',
        `Build it so that everyone can change what they understand. The lawyer looks after the rules, the programmer after the engine, and neither has to ask the other each time.`,
        parts(
          'stack',
          'Questions=Only what’s needed for this case. Going backward from “Do you get support?” saves half the form.|Rules=In plain sentences, each with its paragraph in the law and a date from which it applies.|Reasons=The chain of rules that led to the result. It goes into the letter as it is.|A person=Decides whenever something’s unclear, contradictory or especially hard.',
        ),
      ),
    ],
    [
      page(
        'The law changes in July',
        `From July 1, the income limit is higher. Somebody who applied in June is still treated by the old one. So you can't simply overwrite the number.

Each rule gets a “valid from” and a “valid until”, and the engine picks the one that fits the date of the application. It sounds like a detail. But without it, nobody can explain a decision from last year anymore.`,
        lanes(
          'June|July',
          '0 Limit $2,400|0>1 New law|1 Limit $2,700|0 June cases: old limit|1 July cases: new limit',
        ),
      ),
      page(
        'What gets checked before it goes live',
        `The rules have been written down. Are they right, though? Take 500 old cases with known decisions, let the system decide them again, and compare.`,
        walk(
          'Run them=The system decides on all 500 old cases.|488 match=Good. Have a look at a few of them anyway.|12 differ=Go through each one with a case worker.|7 were our mistake=A rule was too strict. Fix it, and run all 500 again.|5 were old mistakes=People had gotten it wrong back then. That happens, and somebody has to decide what to do about it.',
        ),
      ),
    ],
    [
      page(
        'The short version',
        `“The rules are known and there's a right to an explanation, so I'd take a rule system and not a learned one. It asks backward from the goal, gives a reason for each decision, and passes unclear cases to a person. Rules have dates, and I test them against old cases before each change.”

If somebody asks what a neural network could still do here: read scanned letters and suggest which form fits. It just shouldn't decide.`,
        cheat(
          'Who gets the benefit?',
          'Rules or learning? Known rules, right to a reason: rules|Questions: Backward from the goal|Changes: Every rule has dates|Test: 500 old cases before each change|Person: Decides whenever it’s unclear',
        ),
      ),
    ],
  ),
}
