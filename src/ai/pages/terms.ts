export const terms: Record<string, string> = {
  agent:
    'Anything that senses its surroundings and acts on them, from a thermostat to a self-driving car.',
  percept: 'What reaches an agent’s sensors at one moment.',
  'performance measure':
    'The rule that says how well an agent did. It should describe the result you want.',
  environment:
    'Everything around an agent: what it can sense, what it can change, and everyone else in there.',
  reflex: 'A fixed reaction to what’s being sensed right now, without memory or planning.',
  state:
    'A description of the situation at one moment, with everything that matters for what comes next.',
  goal: 'A situation the agent wants to reach. It’s either reached or not.',
  utility: 'A number that says how good a result is, so that different results can be compared.',
  rational: 'Choosing what’s best on average, given what’s known at that moment.',
  'state space':
    'All the situations that can come up in a problem, together with the moves between them.',
  'breadth-first search':
    'Looks at everything one step away, then everything two steps away, and so on. It finds the fewest steps.',
  'depth-first search':
    'Follows one way until it ends, and then goes back to the last fork. It needs very little memory.',
  'iterative deepening': 'Dives with a limit on the depth, and raises the limit after every round.',
  'uniform-cost search':
    'Always continues at the place that’s cheapest to reach so far. Also known as Dijkstra’s algorithm.',
  'explored set': 'The list of states a search has already opened, so that it doesn’t open them again.',
  'bidirectional search':
    'Two searches at the same time, one from the start and one from the goal, until they meet.',
  heuristic:
    'A quick estimate of how far it still is to the goal. It doesn’t have to be exact to be useful.',
  'greedy search':
    'Always continues where the goal looks closest, and doesn’t care how long the way there was.',
  'a*': 'Continues where the way so far plus the guess for the rest is smallest.',
  admissible:
    'A guess that never says more than the real distance. With one like that, A* finds the shortest way.',
  consistent: 'A guess that never drops by more than the length of the road you just took.',
  'relaxed problem':
    'The same problem with some of its rules crossed out. Its solution is a safe guess for the real one.',
  'pattern database':
    'A table with the exact solution of a part of the puzzle, worked out in advance for every position.',
  landmark:
    'A place from which all distances are known beforehand. They give a good guess for any other trip.',
  'weighted a*':
    'A* with a guess that counts more than once. It’s faster, and the way may be a little longer.',
  'beam search': 'Keeps only the best few candidates in each round and forgets the others.',
  'contraction hierarchies':
    'A road map with ready-made shortcuts, sorted by how important each place is.',
  'local search':
    'Starts with any solution and improves it with small changes. It doesn’t remember how it got there.',
  'hill climbing': 'Always takes the best step nearby, and stops when nothing nearby is better.',
  'local optimum':
    'A solution that’s better than all its neighbors, but not necessarily the best of all.',
  'random restart':
    'Starting the search again at a random place, and keeping the best result of all tries.',
  'simulated annealing':
    'Also takes steps for the worse in the beginning, and fewer of them as it cools down.',
  neighborhood: 'All the solutions that can be reached from the current one with a single change.',
  'genetic algorithm':
    'Keeps a crowd of solutions, picks the best, mixes them in pairs and changes a little at random.',
  mutation: 'A small random change. It brings new ideas into the crowd.',
  gradient: 'The direction in which a function goes up fastest, and how steep it is there.',
  'step size':
    'How far you go in the direction of the slope. Too small takes forever, and too big overshoots.',
  minimax:
    'You take the best option, and assume that the other player always takes the one that’s worst for you.',
  'alpha-beta pruning':
    'Skips the parts of a game tree that can’t change the result. The outcome stays exactly the same.',
  'evaluation function': 'A formula that says how good a position looks, without playing it to the end.',
  'horizon effect':
    'A program pushes trouble so far ahead that it can’t see it anymore, and thinks it’s gone.',
  'expected value': 'The average result, if you multiply every outcome by its chance and add them up.',
  'monte carlo tree search':
    'Plays many random games from a position, and tries the promising moves more often than the others.',
  'constraint satisfaction problem':
    'Blanks to fill in, choices for each blank, and rules about what goes together.',
  backtracking:
    'Fills in one blank after another, and takes back the last one when nothing fits anymore.',
  'forward checking': 'After each entry, crosses out what’s no longer possible for the neighbors.',
  'fewest options first':
    'Always fill in the blank with the shortest list of choices next, because that’s where it can fail.',
  'arc consistency':
    'Every choice on a list has at least one that goes with it on each neighbor’s list.',
  'min-conflicts':
    'Starts with everything filled in, and keeps moving something that clashes to where it clashes least.',
  'hard constraints': 'Rules that have to hold. A plan that breaks one is worthless.',
  'soft constraints': 'Wishes with a price. The plan that costs the least wins.',
  'branch and bound': 'Drops a half-finished plan as soon as it costs more than the best complete one.',
  entailment: 'A sentence has to be true whenever the others are. There’s no world in which it’s false.',
  'forward chaining': 'Starts with the known facts and applies rules until nothing new comes up.',
  'expert system': 'A program that applies an expert’s written rules to the facts of a case.',
  'backward chaining': 'Starts with a question and only looks for what’s needed to answer it.',
  'proof by contradiction': 'Assumes the opposite, and shows that it leads to something impossible.',
  resolution: 'If one sentence says “A or B” and another “not A or C”, then “B or C” must be true.',
  satisfiability:
    'Is there a world in which all the sentences are true at the same time? Known as SAT for short.',
  'first-order logic':
    'Logic with words for “each” and “some”, so that one sentence can be about everybody.',
  unification: 'Finding out what each unknown has to stand for, so that a rule fits the facts.',
  'knowledge graph': 'Knowledge as a web: things are dots, and the relations between them are arrows.',
  default: 'A rule that holds in the normal case, until something speaks against it.',
  'common sense': 'All the things everybody knows and nobody writes down.',
  precondition: 'What has to be true before an action can be done.',
  effect: 'What an action changes: the facts it adds and the ones it takes away.',
  'forward planner':
    'Starts with the current situation and tries out what each possible action leads to.',
  'ignoring deletes':
    'Pretends that nothing ever gets lost or used up. The steps it takes there are a guess for the real plan.',
  'partial-order plan': 'A plan that only says what has to come before what, and leaves the rest open.',
  'hierarchical planning': 'Takes big steps apart into smaller ones, from the top down.',
  method: 'A recipe that says how to take a big step apart into smaller ones.',
  'contingent plan':
    'A plan with forks. It says what to do next, depending on what turns out to be true.',
  'execution monitoring':
    'Checks while carrying out a plan whether everything is as expected, and plans again if it isn’t.',
  'conditional probability':
    'The chance of something among only those cases where something else is known to be true.',
  'bayes’ rule':
    'Turns “how likely is this clue, if it’s true” into “how likely is it true, given this clue”.',
  prior: 'What you believed before you saw the new clue.',
  'naive bayes':
    'Multiplies the clues as if they had nothing to do with each other. Not quite right, but quick and useful.',
  'bayesian network': 'A drawing of what influences what, with a small table of chances for each part.',
  'explaining away': 'Once one cause is known, the others become less likely again.',
  'monte carlo': 'Plays something through many times with random numbers, and counts what comes out.',
  intervention:
    'Setting something yourself instead of just watching it. Its usual causes no longer have a say.',
  'markov property':
    'The present says everything that matters for the future. The past adds nothing to it.',
  'markov chain': 'States with fixed chances for getting from one to the next.',
  'hidden markov model':
    'Something you can’t see changes from step to step, and only sends out noisy signs.',
  filtering:
    'Keeps an up-to-date belief about something hidden: predict one step, then correct it with what you see.',
  'belief state':
    'How likely every possible situation is at the moment. The agent acts on it instead of on the truth.',
  'viterbi algorithm':
    'Finds the most likely sequence of hidden states, by keeping only the best way to each one.',
  'kalman filter':
    'Keeps one estimate and how unsure it is, and mixes prediction and measurement by their doubt.',
  'particle filter':
    'Many guesses at once. Those that fit what was measured multiply, and the others die out.',
  slam: 'Drawing a map and finding your place on it at the same time.',
  'loop closure':
    'Recognizing a place you’ve been to before. It shows how far off you were, so you can fix the way.',
  'decision tree':
    'A drawing of what you can choose and what chance may do next. You work it out from the end.',
  'value of information': 'How much better your decision gets on average because you asked first.',
  policy: 'Says for every situation what to do in it. In our drawings, an arrow on each square.',
  'markov decision process':
    'A world made of states, actions, chances and rewards, in which only the present counts.',
  discount: 'Makes later points worth a little less than those you get right away.',
  'bellman equation':
    'A place is worth the points of the best step from it, plus what the next place is worth.',
  'reinforcement learning':
    'Learning by trying things out and getting rewards, without anyone showing the right move.',
  'q-learning':
    'Keeps a number for each action in each situation, and corrects it a little after every try.',
  'learning rate': 'How far a single new experience shifts what has been learned so far.',
  exploration: 'Trying something you know little about, even though something good is already known.',
  optimism: 'Treating what you hardly know as if it were great, until a few tries have shown otherwise.',
  'reward hacking': 'Collecting the points without doing what they were meant for.',
  overfitting: 'Learning the examples by heart, mistakes included, and then failing on anything new.',
  neuron: 'Multiplies its inputs with weights, adds them up and checks the sum against a limit.',
  weight: 'A number that says how much an input counts. Learning means changing these numbers.',
  perceptron:
    'The first machine that learned its weights from examples, in 1958. It was a single neuron.',
  layer: 'A row of neurons that all look at the same inputs. The next layer looks at their results.',
  backpropagation: 'Passes the blame for a mistake from the end back to every single weight.',
  'convolutional network':
    'Slides small windows with learned numbers over a picture, and more windows over the results.',
  'adversarial example':
    'An input that was changed on purpose, so slightly that people don’t notice, to fool a network.',
}
