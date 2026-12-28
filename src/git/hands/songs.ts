import { hands, sim, type Page } from '../../read/model.ts'
import { python, shell, sql } from '../../run/model.ts'
import { sha1, songs } from '../made.ts'

export default {
  1981: [
    hands(
      'Draw the missing lines',
      'Eight files, six lines of text each. Open two of them side by side. If one was made directly from the other, a line appears between them.',
      sim(
        'eleven',
        {},
        'Connect *all eight* files, and compare no more than *15* pairs.',
        'links>=7 looks<=15',
      ),
      'That was hard work for one song. And after all of it, there are still two newest versions, with changes that the other one doesn’t have.',
    ),
    hands(
      'The same song with a memory',
      'This is a real repository with one song in it. The picture shows its history. Every commit adds a circle, while the folder still holds a single file.',
      shell(
        `echo "And somebody waits" >> ferry.txt
git commit -qam "Give it an ending"

# write one more line, then commit it:
# echo "With the light on" >> ferry.txt
# git commit -qam "Leave the light on"

git log --oneline
ls`,
        'Make a *third* commit with the last line of the song.',
        `# echo "With the light on" >> ferry.txt ~> echo "With the light on" >> ferry.txt
# git commit -qam ~> git commit -qam`,
        '/Leave the light on\\n\\w+ Give it an ending/',
        '@git\n@commit First words\nferry.txt=The last ferry leaves at ten\\nI missed it once\\nSo I count the lights\\nAcross the bay',
      ),
      'One file, three versions, and each of them says why it’s there. You’ll never have to write “final” again.',
    ),
  ],
  1982: [
    hands(
      'Sort one messy evening',
      'Five changes are lying on Tilda’s desk. Tap one to put it in the box, tap it again to take it out. What’s in one box should belong together.',
      sim(
        'boxpack',
        {},
        'Make *3* commits with one topic each, and keep the note about the landlord to yourself.',
        'clean>=3 mixed<=0 leaked<=0',
      ),
      'Two of the changes in `set.txt` went different ways. In real life, `git add -p` asks you about every single spot in a file.',
    ),
    hands(
      'Keep the note out, for good',
      'The note is about to go in with everything else, because `git add .` takes whatever is lying around. A file called `.gitignore` keeps it out.',
      shell(
        `echo "CALL THE LANDLORD" > note.txt
echo "Paper Boats" > set.txt

echo "*.wav" > .gitignore      # what else should stay out?

git add .
git status --short`,
        'Put `note.txt` on the list, so that `git add .` *walks past it*.',
        'echo "*.wav" > .gitignore ~> echo "*.wav" > .gitignore; echo "note.txt" >> .gitignore',
        '/^A  \\.gitignore\\nM  set\\.txt$/',
        songs,
      ),
      'The list itself goes into the commit, so it also works for Kofi and June. Their notes to themselves may have other names, of course.',
    ),
  ],
  1983: [
    hands(
      'Change one letter in the past',
      'Four commits with their real names. Change a line or a message in one of them. What’s yellow has gotten a new name.',
      sim('fingerprint', {}, 'Give *exactly two* of the four commits a new name.', 'new=2'),
      'You had to change the third one. Its own name changed, and the last one holds that name. Everything before it didn’t notice.',
    ),
    hands(
      'Build the store yourself',
      'The heart of Git fits into a few lines: put a text away under a name that’s worked out from the text. The names below are the same ones that Git would use.',
      python(
        `store = {}
def keep(text):
    data = text.encode()
    head = b"blob %d\\0" % len(data)
    name = sha1(head + data)
    store[name] = text          # same text, same place
    return name[:7]

monday = ["The last ferry", "Paper boats", "Paper boats"]
for text in monday:
    print(keep(text), text)

print(len(monday), "files,", len(store), "texts")`,
        'Change *one letter* in the last “Paper boats” and count again.',
        '"Paper boats", "Paper boats"] ~> "Paper boats", "Paper goats"]',
        '3 files, 3 texts',
        sha1,
      ),
      'Two files with the same text took up the space of one. That’s why Git can afford to keep the whole folder every time.',
    ),
  ],
  1984: [
    hands(
      'Follow a line back in time',
      'One song, nine commits. Next to each line you see who touched it last. Move through the commits, and tap a line to see everything it’s been before.',
      sim(
        'heatsong',
        {},
        'Look past Kofi’s spaces, and find the line that was written *3* times.',
        'steps>=3 kofi<=1',
      ),
      'Stars, lamps, lights. June had a reason both times, and the messages still know it. You can do the same with every line of code.',
    ),
    hands(
      'Which files belong together?',
      'A history is also a table. Here, each row says that a commit touched a file. Files that keep changing together depend on each other, even if nobody has ever written that down.',
      sql(
        `SELECT one.file, two.file, COUNT(*) AS together
FROM touched AS one
JOIN touched AS two
  ON one.commit_id = two.commit_id
 AND one.file < two.file     -- each pair only once
GROUP BY one.file, two.file
HAVING COUNT(*) >= 1         -- try 3
ORDER BY together DESC;`,
        'Show only pairs that changed together at least *3* times.',
        'HAVING COUNT(*) >= 1 ~> HAVING COUNT(*) >= 3',
        '/^(?![^]*boats)[^]*chords\\.txt[^]*ferry\\.txt[^]*4/',
        `CREATE TABLE touched (commit_id TEXT, file TEXT);
INSERT INTO touched VALUES
  ('4cd3c4d', 'ferry.txt'), ('4cd3c4d', 'chords.txt'),
  ('c5f8781', 'ferry.txt'), ('c5f8781', 'chords.txt'), ('c5f8781', 'set.txt'),
  ('4cb19ba', 'boats.txt'), ('4cb19ba', 'set.txt'),
  ('81c9e02', 'ferry.txt'), ('81c9e02', 'chords.txt'),
  ('5f03a77', 'ferry.txt'), ('5f03a77', 'chords.txt'),
  ('90b3f52', 'boats.txt');`,
      ),
      'Whoever changes the ferry should also look at the chords. In a large program, this question finds connections that no diagram shows.',
    ),
  ],
  1985: [
    hands(
      'Three mishaps, four commands',
      'Choose what happened, then a command. After it, Tilda pushes and Kofi pulls. The circles show what everybody has in the end.',
      sim('fourways', {}, 'Fix *all three* mishaps, so that Kofi has the right song, too.', 'fixed>=3'),
      'Three places, three commands. Reset wasn’t needed at all this time, and that’s quite typical.',
    ),
    hands(
      'Take back only one of them',
      'Kofi and June already have these commits. The loud version was a mistake, but the new set list after it should stay. Which command leaves the set list alone?',
      shell(
        `git log --oneline

git reset -q --hard HEAD~2      # try: git revert --no-edit HEAD~1

cat ferry.txt set.txt`,
        'Undo *Louder*, and keep everything that came after it.',
        'git reset -q --hard HEAD~2 ~> git revert --no-edit HEAD~1',
        '/The last ferry leaves at ten[^]*Encore/',
        songs +
          '\n@commit by=Kofi Louder\nferry.txt~The last ferry leaves at ten~THE LAST FERRY LEAVES AT TEN\n@commit by=June An encore\nset.txt+=Encore: Paper Boats, slower',
      ),
      'A revert can pick out any commit, not only the last one. If later changes touch the same lines, Git asks you for help.',
    ),
  ],
  1986: [
    hands(
      'Three days, one wrong command',
      'Kofi worked for 23 hours. Every ring is a commit, a full dot has been pushed, too. After that comes `git reset --hard`, and nobody notices for a while.',
      sim(
        'wrongcommand',
        {},
        'Nobody notices for *40 days*. Lose no more than *1* hour of work anyway.',
        'day>=40 lost<=1',
      ),
      'The laptop forgave for a month. After that, only the second copy helped. How often you commit decides how much is missing.',
    ),
    hands(
      'Bring back a deleted branch',
      'June has cleaned up and deleted the branch with the slow version. It was never merged. When a branch is deleted, Git prints where it was pointing.',
      shell(
        `git branch -D slow

# "was ..." is where the branch was pointing.
# git branch slow <those seven characters>

git log --oneline --all`,
        'Bring the branch *slow* back. The name of its commit is in the output.',
        '# git branch slow <those seven characters> ~> git branch slow HEAD@{1}',
        '/slow \\(was \\w+\\)[^]*Much slower/',
        songs +
          '\n@branch slow\n@commit by=June Much slower\nferry.txt~I missed it once~I . . . missed it . . . once\n@switch main',
      ),
      'A branch was only a name for a commit, and you’ve just given it a new one. What such a name really is comes next.',
    ),
  ],
} as Record<number, [Page, Page]>
