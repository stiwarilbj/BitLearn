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
}
