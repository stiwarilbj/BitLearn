import {
  anatomy,
  cheat,
  choose,
  code,
  compare,
  dial,
  flip,
  lengths,
  lesson,
  page,
  parts,
  past,
  sheets,
  story,
  term,
  tiles,
  trays,
  walk,
} from '../../read/model.ts'
import { shell } from '../../run/model.ts'
import { songs } from '../made.ts'

export default {
  1987: lesson(
    [
      page(
        'What if we played it loud?',
        `June has an idea: the ferry song, but as if the ferry were on fire. Nobody knows if it’s any good. Tilda doesn’t want to have it in the real song yet, and June doesn’t want to wait.

In the shared folder, this was the moment when somebody made a copy. In Git, you make a [[branch]]. It’s a second line of work that begins at some commit and goes its own way from there. Both lines live in the same repository, and you can hop back and forth between them.`,
        past(
          'main:0T First songs,1K New chords,4T A second verse|loud:2J<1 Loud,3J Louder',
          'main*@4|loud@3',
          'From the second commit on, there are two versions of what happens next',
        ),
      ),
      page(
        'Forty-one characters',
        `You might think that a branch is a copy of all files. It isn’t. It’s a tiny file with the name of one commit inside: 40 characters and a line break. That’s all.

Think of a sticky note on a commit. It takes no time to put one up, no matter how large the project is, and throwing it away doesn’t throw away the commit. There’s a second note, \`HEAD\`, and it says which of the branches you’re holding right now.`,
        term(
          'songs',
          `$ cat .git/refs/heads/loud
9091e86339ff765ab9d2daff76269e8b21cf3246
$ cat .git/HEAD
ref: refs/heads/loud
$ wc -c .git/refs/heads/loud
41 .git/refs/heads/loud`,
          [3, 5],
        ),
      ),
    ],
    [
      page(
        'The folder changes under your hands',
        `\`git switch\` does two things: it moves \`HEAD\` to another branch, and it lays the files of that branch on your desk. The first time, it feels a little spooky. You have a file open, switch branches, and there’s a different text in it.`,
        shell(
          `git switch -q -c loud           # -c creates the branch
sed -i 's/missed it once/MISSED IT ONCE/' ferry.txt
git commit -qam "Loud"

git switch -q main              # and back again
cat ferry.txt`,
          'Look at the song while you’re holding the *loud* branch.',
          'git switch -q main              # and back again ~> git switch -q loud',
          '/\\nI MISSED IT ONCE/',
          songs,
        ),
      ),
      page(
        'Which note moves along?',
        `When you commit, exactly one note moves: the branch that \`HEAD\` is pointing to. All the others stay where they are. If you keep this one sentence in mind, most pictures of a Git history will explain themselves.`,
        walk(
          'git branch loud=A new note on the same commit. You’re still holding main.|git switch loud=Now you’re holding the other one. Nothing else has changed.|git commit=A new commit, and loud goes with it. Main stays where it was.|git switch main=Back to the old note. The folder looks the way it did before.|git commit=Now main moves on, too. This is the moment when the lines part.',
          (i) =>
            [
              past('main:0T First songs,1K New chords', 'main*@1|loud@1'),
              past('main:0T First songs,1K New chords', 'main@1|loud*@1'),
              past('main:0T First songs,1K New chords|loud:2J<1 Loud', 'main@1|loud*@2'),
              past('main:0T First songs,1K New chords|loud:2J<1 Loud', 'main*@1|loud@2'),
              past('main:0T First songs,1K New chords,3T A verse|loud:2J<1 Loud', 'main*@3|loud@2'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'HEAD without a note',
        `You can also go straight to a commit, for example to hear what the song was like in spring: \`git switch --detach v1\`. Git calls this a [[detached HEAD]], which sounds worse than it is. You’re standing on a commit without holding a branch.

Looking around is harmless. But if you commit here, no note goes along. As soon as you leave, nothing points to your new commit anymore. Git does warn you, and the cure is one line: \`git switch -c hum\`, before you go.`,
        past(
          'main:0T First songs,1K New chords,3T A verse|:2J<0 Hum it',
          'main@3|#v1@0|HEAD@2',
          'Without a branch, only HEAD knows about June’s commit',
        ),
      ),
    ],
  ),
  1988: lesson(
    [
      page(
        'Everybody likes the loud one',
        `They’ve played it, and the loud version is staying. June’s two commits should go into \`main\`. Meanwhile, Tilda has written a second verse there, and that should stay, too.

You switch to the branch that should get something, and then you say where it comes from: \`git merge loud\`. The direction matters. \`main\` moves on, and \`loud\` stays exactly where it is.`,
        past(
          'main:0T First songs,1K New chords,4T A second verse,5T<3 Merge loud|loud:2J<1 Loud,3J Louder',
          'main*@5|loud@3|~main@4',
          'The new commit has two arrows. It’s built on both lines',
        ),
      ),
      page(
        'Three versions, not two',
        `How does Git know what belongs in the result? If it only compared the two ends, it would see a line that’s in one of them and not in the other. Was it added here, or deleted there? There’s no way to tell.

So Git takes a third version: the last commit that both lines have in common, called the [[merge base]]. If a line is the same there as with Tilda, then June has changed it. So June’s version wins.`,
        sheets(
          [
            ['Tilda’s', ['=T left at ten', '  I missed it once', '  So I count the lights']],
            ['Where both began', ['  leaves at ten', '  I missed it once', '  So I count the lights']],
            ['June’s', ['  leaves at ten', '  I missed it once', '=J SO I COUNT THE LIGHTS']],
          ],
          'Two of the pages differ in two lines. Only the third one shows who has changed which',
        ),
      ),
    ],
    [
      page(
        'Sometimes there’s nothing to merge',
        `If nobody has worked on \`main\` in the meantime, the merge base is \`main\` itself. Then there’s nothing to put together. Git just moves the note forward, which is called a [[fast-forward]]. That’s quick and tidy, but afterward you can’t see that there ever was a branch.`,
        shell(
          `git merge loud

# to keep the branch visible, try:
# git merge --no-ff -m "The loud version" loud

git log --oneline --graph`,
          'Merge in a way that keeps the *branch visible* in the picture.',
          `git merge loud ~> git merge --no-ff -m "The loud version" loud`,
          '/\\*\\s+\\w+ \\([^)]*\\) The loud version/',
          songs +
            '\n@branch loud\n@commit by=June Loud\nferry.txt~missed it once~MISSED IT ONCE\n@commit by=June Louder\nferry.txt~Across the bay~ACROSS THE BAY\n@switch main',
        ),
      ),
      page(
        'What have they brought along?',
        `Before you merge, you’ll want to see what’s coming. There’s a trap, and it consists of a single dot. Two dots compare the two ends. Three dots compare the other branch with the meeting point, so you only get what happened over there.`,
        flip(
          'main..loud=The set list seems to be deleted. June hasn’t touched it! Tilda only added it to main in the meantime.',
          'main...loud=Just June’s own changes. This is what you want to look at before a merge, and it’s what GitHub shows, too.',
          code('git diff --stat main..loud\n\n ferry.txt | 4 ++--\n set.txt   | 3 ---', [3]),
          code('git diff --stat main...loud\n\n ferry.txt | 4 ++--', [2]),
        ),
      ),
    ],
    [
      page(
        'Merge often, in the right direction',
        `If \`loud\` takes a while, it drifts away from \`main\`. June can merge the other way around in between: \`git merge main\` while holding \`loud\`. That brings the news into the branch, and the real merge at the end gets smaller.

When everything is in, the note has done its job. \`git branch -d loud\` takes it down. The small \`-d\` is careful: it refuses if there are commits that would be left without a branch. The capital \`-D\` doesn’t ask.`,
        past(
          'main:0T Songs,2T Verse,4K Chords,6T<5 Merge loud|loud:1J<0 Loud,3J<2 News,5J<4 News',
          'main*@6|loud@5',
          'Twice along the way, June has brought in what was new in main',
        ),
      ),
    ],
  ),
  1989: lesson(
    [
      page(
        'Two good ideas for one line',
        `“I missed it once.” Tilda thinks it should be twice, because that’s funnier. Kofi wants a pause in the middle, because of the bass. Both are right, and both have changed the same line on their branch.

Git compares with the version that they started from. Both have changed something here, and not to the same thing. There’s no rule for this case, so Git stops and asks. That’s a [[merge conflict]]. Nothing is broken, and nobody has made a mistake.`,
        sheets(
          [
            ['Tilda’s', ['  leaves at ten', '=T I missed it twice']],
            ['Kofi’s', ['  leaves at ten', '=K I missed it, once']],
          ],
          'Two changes, one line, one question for people',
        ),
      ),
      page(
        'How to read the marks',
        `Git writes both versions into the file, with marks around them. They look wild, but there are only three. Above the equals signs is what was on the branch you’re holding. Below is what’s coming in.

You edit the file until it’s the way it should be. That may be one of the two, or a third version that neither of them had thought of. Then the marks go out, and \`git add\` tells Git that this spot is settled.`,
        sheets([
          [
            'ferry.txt',
            [
              '  The last ferry leaves at ten',
              '! <<<<<<< HEAD',
              '=T I missed it twice',
              '! =======',
              '=K I missed it, once',
              '! >>>>>>> kofi',
              '  So I count the lights',
            ],
          ],
        ]),
      ),
    ],
    [
      page(
        'Write the third version',
        `In this merge, the pause and the joke fit together. The \`sed\` line below stands for what you’d do in your editor: it replaces everything between the marks with one new line. Without it, the merge stays open.`,
        shell(
          `git merge kofi

# replace the marks and both lines with a new one:
# sed -i '/^<<<</,/^>>>>/c I missed it, twice' ferry.txt
# git commit -qam "Merge kofi: a pause and a joke"

cat ferry.txt
git status --short`,
          'Settle the conflict so that *both ideas* are in the song.',
          `# sed -i '/^<<<</ ~> sed -i '/^<<<</
# git commit -qam ~> git commit -qam`,
          '/ten\\nI missed it, twice\\nSo I count/',
          songs +
            '\n@branch kofi\n@commit by=Kofi A pause\nferry.txt~missed it once~missed it, once\n@switch main\n@commit Twice is funnier\nferry.txt~missed it once~missed it twice',
        ),
      ),
      page(
        'What if I’m stuck?',
        `A conflict in the middle of the night isn’t the time for brave decisions. There’s always a way back, and there’s a view that helps many people more than anything else: the one that also shows the old line.`,
        choose(
          'git merge --abort|git restore --conflict=diff3|git restore --theirs',
          [
            'With {}, everything is as it was before the merge. You can sleep on it, or call Kofi.',
            'With {}, Git adds the line that both started from, between two more marks. Now you can see what each of them wanted to change, not only what it says now.',
            'With {}, you take over Kofi’s version of the whole file. That’s right for files that a program writes, and nearly always wrong for a song.',
          ],
          (i) =>
            [
              trays('Your desk:ferry.txt=1|The box:ferry.txt=1|Last commit:ferry.txt=1'),
              code(
                '<<<<<<< ours\nI missed it twice\n||||||| base\nI missed it once\n=======\nI missed it, once\n>>>>>>> theirs',
                [3],
              ),
              code('The last ferry leaves at ten\nI missed it, once\nSo I count the lights', [1]),
            ][i],
        ),
      ),
    ],
    [
      page(
        'How often does it happen?',
        `Researchers have looked at 36,122 merges in 143 open source projects. In about one of five, Git had to ask. Between projects, the numbers are far apart: some hardly ever have conflicts, others in every second merge.

Two things make the difference, and both are in your hands. Small branches that live for a day or two meet fewer changes. And a band that talks about who’s working on the chorus has settled most conflicts before Git gets to see them.`,
        lengths(
          'Merged without a question:80.7|Git had to ask:19.3',
          '%',
          'Brindescu and colleagues, 2020',
        ),
      ),
    ],
  ),
  1990: lesson(
    [
      page(
        'A new beginning for old work',
        `Tilda has two commits on a branch of their own. Since they started, \`main\` has moved on. Tilda could merge. But there’s a second way: pretend that the two commits were only written today, on top of the newest \`main\`.

That’s what \`git rebase main\` does. It takes the commits off, one after another, and plays them again on the new spot. The result is a straight line that reads like a story, without a detour.`,
        past(
          'main:0T First songs,1K New chords,2J Drums,3T Verse,4T Ending|:~1.5T<0 Verse,~2.5T Ending',
          'main@2|verse*@4',
          'The dashed commits are the originals. The two on the right are copies with new names',
        ),
      ),
      page(
        'Copies, not moves',
        `People say that rebase “moves” commits. It’s better to think of copies. The content of each commit is the change played again, but the one before it is a different one now. So the name is different, too, as you’ve seen in the third lesson.

The originals are still there for a while, and the reflog knows them. And if a change doesn’t fit on the new spot, Git stops there and asks, just like in a merge. \`git rebase --continue\` goes on, \`git rebase --abort\` puts everything back.`,
        compare(
          'Merge=Keeps everything as it happened, with one commit that ties the lines together.',
          'Rebase=Tells it as if it had been one after the other.',
          past('main:0T Songs,2K Chords,4T<3 Merge|verse:1T<0 Verse,3T Ending', 'verse*@4'),
          past('main:0T Songs,1K Chords,2T Verse,3T Ending', 'verse*@3'),
        ),
      ),
    ],
    [
      page(
        'Try both, on the same songs',
        `The songs are the same after both commands, down to the last letter. Only the way there is told differently. Run it once with \`merge\`, then change the word, and compare the two pictures.`,
        shell(
          `git switch -q verse
before=$(git rev-parse --short HEAD)

git merge -q main               # or: git rebase -q main

git log --oneline --graph
echo "was $before, is $(git rev-parse --short HEAD)"`,
          'Get a *straight line* without a merge commit.',
          'git merge -q main               # or: git rebase -q main ~> git rebase -q main',
          '/^(?![^]*Merge branch)[^]*An ending\\n\\* \\w+ A second verse\\n\\* \\w+ \\(main\\)/',
          songs +
            '\n@branch verse\n@commit A second verse\nferry.txt+=The bakery takes in the chairs\n@commit An ending\nferry.txt+=And somebody waits\n@switch main\n@commit by=Kofi New chords\nchords.txt=Am F C G',
        ),
      ),
      page(
        'The one rule about rebase',
        `Everything that gets a new name is a stranger to everybody who has the old one. If a branch is only on your laptop, nobody will ever notice. If others have it, they now have songs that no longer exist for you.`,
        walk(
          'Kofi has it, too=Both have the commit “Verse”, and it has the same name in both places.|Tilda rebases=“Verse” now has a new name at Tilda’s. Kofi knows nothing about it.|Kofi pulls=Git sees two different commits and dutifully merges them. The verse is in the history twice.',
          (i) =>
            [
              past('main:0T Songs,1K Chords|verse:2T<0 Verse', 'main@1|verse*@2', 'Kofi’s copy'),
              past('main:0T Songs,1K Chords,3T Verse|:~2T<0 Verse', 'main@1|verse*@3', 'Tilda’s copy'),
              past(
                'main:0T Songs,1K Chords,3T Verse,4K<2 Merge|:2T<0 Verse',
                'main@1|verse*@4',
                'Kofi’s copy',
              ),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Merge or rebase?',
        `There are teams that argue about this for years. You don’t have to. Your own branch, which nobody else is working on, you can rebase as you like, and many people do it every morning to stay close to \`main\`. Lines that others are building on, you leave alone and merge.

If a rebased branch is already on the server, \`git push\` is refused, because the server still has the old commits. How to deal with that without hurting anybody comes in the next unit.`,
        tiles(
          'Only you have it=Rebase. You get a straight line, and small conflicts instead of one big one.|Others build on it=Merge. All names stay valid, and nobody has to repair anything.|You don’t know=Then treat it as if others had it.',
        ),
      ),
    ],
  ),
  1991: lesson(
    [
      page(
        'Nobody wants to read “now really”',
        `This is what an honest evening looks like. Something works, you commit. A typo, you commit. It should be that way, since each of these little saves has kept you safe.

But for the others, this list is worthless. June wants to know what has changed about the song, and not how often somebody mistyped. So before you show your branch to anybody, you tidy up. It’s the difference between your notes and a letter.`,
        term(
          'songs',
          `$ git log --oneline main..verse
8c1f0d2 now really
5e77ab1 delete the test
a90c3f4 just a test
31bd5c8 set list again
77e2f90 fix
c04a6de typo
f3b8812 New set list
02d9e6b wip
be51f47 Second verse`,
        ),
      ),
      page(
        'A to-do list for Git',
        `\`git rebase -i main\` doesn’t start right away. First, it opens your editor with a list: all commits of your branch, the oldest one at the top, and a word in front of each. You change the words and the order, save, and close. Then Git works through the list from top to bottom.

If a line is missing in the end, the commit is missing, too. And if you delete all of them, Git doesn’t do anything. That’s your emergency exit.`,
        code(
          'pick  be51f47 Second verse\nfixup 02d9e6b wip\nfixup c04a6de typo\nfixup 77e2f90 fix\npick  f3b8812 New set list\nfixup 31bd5c8 set list again\ndrop  a90c3f4 just a test\ndrop  5e77ab1 delete the test',
          [0, 4],
          'Two commits remain. Everything else goes into one of them, or away',
        ),
      ),
    ],
    [
      page(
        'Edit the list yourself',
        `Below, you’re not writing commands, but the to-do list itself. The words before the names are what counts. \`fixup\` puts a commit into the one above it and forgets its message. \`squash\` does the same, but keeps both messages. \`reword\` lets you change the text.`,
        shell(
          `pick HEAD~3 Second verse
pick HEAD~2 wip
pick HEAD~1 typo
pick HEAD   New set list

# Lines with # don't count, just as in the real list`,
          'Let *wip* and *typo* disappear into the second verse.',
          'pick HEAD~2 wip ~> fixup HEAD~2 wip\npick HEAD~1 typo ~> fixup HEAD~1 typo',
          '/New set list\\n set[^\\n]*\\n[^\\n]*\\n\\w+ Second verse/',
          songs +
            '\n@branch verse\n@commit Second verse\nferry.txt+=The bakary puts out the chairs\n@commit wip\nferry.txt+=A dog walks home alone\n@commit typo\nferry.txt~bakary~bakery\n@commit New set list\nset.txt=Paper Boats\\nThe Last Ferry\n@plan\n> git rebase -i main\n> git log --oneline --stat main..verse',
        ),
      ),
      page(
        'How large should a commit be?',
        `There’s no number, but there’s a question that settles most cases: could you take back this commit alone, and would the rest still make sense? Drag the slider and see what a branch of 24 changed lines feels like for somebody who has to read it.`,
        dial(
          'Commits',
          '1|2|*4|12|24',
          (n) =>
            `24 lines in {} ${n === 1 ? 'commit' : 'commits'}: ${{ 1: 'one name for everything. Taking back a part means doing it by hand.', 2: 'the verse and the set list. Each has a name, and each can go alone.', 4: 'still good, if there are four things. If two of them are called “fix”, it’s two too many.', 12: 'two lines each. Whoever reads this has to put the story together first.', 24: 'that’s not a history anymore. It’s a recording of your keyboard.' }[n]}`,
          (n) =>
            past(
              'main:0T main,' +
                Array.from({ length: n === 24 ? 12 : n }, (_, i) => `${i + 1}T`).join(','),
              `verse*@${n === 24 ? 12 : n}`,
              n === 24 ? 'And as many again' : '',
            ),
        ),
      ),
    ],
    [
      page(
        'Even shorter: say it right away',
        `If you notice a mistake in an earlier commit while you’re working, you don’t need to remember it. \`git commit --fixup\` followed by the name of that commit makes a small commit that knows where it belongs. Later, \`git rebase -i --autosquash main\` puts each of them in the right place, and you only have to say yes.

Since 2026, there’s also a new command for the most common cases, \`git history\`. It can change the message of an old commit, or split one, without any list. It’s still marked as experimental, so check your version before you rely on it.`,
        story(
          'Commit=“Second verse”, a day ago. Since then, you’ve worked on other things.|Notice=There’s a typo in the second verse.|Fixup=`git commit --fixup be51f47` makes a commit called “fixup! Second verse”.|Tidy up=With `--autosquash`, it slips under its commit on its own.',
        ),
      ),
    ],
  ),
  1992: lesson(
    [
      page(
        'Thursday: the print shop calls',
        `The concert is on Saturday. The program went to the print shop last week, and now they’re calling: does it really start at seven? No. At eight. June corrected that on \`main\` yesterday, in two places.

But \`main\` has moved on since last week. There’s a third verse with “la la la” in it, and a song that nobody can play yet. If they print \`main\`, all of that will be in it. They need the version from last week, with exactly one correction.`,
        past(
          'main:0T Songs,1K Order,2T La la la,3J Eight,4K Harbor,5J Poster',
          'main*@5|#v1.0@1',
          'June’s two corrections are at 3 and 5, with unfinished work around them',
        ),
      ),
      page(
        'A note that stays put',
        `A branch moves on with each commit. For “this is what we printed”, that’s no good. You need a [[tag]], a note that never moves. \`git tag -a v1.0 -m "As printed"\` puts one up, with a name, a date, and a message.

The numbers follow a habit that’s common for programs: large changes, small additions, corrections. It’s called [[semantic versioning]]. Then everybody can tell from the number alone what to expect.`,
        anatomy('1:won’t fit the old one|.0:something new, the old still works|.1:only a correction'),
      ),
    ],
    [
      page(
        'Put your half-finished work aside',
        `Tilda is in the middle of a verse when the phone rings. It’s not worth a commit yet, but it’s in the way. \`git stash\` takes everything that’s changed on the desk and puts it on a pile. \`git stash pop\` brings it back.`,
        shell(
          `git stash                    # clear the desk
git switch -q -c gig v1.0    # last week's version
git log --oneline -1

git switch -q main
# git stash pop              # and back to work

git status --short`,
          'Get the *half-finished line* back onto the desk at the end.',
          '# git stash pop              # and back to work ~> git stash pop',
          '/ M ferry\\.txt/',
          `${songs}
@tag v1.0 As printed
@commit by=June Doors at eight
set.txt+=Doors open at 8
@desk
ferry.txt+=And then, la la`,
        ),
      ),
      page(
        'Pick a single cherry',
        `Now the actual trick. \`git cherry-pick\` takes one commit from anywhere, works out what it has changed, and does the same thing where you are right now. It’s a rebase for a single commit, and again, it’s a copy.`,
        parts(
          'row',
          'Start at the tag=`git switch -c gig v1.0` gives you last week’s version, with a branch of its own.|Pick the first=`git cherry-pick` and the name of “Doors at eight”. Only this change comes along.|Pick the second=The poster has the wrong time, too. A correction often consists of more than one commit.|Put up a tag=`git tag -a v1.0.1 -m "Eight o’clock"`. That’s what goes to the print shop.',
        ),
      ),
    ],
    [
      page(
        'Unit two at a glance',
        `The rule behind it is worth more than the commands: fix it on \`main\` first, and then copy the fix to the old version. If you do it the other way around, somebody will forget to bring it to \`main\`, and the mistake is back in the next version.

From here on, there’s more than one laptop. How do Kofi’s commits get to Tilda, and who decides what goes into the song?`,
        cheat(
          'Many versions at once',
          'A new line of work: git switch -c loud|Bring it in: git merge loud|What would it bring?: git diff main...loud|My branch on top of the news: git rebase main|Tidy up before others look: git rebase -i main|Only this one commit: git cherry-pick 3e1f0aa|Mark what went out: git tag -a v1.0 -m "..."',
        ),
      ),
    ],
  ),
}
