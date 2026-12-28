import { hands, sim, type Page } from '../../read/model.ts'
import { js, shell } from '../../run/model.ts'
import { songs } from '../made.ts'

export default {
  1987: [
    hands(
      'Move the notes yourself',
      'Every button is a real command. The picture shows what the repository looks like afterward. Watch which note moves along when you commit.',
      sim(
        'stickies',
        {},
        'Give the branch loud *2* commits that main doesn’t have, and main *1* that loud doesn’t have.',
        'ahead=2 behind=1',
      ),
      'You’ve just made a fork in the road. The files on the desk changed with every switch, and not a single one was copied.',
    ),
    hands(
      'A commit without a note',
      'June goes back to an old version and hums something there. Then it’s back to main. What happens to the commit? Look for the dashed circle.',
      shell(
        `git switch -q --detach v1        # back in spring
echo "Hmm, hmm, hmm" >> ferry.txt
git commit -qam "Hum it"

# git switch -q -c hum           # a note for it

git switch -q main
git log --oneline --all`,
        'Put up a note called *hum* before June leaves.',
        '# git switch -q -c hum           # a note for it ~> git switch -q -c hum',
        '/\\(hum\\) Hum it/',
        songs + '\n@tag v1\n@commit by=Kofi New chords\nchords.txt=Am F C G',
      ),
      'With a note, the commit is part of the family. Without one, it would only have the reflog, and a few weeks.',
    ),
  ],
  1988: [
    hands(
      'Find all three endings',
      'Tap a commit to put a note on it. The bright circle is the meeting point of the two. Below it says what `git merge` would do from here.',
      sim(
        'meetingpoint',
        {},
        'Move the notes until you’ve seen all *three* things that can happen.',
        'kinds>=3',
      ),
      'The meeting point decided it every time: if it’s one of the two ends, there’s nothing to put together.',
    ),
    hands(
      'Two dots or three?',
      'June has changed one file on the branch. Since then, Tilda has added a set list to main. What would the branch bring along? One dot makes the difference.',
      shell(
        `echo "They met here:"
git log --oneline -1 $(git merge-base main loud)

echo "What the branch brings:"
git diff --stat main..loud`,
        'Show *only* what June has done.',
        'main..loud ~> main...loud',
        '/brings:\\n ferry\\.txt[^\\n]*\\n 1 file/',
        `@git
@commit First songs
ferry.txt=The last ferry leaves at ten\\nI missed it once\\nSo I count the lights\\nAcross the bay
@branch loud
@commit by=June Loud
ferry.txt~missed it once~MISSED IT ONCE
@switch main
@commit A set list
set.txt=The Last Ferry\\nPaper Boats`,
      ),
      'With two dots, it looked as if June had deleted the set list. Many people have been frightened by this at some point.',
    ),
  ],
  1989: [
    hands(
      'Two people, one text field each',
      'Both versions can be edited, and Git merges after every letter. Pink comes from Tilda, blue from Kofi.',
      sim(
        'bothwrote',
        {},
        'Get rid of the conflict. *Both* of them should still have a change in the song.',
        'clash<=0 tilda>=1 kofi>=1',
      ),
      'Did you notice that a change in the line right next to it was enough for a conflict? Git wants at least one quiet line in between.',
    ),
    hands(
      'Merge like Git does',
      'The rule that decides every line, in a few lines of JavaScript. It compares both versions with the old one. Real Git has to line up added and deleted lines first, but the decision is the same.',
      js(
        `const before = ['leaves at ten', 'I missed it once', 'the lights']
const tilda  = ['left at ten',   'I missed it twice', 'the lights']
const kofi   = ['leaves at ten', 'I missed it, once', 'the stars']

const merged = before.map((old, i) => {
  if (tilda[i] === kofi[i]) return tilda[i]   // they agree
  if (tilda[i] === old) return kofi[i]        // only Kofi changed it
  if (kofi[i] === old) return tilda[i]        // only Tilda did
  return '??? ' + tilda[i] + ' / ' + kofi[i]
})

console.log(merged.join('\\n'))`,
        'Let Kofi leave the *second line* alone, and see all three rules at work.',
        "'I missed it, once' ~> 'I missed it once'",
        'left at ten\nI missed it twice\nthe stars',
      ),
      'Without the first list, the function couldn’t decide anything. That’s why Git always looks for the meeting point first.',
    ),
  ],
  1990: [
    hands(
      'Somebody already has my branch',
      'Tilda and Kofi share a branch, and Kofi has a commit of their own on top. Now something new has arrived in main. Choose how Tilda brings it in, and what Kofi does next.',
      sim(
        'replay',
        {},
        'Let Tilda *rebase*. Kofi should have nothing twice, and still have the bass.',
        'rebased>=1 twins<=0 bass>=1',
      ),
      'It worked, but only because Kofi knew about it. With a merge, a normal `git pull` would have been enough.',
    ),
    hands(
      'Built on something that’s gone',
      'Kofi’s chords were built on Tilda’s branch. That has gone into main as a single new commit, so the old ones aren’t needed anymore. Only the chords should move.',
      shell(
        `git switch -q chords
git rebase -q main             # takes the old words along

# only what comes after "words", put on top of main:
# git rebase -q --onto main words

git log --oneline main..chords`,
        'Move *only* Kofi’s two commits.',
        `git rebase -q main             # takes the old words along ~> # and nothing else
# git rebase -q --onto main words ~> git rebase -q --onto main words`,
        '/\\) More chords\\n\\w+ Chords(?![^])/',
        `${songs}
@branch words
@commit New words
ferry.txt~I missed it once~I missed it twice
@commit Better words
ferry.txt~I missed it twice~I missed it, twice
@branch chords
@commit by=Kofi Chords
chords.txt=Am F C G
@commit by=Kofi More chords
chords.txt+=Dm E
@switch main
@run git merge -q --squash words
@run git commit -qm "New words, in one piece"
@commit by=June Softer drums
drums.txt=Brushes, please`,
      ),
      'Read it as: take what’s in chords but not in words, and put it on main. You’ll need this whenever you’ve built one branch on another.',
    ),
  ],
  1991: [
    hands(
      'Nine steps, two commits',
      'The to-do list of a rebase, with buttons. Change the order with the arrows, and choose what happens to each commit. The list below shows what the others will see.',
      sim(
        'tidyup',
        {},
        'Get down to *2* commits with one topic each. The songs have to be the same in the end.',
        'commits<=2 same>=1 mixed<=0',
      ),
      'The set list had to go down first, past the fixes for the verse. Changing the order is safe as long as commits don’t touch the same lines.',
    ),
    hands(
      'A correction that knows its place',
      'There’s still a typo in the second verse, two commits ago. The new commit already says where it belongs. Now somebody has to put it there.',
      shell(
        `sed -i 's/bakary/bakery/' ferry.txt
git commit -qa --fixup HEAD~1

# GIT_SEQUENCE_EDITOR=true git rebase -i --autosquash main
# ("true" accepts the list without opening an editor)

git log --oneline main..verse`,
        'Let Git *sort it in*, so that two commits remain.',
        '# GIT_SEQUENCE_EDITOR=true git rebase ~> GIT_SEQUENCE_EDITOR=true git rebase',
        '/\\) New set list\\n\\w+ Second verse(?![^])/',
        songs +
          '\n@branch verse\n@commit Second verse\nferry.txt+=The bakary takes in the chairs\n@commit New set list\nset.txt=Paper Boats\\nThe Last Ferry',
      ),
      'The history now says that the verse was right from the beginning. It’s a small lie that nobody minds, as long as nobody had the old one.',
    ),
  ],
  1992: [
    hands(
      'What goes to the print shop?',
      'These commits have come in since last week. Choose where the branch starts and which of them come along. The pages below are what gets printed.',
      sim(
        'concert',
        {},
        'Get *eight o’clock* onto both pages, and nothing that isn’t finished.',
        'fixed>=2 strange<=0 clash<=0',
      ),
      'One correction, two commits. Before you send something off, always look at the result and not only at the list.',
    ),
    hands(
      'Do it for real',
      'The same job as commands. `main~3` means “three commits before the end of main”. The last line gives a name to where you are, counted from the last tag.',
      shell(
        `git switch -q -c gig v1.0

git cherry-pick main~3        # Doors at eight
# git cherry-pick main~1      # Eight on the poster, too
# git tag -a v1.0.1 -m "Eight o'clock"

cat set.txt poster.txt
git describe`,
        'Bring the *second* correction along, and put a new tag on it.',
        `# git cherry-pick main~1      # Eight on the poster, too ~> git cherry-pick main~1
# git tag ~> git tag`,
        "/Saturday, 8 o'clock[^]*\\nv1\\.0\\.1$/",
        `${songs}
@commit by=June A poster
poster.txt=Saturday, 7 o'clock
set.txt=Doors open at 7\\nThe Last Ferry\\nPaper Boats
@tag v1.0 As printed
@commit Third verse, not done yet
ferry.txt+=And then, la la la
@commit by=June Doors at eight
set.txt~open at 7~open at 8
@commit by=Kofi Try a new song
set.txt+=Harbor (needs work)
@commit by=June Eight on the poster, too
poster.txt~7 o'clock~8 o'clock
@commit The chorus in English?
ferry.txt~the lights~TODO`,
      ),
      'The copies have new names, but June is still listed as their author. Next, the songs finally leave the laptop.',
    ),
  ],
} as Record<number, [Page, Page]>
