import { hands, sim, type Page } from '../../read/model.ts'
import { shell } from '../../run/model.ts'
import { ferry, people } from '../made.ts'

const crew = people('tilda kofi june')
export default {
  1993: [
    hands(
      'Two laptops and a server',
      'You’re both of them today. Every button is a real command, and the pictures show what each place knows. Watch the label `origin/main`: it’s only a photo.',
      sim(
        'threecopies',
        {},
        'Let *both* write something, and get all three places to *the same* state.',
        'same>=1 both>=1',
      ),
      'If both write before one of them pulls, somebody gets refused. That was the moment when the shared folder would have lost a song.',
    ),
    hands(
      'With force, but not blindly',
      'Tilda has polished a commit that’s already online, so a normal push would be refused. `--force` always works. What Tilda doesn’t know: Kofi has put a bass line on top.',
      shell(
        `cd ~/tilda
git commit -q --amend -m "Second verse, with chairs"

git push -q --force        # whatever is up there, overwrite it

echo "What Kofi finds on GitHub:"
git -C ~/kofi fetch -q
git -C ~/kofi log --oneline origin/verse`,
        'Overwrite *only if* nobody else has been there. Kofi’s bass line should survive.',
        'git push -q --force        # whatever is up there, overwrite it ~> git push -q --force-with-lease',
        '/finds on GitHub:\\n\\w+[^\\n]*A bass line/',
        people() +
          `
@at tilda
@branch verse
@commit Second verse
ferry.txt+=The bakery takes in the chairs
@push -u origin verse
@at kofi
@fetch
@run git switch -q verse
@commit A bass line for it
bass.txt=A A F F
@push
@at tilda`,
      ),
      'With the longer word, Git compares GitHub with your last photo. If they differ, it stops. Get used to writing it that way.',
    ),
  ],
  1994: [
    hands(
      'Cut it so that June gets to it',
      'Eight changes from one week. June has 20 minutes, three times a day. Use the scissors to cut the list into requests, and see when each one gets read.',
      sim(
        'cutrequest',
        {},
        'June should be through by *Monday evening*. No request should be about several things.',
        'breaks<=3 mixed<=0',
      ),
      'In one piece, the very same 240 lines would have waited until Friday. Cutting didn’t make them any shorter.',
    ),
    hands(
      'Have a listen, and say something',
      'Kofi doesn’t only read June’s request, but tries it, too. A small command finds lines with more than seven words. Then it’s June’s turn, and then Kofi’s again.',
      shell(
        `cd ~/kofi
gh pr checkout 1
awk 'NF > 7' ferry.txt          # who can sing this?
gh pr review 1 --request-changes --body "Line 5 is too long"

cd ~/june
# sed -i 's/ on the corner//; s/all of its/the/' ferry.txt
# git commit -qam "Room to breathe" && git push -q

cd ~/kofi && git pull -q
awk 'NF > 7' ferry.txt | wc -l  # how many are left?
# gh pr review 1 --approve --body "Now I can sing it"
gh pr view 1`,
        'Let June *shorten the line*, and then let Kofi say yes.',
        `# sed -i ~> sed -i
# git commit -qam ~> git commit -qam
# gh pr review 1 --approve ~> gh pr review 1 --approve`,
        '/\\n0\\n[^]*Reviewers: kofi \\(Approved\\)/',
        `${crew}
@at june
@branch bakery
@commit Second verse
ferry.txt+=The bakery on the corner takes in all of its chairs\\nA dog walks home alone
@push -u origin bakery
@run gh pr create --title "Second verse" --body "It was too short"`,
      ),
      'June didn’t need a new request. The new commit went to the same branch, and the conversation went on.',
    ),
  ],
  1995: [
    hands(
      'Which button for which request?',
      'Two requests are waiting. Tilda’s has some mess in it, June’s has two clean steps. Choose for each of them how it goes in.',
      sim(
        'threehistories',
        {},
        'Get a *straight line* without “wip” and “typo”, in which both of June’s steps are still there.',
        'ready>=1 knots<=0 noise<=0 steps>=2',
      ),
      'Many teams only allow one of the three, because that’s one decision less. Squash is the most forgiving: nobody has to tidy up first.',
    ),
    hands(
      'Take back a whole request',
      'The verse didn’t go down well at the concert. It came in with a merge, so its last commit has two parents. Git wants to know which side you’d like to keep: `-m 1` means the main line.',
      shell(
        `cd ~/kofi
git log --oneline --graph

git revert --no-edit HEAD       # which side should stay?

cat ferry.txt`,
        'Take the *whole verse* back with a single commit.',
        'git revert --no-edit HEAD       # which side should stay? ~> git revert --no-edit -m 1 HEAD',
        '/Across the bay(?![^])/',
        people() +
          `
@at tilda
@branch verse
@commit Second verse
ferry.txt+=The bakery takes in the chairs
@commit A dog in it
ferry.txt+=A dog walks home alone
@push -u origin verse
@run gh pr create --title "Second verse" --body "It was too short"
@at kofi
@run gh pr merge 1 --merge
@run git pull -q`,
      ),
      'If you want the verse back someday, revert this commit, too. A second merge wouldn’t bring anything: for Git, the branch is already in.',
    ),
  ],
  1996: [
    hands(
      'Who gets asked?',
      'The band has agreed: songs belong to Tilda, everything about drums to June, the rest to Kofi. And Tilda looks after the rules. The file means well, but asks the wrong people.',
      sim('whodecides', {}, 'Rewrite the rules until all *six* files ask the right person.', 'right>=6'),
      'The order did most of it. And if nobody owned the file with the rules, anybody could change them in passing.',
    ),
    hands(
      'Sol asks from outside',
      'Sol isn’t part of the band and has cloned the songs. Pushing is refused. With a copy of their own on GitHub, everything else works as usual.',
      shell(
        `cd ~/sol
gh repo clone band/songs         # the band's repository

cd songs
git switch -q -c piano
echo "Am F C G, slowly" > piano.txt
git add . && git commit -qm "A piano version"

git push -q -u origin piano
gh pr create --title "A piano version" --body "I play it at home"
gh pr list -R band/songs`,
        'Give Sol *a copy of their own*, and get the request to the band.',
        "gh repo clone band/songs         # the band's repository ~> gh repo fork band/songs --clone",
        '/#1\\s+A piano version\\s+sol:piano/',
        `@people tilda kofi sol
@outside sol
@commit First songs
${ferry}
@push`,
      ),
      'In the list, it says `sol:piano`. The branch lives in Sol’s copy, and the band can still try it with `gh pr checkout`.',
    ),
  ],
  1997: [
    hands(
      'The clock is running',
      'Five minutes ago, a key went to a public repository. You can do four things, one after another, and each takes time. The red bar shows how long the key still works.',
      sim(
        'leakclock',
        {},
        'Make it useless within *15 minutes*. Then get it out of the history and the old views.',
        'usable<=15 history>=1 views>=1',
      ),
      'The stranger still has it, whatever you do. That’s why the first step isn’t deleting. Then there’s time for everything else.',
    ),
    hands(
      'Stopped at the door',
      'This time, GitHub looks before it accepts anything. Kofi has already deleted the key again, but the push is still refused, because the commit before contains it. It has never left the laptop, so it can still be done cleanly.',
      shell(
        `cd ~/kofi
git push                     # refused. Read why

# go back to before both commits, but keep all files:
# git reset --soft origin/main
# git commit -qm "Sell tickets" && git push -q

git log --oneline -S "band_live_" | wc -l`,
        'Make *one clean commit* out of the two, so that the push goes through.',
        `# git reset --soft ~> git reset --soft
# git commit -qm ~> git commit -qm`,
        '/\\n0(?![^])/',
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
      'The last number counts the commits that ever contained the key. Zero, and nobody had to replace anything.',
    ),
  ],
  1998: [
    hands(
      'Ask why',
      'Three people, one line. If you only see what they wrote, one of them has to lose. Ask, and then write a line of your own.',
      sim(
        'bothminds',
        {},
        'Write a line that makes *all three* happy, and name both authors.',
        'tilda>=1 kofi>=1 june>=1 named>=1',
      ),
      'Git can show you what two people changed. What they wanted, only they can tell you.',
    ),
    hands(
      'The whole way, one last time',
      'A branch, a commit with two authors, a request, a yes, and in. The rule for main asks for one yes from somebody else. As it stands, nobody has asked June.',
      shell(
        `cd ~/kofi
git switch -q -c both
sed -i 's/missed it once/missed it, twice/' ferry.txt
git commit -qam "A pause and a joke

Co-authored-by: Tilda <tilda@band.example>"
git push -q -u origin both
gh pr create --title "A pause and a joke" --body "It has both"

# cd ~/june && gh pr review 1 --approve --body "I can sing that"

cd ~/kofi && gh pr merge 1 --squash
git fetch -q
git log -1 --format=%B origin/main`,
        'Let June *say yes*, and get the line into the song.',
        '# cd ~/june ~> cd ~/june',
        '/A pause and a joke \\(#1\\)\\n\\nCo-authored-by: Tilda/',
        crew + '\n@rule main pull reviews=1',
      ),
      'The last ferry leaves at ten, and they missed it, twice. It’s in the song now, with both names on it, and nobody had to call it final_final_v3.',
    ),
  ],
} as Record<number, [Page, Page]>
