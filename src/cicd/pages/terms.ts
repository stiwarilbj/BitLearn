// Short explanations for the words that are underlined in the lessons
export const terms: Record<string, string> = {
  'continuous integration':
    'Everybody brings their changes together at least once a day, and a machine builds and tests the result each time.',
  'continuous delivery':
    'Every change that passes the checks could go live at any time. A person decides when.',
  'continuous deployment': 'Every change that passes the checks goes live on its own.',
  branch: 'A line of work of your own in a repository. What you change there, the others don’t see yet.',
  merge: 'Putting two branches back together.',
  'main line':
    'The branch that everybody starts from and comes back to, usually called main. Also known as the trunk.',
  'semantic conflict':
    'Two changes that don’t touch the same lines, but don’t work together. Git can’t notice it.',
  'pull request':
    'A request to bring a branch into the main line, with a place to look at it, discuss it and test it.',
  yaml: 'A way to write down settings as plain text. What belongs together has the same indentation.',
  run: 'One round of a pipeline from the event that started it to the last step.',
  'exit code':
    'The number that a program leaves behind when it ends. Zero means that everything went well.',
  bisection:
    'Searching by looking at the middle and throwing away the half that can’t be it. Also called binary search.',
}
