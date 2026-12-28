import {
  anatomy,
  cheat,
  choose,
  code,
  compare,
  dial,
  flip,
  folders,
  lengths,
  lesson,
  page,
  parts,
  past,
  sheets,
  story,
  table,
  term,
  tiles,
  trays,
  vault,
  walk,
} from '../../read/model.ts'
import { shell } from '../../run/model.ts'
import { songs } from '../made.ts'

const eight = [
  'First words',
  'Slower',
  'Drums',
  'A bridge',
  'Louder',
  'New rhyme',
  'Shorter',
  'An ending',
]
const row = (from: number) =>
  past(
    'main:' + eight.map((s, i) => `${i}${'TKJ'[i % 3]} ${i + 1 >= from ? 'new' : 'same'}`).join(','),
    'main*@7',
  )

export default {
  1981: lesson(
    [
      page(
        'One song, eight files',
        `Tilda writes the words, Kofi plays bass, June plays drums. For half a year, their songs have lived in a folder that all three can open. It started with one file per song.

Then Tilda didn’t want to lose a verse and saved a copy. Kofi tried something on the train. June downloaded a file twice. Now it’s the evening before rehearsal, somebody wants to print the words, and there’s only one question: which one is it?`,
        folders(
          'songs/\n  ferry.txt\n  ferry_final.txt\n  ferry_kofi.txt\n  ferry_final_v2.txt\n  ferry_final_FINAL.txt\n  ferry_new.txt\n  ferry_final_v3.txt\n  ferry_final (1).txt * the newest date',
        ),
      ),
      page(
        'Three things that don’t answer it',
        `Everybody has a trick for finding the newest file. Each of them works on most days, which is what makes it dangerous.`,
        choose('the name|the date|the size', [
          'If you go by {}, you take the one that says FINAL. But whoever writes “final” is only telling you about their mood that evening. Two days later, the song went on.',
          'If you go by {}, you take the file from April 2. Nobody has written a word in it. June had only downloaded an old one again.',
          'If you go by {}, you take the longest file. A song often gets better when somebody crosses out a verse.',
        ]),
      ),
    ],
    [
      page(
        'One file, and everything it’s ever been',
        `What’s missing in this folder isn’t order. It’s the lines between the files: this one was made from that one, by this person, for this reason.

A [[version control]] system keeps exactly these lines. In the folder, there’s only one \`ferry.txt\`, and it’s the current one. All earlier versions are still there. They’ve just moved into a [[repository]], a hidden folder called \`.git\` that remembers every version, and what each one grew out of.`,
        past(
          'main:0T First words,1T It’s the last ferry,3T Count the boats|kofi:2K<1 Leaves at nine,4K Along the bay',
          'main*@3|kofi@4',
          'The same folder, with its lines. Now you can see that there are two newest versions',
        ),
      ),
      page(
        'What you save is a moment',
        `In Git, you decide when a version is worth keeping. Then you make a [[commit]]. It holds more than the page itself. Four things go in, and the last one turns a pile of copies into a history.`,
        parts(
          'stack',
          'The whole folder=All songs, exactly as they are at this moment. Not only the file that you’ve changed.|Who and when=Tilda, Tuesday, 21:40. Nobody has to write it into the file name anymore.|A sentence=“Count boats, because stars didn’t rhyme.” In half a year, this will be the most valuable part.|The one before=The name of the version that you started from. This is the line that the folder had lost.',
        ),
      ),
    ],
    [
      page(
        'Git isn’t GitHub',
        `Git is a program on your laptop. It needs no internet and no account, and it’s been around for longer than most phones. GitHub is a website where people put a copy of their repository, so that others can get to it and talk about it. The first two units of this course take place on a single laptop. GitHub comes in the third.`,
        story(
          ':bolt: Spring 2005=The makers of Linux lose the tool that they manage their code with. Linus Torvalds starts to write a new one.|:home: April 7, 2005=The first commit of Git. It’s already managed by Git itself.|2008=GitHub goes online. Now a repository has an address that you can send to somebody.|2022=93 of 100 developers in a large survey say that they use Git.',
        ),
      ),
    ],
  ),
  1982: lesson(
    [
      page(
        'Between saving and keeping',
        `On Tuesday night, Tilda fixes a typo in one song, writes two new lines for another, moves the set list around, and jots down in between that somebody has to call the landlord. Four things, three files, one evening.

Git doesn’t simply take all of it. Between your desk and the history there’s a third place, the [[staging area]]. Think of it as an open box: with \`git add\` you put something in, and with \`git commit\` you close it and write on the lid what’s inside.`,
        trays(
          'Your desk:ferry.txt=3,set.txt=1,boats.txt=2|The box:ferry.txt=3|Last commit:ferry.txt=1,set.txt=1,boats.txt=1',
          'git add:0>1|git commit:1>2',
          'Papers of the same color say the same thing. Boats has changed, too, but it isn’t in the box yet',
        ),
      ),
      page(
        'Why not just take everything?',
        `You could. \`git commit -am\` takes along every change in files that Git already knows, and on many days that’s fine.

The box pays off when something goes wrong. A month later, June wants to have the old set list back, but keep the new lines. If both are in one commit, somebody has to pick them apart by hand. If they’re in two, it’s one command.`,
        compare(
          'One lump=What would you call it? “Various changes” is a name that says you should have made two.',
          'Two topics=Each has a name of its own, and each can be taken back alone.',
          past('main:0T First songs,1T Various changes', 'main*@1'),
          past('main:0T First songs,1T An ending,2T Open with Boats', 'main*@2'),
        ),
      ),
    ],
    [
      page(
        'Two questions that sound the same',
        `“What have I changed?” can mean two things: what’s on the desk that isn’t in the box, or what’s in the box that isn’t in the history? \`git diff\` answers the first question. For the second, you ask \`git diff --staged\`. Change a file, put it in, change it again, and the two give different answers.`,
        shell(
          `echo "And somebody waits" >> ferry.txt
git add ferry.txt                  # this line is in the box

echo "With the light on" >> ferry.txt   # this one isn't

git diff`,
          'Ask what will be in the *next commit*.',
          'git diff ~> git diff --staged',
          '/\\+And somebody waits/',
          songs,
        ),
      ),
      page(
        'Two columns that say it all',
        `\`git status --short\` prints two letters in front of every file. The left one is about the box, the right one about your desk. You’ll look at them many times a day, so it’s worth being able to read them.`,
        walk(
          '?? in both=Git has never seen this file. It’s on your desk, and nowhere else.|A on the left=The new file is in the box. A stands for added.|M on the right=Changed on the desk, but not in the box. The next commit would leave it out.|M on the left=Changed, and in the box. After the next commit, both columns are empty.|M in both=Put in, then changed again. The box holds the older version of the two.',
          (i) =>
            [
              trays('Desk:boats.txt=2|Box:|Commit:'),
              trays('Desk:boats.txt=2|Box:boats.txt=2|Commit:'),
              trays('Desk:ferry.txt=2|Box:ferry.txt=1|Commit:ferry.txt=1'),
              trays('Desk:ferry.txt=2|Box:ferry.txt=2|Commit:ferry.txt=1'),
              trays('Desk:ferry.txt=3|Box:ferry.txt=2|Commit:ferry.txt=1'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Things that stay on the desk for good',
        `Some files should never go in: recordings that weigh more than all songs together, files that a program creates again each time, and everything with a password. You could leave them out by hand, every time. Or you write their names into a file called [[.gitignore]].

It works for files that Git doesn’t know yet. Whatever has been committed once stays in, no matter what you write there later. And the file itself does get committed, so it holds for all three of them.`,
        code(
          '*.wav          # recordings\nmixdown/       # made by a program\nnotes-to-self.txt\n.env           # passwords',
          [0, 3],
        ),
      ),
    ],
  ),
  1983: lesson(
    [
      page(
        'A name that nobody picked',
        `Every commit has a name like \`4cd3c4d\`. It looks random, but it’s the opposite. Git takes everything that’s in the commit, sends it through a calculation, and gets 40 characters. This is called a [[hash]].

The same content always gives the same name, on every computer in the world. Change a single comma, and you get a completely different one. For daily use, the first seven characters are enough, since two commits in a small repository practically never share them.`,
        anatomy(
          '4cd3c4d:enough for you and me|9ff948a638d18523d8946cd8a591d7dfc:the rest, for the computer',
        ),
      ),
      page(
        'Not a list of changes',
        `Many people think that a commit stores what has changed. It’s the other way around: it stores the whole folder, and the change is worked out when you ask for it.

Doesn’t that take up a lot of room? No, thanks to those names. A text that hasn’t changed has the same name as before, so it’s already there. The new commit simply points to it.`,
        vault(
          '9e3b8b8 First songs>4a1c0de|200648b Louder>77d01fe,9e3b8b8',
          '4a1c0de>b509ae4 ferry.txt,1c2d3e4 set.txt|77d01fe>e77ac02 ferry.txt,1c2d3e4 set.txt',
          'b509ae4 The last ferry…|e77ac02 THE LAST…|1c2d3e4 1. Ferry, 2. Boats',
          'Two commits, two folders, but only one set list, since nobody has touched it',
        ),
      ),
    ],
    [
      page(
        'Look inside for yourself',
        `There’s nothing secret about it. \`git cat-file -p\` prints whatever is behind a name. A commit is a few lines of text: the name of the folder, the name of the commit before, who made it, and the message. Follow the names, and in the end you’ll find the words of the song.`,
        shell(
          `git cat-file -p HEAD               # the commit

# the folder:     git cat-file -p HEAD^{tree}
# one text in it: git cat-file -p HEAD:ferry.txt`,
          'Go two steps deeper, down to the *text* of the song.',
          'git cat-file -p HEAD               # the commit ~> git cat-file -p HEAD:ferry.txt',
          'So I count the lights',
          songs + '\n@commit by=Kofi Louder\nset.txt+=Encore',
        ),
      ),
      page(
        'One change, and everything after it',
        `Because the name of the commit before is part of the content, no commit can be swapped out unnoticed. Suppose you go back and fix a typo in an old one. It gets a new name. So the next one has different content, and gets a new name, too, and so on until today.`,
        dial(
          'Commit',
          [1, 8, 5],
          (n) =>
            `If you change commit {} of 8, **${9 - n}** ${n === 8 ? 'commit gets a new name. Nobody else notices' : 'commits get new names'}. ${n === 1 ? 'That’s the whole history. For Git, it’s a different one now.' : n === 8 ? 'That’s what happens when you correct the latest message.' : n > 4 ? 'The ones before it stay as they are.' : 'Whoever has a copy of the old ones now has something that doesn’t fit yours.'}`,
          (n) => row(n),
        ),
      ),
    ],
    [
      page(
        'Could two texts get the same name?',
        `By accident? No. There are more possible names than there are grains of sand on Earth, by a very large margin. On purpose is another matter. In 2017, researchers built two different files with the same [[SHA-1]] value, after an enormous amount of computing.

Git has recognized such files since then, and refuses them. And it’s moving on: with Git 3.0, planned for 2027, new repositories will use SHA-256, whose names are 64 characters long. For you, hardly anything changes. You’ll still type the first seven.`,
        lengths(
          'Names today:40|The new names:64|What you type:7',
          'characters',
          'Longer names, but nobody has to type them',
        ),
      ),
    ],
  ),
  1984: lesson(
    [
      page(
        'Why does it leave at ten?',
        `Kofi wants to change the first line. Ferries leave at nine around here, and it’d be easier to sing. But was there a reason for the ten?

Asking “who wrote this?” is \`git blame\`. The name sounds like looking for somebody to be angry with. Most of the time, it’s the start of a conversation: next to each line, Git prints the commit that touched it last, and that commit has a message.`,
        term(
          'songs',
          `$ git blame -s ferry.txt
^2ae24d2 1) The ferry's still here
81c9e02a 2) The last ferry leaves at ten
5f03a77d 3) I missed it once
$ git show --no-patch --format=%B 81c9e02a
Ten, not nine: the last one is the
one you miss after a rehearsal`,
          [2, 6],
        ),
      ),
      page(
        'The last hand on the line',
        `\`git blame\` doesn’t say who had the idea. It says who touched the line last. If somebody moves the whole song two spaces to the right, the song belongs to them from then on, at least as far as Git can see.

So there’s \`git blame -w\`, which looks past changes that only move spaces. If a line has really been rewritten, go one step further: take the commit you’ve found and ask what the line looked like before it.`,
        sheets(
          [
            [
              'git blame',
              ['K   The last ferry leaves at ten', 'K   I missed it once', 'K   So I count the lights'],
            ],
            [
              'git blame -w',
              ['T   The last ferry leaves at ten', 'T   I missed it once', 'J   So I count the lights'],
            ],
          ],
          'The same song. Kofi has only made room for the chords',
        ),
      ),
    ],
    [
      page(
        'When did this word disappear?',
        `Blame only knows lines that still exist. For everything else, there’s the search in the history. \`git log -S\` finds the commits in which the number of times a word appears has changed. In other words, it finds where the word came in, and where it went out.`,
        shell(
          `# which commits brought in or took out this word?
git log --oneline -S "lights"

# try "stars", and then add -p to see the lines`,
          'Find out *when the stars went away*, and what took their place.',
          '--oneline -S "lights" ~> --oneline -p -S "stars"',
          '/-So I count the stars[^]*\\+So I count the lamps/',
          `@git
@commit First words
ferry.txt=The last ferry leaves at ten\\nI missed it once\\nSo I count the stars\\nAcross the bay
@commit by=June Stars don’t rhyme with anything
ferry.txt~the stars~the lamps
@commit by=Kofi A second song
boats.txt=Paper boats on the kitchen floor
@commit by=June Lights are easier to sing
ferry.txt~the lamps~the lights`,
        ),
      ),
      page(
        'Write to somebody who wasn’t there',
        `All of this only helps if the messages are any good. What has changed is in the commit anyway. What nobody can work out later is why. The usual form: one short line, an empty one, and then as much as it takes.`,
        flip(
          'Tuesday, 23:50=Quickly typed, and worth nothing by Friday. In a year, it’ll be the only thing Git has to say about this line.',
          'Two minutes longer=The first line fits into every list. The rest answers the question that Kofi will ask in March.',
          code('changes'),
          code(
            'Let the ferry leave at ten\n\nNine is right for our harbor, but the song\nis about missing the last one after\na rehearsal. We tried it, it still scans.',
            [0],
          ),
        ),
      ),
    ],
    [
      page(
        'Five questions for the history',
        `You don’t need to learn these by heart. It’s enough to know that the history can answer such questions, and that the answer is one line away. The third one is a little known gem: it follows a few lines through all commits, even if they’ve moved within the file.`,
        cheat(
          'Ask the history',
          'Who touched this line last?: git blame -w ferry.txt|When did this word come or go?: git log -S "stars"|What’s the story of lines 2 to 4?: git log -L 2,4:ferry.txt|What did Kofi do in March?: git log --author=Kofi --since=...|What was in this commit?: git show 81c9e02',
        ),
      ),
    ],
  ),
  1985: lesson(
    [
      page(
        'Undo what, exactly?',
        `In a text editor, undo is one key. In Git, there are several commands, and people who mix them up lose an evening. It’s less confusing once you ask two things. Where’s the mistake right now? And has anybody else already got it?`,
        tiles(
          'It’s on your desk=Get the page back from the box or from the last commit: `git restore`|It’s in the last commit=Replace the commit with a better one: `git commit --amend`|It’s in your last few commits=Move your branch back: `git reset`|Others have it already=Add a commit that does the opposite: `git revert`',
        ),
      ),
      page(
        'Restore: a clean page on the desk',
        `\`git restore ferry.txt\` fetches the page from the box and puts it on your desk, over whatever was lying there. With \`--staged\` it goes one place further: the page in the box is replaced with the one from the last commit, and your desk stays as it is.

Be careful with the first one. What was on your desk had never been anywhere else, so Git can’t bring it back. It’s one of the few commands in Git that really destroy something.`,
        trays(
          'Your desk:ferry.txt=3|The box:ferry.txt=2|Last commit:ferry.txt=1',
          'git restore:1>0|git restore --staged:2>1',
          'Both arrows point to the left. That’s the way back',
        ),
      ),
    ],
    [
      page(
        'Amend: nobody saw that',
        `A typo in the message, a file you forgot. \`git commit --amend\` takes what’s in the box, adds it to the last commit, and gives you the chance to write a better message. It looks as if the commit had been changed. In truth, Git makes a new one with a new name and lets go of the old one.`,
        shell(
          `git add set.txt                 # this was forgotten
git commit -q --amend -m "Slwoer, and a new set list"

git log --oneline --stat`,
          'There’s still a *typo* in it. Fix that, too.',
          'Slwoer ~> Slower',
          '/Slower, and a new set list/',
          songs +
            '\n@commit Slwoer\nferry.txt~I missed it once~I missed it, once\n@desk\nset.txt=Paper Boats\\nThe Last Ferry',
        ),
      ),
      page(
        'Reset: how far back?',
        `\`git reset\` moves your branch to an earlier commit. What happens to the work that was in the later ones? That depends on one word. Say you go back by one commit, from version 2 of the song to version 1.`,
        choose(
          '--soft|--mixed|--hard',
          [
            'With {}, only the branch moves. Version 2 is still in the box and on your desk, ready to be committed again. It’s good for turning three commits into one.',
            'With {}, the box is emptied, too, but your desk stays as it was. You choose again what goes in. This is what you get if you don’t say anything.',
            'With {}, everything goes back, your desk included. If something was lying there that you hadn’t committed, it’s gone now.',
          ],
          (i) =>
            [
              trays('Your desk:ferry.txt=2|The box:ferry.txt=2|Last commit:ferry.txt=1'),
              trays('Your desk:ferry.txt=2|The box:ferry.txt=1|Last commit:ferry.txt=1'),
              trays('Your desk:ferry.txt=1|The box:ferry.txt=1|Last commit:ferry.txt=1'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Revert: say the opposite out loud',
        `Amend and reset change the past, and that only works for a past that’s yours alone. As soon as Kofi has your commit, too, there are two versions of what happened, and they’ll argue at the next push.

\`git revert\` never argues. It works out what the commit did, does the opposite, and makes a new commit out of it. The mistake stays visible, and so does the correction. For work that others have, that’s the way.`,
        compare(
          'Reset=The bus has never happened. Unless Kofi has it.',
          'Revert=The bus happened, and then it was taken back.',
          past('main:0T First songs,~1T It’s a bus', 'main*@0'),
          past('main:0T First songs,1T It’s a bus,2T Revert it', 'main*@2'),
        ),
      ),
    ],
  ),
  1986: lesson(
    [
      page(
        'Thursday, half past six',
        `Kofi has been working on the album for three days. Then something looks strange, and an answer on the internet says: just type \`git reset --hard HEAD~3\`. Kofi does. The screen flickers, and the songs look the way they did on Monday.

Three days of work. No copy, nothing pushed. Kofi’s hand is already on the lid of the laptop. That’s good, by the way: the best thing you can do now is not to do anything for a moment.`,
        past(
          'main:0T First songs,1K New chords,~2K A bridge,~3K Second voice,~4K The ending',
          'main*@1',
          'The branch has moved back by three. But who said that the commits are gone?',
        ),
      ),
      page(
        'HEAD keeps a diary',
        `\`HEAD\` is Git’s word for “where you are right now”. Each time it moves, Git writes a line into the [[reflog]]: from where, to where, and by which command. This diary is only on your laptop, and it’s never sent anywhere.

Read it from the top. \`HEAD@{0}\` is now, \`HEAD@{1}\` is where you were one move ago. So the commit that Kofi is looking for has a name.`,
        term(
          'songs',
          `$ git reflog
6f2b1d8 HEAD@{0}: reset: moving to HEAD~3
c41e7a9 HEAD@{1}: commit: The ending
90b3f52 HEAD@{2}: commit: Second voice
2d86c10 HEAD@{3}: commit: A bridge
6f2b1d8 HEAD@{4}: commit: New chords`,
          [2],
        ),
      ),
    ],
    [
      page(
        'Put a note on it',
        `The commits are still in the repository. There’s just no name pointing to them anymore, so \`git log\` doesn’t find them. Give the last one a name, and all three are back, since each of them knows the one before.

The careful way is a new branch. It changes nothing about your present state, and if you’ve picked the wrong line, you simply try another.`,
        shell(
          `git reflog                       # where was I?

git branch saved HEAD@{0}        # which line is it?
git log --oneline saved`,
          'Let the branch point to where you were *before the reset*.',
          'saved HEAD@{0} ~> saved HEAD@{1}',
          '/The ending\\n\\w+ Second voice\\n\\w+ A bridge/',
          songs +
            '\n@commit by=Kofi New chords\nchords.txt=Am F C G\n@commit by=Kofi A bridge\nchords.txt+=Dm Am E\n@commit by=Kofi Second voice\nferry.txt+=(so do I)\n@commit by=Kofi The ending\nferry.txt+=And somebody waits\n@run git reset -q --hard HEAD~3',
        ),
      ),
      page(
        'So what can really get lost?',
        `Git is very good at keeping things. But it can only keep what you’ve handed over at some point. The line runs exactly there.`,
        parts(
          'row',
          'Only on the desk=Saved in your editor, but never added. After `reset --hard`, it’s gone. Git has never seen it.|In the box=You ran `git add`. The text is in the repository, but without a name. `git fsck --lost-found` can dig it out.|Committed=The reflog knows the way back, for weeks.|Pushed=There’s a second copy somewhere else. Not even a coffee in the laptop can hurt it.',
        ),
      ),
    ],
    [
      page(
        'How long does Git wait?',
        `At some point, Git does clean up. Entries in the reflog stay for 90 days. If they lead to commits that aren’t part of any branch anymore, it’s 30. After that, the next cleanup may throw those commits away. For most accidents that’s plenty, since people usually notice on the same day.

It also gives you a rule for every day: commit early, commit often, and push before you go home. A commit doesn’t have to be pretty. You’ll learn how to tidy up later, in the next unit.`,
        lengths(
          'In the reflog:90|Without a branch:30|Added, not committed:14',
          'days',
          'What’s in a branch has no bar here, because it stays for good',
        ),
      ),
    ],
  ),
}
void table
