import { samplePages } from '../sims/samplePages.ts'
import { nlpLessons } from './course.ts'
import * as tools from './experiments.ts'
export const terms: Record<string, string> = {
  'byte offset': 'The number of bytes before a position in an encoded string.',
  normalization: 'Mapping equivalent text sequences to a consistent representation.',
  tokenization: 'Dividing text into the units a model will process.',
  'sentence boundary': 'A position where one sentence ends and the next can begin.',
  morpheme: 'A small unit that contributes meaning or grammatical information.',
  'pair merge': 'Replacing frequent adjacent symbols with one reusable symbol.',
  stride: 'The number of positions between successive window starts.',
  corpus: 'A collection of texts used for analysis or learning.',
  'n-gram': 'A contiguous sequence of n symbols such as characters or words.',
  bigram: 'A pair of consecutive tokens used here for a one-word history.',
  smoothing: 'Moving some probability mass toward outcomes with little or no evidence.',
  interpolation: 'A weighted mixture of predictions whose weights sum to one.',
  surprisal: 'The negative logarithm of the probability assigned to an observed outcome.',
  perplexity: 'The exponential of mean negative log probability in the matching base.',
  'bag of words': 'A representation that keeps token counts while ignoring their order.',
  'document frequency': 'The number of distinct documents containing a term.',
  'likelihood ratio': 'How much more probable an observation is under one hypothesis than another.',
  prior: 'The class probability assigned before observing the current message.',
  sigmoid: 'A smooth curve that maps a real score into the interval from zero to one.',
  'negation scope': 'The part of a statement whose meaning a negative expression changes.',
  'active learning': 'Selecting examples for annotation using information from the current model.',
  morphology: 'The internal structure of words and their grammatical forms.',
  'part of speech': 'The grammatical role class assigned to a token in context.',
  emission: 'The probability of observing a symbol given the current hidden state.',
  viterbi: 'A dynamic program for finding a highest scoring hidden state sequence.',
  bio: 'A labeling scheme for the beginning, inside and outside of named spans.',
  'partition function': 'The sum of unnormalized weights over all allowed sequences.',
  'exact match': 'Agreement on the start, end and label of an extracted entity.',
  constituent: 'A group of words that functions as a unit in a larger structure.',
  dependency: 'A directed relation from a governing word to a dependent word.',
  projective: 'A tree in which each head and its descendants occupy a continuous interval.',
  attachment: 'The choice of which word or phrase a modifier belongs to.',
  cky: 'A chart parsing algorithm that builds larger spans from smaller adjacent ones using binary rules.',
  production: 'A grammar rule that expands a category into smaller parts.',
  'packed forest': 'A shared representation of parse alternatives that reuses subtrees.',
  'context window': 'Positions around a chosen token used as evidence about its meaning.',
  pmi: 'Pointwise mutual information compares observed co-occurrence with what independence predicts.',
  'cosine similarity': 'The dot product of two vectors divided by the product of their lengths.',
  polysemy: 'The use of a word with multiple related senses.',
  coreference: 'Two or more expressions referring to the same entity.',
  'semantic role': 'The relationship a participant has to an event such as actor or affected object.',
  entailment: 'A relationship where the premise makes a proposed conclusion necessarily true.',
  embedding: 'A learned vector used to represent a discrete item.',
  padding: 'Extra positions used to make variable length examples fit the same tensor.',
  'recurrent state': 'A vector carried from one sequence position into the next.',
  gradient: 'The sensitivity of a loss to a small change in a parameter or state.',
  'attention logit': 'A compatibility score before normalization across available keys.',
  'causal mask': 'A rule blocking attention to positions later than the current query.',
  bidirectional: 'Using context on both sides of a position to build its representation.',
  alignment: 'A correspondence between positions in a source text and its translation.',
  'greedy decoding': 'Selecting the most probable next token at every step.',
  'beam search': 'Decoding that keeps a limited set of promising partial sequences at each step.',
  'length penalty': 'A length-dependent adjustment used when comparing generated sequences.',
  temperature: 'A positive divisor on logits that controls how concentrated sampling becomes.',
  'nucleus sampling':
    'Sampling after keeping the shortest ranked prefix reaching a target probability mass.',
  clipping: 'Limiting a candidate phrase count to the largest matching count in a reference.',
  'jaccard similarity': 'The size of an intersection divided by the size of a union.',
  'extractive qa': 'Answering a question by selecting a contiguous section of supplied text.',
  abstention: 'A deliberate decision to withhold an answer when evidence is insufficient.',
  redundancy: 'Information in a candidate that the current selection already conveys.',
  grounding: 'Tying statements in an answer to evidence in an available source.',
  'dialogue state': 'The structured record of facts and preferences carried across turns.',
  'expected cost': 'An average loss weighted by the probability of each outcome.',
  kappa: 'An agreement score adjusted for the matches expected from annotator label frequencies.',
  leakage: 'Evaluation benefiting from information that should have been unavailable during training.',
  f1: 'The harmonic mean of precision and recall for a chosen class.',
  'macro average': 'The unweighted mean of a metric computed independently for each class.',
  calibration: 'Agreement between predicted probabilities and observed frequencies.',
  drift: 'A change over time in the inputs, labels or their relationship.',
  backlog: 'Requests that have arrived but have not yet been handled.',
}
const notes =
  `The gaps between lines measure extra storage. A single extra accent moves the boundary by two bytes.|Encode the prefix|Round trip a span|In Tokens, paste a name with accents and compare the offsets before and after normalization.
Increasing the number of pairs changes the intercept twice as fast as adding plain characters changes the total.|Normalize consistently|Retain an offset map|In Tokens, paste a name with accents and compare the offsets before and after normalization.
Watch the last word cap the selection even as the requested width grows past the remaining message.|Use half-open spans|Keep punctuation visible|In Tokens, paste a name with accents and compare the offsets before and after normalization.
Each additional exception removes one proposal until the protected list covers every available dot in the message.|Count unique positions|Inspect ambiguous endings|In Tokens, paste a name with accents and compare the offsets before and after normalization.
Every extra split example needs two positions while each plain example needs one. Trace combinations with equal totals.|Separate types from lengths|Inspect irregular forms|In Tokens, paste a name with accents and compare the offsets before and after normalization.
The horizontal portion marks a candidate with a fixed count. Past the tie the competing pair wins.|Recount after merging|Handle overlapping pairs|In Tokens, paste a name with accents and compare the offsets before and after normalization.
Once width reaches stride each extra position extends only the final edge because the earlier edges overlap.|Track complete spans|Account for repeated work|In Tokens, paste a name with accents and compare the offsets before and after normalization.
New codes lift both counts together while repeated notices increase only the denominator and dilute the vocabulary.|Count types once|Match sample lengths|In Counts, rewrite a training line and inspect the next-word distribution.
The count falls by one for each increase in order and stays at zero beyond the available letters.|Keep complete slices|Test very short inputs|In Counts, rewrite a training line and inspect the next-word distribution.
A fixed number of competing endings has less leverage as the count for the preferred continuation grows.|Condition on the prefix|Respect sentence breaks|In Counts, rewrite a training line and inspect the next-word distribution.
Larger vocabularies spread added evidence across more outcomes. The curves approach different uniform limits as prior strength grows.|Renormalize all counts|Include an unknown symbol|In Counts, rewrite a training line and inspect the next-word distribution.
All curves begin at the same shorter prediction. More local evidence changes which direction the blend moves.|Use complementary weights|Tune on held-out text|In Counts, rewrite a training line and inspect the next-word distribution.
Repeated mistakes multiply the bit cost. Each curve has its steepest change near the least likely observed events.|Add costs in log space|Name the log base|In Counts, rewrite a training line and inspect the next-word distribution.
Spreading the same cost over more positions lowers perplexity. One additional bit per token doubles the effective choice count.|Average before exponentiating|Match prediction units|In Counts, rewrite a training line and inspect the next-word distribution.
More mentions of update move the score down uniformly because every occurrence carries the same negative coefficient.|Multiply counts by weights|Test reversed messages|In Routing, edit a training example and inspect which words move the decision.
Broadly distributed terms get a smaller multiplier. Each doubling of mentions adds the same amount at fixed rarity.|Count distinct documents|Mask incidental codes|In Routing, edit a training example and inspect which words move the decision.
Adding sales examples containing the word reduces its evidential value for returns, even when returns counts stay fixed.|Multiply odds by evidence|Check correlated clues|In Routing, edit a training example and inspect which words move the decision.
Stronger evidence helps most away from the extremes. Near certainty there is little probability left to gain.|Adjust prior odds|Verify class distributions|In Routing, edit a training example and inspect which words move the decision.
A larger penalty shifts the midpoint rightward. One more supporting point matters most near the decision boundary.|Inspect the margin|Validate confidence|In Routing, edit a training example and inspect which words move the decision.
Longer gaps move the jump to a later position. The small vertical shift comes from the chosen penalty.|Track the cue and target|Respect clause breaks|In Routing, edit a training example and inspect which words move the decision.
The plateau lasts until the similar tickets run out. Raising the duplicate count delays the first gain in coverage.|Balance doubt and diversity|Audit confident errors|In Routing, edit a training example and inspect which words move the decision.
An extra ending costs one shared entry and creates a possible word for every root in the inventory.|Compare product with sum|Budget for exceptions|In Tags, change the evidence for book and follow the winning path through the sentence.
The ratio approaches one slowly as verb observations accumulate. A single extra noun matters most in sparse contexts.|Condition on neighbors|Track unseen words|In Tags, change the evidence for book and follow the winning path through the sentence.
The slope reflects the chance of emitting book. A very rare emission limits even a strong transition.|Multiply along a path|Sum alternative paths|In Tags, change the evidence for book and follow the winning path through the sentence.
A flat section means the second route dominates. The rising part begins when the first route overtakes it.|Maximize per destination|Save backpointers|In Tags, change the evidence for book and follow the winning path through the sentence.
Only transitions from outside into an inside tag are penalized in this simplified checker. Consecutive inside tags share a start.|Validate each transition|Check entity type|In Tags, change the evidence for book and follow the winning path through the sentence.
Curves differ only in where they cross half probability because both kinds of evidence enter the same total.|Normalize over paths|Distinguish sum and max|In Tags, change the evidence for book and follow the winning path through the sentence.
Starting too early clips the right boundary of a short span. Longer predictions can cover everything and still lose precision.|Intersect then divide by union|Check the label too|In Tags, change the evidence for book and follow the winning path through the sentence.
Removing short stretches prunes many candidates at once because short phrases can start in more places than long ones.|Count valid starts|Reuse chart cells|In Parsing, move the phrase with the camera between the two possible heads.
The bottom of each V marks a forbidden self-link. Mirrored endpoints have equal cost and opposite direction.|Distinguish distance from direction|Reject self-links|In Parsing, move the phrase with the camera between the two possible heads.
A crossing appears only between strict boundaries. At a shared endpoint the indicator immediately returns to zero.|Sort both pairs|Exclude shared endpoints|In Parsing, move the phrase with the camera between the two possible heads.
When noun evidence grows, the same verb score receives a smaller share. Look for equal scores on the diagonal.|Normalize competing parses|Collect disambiguating context|In Parsing, move the phrase with the camera between the two possible heads.
Every extra word adds one possible cut. Larger grammars multiply that cost even when most rules fail.|Build short spans first|Store successful cuts|In Parsing, move the phrase with the camera between the two possible heads.
An improvement to a repeated rule affects two factors at once. Changing the root affects only one factor.|Multiply each rule use|Normalize per parent|In Parsing, move the phrase with the camera between the two possible heads.
Increasing either child count adds a block of combinations equal to the other count. The alternate split stays constant.|Multiply children and add splits|Distinguish trees from meanings|In Parsing, move the phrase with the camera between the two possible heads.
Windows near the middle fill quickly from both sides. Edge positions collect only one new neighbor at a time.|Exclude the center|Stop at boundaries|In Meaning, rewrite the neighboring words around bank and inspect the two sense scores.
The zero crossing follows the expected count. Each doubling of observed pairs adds exactly one bit of association.|Compare against chance|Report support|In Meaning, rewrite the neighboring words around bank and inspect the two sense scores.
The first water clues rotate a money-heavy vector sharply. Later clues bring the cosine ever closer to one.|Normalize lengths|Handle empty context|In Meaning, rewrite the neighboring words around bank and inspect the two sense scores.
Every new credit clue shifts the midpoint one position. A long passage can still be perfectly balanced between meanings.|Score each occurrence|Inspect repeated clues|In Meaning, rewrite the neighboring words around bank and inspect the two sense scores.
Longer separation shifts all margins down in parallel. The zero crossing shows exactly when the selected candidate changes.|Compare candidates jointly|Allow unresolved links|In Meaning, rewrite the neighboring words around bank and inspect the two sense scores.
Each point gained by the forward assignment is lost by the opposite assignment so the margin changes twice as fast.|Score the whole assignment|Test passive phrasing|In Meaning, rewrite the neighboring words around bank and inspect the two sense scores.
Adding either type of evidence reduces the neutral share. Different interpretations can produce the same amount of uncertainty here.|Separate conflict from absence|Inspect all three shares|In Meaning, rewrite the neighboring words around bank and inspect the two sense scores.
Wider vectors make every new vocabulary entry more expensive. Sequence length changes lookups but leaves the table size fixed.|Multiply rows by width|Reserve special IDs|In Attention, select a query, adjust the temperature and hide future words.
Zero features add nothing to the numerator but enlarge the divisor. Short messages lose the largest fraction of their signal.|Mask the denominator|Compare batch shapes|In Attention, select a query, adjust the temperature and hide future words.
A small change in retention compounds across many positions. Compare the right edge where the paths separate most strongly.|Follow one coordinate|Isolate incoming evidence|In Attention, select a query, adjust the temperature and hide future words.
The curves switch from decay to growth around unit gain. Longer paths magnify the difference on either side.|Multiply local derivatives|Track gradient norms|In Attention, select a query, adjust the temperature and hide future words.
Increasing key width lowers the slope when the dot product is held fixed. The scaled score still preserves sign.|Scale by key width’s square root|Inspect score spread|In Attention, select a query, adjust the temperature and hide future words.
Longer key lists lower the visible fraction at a fixed early query. Every row saturates when all keys become available.|Mask before softmax|Check empty rows|In Attention, select a query, adjust the temperature and hide future words.
Each later clue shifts the whole line because averaging gives equal influence to earlier and later features regardless of confidence.|Identify available context|Measure revision latency|In Attention, select a query, adjust the temperature and hide future words.
A longer translation adds a full row for each extra token. The width of that row comes from the source.|Compare every source and target|Allow missing links|In Decoding, compare the surviving branches with one and two beam slots.
Better continuations move the break-even point left. The first token alone cannot reveal which completed path will score higher.|Multiply conditional probabilities|Compare complete paths|In Decoding, compare the surviving branches with one and two beam slots.
Every extra live hypothesis pays for all available next tokens. Larger vocabularies make each additional beam slot more expensive.|Expand before pruning|Track completed paths|In Decoding, compare the surviving branches with one and two beam slots.
Changing the exponent can turn a rising cost into a falling one even though the raw cost always increases.|Compare finished sequences|Audit repetition and omissions|In Decoding, compare the surviving branches with one and two beam slots.
Higher heat stretches the transition away from one half. Equal logits stay equally probable at every positive temperature.|Divide logits before sampling|Keep temperature positive|In Decoding, compare the surviving branches with one and two beam slots.
The staircase jumps whenever the previous set falls short of the requested mass. Smaller vocabularies have wider plateaus.|Accumulate ranked mass|Renormalize retained tokens|In Decoding, compare the surviving branches with one and two beam slots.
More reference occurrences extend the flat region. After the cap, extra candidates enlarge the denominator without earning additional credit.|Clip counts before division|Check brevity separately|In Decoding, compare the surviving branches with one and two beam slots.
Additional vocabulary lowers every score at fixed overlap. Longer descriptions can be penalized even when they include the correct answer.|Use sets for overlap|Check evidence coverage|In Answers, change the question and passage, then inspect exactly which sentence supplies the answer.
The chosen end moves in jumps. A wider window changes the answer only when it exposes a stronger score.|Constrain endpoints jointly|Keep an abstention option|In Answers, change the question and passage, then inspect exactly which sentence supplies the answer.
Increasing the empty score moves the whole line downward. Some rows contain no answer strong enough to clear review.|Compare against no answer|Count false refusals|In Answers, change the question and passage, then inspect exactly which sentence supplies the answer.
Larger duplicate scores reduce the gain uniformly. Two extra relevance points can compensate for three more points of overlap.|Rescore after selection|Read for coherence|In Answers, change the question and passage, then inspect exactly which sentence supplies the answer.
The fraction can climb without removing any original errors. Watch the unsupported count alongside the score as an answer grows.|Verify atomic claims|Flag high-cost errors|In Answers, change the question and passage, then inspect exactly which sentence supplies the answer.
The jump occurs when the replay includes the correcting turn. More unrelated turns keep the updated value unchanged.|Update confirmed slots|Keep source turns|In Answers, change the question and passage, then inspect exactly which sentence supplies the answer.
Costlier mistakes make the line steeper. For cheap errors even a high estimated probability may leave little benefit from asking.|Compare actions in common units|Model unanswered questions|In Answers, change the question and passage, then inspect exactly which sentence supplies the answer.
For a fixed observed percentage below one hundred, a larger expected share leaves a smaller fraction of meaningful improvement.|Compute marginals separately|Review rare labels|In Audit, shift the decision threshold and compare the errors in each queue.
The chance that every copy misses training falls geometrically. Small clusters can create large overlap even under moderate train shares.|Split by independent group|Audit near duplicates|In Audit, shift the decision threshold and compare the errors in each queue.
Each recovered urgent request increases the numerator twice as fast as the denominator. More false alarms reduce every row’s score.|Count both error types|Report the confusion matrix|In Audit, shift the decision threshold and compare the errors in each queue.
Each ten-point class gain adds five to the macro score. Both labels have identical influence despite unequal example counts.|Average class scores directly|Publish class support|In Audit, shift the decision threshold and compare the errors in each queue.
The minimum follows the observed frequency. Equal distances either side correspond to opposite kinds of confidence errors.|Group similar predictions|Inspect signed gaps|In Audit, shift the decision threshold and compare the errors in each queue.
Each increase in traffic from the new source replaces old requests. The difference in their error rates sets the slope.|Separate mix from quality|Compare fixed traffic weights|In Audit, shift the decision threshold and compare the errors in each queue.
Every extra reviewer shifts the overload point by three requests per hour. A flat zero hides how little spare capacity remains.|Compare arrivals with service|Monitor delay by language|In Audit, shift the decision threshold and compare the errors in each queue.`
    .split('\n')
    .map((s) => s.split('|'))
const introductions =
  `The screen needs the next word. Count the bytes before it and compare with the number of letters.
Build an accent from two pieces. Replacing it with a single precomposed letter changes the count without changing the visible word.
Slice a real message by token position. Inspect what punctuation contributes to the selected words.
Protect the title and decimal dots first so the splitter proposes fewer false sentence endings.
Reuse the same root across two forms and measure the extra input positions a shared vocabulary costs.
Count adjacent pairs in two tiny word families to decide which merge would shorten training text most.
Use a set of positions to spot repeated work and gaps that a raw window count would hide.
Turn a word list into a set to see which words stay unique across repeated notices.
Slide a slice over connection. The last valid start leaves exactly enough letters for a full window.
Build a sample of next-word observations. Count only continuations that follow the same prefix.
Give an unseen ending a chance while keeping the entire probability distribution normalized.
Combine evidence from a short history with a sparse longer one using complementary weights.
Convert probability to bits so the cost of a repeated mistake can be added one event at a time.
Turn the same total bit cost into a different effective number of choices by changing the prediction count.
Give each word a vote and rearrange the list to expose what a count-only classifier loses.
Dampen repetitions with a logarithm while separately measuring rarity across ten documents.
Compare smoothed word probabilities to see how a single damaged item shifts the odds between queues.
Update the fraction of return tickets after observing a clue with a known likelihood ratio.
Subtract opposing evidence and convert the resulting signed score into a probability using the sigmoid.
Separate the effect of crossing a negation boundary from the smaller effect of increasing distance.
Simulate a queue full of similar refund tickets and count how many topics an annotation budget actually reaches.
Compare the cost of listing every form with storing two reusable inventories and combining their entries.
Estimate a contextual tag preference from the two observed uses of book after to.
Factor a single path into a hidden state transition and a word emitted at the new state.
Choose the stronger incoming route before attaching the evidence both routes share at their destination.
Slice adjacent tag pairs and count where an entity begins without a legal start marker.
Normalize two complete tag sequences. The difference between their scores controls how much mass each receives.
Intersect the candidate interval with the gold address before computing their combined coverage.
Count possible starts at every span length to estimate the work a chart parser must consider.
Measure separation without regard to direction and inspect which information disappears when the endpoints are sorted.
Use strict endpoint inequalities to distinguish crossed arcs from nested arcs or arcs sharing a word.
Distribute evidence between two competing meanings and see why doubling both weights changes neither preference.
Generate every internal cut and count how many rule checks are needed to fill one chart entry.
Multiply a root probability by both child probabilities to score one complete derivation.
Count every compatible pair at one split before adding the trees from a different split.
Use distance from the center word to select only the neighbors that fit the sentence.
Convert a frequency ratio into bits to make a doubling and a halving symmetrical around zero.
Normalize a two-dimensional context vector before comparing it with the unit vector pointing toward water.
Score two readings from the difference in context clues. Try giving repeated money terms less influence.
Charge for distance and compare against a fixed recent candidate to locate the preference reversal.
Compare both complete assignments of caller and recipient so every participant gets one role here.
Hold the neutral weight steady and normalize all three interpretations to expose competition for probability.
Create a small lookup table. Count how many values it stores regardless of how often a word appears.
Append empty positions to one signal. Correct the denominator to make the mean independent of batch padding.
Update one memory coordinate repeatedly without new input to isolate how much of the initial signal survives.
Propagate a local derivative through a chain and measure how fast the final sensitivity grows or shrinks.
Scale the same raw match by different key widths before comparing it with competing attention scores.
Build a row of Boolean permissions before counting how much of a prefix the query can use.
Fuse two separate readings of one word and see how a future clue can change an earlier representation.
Construct a translation grid in which each target word can inspect every source word before aligning.
Compare the probability of each full phrase with the decoder’s local preference at the first word.
Expand every active prefix by all available choices before measuring the cost of pruning back down.
Compare the raw sequence cost with a length adjustment that gradually changes which translations are preferred.
Convert two competing scores to a sampling probability and watch a colder sampler concentrate its choices.
Use integer ceiling division to keep enough equal-probability tokens even when the requested mass falls between tokens.
Limit the credited count of a repeated word to its reference count before dividing by output length.
Count shared terms once and separate them from the additional terms a passage introduces.
Choose the highest-scoring endpoint only among positions compatible with a proposed beginning and maximum answer length.
Reserve a margin for uncertainty so a marginally better span can still yield a refusal.
Estimate how much new value a candidate sentence contributes after accounting for information already in the summary.
Divide verified claims by all claims to see how an attractive average can conceal unsupported promises.
Replay one correction at the specified turn and inspect the stored value after later unrelated messages.
Compare the price of a clarification with the average loss from an unconfirmed automatic decision.
Discount expected agreement to see how much room the two annotators had for genuine improvement.
Compute the probability of no training copies first. Its complement measures exposure of a held-out message.
Count each correct urgent request in both totals so missed cases and false alarms affect one score.
Weight both classes equally to expose rare-label progress that a traffic-weighted score can hide.
Compare one group’s forecast with its observed success rate and recover the sign of any mismatch.
Reweight the same two group rates to simulate a traffic change without altering the underlying classifier.
Subtract human review capacity from hourly demand and keep any unfinished work for the following hour.`.split(
    '\n',
  )
export const taught = samplePages(nlpLessons, tools, terms, notes, introductions)
