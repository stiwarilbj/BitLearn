// Short explanations for the words that are underlined in the lessons
export const terms: Record<string, string> = {
  'version control':
    'A program that keeps every version of your files, together with who changed what, when and why.',
  repository: 'A folder together with its whole history. The history is in a hidden folder called .git.',
  commit:
    'A saved version of the whole folder, with a message, a date, an author and the version before.',
  'staging area':
    'The place between your files and the history. It holds what goes into the next commit. Git also calls it the index.',
  '.gitignore': 'A list of files that Git should never pick up on its own.',
  hash: 'A short name that’s worked out from content. The same content always gives the same name.',
  'sha-1': 'The calculation that Git uses for names today. It turns any content into 40 characters.',
  reflog:
    'A diary on your own computer. It lists every commit that a branch or HEAD has pointed to, also those that aren’t part of any branch now.',
  branch:
    'A name that points to a commit and moves on with each new one. That makes it a line of work of its own.',
  'detached head':
    'The state in which HEAD points straight to a commit and not to a branch. New commits then belong to no branch.',
  'merge base': 'The last commit that two branches have in common. Git compares both of them with it.',
  'fast-forward':
    'A merge that only moves a branch forward, because the other one already contains everything it has.',
  'merge conflict':
    'Two branches have changed the same lines in different ways. Git stops and lets a person decide.',
  tag: 'A name for one commit that never moves, usually for a version that was released.',
  'semantic versioning':
    'A habit for version numbers such as 2.4.1: incompatible changes, new features, corrections.',
  'origin/main':
    'A note on your own laptop: where main was on the server when you last looked. git fetch updates it.',
  'pull request':
    'A question on GitHub: may this branch go into that one? With all changes, a conversation, and a button.',
  codeowners:
    'A file that says who knows which files best. GitHub then asks these people about every change to them.',
}
