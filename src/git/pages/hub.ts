import {
  cheat,
  choose,
  code,
  columns,
  dial,
  lesson,
  page,
  parts,
  past,
  request,
  sheets,
  story,
  term,
  tiles,
  trays,
  walk,
  waffle,
} from '../../read/model.ts'
import { shell } from '../../run/model.ts'
import { people } from '../made.ts'

const crew = people('tilda kofi june')
export default {
  1993: lesson(
    [
      page(
        'Kofi doesn’t get the newest version',
        `Kofi has a new laptop and needs the songs. In the shared folder, that would mean copying the newest files. With \`git clone\`, Kofi gets everything: each version since the first evening, all branches, and who wrote what.

So GitHub isn’t the place where the real songs are. It’s one more copy that everybody has agreed to meet at. If it’s down for an afternoon, all three can go on committing. And if it burned down, any laptop could replace it.`,
        trays(
          'Tilda:all 5 commits=5|GitHub:all 5 commits=5|Kofi:all 5 commits=5',
          'push:0>1|clone:1>2',
          'Three complete copies. Only habit makes the one in the middle special',
        ),
      ),
      page(
        'A photo of somebody else’s branch',
        `Your copy remembers the address it came from and calls it \`origin\`. It also remembers where \`main\` was over there the last time you looked. That note is called [[origin/main]], and it’s a photo: it doesn’t change by itself when Kofi pushes something.

\`git fetch\` takes a new one. It brings all the new commits along, but your own branch and the files on your desk stay as they are. That’s why you can always run it without thinking.`,
        past(
          'main:0T First songs,2K Chords,4K Bass line',
          'main*@0|^origin/main@4',
          'After a fetch: two of Kofi’s commits are here, but not yet in Tilda’s song',
        ),
      ),
    ],
    [
      page(
        'Look first, then take it',
        `The first \`git status\` says that all is well. It isn’t lying. It compares with the old photo, and only \`git fetch\` takes a new one. After that, you can read at leisure what Kofi has done, before it gets into your song.`,
        shell(
          `cd ~/tilda
git status -sb                # says: all is well
git fetch -q
git status -sb                # and now?
git log --oneline main..origin/main

# git merge -q origin/main    # bring it in
ls`,
          'Bring *Kofi’s files* onto Tilda’s desk.',
          '# git merge -q origin/main    # bring it in ~> git merge -q origin/main',
          '/^bass\\.txt/',
          people() +
            '\n@at kofi\n@commit Chords\nchords.txt=Am F C G\n@commit Bass line\nbass.txt=A A F F\n@push\n@at tilda',
        ),
      ),
      page(
        'Refused, and that’s a good thing',
        `Sooner or later, you’ll see \`! [rejected]\` when you push. It looks like an error, but it’s a kindness. GitHub only accepts a push if nothing gets lost by it.`,
        walk(
          'Both write=Tilda and Kofi start from the same commit, and each of them writes something.|Kofi is faster=Kofi pushes first. GitHub now has Kofi’s commit.|Tilda is refused=Tilda’s main doesn’t contain Kofi’s commit. If GitHub accepted it, the chords would be gone.|Tilda pulls=Fetch and merge in one go. Now Tilda’s main contains both.|Tilda pushes again=This time, nothing gets lost, so GitHub just moves its note forward.',
          (i) =>
            [
              past('main:0T Songs,2T Verse|:1K<0 Chords', 'main*@2', 'All commits, on both laptops'),
              past('main:0T Songs,1K Chords', 'main@1', 'GitHub'),
              past('main:0T Songs,1K Chords|:~2T<0 Verse', 'main@1', 'GitHub'),
              past('main:0T Songs,2T Verse,3T<1 Merge|:1K<0 Chords', 'main*@3|^origin/main@1', 'Tilda'),
              past('main:0T Songs,2T Verse,3T<1 Merge|:1K<0 Chords', 'main@3', 'GitHub'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'The question that comes with git pull',
        `\`git pull\` is \`git fetch\` plus one more step. If you’ve both written something, Git wants to know which one: tie the lines together with a merge, or play your commits again on top of the news?

It asks once, and you can answer for good. Many people choose the second, because it doesn’t leave a merge commit for every cup of coffee. Your own commits only get new names, and nobody has seen them yet anyway.`,
        term(
          'tilda',
          `$ git pull
hint: You have divergent branches and need to specify
hint: how to reconcile them.
hint:   git config pull.rebase false  # merge
hint:   git config pull.rebase true   # rebase
fatal: Need to specify how to reconcile divergent
branches.
$ git config --global pull.rebase true
$ git pull
Successfully rebased and updated refs/heads/main.`,
          [7],
        ),
      ),
    ],
  ),
  1994: lesson(
    [
      page(
        'It’s a question with a button',
        `June wants softer drums. The commits are on a branch called \`softer\`, and pushing that doesn’t bother anybody, because \`main\` stays as it is. Now June asks the others: would you have a listen, and may it go in?

On GitHub, that’s a [[pull request]]. Git itself doesn’t know it. GitLab calls it a merge request, but it’s the same thing: two branches, everything that’s different, a place to talk about it, and in the end a button.`,
        request(
          '12 Softer drums',
          'softer > main',
          [
            'J The words get lost in the verse. Can we try brushes?',
            'K Yes! Could the chorus stay loud?',
            '· June added a commit: Sticks in the chorus',
            'K+ Now it breathes',
            '+ The check has passed',
          ],
          'open',
        ),
      ),
      page(
        'Write it for somebody without your head',
        `You’ve thought about the drums for three evenings. Kofi hasn’t. Kofi is on a train and has ten minutes. The code or the notes show *what* you’ve changed. What they can’t show is why, what else you’ve tried, and where you aren’t sure yourself.

Four short lines are usually enough. If you notice while writing that you need “and also” three times, you’ve got three requests.`,
        sheets(
          [
            [
              'Softer drums in the verse',
              [
                '= Why',
                '  Nobody understands the words at the back.',
                '= What',
                '  Brushes in the verse. The chorus stays as it was.',
                '= How to try it',
                '  Play the second verse at half volume.',
                '= Not sure about',
                '  The change from brushes to sticks. Is it too fast?',
              ],
            ],
          ],
          'What, why, how to try it, and an honest question',
        ),
      ),
    ],
    [
      page(
        'Ask without leaving the terminal',
        `You can click a request together on the website. Or you use \`gh\`, a small program from GitHub. It knows from your folder which repository and which branch you mean. Before it can ask, the branch has to be up there.`,
        shell(
          `cd ~/june
git switch -q -c softer
echo "Verse: brushes, please" > drums.txt
git add . && git commit -qm "Brushes in the verse"
git push -q -u origin softer

# gh pr create --title "Softer drums" --body "I can't hear the words"

gh pr list`,
          'Ask the band *for real*, and find your request in the list.',
          '# gh pr create ~> gh pr create',
          '/#1\\s+Softer drums\\s+softer/',
          crew,
        ),
      ),
      page(
        'Three kinds of answer',
        `If you’re asked, you look through the changes and leave remarks at single lines. In the end, you choose what your answer means. People often forget that the first one exists.`,
        choose(
          'Comment|Approve|Request changes',
          [
            'With {}, you’ve said something, and nothing is decided. That’s good for questions, and when you only know about a part of it.',
            'With {}, you say that it’s better than what’s in there now. It doesn’t have to be the way you would have done it.',
            'With {}, you hold it up until you’ve looked again. So say exactly what’s missing, and be there when the answer comes.',
          ],
          (i) =>
            [
              request('12 Softer drums', 'softer > main', [
                'K What happens in the bridge? Do you pause there?',
              ]),
              request('12 Softer drums', 'softer > main', [
                'K+ I’d count in more slowly, but that’s taste. In with it!',
              ]),
              request('12 Softer drums', 'softer > main', [
                'K! In bar 9, the count is one short. Then the bass is alone.',
              ]),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Small ones get read',
        `Google has looked into nine million of its own reviews. Half of the changes had no more than 24 lines, and the answer usually came in less than four hours. The two belong together. For 20 lines, somebody finds a moment between two things. For 900 lines, you need a free afternoon, and nobody has one.

The large ones aren’t even read more carefully. At some point, everybody just scrolls. If something big has to happen, cut it into steps that each make sense alone. You’ll do that in a moment.`,
        waffle('Changes with fewer than ten files:90|Larger ones:10'),
      ),
    ],
  ),
  1995: lesson(
    [
      page(
        'Everybody agrees. And now?',
        `Kofi has said yes to Tilda’s second verse. The branch has three commits: the verse, one called “wip”, and one called “typo”. Meanwhile, Kofi has added chords to \`main\`.

Next to the green button, GitHub has a small arrow, and behind it there are three ways to bring the branch in. The songs are exactly the same after each of them. What’s different is the story that \`main\` tells about it, and what you can still do with it in a year.`,
        past(
          'main:0T First songs,2K Chords|verse:1T<0 Second verse,3T wip,4T typo',
          'main@2|verse@4',
          'Before the button: three commits are waiting',
        ),
      ),
      page(
        'The same songs, told three times',
        `*Merge* ties both lines together and keeps every step. *Squash* makes one single commit of the whole branch, and its name is the title of the request. *Rebase* plays the commits again one by one, on top of \`main\`.

GitHub always makes new copies for the last two, even where it wouldn’t be necessary. So the names on your own branch are no longer the ones in \`main\`.`,
        story(
          'Merge=Everything is there, including the loop.|Squash=One request, one commit.|Rebase=Every step, but in a straight line.',
          (i) =>
            [
              past('main:0T,2K,4T<3|:1T<0,2T,3T', 'main@4'),
              past('main:0T,1K,2T', 'main@2'),
              past('main:0T,1K,2T,3T,4T', 'main@4'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Press each button once',
        `This is the situation from the picture, and Kofi presses the button. Try all three words, one after another, and watch how the picture of \`main\` changes. For three commits of which two are called “wip” and “typo”, one of them fits better than the others.`,
        shell(
          `cd ~/kofi
gh pr merge 1 --merge         # or --squash, or --rebase

git pull -q
git log --oneline --graph`,
          'Bring in the second verse as *one single* commit.',
          'gh pr merge 1 --merge         # or --squash, or --rebase ~> gh pr merge 1 --squash',
          '/Second verse \\(#1\\)\\n\\* \\w+ Chords/',
          people() +
            `
@at tilda
@branch verse
@commit Second verse
ferry.txt+=The bakary takes in the chairs
@commit wip
ferry.txt+=A dog walks home alone
@commit typo
ferry.txt~bakary~bakery
@push -u origin verse
@run gh pr create --title "Second verse" --body "It was too short"
@at kofi
@commit Chords
chords.txt=Am F C G
@push`,
        ),
      ),
      page(
        'What will you want to do later?',
        `You only notice the difference when you need the history again. Choose what you’d like to do in a year, and see which button would have been good for it.`,
        choose(
          'take it all back|take back one step|find out why',
          [
            'If you want to {}, squash is the easiest: one `git revert`, and the verse is gone. After a merge, it works with `-m 1`. After a rebase, you have to collect the commits yourself.',
            'If you want to {}, squash has nothing for you anymore. Merge and rebase have kept the steps, as long as they were worth keeping.',
            'If you want to {}, every way leads to the request. Its number is in the message after a merge or a squash. After a rebase, you have to look it up on GitHub.',
          ],
          (i) =>
            [
              past('main:0T Songs,1K Chords,2T Verse #12,3K Revert', 'main*@3', 'After a squash'),
              past('main:0T Songs,1T Verse,2T A dog,3T Chairs,4K Revert', 'main*@4', 'After a rebase'),
              code('$ git log -1 --format=%s ferry.txt\nSecond verse (#12)', [1]),
            ][i],
        ),
      ),
    ],
    [
      page(
        'The branch that doesn’t know it’s finished',
        `After the button, the branch can go. GitHub deletes its own copy if you’ve ticked that. On your laptop, \`git fetch --prune\` clears away the old photos.

Your own branch is still there, though, and after a squash, \`git branch -d\` refuses. From Git’s point of view, your three commits never made it into \`main\`. Only a new one did that happens to have the same content. If the request says “Merged”, the capital \`-D\` is right. And don’t keep working on the old branch. Start a new one from \`main\`, or your old commits will turn up again.`,
        term(
          'tilda',
          `$ git fetch --prune
 - [deleted]         (none)     -> origin/verse
$ git branch -d verse
error: the branch 'verse' is not fully merged.
If you are sure you want to delete it,
run 'git branch -D verse'
$ git branch -D verse
Deleted branch verse (was 64ad94e).`,
          [3],
        ),
      ),
    ],
  ),
  1996: lesson(
    [
      page(
        'Rules for tired evenings',
        `On Saturday at midnight, Kofi wanted to quickly fix something and pushed straight to \`main\`. On Sunday morning, the chorus was gone. Nobody was angry. But since then, the band has had a few rules for \`main\`, and GitHub makes sure they’re kept.

Changes only come in by request. Somebody else has to say yes. The check has to be green. And nobody may push over it with force. That has nothing to do with distrust: the rules mostly protect you from yourself.`,
        request(
          '15 Louder chorus',
          'loud > main',
          [
            'J It’s only one line',
            '- The check has failed: line 3 is too long to sing',
            '· One more yes is needed',
            '· Merging is blocked',
          ],
          'open',
          'The button is there, but it’s gray for everybody',
        ),
      ),
      page(
        'Whoever knows it best',
        `Not everybody has to look at everything. A file called [[CODEOWNERS]] says who knows what: on the left a pattern, on the right one or more people. If a request changes a drum part, GitHub asks June on its own. You can also make June’s yes a condition.

When several lines fit a file, only the *last* one counts. So the general ones go to the top and the exceptions below. And the file has to be in \`main\`, since otherwise anybody could make themselves the owner in their own request.`,
        code(
          '# .github/CODEOWNERS\n*              @kofi\nsongs/         @tilda\n*-drums.txt    @june',
          [3],
          'songs/ferry-drums.txt fits all three lines. June is asked',
        ),
      ),
    ],
    [
      page(
        'The way that’s still open',
        `The rule says no, but it also says how it does work. The commit isn’t lost. It’s on your laptop, and only needs a branch of its own to go up there and be asked about.`,
        shell(
          `cd ~/tilda
echo "The bakery takes in the chairs" >> ferry.txt
git commit -qam "One more line"

git push                    # straight into the song?

# git push -q origin main:more     # to a branch called more
# gh pr create --head more --title "One more line" --body "Too much?"
gh pr list`,
          'Get the line to the others *with a request*.',
          `# git push -q origin main:more     # to a branch called more ~> git push -q origin main:more
# gh pr create --head ~> gh pr create --head`,
          '/#1\\s+One more line/',
          crew + '\n@rule main pull reviews=1',
        ),
      ),
      page(
        'A cover version',
        `Sol doesn’t belong to the band, but plays the ferry song on the piano and would like to share it. Strangers can’t push here. Still, they can do everything they need, and nobody has to give them a key. Tap the stations.`,
        parts(
          'row',
          'Fork=A copy of the whole repository on GitHub that belongs to Sol. Sol can do anything there.|Clone=From the copy to the laptop. The band’s repository gets a second name here, `upstream`.|Branch=Sol works on a branch as usual and pushes it to the copy.|Request=From Sol’s copy to the band’s `main`. The band sees it like any other request.|Keep up=`git fetch upstream` brings the band’s newest songs. `gh repo sync` does it for the copy.',
        ),
      ),
    ],
    [
      page(
        'The door is open. For how many?',
        `This is how most of the free software in the world is made: strangers improve something and ask. In 2026, that became more difficult. More and more requests are written by AI agents, within minutes, and each one has to be read by a person in the evening.

GitHub has reacted. Since 2026, you can limit requests to people you’ve invited, or how many a stranger may have open at once. The old courtesy helps even more: before you build something large, open an issue and ask if they want it. And only send what you’ve tried and understood yourself.`,
        columns(
          'March:17|September:40',
          '%',
          'Pull requests started by AI agents in 2026, from GitHub. In September, it was “more than 40”',
        ),
      ),
    ],
  ),
  1997: lesson(
    [
      page(
        'Deleted. But not gone',
        `Kofi has built a small program for tickets, and it contains the key to the band’s account at Bandpay. It’s pushed to a public repository, noticed five minutes later, and deleted with the next commit. Phew?

No. You’ve known since the first lesson that Git forgets nothing. The key is still in the commit before, in every clone and every fork. And there are programs that do nothing all day but search new commits for keys. In 2025, people put 28.65 million new ones into public commits on GitHub.`,
        term(
          'kofi',
          `$ git log --oneline
9d1c2e7 Oops, take the key out
58cd739 Sell tickets
$ ls
tickets.py
$ git show 58cd739:pay.env
BANDPAY_KEY=band_live_8Qz4tR7mW2xK9pLc`,
          [6],
        ),
      ),
      page(
        'First make it useless',
        `The instinct says: remove it, quickly, before anybody sees it. But you can’t know who has already seen it. There’s only one step that helps against everybody at once, and that’s to replace the key and switch off the old one. After that, it’s just a string of letters.

It sounds obvious, and yet it’s often left out. Of the keys that were found in 2022 and worked at the time, 64% still worked in 2026.`,
        story(
          'Replace=Make a new key, and switch the old one off.|Look=What was it used for since then? Most services keep a list.|Clean up=Remove it from the history, if that’s still worth the trouble.|Lock the door=Keep keys out of the folder, and let GitHub check every push.',
        ),
      ),
    ],
    [
      page(
        'Search all of the past',
        `\`grep\` only searches the files that are there today. \`git log -S\` searches the history: it lists all commits that have added or removed a certain text. You’d do this before you make a private repository public.`,
        shell(
          `cd ~/kofi
grep -r "band_live_" . | wc -l     # today's files: nothing

# git log --oneline -S "band_live_"  # all versions
# git show HEAD~1:pay.env`,
          'Find *the key* that nobody can see anymore.',
          `# git log --oneline -S "band_live_"  # all versions ~> git log --oneline -S "band_live_"
# git show ~> git show`,
          '/BANDPAY_KEY=band_live_/',
          people() +
            `
@at kofi
@commit Sell tickets
pay.env=BANDPAY_KEY=band_live_8Qz4tR7mW2xK9pLc
tickets.py=print("Two tickets, please")
@commit Oops, take the key out
-pay.env
.gitignore=pay.env`,
        ),
      ),
      page(
        'Every take counts',
        `The band also records. One take is 40 MB. Text can be packed tightly, sound hardly at all, so each version costs its full size, and everybody who clones the songs has to download all of them. Set how often the recording has changed.`,
        dial(
          'Takes',
          '1|3|*10|25|60',
          (n) =>
            `After {} ${n === 1 ? 'take' : 'takes'}, a clone weighs ${n * 40 >= 1000 ? (n * 40) / 1000 + ' GB' : n * 40 + ' MB'}. ${n < 3 ? 'That’s no problem yet.' : n < 25 ? 'Kofi goes to make coffee.' : 'Even if you delete them all today, it stays that way.'} With Git LFS, the history only holds a note for each take, and you download just the newest one.`,
          (n) =>
            columns(`All takes in Git:${n * 40}|With Git LFS:40`, ' MB', 'What a fresh clone downloads'),
        ),
      ),
    ],
    [
      page(
        'Where it belongs instead',
        `GitHub refuses files over 100 MB, and it looks for known kinds of keys in every push. Both only help you against accidents. It’s better if these things never end up in the folder, or if \`.gitignore\` knows them before the first commit.

And if you really do have to rewrite the history, there’s a program for it called \`git filter-repo\`. After that, all commits have new names, everybody has to clone again, and the forks still have the old version. That’s why it’s the last step and not the first.`,
        tiles(
          'Keys=In a secret store, or in a file that `.gitignore` lists. The program reads it when it starts.|Recordings=In Git LFS, or attached to a release. Git only holds a note about them.|Things a program makes=Nowhere. Whoever needs them can make them again.',
        ),
      ),
    ],
  ),
  1998: lesson(
    [
      page(
        'A week, and a habit',
        `By now, the three of them work as many teams do. Whoever has an idea makes a small branch from the newest \`main\`. After a day or two, it’s a request, somebody has a listen, and it goes in. Then the branch is thrown away. \`main\` can be played at any time.

It’s called the GitHub flow, and it hardly has any rules. What makes it work is that everything stays small: short branches, few conflicts, quick answers. Only if several versions have to live side by side for a long time do you need more.`,
        past(
          'main:0T Songs,2T #1,4K #2,6J #3|a:1T<0 Verse|b:3K<2 Bass|c:5J<4 Drums',
          'main@6',
          'One week, three people. No branch gets older than a day',
        ),
      ),
      page(
        'Two people, one commit',
        `“I missed it, twice.” The line that solved the quarrel wasn’t Tilda’s and wasn’t Kofi’s. They found it on Wednesday, when they asked each other what they really wanted. A commit only has one author, though.

There’s a habit for that. At the end of the message, after an empty line, you write \`Co-authored-by\` with a name and address. GitHub understands it and shows both of them. If somebody asks who had the idea in three years, the answer is right there.`,
        code(
          'A pause and a joke\n\nTilda wanted it to happen twice. Kofi needed\na pause for the bass. Now it has both.\n\nCo-authored-by: Tilda <tilda@band.example>\nCo-authored-by: Kofi <kofi@band.example>',
          [5, 6],
        ),
      ),
    ],
    [
      page(
        'The request can’t go in',
        `June has already brought in Tilda’s line. Now Kofi’s request touches the same one, and GitHub can’t merge it by itself. Kofi solves that on the branch, not on \`main\`: bring in the news, write the third version, push. The request notices on its own.`,
        shell(
          `cd ~/kofi
git fetch -q
git merge -q origin/main        # Tilda's line is in there

# sed -i '/^<<<</,/^>>>>/c I missed it, twice' ferry.txt
# git commit -qam "Keep the pause and the joke" && git push -q

gh pr merge 1 --squash
git show origin/main:ferry.txt | sed -n 2p`,
          'Write the *third version*, so that the request can go in.',
          `# sed -i '/^<<<</ ~> sed -i '/^<<<</
# git commit -qam ~> git commit -qam`,
          '/request band\\/songs#1 \\(A pause\\)/',
          `${crew}
@at kofi
@branch pause
@commit A pause for the bass
ferry.txt~missed it once~missed it, once
@push -u origin pause
@run gh pr create --title "A pause" --body "The bass comes in there"
@at tilda
@branch joke
@commit Twice is funnier
ferry.txt~missed it once~missed it twice
@push -u origin joke
@run gh pr create --title "Twice" --body "It's funnier"
@at june
@run gh pr merge 2 --squash`,
        ),
      ),
      page(
        'The week in five pictures',
        `Monday to Friday, told by the history on GitHub. Everything you see here was in one of the last seventeen lessons.`,
        walk(
          'Monday=Tilda and Kofi each make a branch from main. Both are thinking about the second line.|Tuesday=Tilda’s request goes in first. Kofi’s has a conflict now.|Wednesday=They talk. Kofi brings main into the branch and writes the line that has both.|Thursday=June has a listen, says yes, and presses the button.|Friday=A tag for the concert. The branches are gone, and the songs stay.',
          (i) =>
            [
              past('main:0T Songs|joke:2T<0 Twice|pause:1K<0 A pause', 'main@0|joke@2|pause@1'),
              past('main:0T Songs,3T Twice #2|pause:1K<0 A pause', 'main@3|pause@1'),
              past('main:0T Songs,3T Twice #2|pause:1K<0 A pause,4K<3 Both', 'main@3|pause@4'),
              past(
                'main:0T Songs,3T Twice #2,5K A pause #1|pause:1K<0 A pause,4K<3 Both',
                'main@5|pause@4',
              ),
              past('main:0T Songs,1T Twice #2,2K A pause #1', 'main@2|#v1.1@2'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'The whole course on one card',
        `Git has more than a hundred commands, and you’ve just used about thirty. That’s more than most people need in a year. If you get lost, three questions help: where is \`HEAD\`, which branches are there, and what does GitHub know? \`git status\` and \`git log --oneline --graph --all\` answer them all.

And if something goes wrong, take your hands off the keyboard for a moment. What was committed once is still there.`,
        cheat(
          'Together',
          'Get everything: git clone, later git fetch|What’s new over there?: git log main..origin/main|Ask the others: gh pr create|Have a listen: gh pr checkout 12|Bring it in: gh pr merge 12 --squash|Push after a rebase: git push --force-with-lease|A key got out: replace it first',
        ),
      ),
    ],
  ),
}
