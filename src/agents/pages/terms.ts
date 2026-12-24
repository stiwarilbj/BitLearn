// The words these lessons explain in a small window when somebody taps them
export const terms: Record<string, string> = {
  agent:
    'A system that decides on its next step based on what it has just seen, until a goal is reached.',
  react:
    'A pattern in which a model writes a short thought before each action and looks at each result.',
  'stopping condition': 'A test that decides when a run is over.',
  json: 'A simple text format for data, made of names and values: {"room": "A", "minutes": 30}.',
  'json schema':
    'A description of what a piece of JSON has to look like: fields, types and allowed values.',
  'model context protocol':
    'An open standard for connecting AI apps with tools and data. Also called MCP for short.',
  'chain of thought': 'Steps that a model writes down on the way to its answer.',
  'tree of thoughts':
    'A method in which a model tries several ideas, rates them and only continues with the best ones.',
  'dependency graph': 'A picture of jobs as boxes, with arrows that show which one needs which.',
  'fan out': 'Starting several independent jobs at the same time.',
  'critical path': 'The longest chain of jobs that wait for each other. It sets the earliest finish.',
  slack: 'The time a job can be late without delaying the end.',
  'context window': 'All the text a model can take into account in a single call.',
  'retrieval augmented generation':
    'Searching for fitting passages first, and then having the model answer from them. RAG for short.',
  chunk: 'A piece of a longer document that can be found by itself in a search.',
  token: 'A short piece of text, often part of a word. Models read and write in these pieces.',
  provenance: 'Where a piece of information comes from, and what has happened to it since.',
  'least privilege': 'Giving somebody only the rights that the current job needs.',
  hash: 'A short number calculated from data. If the data changes, the number changes as well.',
  'prompt injection': 'Text from a stranger that a model mistakes for an order.',
  jailbreak: 'An attempt by the user to talk a model into something it’s supposed to refuse.',
  'lethal trifecta':
    'Private data, text from strangers and a way to send something out, all in one agent.',
  'dual llm': 'A design with two models: one reads untrusted text, and the other one uses the tools.',
  'plan then execute':
    'A design in which the steps are fixed before the agent reads anything untrusted.',
  sandbox: 'A closed-off environment where a program can run without touching anything outside.',
  'idempotency key': 'A number sent along with a request, so that repeating it has no second effect.',
  'exponential backoff': 'Waiting twice as long after each failed try.',
  'circuit breaker': 'A switch that stops calls to a service for a while after too many failures.',
  checkpoint: 'A saved state from which a job can go on after a crash.',
  saga: 'A chain of steps in which each one has a counter-step that takes it back.',
  'agent2agent protocol': 'An open standard that lets agents from different makers work together.',
  'computer use': 'An agent that works with the screen, the mouse and the keyboard like a person.',
  precision: 'Of everything the system did, the share that was right.',
  recall: 'Of everything the system should have found, the share it did find.',
  'distribution shift': 'The real cases become different from the ones used for testing.',
  calibration: 'How well the stated confidence matches the share of right answers.',
  'pass^k': 'The chance that a task succeeds in all of k tries. Said “pass to the k”.',
  regression: 'Something that used to work and no longer does after a change.',
  trace: 'The recording of one run, with every step, its start and its end.',
  p95: 'The time that 95 out of 100 requests stay below.',
  'prompt caching': 'Reusing the work a model has already done for the beginning of a prompt.',
  cascade: 'Trying the cheap way first and going to the expensive one only if needed.',
  opentelemetry: 'An open standard for recording traces and numbers from many programs.',
}
