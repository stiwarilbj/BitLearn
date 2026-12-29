export const terms: Record<string, string> = {
  inode: 'A filesystem record for one file. It tracks details such as permissions and size. Several directory entries can share it. Its number is unique within that filesystem while in use.',
  terminal:
    'The window that shows text and passes on what you type. It doesn’t understand your commands. That’s the job of the shell inside it.',
  shell:
    'The program that reads your line, starts other programs and hands you their output. Bash and zsh are the best known.',
  'root folder':
    'The top of the folder tree, written as a single slash. Every other folder and file is somewhere below it.',
  'absolute path':
    'A path that starts at the top with a slash, such as /var/log. It leads to the same place from anywhere.',
  'relative path':
    'A path that starts in the folder you’re in, such as photos/cat.jpg or ../ben. From another folder it leads somewhere else.',
  'hard link':
    'A second name for the same contents, made with ln. Neither name is the original, and the contents stay until the last name is gone.',
  'symbolic link':
    'A signpost that holds a path, made with ln -s. If nothing is at that path anymore, the link is broken.',
  'regular expression':
    'A short description of what a piece of text looks like, such as ^[0-9]+ for a line that starts with a number.',
  glob: 'A pattern for file names, such as *.jpg. The shell replaces it with the names that fit before the program starts.',
  octal: 'Counting with the digits 0 to 7. One octal digit stands for exactly three bits.',
  'root user':
    'The administrator of a Linux machine. Permissions don’t hold this user back, so mistakes don’t get stopped either.',
  'standard output':
    'Where a program sends its results, also called stdout or number 1. It’s your screen until you connect it to something else.',
  'standard error':
    'Where a program sends warnings and errors, also called stderr or number 2. It stays separate so that complaints don’t mix with results.',
  'standard input':
    'Where a program reads from, also called stdin or number 0. It’s the keyboard, a file, or the output of another program.',
  pipe: 'The sign | between two commands. What the left one prints becomes what the right one reads, without a file in between.',
  buffer:
    'A small waiting area in memory between somebody who writes and somebody who reads. If it’s full, the writer has to wait.',
  'environment variable':
    'A name with a value that a program gets from whoever started it. Settings such as PATH or a database address travel this way.',
  process: 'A program that is running right now, with its own memory and its own number, the PID.',
  signal:
    'A small message to a process, without any text. TERM asks it to finish, and KILL removes it without asking.',
  daemon:
    'A program that runs in the background without a window, usually from the moment the machine starts. Web servers and databases work like this.',
  'exit status':
    'A number from 0 to 255 that a program leaves behind when it ends. Zero means success, and anything else is a kind of failure.',
  shebang:
    'The first line of a script, starting with #!. It names the program that should read the rest, such as /bin/bash.',
  postmortem:
    'A short report after something went wrong: what happened when, why, and what will catch it next time. It looks for causes, not for somebody to blame.',
}
