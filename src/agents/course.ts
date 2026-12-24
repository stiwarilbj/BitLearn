import type { Lesson } from '../course.ts'
import { missions } from './missions.ts'

type Unit = {
  name: string
  // The first lesson. The others follow it. New units have high numbers, so saved progress still fits.
  id: number
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
const outline: Unit[] = [
  {
    name: 'Inside the Agent Loop',
    id: 881,
    next: [1, 2],
    lessons: [
      [
        'Who chooses the next move?',
        'A script follows a route. An agent looks at what happened and decides.',
      ],
      ['A question is an action', 'Asking a person is a tool like any other, and often the best one.'],
      ['Repeated observations', 'The same call brings the same answer. A loop has to notice that.'],
      ['Reason and act', 'Think, act, look, and only then plan the next step.'],
      [
        'A receipt beats a promise',
        'A run is finished when something proves it, not when it sounds finished.',
      ],
      ['A ceiling on autonomy', 'The program around the model counts the steps and ends the run.'],
      [
        'The price of information',
        'Every look costs something. Pay for the ones that change the decision.',
      ],
      ['Put it together · Parcel triage', 'Design an agent that finds out where a parcel really is.'],
    ],
  },
  {
    name: 'Tools, Schemas and MCP',
    id: 889,
    next: [3, 4, 5],
    lessons: [
      ['A tool is a contract', 'The model writes a wish. A program checks it and carries it out.'],
      [
        'Valid does not mean free',
        'A call can be perfectly formed and still ask for something impossible.',
      ],
      ['Discover tools with MCP', 'One protocol lets any app talk to any tool server.'],
      ['Read before write', 'Looking is harmless. Sort tools by what they change.'],
      ['Bound stale evidence', 'Whatever the agent read a minute ago may be wrong by now.'],
      ['Repair a rejected proposal', 'When something isn’t possible, change the part that may change.'],
      ['Return useful errors', 'An error message is the next thing the model reads. Make it help.'],
      ['Put it together · Reserve a room', 'Design a booking agent for a calendar that everyone uses.'],
    ],
  },
  {
    name: 'Reasoning Patterns',
    id: 1025,
    next: [3, 9],
    lessons: [
      ['Think before you answer', 'Written steps give a model something to build on.'],
      ['Several ideas at once', 'Keep a few half-finished ideas alive instead of betting on one.'],
      ['Ask again and count', 'Several tries and a vote beat one try, but only for some mistakes.'],
      [
        'Plan first or look first?',
        'A full plan is fast and easy to check. Looking at each step survives surprises.',
      ],
      ['Let code do the counting', 'A model that writes a program doesn’t have to do the math.'],
      ['Check your own work', 'Looking again helps when there’s something new to look at.'],
      [
        'How much thinking is enough?',
        'More thinking costs time and money, and at some point it stops helping.',
      ],
      [
        'Put it together · A research assistant',
        'Design an agent that answers open questions with sources.',
      ],
    ],
  },
  {
    name: 'Planning and Scheduling',
    id: 897,
    next: [7, 8],
    lessons: [
      ['Turn a goal into a graph', 'Write down what has to wait for what, and nothing else.'],
      ['Parallel work and joins', 'Start what can start, and wait only where it’s necessary.'],
      ['Find the critical path', 'One chain of jobs decides when everything is done.'],
      ['Reuse a subplan', 'Do the same work once, as long as the answer is still true.'],
      ['Replan after a delay', 'Keep what’s finished and rebuild the rest.'],
      ['Act on partial results', 'Say what’s known, what’s missing and what can already start.'],
      ['Order matters under contention', 'With too few workers, the order decides how long it takes.'],
      ['Put it together · Travel deadline', 'Design a trip planner that has to answer in time.'],
    ],
  },
  {
    name: 'Context, Retrieval and Memory',
    id: 905,
    next: [6, 8],
    lessons: [
      ['Memory has a working set', 'The model only knows what’s in front of it right now.'],
      ['Retrieve before answering', 'Look it up first, by words, by meaning or both.'],
      ['Chunk around a decision', 'Cut documents where a thought ends, not where the page does.'],
      ['Reserve the answer first', 'Question, evidence and answer share one space.'],
      ['Conflicting memories', 'Two notes disagree. Where they come from decides.'],
      ['Forget deliberately', 'Deleting a note is easy. Its copies are the hard part.'],
      ['Compress with care', 'Shorten the talk, keep the facts.'],
      ['Put it together · Fare evidence', 'Design an assistant that proves every sentence it says.'],
    ],
  },
  {
    name: 'Authority and Human Review',
    id: 913,
    next: [6, 7],
    lessons: [
      ['Advice versus authority', 'Suggesting a payment and making one are two different jobs.'],
      ['Least privilege', 'Give the agent the keys for today’s work and no others.'],
      ['Meaningful human review', 'A yes only counts if the person saw what they agreed to.'],
      ['The moving target', 'An approval belongs to one exact request.'],
      ['Limits outside the model', 'Rules that matter live in ordinary code.'],
      ['Delegated identity', 'Acting for somebody means having their rights, and not more.'],
      ['Pause and resume', 'A person may take two days to answer. The agent has to cope with that.'],
      [
        'Put it together · Expense controls',
        'Design an agent that may prepare payments and make small ones.',
      ],
    ],
  },
  {
    name: 'Prompt Injection and Sandboxes',
    id: 1033,
    next: [9],
    lessons: [
      ['A web page that gives orders', 'To a model, instructions and content look the same.'],
      [
        'Three things that shouldn’t meet',
        'Secrets, strangers’ text and a way out are a dangerous mix.',
      ],
      ['A warning isn’t a wall', 'Some defenses lower the odds. Others close the door.'],
      ['A reader without hands', 'One model reads the dangerous text, and another one acts.'],
      ['Decide before you read', 'If the plan is fixed first, a hidden text can’t change it.'],
      ['A box with no way out', 'Let the agent do what it wants, in a place where little can happen.'],
      ['Keys the model never sees', 'What isn’t in the context can’t be talked out of it.'],
      [
        'Put it together · An inbox assistant',
        'Design an agent that reads mail from anyone and still can be trusted.',
      ],
    ],
  },
  {
    name: 'Retries and Durable Execution',
    id: 921,
    next: [11],
    lessons: [
      ['What kind of error is it?', 'Some pass by themselves, and some never will.'],
      ['One intent, one key', 'No answer doesn’t mean that nothing happened.'],
      ['Durable checkpoints', 'Write down how far you got, and a crash costs you one step.'],
      ['Backoff and jitter', 'Wait before trying again, and not all at the same time.'],
      ['Taking steps back', 'If step three fails, somebody has to undo steps one and two.'],
      ['Going in circles', 'Every single step looks sensible, and still nothing moves.'],
      ['A good handover', 'When the agent can’t go on, a person needs the whole story in a minute.'],
      [
        'Put it together · One trip, three bookings',
        'Design a booking that survives a crash at any moment.',
      ],
    ],
  },
  {
    name: 'Multi-Agent Coordination',
    id: 929,
    next: [10],
    lessons: [
      ['When one agent is enough', 'A team costs more. It has to earn that.'],
      ['Correlated mistakes', 'Two opinions from one source are one opinion.'],
      ['Structured handoffs', 'A helper only knows what you tell it.'],
      ['Spend on independent evidence', 'The next credit should buy something new.'],
      ['Give dissent a role', 'One good objection can be worth more than two votes.'],
      ['Voting and evidence', 'What you count decides who wins.'],
      ['Break a debate loop', 'When nothing new comes up, somebody else has to decide.'],
      [
        'Put it together · Editorial council',
        'Design a team of agents that checks facts before they’re printed.',
      ],
    ],
  },
  {
    name: 'Agents That Code and Browse',
    id: 1041,
    next: [10],
    lessons: [
      [
        'Write, run, read the error',
        'Code tells you what’s wrong with it. That makes it ideal for agents.',
      ],
      ['Tests are the agent’s eyes', 'An agent builds what the tests can see, and only that.'],
      ['Finding the right file', 'Thousands of files, and only three of them matter.'],
      ['Small changes, easy undo', 'Work in small steps that somebody can read and take back.'],
      ['Clicking like a person', 'A page can be read as a picture or as a list of names.'],
      ['When the page changes', 'What was a button a second ago may be something else now.'],
      ['Know when to hand over', 'Some steps belong to the person, however good the agent is.'],
      [
        'Put it together · A bug-fixing agent',
        'Design an agent that turns a bug report into a change for review.',
      ],
    ],
  },
  {
    name: 'Evaluation and Rollout',
    id: 937,
    next: [11],
    lessons: [
      ['Grade the outcome', 'Look at what the agent did, not at what it says it did.'],
      ['Precision and recall', 'Being right and being useful are two different numbers.'],
      ['Add a policy gate', 'Some cases never go to the model, however sure it is.'],
      ['Distribution shift', 'Yesterday’s test doesn’t know tomorrow’s customers.'],
      ['Selective automation', 'Let the agent do the clear cases and pass on the rest.'],
      ['Repeated trials', 'It worked once. Will it work every time?'],
      ['Trace a regression', 'Replay one bad case and change one thing at a time.'],
      ['Put it together · Release review', 'Decide whether a new version may talk to customers.'],
    ],
  },
  {
    name: 'Cost, Speed and Tracing',
    id: 1049,
    next: [],
    lessons: [
      ['Where do the seconds go?', 'Measure every step before you make one of them faster.'],
      ['The bill grows faster than the chat', 'Each turn sends everything again.'],
      ['Don’t read it twice', 'Keep the start of the prompt the same, and most of it gets cheap.'],
      ['Side by side', 'Two lookups that don’t need each other can run together.'],
      ['The small model first', 'Easy cases don’t need the most expensive model.'],
      ['Shorter results, same answer', 'A tool should return what matters and not everything it has.'],
      ['Watching it at work', 'What you didn’t record, you can’t explain tomorrow.'],
      [
        'Put it together · Support at scale',
        'Design a support agent for a million conversations a month.',
      ],
    ],
  },
]
export const agentUnits = outline.map((u) => u.name)
export const agentLinks = outline.map((u) => u.next)
export type AgentLesson = Lesson & { agent: true }
export const agentLessons: AgentLesson[] = outline.flatMap((u, unit) =>
  u.lessons.map(([title, brief], i) => {
    // The first 64 lessons have a model of their own, with something to aim for.
    const mission = missions[u.id + i - 881]
    return {
      id: u.id + i,
      unit,
      agent: true as const,
      title,
      prompt: brief,
      why: brief,
      display: '',
      minutes: i === 7 ? 12 : 8,
      task: u.id < 945 ? [mission[1], 'agents', mission[3], brief] : undefined,
    }
  }),
)
// The eight models that belong to the first 64 lessons, in the order of `engines`
export const keys = [
  'dispatch',
  'contract',
  'planner',
  'pack',
  'approval',
  'retry',
  'council',
  'evaluator',
] as const
export const titleOf = (id: number) => agentLessons.find((l) => l.id === id)!.title
