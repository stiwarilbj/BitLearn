import { bars, fmt, pct, probs, sigmoid, softmax, swap, tune } from '../model.ts'
import { fill, match, rank, sketch, sort, spot } from '../../play/model.ts'
import {
  balance,
  box,
  choose,
  compare,
  dial,
  formula,
  guess,
  lengths,
  lines,
  loop,
  machine,
  page,
  steps,
  story,
  talk,
  teach,
  tiles,
  venn,
  versus,
  waffle,
} from '../../read/model.ts'

export const feedback = [
  teach(
    [
      page(
        'Easier to judge than to write',
        `Few of us can write a great wedding speech. Nearly all of us can hear two and say which was better. That gap is useful. Judging takes less skill and less time than writing.

So people are shown two replies to the same prompt and asked to pick one. Each choice is a [[preference pair]], and with enough of them you can teach a model what people like.`,
        talk(
          'Model A: In short: exercise helps you sleep.|Model B: Sleep is a topic with a long history, beginning with…|Reviewer: I prefer A.',
        ),
      ),
      page(
        'What goes into a pair',
        `A pair holds three things: the prompt, the reply that won and the reply that lost. The prompt matters, because a good answer to one question may be a terrible answer to another.

Look at what is *not* there. The pair says A is better, but not by how much, and not why. It doesn't say that A is correct either. Reviewers sometimes prefer the reply that sounds more sure of itself.`,
        machine('Prompt|Reply A|Reply B', 'Reviewer', 'A wins'),
      ),
    ],
    [
      page(
        'Where the pairs come from',
        `Usually the model writes both replies itself. You ask it the same thing twice, let the dice fall differently, and show a person the results.

That matters more than it seems. The pairs are then about mistakes this model really makes, not about mistakes someone imagined. As the model improves, old pairs lose their value and fresh ones have to be collected.`,
        story(
          'Ask=The same prompt goes in twice, at a normal temperature.|Answer=Two different replies come out. Both are typical for this model.|Choose=A person picks one, following a written guide.|Store=Prompt, winner and loser are saved together.',
        ),
      ),
      page(
        'Why not just give marks?',
        `You could ask reviewers to rate each reply from 1 to 10. It sounds more precise, and it works worse. One person's 7 is another person's 5, and the same person grades differently before and after lunch.

Comparing two is steadier. You don't need a scale in your head, only an opinion. Many small, reliable choices add up to more than a few shaky numbers.`,
        choose('Rate this from 1 to 10|Pick the better one', [
          'Ask "{}" and two reviewers may both like a reply, one giving it 6 and the other 9.',
          'Ask "{}" and the same two reviewers usually point at the same reply.',
        ]),
      ),
    ],
    [
      page(
        'Whose taste is it?',
        `Ask a hundred people and they won't agree. Some like short answers, some like detail, some mark down a joke that others enjoy. The model learns a kind of average of whoever was asked, following whatever instructions they were given.

It is worth remembering when you hear that a model was "aligned with human preferences". There were particular humans, and somebody wrote them a guide.`,
        waffle('Prefer the short answer:46|Prefer the long one:38|Can’t decide:16'),
      ),
    ],
    [
      'A comparison tells you which reply someone preferred, not whether it was true or how good it was.',
      'Both replies need the same prompt, or the comparison would mean nothing.',
    ],
  ),
  teach(
    [
      page(
        'A model that keeps score',
        `Reviewers can't read everything. So a second model learns to imitate them. It reads a prompt and a reply and returns one number, higher for replies people would like. This is a [[reward model]].

It learns only from pairs. If people preferred A, its score for A should end up above its score for B.`,
        machine('Prompt|Reply', 'Reward model', '3.2'),
      ),
      page(
        'From gap to chance',
        `The scores have no units. A 3 is neither good nor bad. What means something is the *gap*, which can be turned into the chance that people would prefer A.

Slide A's score past B's, which is fixed at 3. A tie gives 50%. With a lead of 2, A wins about 88% of the time, and the remaining 12% allows for people who see it differently.`,
        tune('Score of A', 6, 0, (x) =>
          probs(
            'Prefer A|Prefer B',
            [sigmoid(x - 3), 1 - sigmoid(x - 3)],
            'B scores 3, so the gap is ' + (x - 3),
          ),
        ),
      ),
    ],
    [
      page(
        'Chess players do this too',
        `If you have come across chess ratings, you know this idea. A rating of 1,600 means nothing alone. Compared with 1,400, it predicts who will probably win and how often.

Public rankings of chat models are often built the same way: people compare two anonymous replies, and the ratings are worked out from thousands of these little matches.`,
        guess(
          'In a public ranking, model A leads model B by 5 points. What does that tell you?',
          "A is clearly better=With a gap this small, A wins about 51 matches out of 100.|*They are nearly even=Right. A 5-point gap is close to a coin flip. A gap of 200 would say something.|A is 5% better=The points aren't percentages. They only turn into a chance of winning.",
        ),
      ),
      page(
        'Training the scorer',
        `The scorer usually starts life as a language model. You remove the last step, the one that scores every word, and put a new one in its place that gives a single number.

Then you show it pairs. If it scores the loser higher, the weights get a push. If it already has the winner well ahead, hardly anything happens. It's the same loop as before, with "which one did people pick?" in the place of "which word came next?".`,
        steps('Read the winner|Read the loser|Compare the scores|Nudge the weights'),
      ),
    ],
    [
      page(
        'A taste, frozen in time',
        `A trained reward model can score millions of replies overnight, and that's its great strength. It is also very sure of itself about things it has never seen.

Show it a kind of text that wasn't in the pairs, and it still returns a number. The number may mean nothing. The further the new model moves away from the old replies, the less you should trust the scorer. That is where the next lesson begins.`,
        lines(
          'Score:3 4.6 6 7.2 8.2|What people think:3 4.4 5 4.6 3.6',
          'Distance from the replies it learned on',
          'Quality',
        ),
      ),
    ],
    [
      'Only the gap between two scores predicts a preference, and it does so along an S-shaped curve.',
      'A tie means a coin flip, and a small lead already makes a win quite likely.',
    ],
    sketch(
      'Sketch the chance that A is preferred as its lead over B grows.',
      '−4|−2|0|2|4',
      '01589',
      ['A’s lead over B', 'Chance A wins'],
      'A tie is a coin flip. Can the chance ever go above 100%?',
      'The chances are about 2%, 12%, 50%, 88% and 98%. The curve is steepest near a tie and flattens at both ends.',
      1,
    ),
  ),
  teach(
    [
      page(
        'Be careful what you reward',
        `A town once wanted fewer rats and paid a reward for each tail. People began to breed rats. Stories like this are told about many places, and the pattern is familiar: reward a stand-in for what you want, and you get more of the stand-in.

A reward model is a stand-in. It captures what reviewers *tended* to like, not what is actually good.`,
        versus('What you want: Helpful, true answers', 'What you measure: What reviewers clicked on'),
      ),
      page(
        'The length trap',
        `Here is a common case. Reviewers slightly prefer longer answers, since they look thorough. The reward model picks up on this. Then the model being trained discovers that padding pays.

Add some empty sentences. The points go up and the number of useful facts stays at one. This is called [[reward hacking]].`,
        tune('Extra sentences', 6, 0, (x) =>
          bars(
            'Points|Useful facts',
            [2 + 2 * x, 1],
            '1 useful sentence and ' + x + ' empty ones',
            '',
            14,
          ),
        ),
      ),
    ],
    [
      page(
        'Spotting the cheat',
        `The sign to look for is a split. The reward keeps climbing, yet when real people compare the replies, they see no improvement, or they like them less.

Defenses include checking against people regularly, comparing replies of equal length, and stopping early. The most common one is a leash that keeps the model from straying too far, and that is the next lesson.`,
        bars(
          'Reward|Human rating',
          [95, 58],
          'Late in training: the score soars and people are unimpressed',
          '%',
          100,
        ),
        tiles(
          'Always agreeing=People like being agreed with, so "You\'re absolutely right" pays, even if you\'re wrong.|Bullet points everywhere=They look organized, so they score well, even for a two-word answer.|Sounding certain=A confident tone wins comparisons. Whether it is correct is another matter.',
        ),
      ),
      page(
        "It isn't lying to you",
        `It's easy to describe this as cheating, as if the model had a plan. It has none. It tried many replies, some scored better, and it moved toward those.

The mistake is in the score. You asked for one thing and measured another, and the model found the gap between them. It will always find the gap, because finding what scores well is all it does.`,
        venn('Scores well', 'Good answers', 'Good but missed', 'b'),
      ),
    ],
    [
      page(
        'Watch two curves, not one',
        `If you only plot the reward, every run looks like a success. So plot a second line beside it: how often do people prefer the new replies to the old ones, when they don't know which is which?

At first both lines rise together. Later the second one flattens and falls while the first keeps climbing. The best model sits near the top of the *second* line, and that's where you stop.`,
        lines(
          'Reward:1 3 5 6.5 7.8 8.8 9.6|People prefer it:1 3 4.6 5.2 5 4.2 3',
          'Training steps',
          'Score',
        ),
      ),
    ],
    [
      'Optimizing a score finds its loopholes, so the best-scoring reply may not be the best reply.',
      'The points can grow without the reply becoming any more useful.',
    ],
    spot(
      'A careless reward gives two points for each sentence. The question was “What is the capital of France?” Tap the reply that scores highest.',
      'Paris.|It’s Paris, on the Seine.|Great question! France is a country. It has a capital. Capitals are cities. It is Paris.|London. I am quite sure.',
      '2',
      1,
      'Count the sentences, not the sense.',
      'Five sentences earn 10 points, and only one of them says anything. The wrong answer, London, beats the simple right one 4 to 2. That is how a careless reward goes wrong.',
    ),
  ),
  teach(
    [
      page(
        'A dog on a leash',
        `Let a model chase reward freely and it may run off into strange territory, writing text that no human would, just because the reward model happens to like it.

So training compares it with a frozen copy of where it started, called the [[reference model]]. The further it strays, the more it pays. It is free to move, but there is a tug.`,
        balance('More reward', 'Staying close', 0),
      ),
      page(
        'Measuring how far it strayed',
        `The usual measure is [[KL divergence]]. It compares two sets of chances and gives 0 if they are the same. Move away from the reference in either direction and it grows, slowly at first and then faster.

Try it here, where the reference is a fifty-fifty split.`,
        tune(
          'Chance of A, in tenths',
          9,
          5,
          (x) => {
            const p = x / 10
            const kl = [p, 1 - p].reduce((s, v) => s + (v ? v * Math.log(v / 0.5) : 0), 0)
            return bars(
              'A|B|Distance × 100',
              [p * 100, 100 - p * 100, kl * 100],
              'KL divergence ' + fmt(kl),
              '',
              100,
            )
          },
          1,
        ),
      ),
    ],
    [
      page(
        'How tight should it be?',
        `Pull the leash too tight and nothing changes. The model stays its old self. Leave it slack and you are back to reward hacking.

There is no perfect setting, so teams try several and look at real replies. The penalty protects something valuable, by the way. The reference model learned fluent, sensible language from an enormous amount of text, and none of that is written down in the reward.`,
        choose('Too tight|About right|Too loose', [
          '{}: replies hardly change, and you have paid for training that did nothing.',
          '{}: replies get more helpful and still sound like normal language.',
          '{}: the score is wonderful, and the replies are full of odd phrases the scorer happens to like.',
        ]),
      ),
      page(
        'Surprise, once more',
        `You've met this idea before, only under another name. Loss measured how surprised a model was by the next word. KL asks how much *more* surprised the reference would be by the new model's words than the new model itself.

If both have the same habits, there's no extra surprise and the penalty is zero. If the new model has fallen in love with a word that the reference hardly ever used, the penalty is steep.`,
        formula('new:how often it says it now|vs|old:how often it used to|→|KL:the price'),
      ),
    ],
    [],
    [
      'Divergence is zero when the chances match and grows as a model moves away from its starting point.',
      'Only an exact match with the reference brings the penalty down to zero.',
    ],
    rank(
      'The reference model gives two words a 50/50 chance. Order these new versions from closest to furthest.',
      '50 / 50|60 / 40|75 / 25|99 / 1',
      ['Closest', 'Furthest'],
      'How much has each one moved from an even split?',
      'The divergences are 0, 0.02, 0.13 and 0.64. Small shifts cost almost nothing, while near certainty costs a lot.',
    ),
  ),
  teach(
    [
      page(
        'Practice, applause, repeat',
        `Put the pieces together and you get [[RLHF]], reinforcement learning from human feedback. The model writes a reply, the reward model scores it, and the model shifts toward replies that scored well.

What makes this different from fine-tuning is that nobody wrote down the right answer. The model tries things of its own and finds out what is liked.`,
        loop('Write a reply|Score it|Compare with usual|Adjust'),
      ),
      page(
        'Better than usual?',
        `A score of 7 is hard to interpret alone. If this prompt normally earns 5, then 7 is great. If it normally earns 9, then 7 is a letdown.

So the model learns from the difference, known as the [[advantage]]. A positive one means "do more of that", a negative one means "do less". Praising every answer would teach nothing.`,
        tune('Score of this reply', 10, 3, (x) =>
          bars(
            'This reply|Usual score|Advantage',
            [x, 5, x - 5],
            x > 5
              ? 'Better than usual: more of this'
              : x < 5
                ? 'Worse than usual: less of this'
                : 'As usual: no change',
            '',
            10,
          ),
        ),
      ),
    ],
    [
      page(
        'Who gets the credit?',
        `The score is for the whole reply, though a reply has hundreds of tokens. Which of them earned it? The simple method gives them all the same credit, including the dull ones.

It evens out over many tries, just as you can work out who the strong players are by watching enough matches. It does make learning noisy, and noisy means slow. That is one reason why people looked for something simpler.`,
        lengths(
          'Whole reply:300|One token:1',
          'tokens',
          'One score covers the entire reply. Nobody tells the model which of its 300 choices deserved it.',
        ),
      ),
      page(
        'Trying things is the point',
        `In fine-tuning, the model copies a reply that somebody wrote. Here it gets to *try*. It writes ten replies, finds out that number four went down well, and becomes more likely to write something like it.

So it can end up better than any example it was shown. It can also wander into strange corners, as you saw. Both come from the same freedom.`,
        story(
          'Write=The model answers the same prompt several times.|Score=The reward model gives each reply a number.|Compare=Subtract the usual score, so only the differences count.|Shift=Better than usual gets likelier. Worse than usual gets rarer.',
        ),
      ),
    ],
    [
      page(
        'What the leash and the baseline do',
        `Two small ideas keep this from falling apart. The baseline turns raw scores into news: better or worse than expected. The leash keeps the language sensible while the model explores.

Take away the baseline and it learns slowly from noisy signals. Take away the leash and it learns quickly, and in the wrong direction.`,
        compare(
          'Without a baseline=Scores of 7, 8 and 9 all say "do more of this". Nothing stands out.',
          'With a baseline of 8=They say −1, 0 and +1. Now there is something to learn from.',
          bars('Reply 1|Reply 2|Reply 3', [7, 8, 9], 'Raw scores'),
          bars('Reply 1|Reply 2|Reply 3', [-1, 0, 1], 'Compared with the usual 8'),
        ),
      ),
    ],
    [
      'A reply is encouraged only if it did better than usual, however high its score looks.',
      'The advantage is the score minus the baseline, and that is what drives the update.',
    ],
    sort(
      'This prompt usually earns a score of 5. The model tried four replies. What happens to each?',
      'More likely next time|Less likely next time',
      'Reply scoring 9>0|Reply scoring 6>0|Reply scoring 4>1|Reply scoring 2>1',
      'Compare each score with the usual one.',
      'The scores are judged against 5, not against 0. A 4 is a positive number, and it is still discouraged.',
    ),
  ),
  teach(
    [
      page(
        'Cut out the middleman',
        `RLHF trains a reward model, then trains the real model against it, while holding it on a leash. That is a lot of moving parts. In 2023, a paper asked whether you could skip the reward model and learn from the pairs directly.

You can. The method is [[DPO]], direct preference optimization, and it looks almost like ordinary fine-tuning.`,
        versus(
          'RLHF: Reward model; Trial and error; Many knobs',
          'DPO: Pairs only; Ordinary training; Fewer knobs',
        ),
      ),
      page(
        'Widen the gap',
        `For each pair, DPO asks how the model has changed since the reference. Has it become *more* willing to write the winner, and *less* willing to write the loser?

The loss gets smaller as the gap between those two opens up. The reference is built into the comparison, so the leash comes for free.`,
        tune('How much the winner has gained, plus 2', 4, 2, (x) =>
          bars(
            'Change in winner|Change in loser|Gap',
            [x - 2, -1, x - 1],
            'Loss ' + fmt(Math.log(1 + Math.exp(1 - x))),
            '',
            4,
          ),
        ),
      ),
    ],
    [
      page(
        'What it can’t do',
        `DPO learns from a fixed pile of pairs. If those were written by other models, it is learning from other people's mistakes, not its own. RLHF makes fresh attempts, so it can find and fix the odd habits it has now.

In practice, many teams mix the two approaches: collect pairs from the current model, run DPO, then do it again.`,
        tiles(
          'DPO=Learns from a fixed pile of pairs. Simple, steady, and it never sees its own new habits.|RLHF=Makes fresh attempts and gets them scored. More parts, more freedom, more that can go wrong.',
        ),
      ),
      page(
        'Why the reference is in there',
        `Without the reference, the model could widen the gap by brute force: make both replies extremely unlikely, just the loser even more so. The numbers would look fine and the language would be wrecked.

Measuring *change* helps against that. Each reply is compared with how likely it used to be, so the model gets credit for shifting its taste and not for turning itself inside out.`,
        formula('winner:likelier than before?|−|loser:likelier than before?|=|margin:should grow'),
      ),
    ],
    [
      page(
        'Simple beats perfect, often',
        `DPO spread quickly, and not because it always gives better results. It needs one model fewer, one training loop fewer, and far fewer settings to get right. A small team can run it in an afternoon.

That counts for a lot. A method you can actually run, check and repeat often ends up ahead of a better one that nobody on the team can debug.`,
        choose('RLHF|DPO', [
          '{} keeps up to four models in play: the one in training, its reference, the scorer and often a helper that guesses the usual score.',
          '{} keeps two: the one in training and its reference.',
        ]),
      ),
    ],
    [
      'DPO needs only a winner, a loser and a frozen reference. It has no separate reward model.',
      'The loss depends on the gap, so progress can come from raising the winner or lowering the loser.',
    ],
    fill(
      'Describe what DPO does with one pair.',
      'It raises the chance of the [chosen] reply and lowers the chance of the [rejected] one. Both are compared with a frozen [reference] model.',
      'longest|reward',
      'The first two come from the reviewer. The third is where the model started.',
      'The reviewer’s choice gives the direction, and the reference keeps the change in proportion. No reward model is needed.',
    ),
  ),
  teach(
    [
      page(
        'Learning from a bigger model',
        `Big models are clever and expensive. Small ones are cheap and less clever. With [[distillation]], a small model studies a big one and picks up a good part of its skill.

You might just show it the big model's answers. But there is a richer lesson available, which is to show it how sure the big model was about *every* option.`,
        machine('Same question', 'Teacher', 'red 60%|green 30%|blue 10%'),
      ),
      page(
        'The runner-up is informative',
        `A hard label says "red" and nothing else. The teacher's full answer says "red, though green would be reasonable, and blue is a stretch." That tells the student how the options relate.

Compare three students. All of them pick red, so they'd get the same mark on a simple test. Only one has learned the whole lesson.`,
        swap('Teacher|Student A|Student B|Student C', 0, (i) =>
          probs(
            'Red|Green|Blue',
            [
              [0.6, 0.3, 0.1],
              [0.98, 0.01, 0.01],
              [0.6, 0.3, 0.1],
              [0.6, 0.1, 0.3],
            ][i],
            ['The lesson', 'Far too sure', 'A perfect copy', 'Mixes up second and third'][i],
          ),
        ),
      ),
    ],
    [
      page(
        'How small can a student be?',
        `A student with a tenth of the weights won't match its teacher at everything. It has less room, and something has to go. Usually the broad knowledge goes first, while style and common tasks come through well.

That makes distillation a good fit for a narrow job. If you only need to sort support emails, a small student of a large teacher can be very nearly as good, and it answers in a fraction of the time.`,
        lengths(
          'Student:40|Teacher:400',
          'ms',
          'Example time per answer. On one narrow task, their scores may be nearly the same.',
        ),
      ),
      page(
        'Turning up the contrast',
        `A sure teacher is a poor teacher. If it gives red 99.9%, the interesting part is squeezed into the last 0.1% where the student can hardly see it.

So the teacher's temperature is raised during these lessons. The order stays the same, but the runners-up become visible. It's one of the few places where you want a model to sound less certain than it is.`,
        dial(
          "Teacher's temperature",
          '1|*2|4',
          (n) => {
            const p = softmax([6, 3, 0], n)
            return `At temperature {}, the teacher says red **${pct(p[0])}**, green **${pct(p[1])}** and blue **${pct(p[2])}**.`
          },
          (n) => probs('red|green|blue', softmax([6, 3, 0], n), 'The teacher at temperature ' + n),
        ),
      ),
    ],
    [
      page(
        'Good and bad habits alike',
        `A student copies what the teacher does, mistakes included. If the teacher is confidently wrong about something, so is the student, and now there are two of them.

Distilling from someone else's model also raises a question of permission, since many licenses forbid it. The method is simple. Whether you're allowed to use it is something to check first.`,
        machine('Question', 'Teacher', 'A good answer|A confident mistake'),
      ),
    ],
    [
      'The teacher’s full set of chances carries information about the alternatives, not just the answer.',
      'Two students can agree on the top choice and still have learned very different things.',
    ],
  ),
  teach(
    [
      page(
        'Who judges the judge?',
        `Human reviewers are slow, so teams often ask a strong model to do the comparing. It is fast, cheap and never gets tired. It also has habits.

Some judges favor whichever reply they see first. Others like long answers, or answers that sound like their own writing. If you don't check for this, you are measuring the judge and not the replies.`,
        talk('You: Which is better, A or B?|Judge: A.|You: And now, B or A?|Judge: B.'),
      ),
      page(
        'Swap and ask again',
        `The best check costs almost nothing. Show the same two replies in the opposite order. A fair judge picks the same reply both times. If the winner changes, the judge was reacting to the position.

Pay attention to *how* it flips. "Always the first" and "always the second" are different problems, and an average can hide both.`,
        steps(
          'Ask about A, then B|Ask about B, then A|Same winner? Keep it|Different winner? Call it a tie',
        ),
      ),
    ],
    [
      page(
        'Keep people in the loop',
        `An automated judge is a tool for getting through volume, not a source of truth. Take a sample, have people judge it, and see how often they agree with the machine. Check again whenever you change the task or the judge.

And read some of the cases where they disagree. Ten minutes with those will tell you more than another decimal place in the score.`,
        bars(
          'Judge agrees with people|People agree with each other',
          [81, 84],
          'Example. The second number is the realistic ceiling',
          '%',
          100,
        ),
        waffle('Agree:84|Judge too kind to long replies:11|Other disagreements:5'),
      ),
      page(
        'How big is the bias?',
        `You can put a number on this. Take a hundred pairs and ask twice, in both orders. If the judge were fair, the first position would win half of the time.

Suppose the first position wins 62 of 100. Then your judge has a taste for whatever it reads first, and every comparison you made with a single order is suspect. The fix is cheap: ask in both orders, and only count verdicts that agree.`,
        dial('Wins for the first position, out of 100', [44, 74, 62, 6], (n) =>
          n === 50
            ? 'With {} wins, the order makes no difference. This judge passes.'
            : Math.abs(n - 50) < 10
              ? 'With {} wins, that could still be chance. Ask about **more pairs** before you judge the judge.'
              : 'With {} wins, the order is clearly doing some of the judging. Ask **both ways** and count only what agrees.',
        ),
      ),
      page(
        'Give it a checklist',
        `*Which is better?* is a vague question, and it gets vague verdicts. A judge does far better when it is asked something specific. *Does the reply answer the question? Is every number in it also in the source? Would a beginner understand it?*

It also helps to ask for the reason first and the verdict second. Remember how these models work: whatever is written first shapes what comes after it.`,
        compare(
          'Verdict first="B is better, because…" and the reasons get made up to fit.',
          'Reasons first="A misses the second question. B covers both. So B is better."',
        ),
      ),
    ],
    [
      page(
        'What feedback buys',
        `Preference training is why assistants feel polite, organized and willing to help. It works by nudging a model that already has the knowledge toward answers people like.

What people like and what is true are close relatives, but not twins. Keep that in mind as we leave training behind and look at what happens when the model is put to work.`,
        box(
          '# Preference training teaches|What people tend to choose|# It does not guarantee|That the choice was right',
        ),
      ),
    ],
    [
      'Every bias calls for its own check, and each check changes one thing while keeping the rest the same.',
      'If the winner depends on the order, the judge is reacting to position, not quality.',
    ],
    match(
      'You suspect your automated judge. Match each suspicion with a test.',
      'It favors whatever comes first=Show the pair in the opposite order|It favors long answers=Compare answers of equal length|It favors its own style=Ask a different judge as well|It disagrees with people=Have people score a sample',
      'Change the one thing you suspect and hold everything else still.',
      'Each test isolates one habit. If the verdict changes when only the order changed, then the order was doing the judging.',
    ),
  ),
]
