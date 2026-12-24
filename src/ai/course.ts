import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const first = 1057
const outline: Unit[] = [
  {
    name: 'Agents and Their Worlds',
    next: [1, 7, 10],
    lessons: [
      ['What makes it intelligent?', 'Forget the brain. Look at what a machine does, and how well.'],
      ['Sense, decide, act', 'Every agent turns what it notices into what it does next.'],
      ['Say what you want', 'A machine does what you measure, and not what you meant.'],
      ['What kind of world is it?', 'Six questions about the world decide which methods will work.'],
      ['Reflexes, until they fail', 'A few rules go a long way. Then you need a memory.'],
      ['Goals and trade-offs', 'A goal says where to go. Usefulness says which way is better.'],
      ['Good decisions can end badly', 'Judge a choice by what was known at the time.'],
      ['Put it together · Robots for the night shift', 'Design robots that clean an office tower.'],
    ],
  },
  {
    name: 'Finding a Way',
    next: [2, 3, 5],
    lessons: [
      ['Turn a problem into a map', 'Places, moves and a goal. Many puzzles are only that.'],
      ['Ring by ring', 'Look at everything one step away, then two, then three.'],
      ['Deep first', 'Follow one path to its end, and only then try the next.'],
      ['A little deeper each time', 'Starting over sounds wasteful. It hardly costs anything.'],
      [
        'When steps cost different amounts',
        'Fewest steps and cheapest way are two different questions.',
      ],
      ['Don’t walk in circles', 'Remember where you’ve been, or do the same work again and again.'],
      ['Start from both ends', 'Two small circles meet sooner than one big one.'],
      ['Put it together · The fewest changes', 'Design a trip planner for buses and trains.'],
    ],
  },
  {
    name: 'Good Guesses',
    next: [4, 7],
    lessons: [
      ['A guess that points the way', 'A rough idea of the distance left saves most of the work.'],
      ['Way behind, way ahead', 'A* adds up both, and that’s all it needs.'],
      ['Never promise too much', 'A guess that’s too high can hide the best way.'],
      ['Where good guesses come from', 'Drop a rule from the problem, and the answer becomes a guess.'],
      ['Two guesses beat one', 'Take the higher one, and both stay honest.'],
      ['Good enough, much faster', 'Give up a little quality and save a lot of time.'],
      ['Running out of memory', 'Remember less and calculate some things twice.'],
      [
        'Put it together · Directions for a country',
        'Design a route planner with millions of crossings.',
      ],
    ],
  },
  {
    name: 'Climbing and Evolving',
    next: [5, 11],
    lessons: [
      ['Only the result counts', 'Start with any answer and make it better.'],
      ['Stuck on a small hill', 'Every step from here goes down. It still isn’t the top.'],
      ['Try from somewhere else', 'Many cheap tries beat a single careful one.'],
      ['Take a wrong step on purpose', 'Accept bad steps early, and fewer as time goes on.'],
      ['Choose your neighbors well', 'What counts as a small change decides how far you get.'],
      ['Mix two good answers', 'Select, combine, change a little, repeat.'],
      ['Feel for the slope', 'When you can’t see the hill, take a small step and compare.'],
      ['Put it together · 200 stops before six', 'Design tours for a delivery service.'],
    ],
  },
  {
    name: 'Someone Plays Against You',
    next: [10, 11],
    lessons: [
      ['Every move has an answer', 'Expect the reply that hurts you the most.'],
      ['What you don’t have to check', 'Once a move is refuted, the rest of it doesn’t matter.'],
      ['Best moves first', 'The same tree, in a better order, takes a fraction of the time.'],
      ['Judge a position', 'You can’t see the end, so put a number on what you see.'],
      ['Just out of sight', 'A disaster one move too deep looks like no disaster.'],
      ['When dice are involved', 'Chance isn’t an opponent. It doesn’t want anything.'],
      ['Play it out a thousand times', 'Random games say more about a position than you’d think.'],
      ['Put it together · A game for the subway', 'Design an opponent that’s fun on a phone.'],
    ],
  },
  {
    name: 'Making Everything Fit',
    next: [6, 7],
    lessons: [
      ['Blanks, choices and rules', 'Timetables, Sudoku and maps are the same kind of problem.'],
      ['Try, fail, step back', 'Fill in one blank at a time, and undo the last one that failed.'],
      ['Cross out what can’t be', 'Every choice removes options somewhere else.'],
      ['The hardest one first', 'Start where the fewest options are left.'],
      ['News travels', 'One crossed-out option can set off a chain.'],
      ['Fix the worst clash', 'Begin with a mess and clean it up, one conflict at a time.'],
      ['When not everything fits', 'Some rules are laws, and others are wishes with a price.'],
      ['Put it together · Exams without clashes', 'Design an exam timetable for a university.'],
    ],
  },
  {
    name: 'Knowledge and Logic',
    next: [7, 8],
    lessons: [
      ['What follows from what?', 'Cross out every world that doesn’t fit, and look at the rest.'],
      ['Rules that feed each other', 'One conclusion is the start of the next.'],
      ['Start from the question', 'Ask only for what the answer depends on.'],
      ['Suppose it were false', 'If the opposite can’t be, it has to be true.'],
      ['Talk about everybody', 'One sentence with a variable replaces a thousand facts.'],
      ['A web of facts', 'Who, how, what: three words per fact, and you can follow the links.'],
      ['Birds fly, except penguins', 'Real rules have exceptions, and nobody can list them all.'],
      ['Put it together · Who gets the benefit?', 'Design a system that decides and can explain why.'],
    ],
  },
  {
    name: 'Planning What to Do',
    next: [9, 10],
    lessons: [
      ['Before and after', 'An action needs something, and then it changes something.'],
      ['From here or from the goal', 'Plan forward from now, or backward from what you want.'],
      ['Pretend nothing goes away', 'An easier world gives a surprisingly good estimate.'],
      ['Goals that get in the way', 'Reaching one goal can undo the other.'],
      ['Big steps into small ones', 'People plan “go to the airport”, and not every footstep.'],
      ['A plan with branches', 'If you can’t know the outcome, plan for each of them.'],
      ['The plan meets the world', 'Check before each step, and repair what no longer fits.'],
      ['Put it together · Robots in a warehouse', 'Design traffic for two hundred robots.'],
    ],
  },
  {
    name: 'Living with Doubt',
    next: [9, 10],
    lessons: [
      ['How sure are you?', 'A number between “never” and “always” can be checked.'],
      ['The test says yes', 'How rare something is matters as much as how good the test is.'],
      ['Add up the clues', 'Each clue moves the scale a little.'],
      ['Draw who influences whom', 'A few arrows replace an enormous table.'],
      ['One reason is enough', 'Find one cause, and the others become less likely.'],
      ['Too many cases to count', 'Don’t calculate every case. Draw a few thousand.'],
      ['Seeing isn’t doing', 'Umbrellas come with rain, but opening one doesn’t make it rain.'],
      ['Put it together · The machine that stops', 'Design a system that finds the cause of a failure.'],
    ],
  },
  {
    name: 'Tracking What You Can’t See',
    next: [10],
    lessons: [
      ['Tomorrow depends on today', 'Know the present, and you can forget the past.'],
      ['Hidden behind the signs', 'You only see the traces, never the thing itself.'],
      ['Predict, look, correct', 'Two small steps, repeated forever.'],
      ['The most likely story', 'The best path isn’t made of the best single guesses.'],
      ['Between guess and measurement', 'Trust the one that’s wrong less often.'],
      ['A thousand guesses', 'Send out a swarm, and keep the ones that fit.'],
      ['Where am I, and what’s here?', 'Draw the map while you’re lost in it.'],
      ['Put it together · A dot in the tunnel', 'Design navigation that works without a signal.'],
    ],
  },
  {
    name: 'Decisions and Rewards',
    next: [11],
    lessons: [
      ['Worth the risk?', 'The average isn’t everything. It depends on what you can afford.'],
      ['What’s a hint worth?', 'Information is only worth something if it can change your mind.'],
      ['A slippery floor', 'If steps go wrong, you need a rule for every place.'],
      ['Value flows backward', 'A place is worth what you can reach from it.'],
      ['Learn it by trying', 'No map, no rules, only rewards.'],
      ['The favorite or something new?', 'Every try with something new costs you a sure thing.'],
      ['You get what you reward', 'Learners find every gap between your words and your wishes.'],
      ['Put it together · Elevators at nine', 'Design elevator control for the morning rush.'],
    ],
  },
  {
    name: 'Learning, and Choosing the Right Tool',
    next: [],
    lessons: [
      ['Write rules or show examples?', 'Some things are easier to show than to explain.'],
      ['A neuron draws a line', 'Weigh the inputs, add them up, compare.'],
      ['Layers bend the line', 'A few simple parts in a row can form any shape.'],
      ['Small windows on a picture', 'The same small pattern, looked for everywhere.'],
      ['Instinct and thinking ahead', 'A trained eye picks the moves, and a search checks them.'],
      ['Sure and wrong', 'A confident answer to a question it has never seen.'],
      ['Fair to whom?', 'Several ideas of fairness, and you can’t have them all.'],
      [
        'Put it together · A tool for a changing world',
        'Choose a method for a world that changes, and say where it fails.',
      ],
    ],
  },
]
export const aiUnits = outline.map((u) => u.name)
export const aiLinks = outline.map((u) => u.next)
export type AiLesson = Lesson & { ai: true }
export const aiLessons: AiLesson[] = outline.flatMap((u, unit) =>
  u.lessons.map(([title, brief], i) => ({
    id: first + unit * 8 + i,
    unit,
    ai: true as const,
    title,
    prompt: brief,
    why: brief,
    display: '',
    minutes: i === 7 ? 12 : 8,
    task: undefined,
  })),
)
