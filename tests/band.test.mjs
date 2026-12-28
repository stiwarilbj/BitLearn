import assert from 'node:assert/strict'
import test from 'node:test'
import { band, opening } from '../src/run/flow/band.ts'
import { printed } from '../src/run/model.ts'

const run = (before, code) => {
  const events = band({ before, code })
  return {
    text: events
      .filter((e) => e.out !== undefined || e.error)
      .map((e) => e.out ?? `${e.error.kind}: ${e.error.text}`)
      .join('\n'),
    film: events.find((e) => e.film)?.film,
    events,
  }
}
const rows = (place) =>
  place.rows.map(
    (r) => `${r.ghost ? '~' : ''}${r.lane} ${r.say}${r.tips.map((t) => ` [${t.name}]`).join('')}`,
  )
const song =
  'ferry.txt=The last ferry leaves at ten\\nI missed it once\\nSo I count the lights\\nAcross the bay'
const solo = `@git
@commit First songs
${song}
set.txt=Ferry`
const crew = `@people tilda kofi june
@commit First songs
${song}
@push`

test('a setup tells how the history came about', () => {
  const { film } = run(
    `${solo}
@branch bridge
@commit by=June Write a bridge
bridge.txt=And the water
@switch main
@commit A second song
boats.txt=Paper boats
@tag v1`,
    'git merge bridge',
  )
  assert.deepEqual(rows(film.frames[0].places[0]), [
    '0 A second song [HEAD] [main] [v1]',
    '1 Write a bridge [bridge]',
    '0 First songs',
  ])
  assert.deepEqual(rows(film.frames[1].places[0]), [
    "0 Merge branch 'bridge' [HEAD] [main]",
    '0 A second song [v1]',
    '1 Write a bridge [bridge]',
    '0 First songs',
  ])
  assert.deepEqual(
    film.frames[1].places[0].edges.filter((e) => e.join),
    [{ from: 0, to: 2, join: true, ghost: undefined }],
  )
})
test('only commands that change something get a picture of their own', () => {
  const { film } = run(solo, 'git status\ngit log --oneline\ngit switch -c loud\ngit diff')
  assert.deepEqual(
    film.frames.map((f) => f.say),
    ['', 'git switch -c loud'],
  )
})
test('a commit that nobody points to stays in the picture as a ghost', () => {
  const { film, text } = run(
    `${solo}
@commit Louder
set.txt=Ferry, loud`,
    'git reset --hard HEAD~1\ngit reset --hard HEAD@{1}',
  )
  assert.deepEqual(rows(film.frames[1].places[0]), ['~1 Louder', '0 First songs [HEAD] [main]'])
  assert.deepEqual(rows(film.frames[2].places[0]), ['0 Louder [HEAD] [main]', '0 First songs'])
  assert.match(text, /HEAD is now at \w{7} Louder/)
})
test('three places: the same fingerprint means the same text', () => {
  const { film } = run(
    `${solo}
@show places
@desk
set.txt+=Boats`,
    'git add set.txt\necho Encore >> set.txt\ngit commit -qm "Add Boats"',
  )
  const of = (i) => film.frames[i].places[0].slips.find((s) => s.file === 'set.txt'),
    [before, added, more, done] = [0, 1, 2, 3].map(of)
  assert.ok(before.desk !== before.stage && before.stage === before.last)
  assert.ok(added.desk === added.stage && added.stage !== added.last)
  assert.ok(new Set([more.desk, more.stage, more.last]).size === 3)
  assert.ok(done.stage === done.last && done.desk !== done.stage)
  assert.equal(film.frames[2].say, 'The files change')
})
test('everybody has a copy, and origin/main only moves with a fetch', () => {
  const { film, text } = run(
    `${crew}
@at kofi
@commit Slower
ferry.txt+=Slowly
@push`,
    'cd ~/tilda\ngit log --oneline origin/main\ngit fetch\ngit status\ngit pull',
  )
  const tilda = (i) => rows(film.frames[i].places.find((p) => p.name === 'Tilda'))
  assert.deepEqual(tilda(0), ['0 First songs [HEAD] [main] [origin/main]'])
  assert.deepEqual(tilda(1), ['0 Slower [origin/main]', '0 First songs [HEAD] [main]'])
  assert.deepEqual(tilda(2), ['0 Slower [HEAD] [main] [origin/main]', '0 First songs'])
  assert.match(text, /Your branch is behind 'origin\/main' by 1 commit, and can be fast-forwarded/)
})
test('a pull request goes from an idea to main', () => {
  const { text, film } = run(
    `${crew}
@rule main pull reviews=1 checks
@check short: test $(wc -l < ferry.txt) -lt 6
@at kofi
@branch outro
@commit Add an outro
ferry.txt+=Good night
@push`,
    `cd ~/kofi
gh pr create --title "Add an outro" --body "It ended too early."
gh pr merge --squash
gh pr review 1 --approve
cd ~/june
gh pr checkout 1
cat ferry.txt
gh pr review 1 --approve --body "Lovely."
gh pr merge 1 --squash --delete-branch
git log --oneline`,
  )
  assert.match(text, /https:\/\/github\.com\/band\/songs\/pull\/1/)
  assert.match(
    text,
    /X Pull request band\/songs#1 is not mergeable: the base branch policy prohibits the merge\./,
  )
  assert.match(text, /Can not approve your own pull request/)
  assert.match(text, /✓ Approved pull request band\/songs#1/)
  assert.match(text, /✓ Squashed and merged pull request band\/songs#1 \(Add an outro\)/)
  assert.match(text, /✓ Deleted local branch outro and switched to branch main/)
  assert.match(
    text,
    /\w{7} \(HEAD -> main, origin\/main, origin\/HEAD\) Add an outro \(#1\)\n\w{7} First songs/,
  )
  const hub = film.frames.at(-1).places[0]
  assert.deepEqual(rows(hub), ['0 Add an outro (#1) [main]', '0 First songs'])
  assert.deepEqual(hub.pulls[0].notes, [{ say: 'June approved', ok: true }])
  assert.equal(hub.rows[0].who, 'Kofi')
})
test('three ways to merge leave three different histories', () => {
  const before = `${crew}
@at kofi
@branch outro
@commit Good night
ferry.txt+=Good night
@commit Good morning
ferry.txt+=Good morning
@push
@at tilda
@commit A set list
set.txt=Ferry
@push
@run gh pr create --head outro --title Outro --body ""`
  const after = (how) => {
    const { film } = run(before, `cd ~/tilda\ngh pr merge 1 --${how}\ngit pull`)
    return film.frames.at(-1).places[0]
  }
  assert.deepEqual(rows(after('merge')), [
    '0 Merge pull request #1 from band/outro [main]',
    '0 A set list',
    '1 Good morning [outro]',
    '1 Good night',
    '0 First songs',
  ])
  assert.deepEqual(rows(after('squash')).slice(0, 2), ['0 Outro (#1) [main]', '0 A set list'])
  const line = after('rebase')
  assert.deepEqual(rows(line).slice(0, 3), ['0 Good morning [main]', '0 Good night', '0 A set list'])
  // The rebased commits are new ones, although their text is the same.
  assert.equal(new Set(line.rows.map((r) => r.id)).size, line.rows.length)
})
test('the last line that fits a file decides who has to look at it', () => {
  const at = (owners, code = 'gh pr view 1') =>
    run(
      `@people tilda kofi june
@commit First songs
${song}
drums/fill.txt=boom
.github/CODEOWNERS=${owners}
@push
@rule main pull owners
@at june
@branch fill
@commit A longer fill
drums/fill.txt+=boom boom
@push
@run gh pr create --title Fill --body ""`,
      `cd ~/kofi\n${code}`,
    ).text
  assert.match(at('* @kofi\\ndrums/ @tilda'), /Merging is blocked: drums\/fill\.txt waits for tilda/)
  assert.match(at('drums/ @tilda\\n* @kofi'), /drums\/fill\.txt waits for kofi/)
  assert.match(at('* @tilda @kofi'), /drums\/fill\.txt waits for tilda or kofi/)
  assert.match(
    at('* @tilda @kofi', 'gh pr review 1 --approve\ngh pr view 1'),
    /Nothing stands in the way/,
  )
})
test('GitHub looks at every commit of a push, not only at the last one', () => {
  const key = 'band_live_' + 'a1b2c3d4e5f6'
  const { text } = run(
    `${crew}
@at kofi
@commit Sell tickets
shop.py=KEY = "${key}"
@commit Take the key out
shop.py=import os\\nKEY = os.environ["KEY"]`,
    'cd ~/kofi\ngit push',
  )
  assert.match(text, /GITHUB PUSH PROTECTION/)
  assert.match(text, /path: shop\.py:1/)
  assert.match(
    text,
    /\[remote rejected\] main -> main \(push declined due to repository rule violations\)/,
  )
  const big = run(
    `${crew}
@at kofi
@commit Our last concert
@file concert.wav 640M`,
    'cd ~/kofi\ngit push',
  ).text
  assert.match(
    big,
    /File concert\.wav is 640\.00 MB; this exceeds GitHub's file size limit of 100\.00 MB/,
  )
})
test('a stranger forks the songs and asks from there', () => {
  const { text, film } = run(
    `@people tilda june
@outside june
@commit First songs
${song}
@push`,
    `cd ~/june
gh repo fork band/songs --clone
cd songs
git switch -c typo
echo "Good night" >> ferry.txt
git commit -am "Say good night"
git push upstream typo
git push -u origin typo
gh pr create --title "Say good night" --body "I sang it like this."
cd ~/tilda
gh pr checkout 1
gh pr merge 1 --merge
cd ~/june/songs
gh repo sync june/songs`,
  )
  assert.match(text, /✓ Created fork june\/songs/)
  assert.match(text, /Permission to band\/songs\.git denied to june/)
  assert.match(text, /Creating pull request for june:typo into main in band\/songs/)
  assert.match(text, /✓ Merged pull request band\/songs#1/)
  assert.match(text, /✓ Synced the "june\/songs:main" branch from "band:main"/)
  const [origin, fork] = film.frames.at(-1).places
  assert.equal(rows(origin)[0], '0 Merge pull request #1 from june/typo [main]')
  assert.equal(rows(fork)[0], rows(origin)[0])
})
test('rules for main refuse a direct push, a force push and a deletion', () => {
  const { text } = run(
    `${crew}
@rule main pull
@at kofi
@commit Straight to main
ferry.txt+=Hey`,
    'cd ~/kofi\ngit push\ngit push --force origin HEAD~1:main\ngit push origin --delete main',
  )
  assert.match(text, /- Changes must be made through a pull request\./)
  assert.match(text, /- Cannot force-push to this branch|Everything up-to-date/)
  assert.match(text, /- Cannot delete this branch/)
})
test('a plan for a rebase is the program itself', () => {
  const { text, film } = run(
    `${solo}
@branch bridge
@commit Write a bridge
bridge.txt=And the water
@commit typo
bridge.txt=And the wide water
@plan
> git rebase -i main
> git log --oneline`,
    'pick HEAD~1 Write a bridge\nfixup HEAD typo'.replace(/HEAD~1|HEAD/g, (x) => x),
  )
  assert.match(text, /Successfully rebased and updated refs\/heads\/bridge\./)
  assert.equal(rows(film.frames.at(-1).places[0]).filter((r) => r[0] !== '~').length, 2)
})
test('a rebase that stops says so in the picture', () => {
  const { film } = run(
    `${solo}
@branch nine
@commit Leave earlier
ferry.txt~at ten~at nine
@switch main
@commit Leave later
ferry.txt~at ten~at one
@switch nine`,
    'git rebase main\ngit rebase --abort',
  )
  assert.equal(film.frames[1].places[0].note, 'A rebase waits for ferry.txt')
  assert.equal(film.frames.at(-1).places[0].note, undefined)
})
test('.git holds real files, and moving HEAD by hand works', () => {
  const { text } = run(
    `${solo}
@branch loud
@switch main`,
    'cat .git/HEAD\nls .git/refs/heads\ncat .git/refs/heads/main\necho "ref: refs/heads/loud" > .git/HEAD\ngit branch',
  )
  assert.match(text, /ref: refs\/heads\/main/)
  assert.match(text, /loud {2}main|loud\nmain/)
  assert.match(text, /\n[0-9a-f]{40}\n/)
  assert.match(text, /\* loud\n {2}main/)
})
test('big files move out with LFS or out of the whole history', () => {
  const { text } = run(
    `${solo}
@commit Our last concert
@file concert.wav 640M
@commit Better title
set.txt=Ferry, live`,
    'git count-objects -vH\ngit filter-repo --invert-paths --path concert.wav --force\ngit log --oneline --stat\ngit count-objects -vH',
  )
  assert.match(text, /size: 640\.0\d MiB[^]*in-pack: \d+\npacks: 1\nsize-pack: 1\.00 KiB/)
  assert.doesNotMatch(
    text.split('New history written')[1] ?? text.split('filter-repo')[1],
    /concert\.wav \|/,
  )
})
test('what the picture says can be searched for', () => {
  const { events } = run(solo, 'git switch -c loud')
  assert.match(printed(events), /First songs \[HEAD, loud, main\]/)
  assert.equal(opening('@git\n@show none\n@commit A\na=b'), undefined)
  assert.equal(opening(solo).frames.length, 1)
})
test('a large file stays in .git after it’s deleted, and only a new history lets go of it', () => {
  const { text } = run(
    `${solo}
@commit Our last concert
@file concert.wav 90M`,
    'du -sh .git\ngit rm -q concert.wav\ngit commit -qm "Without the concert"\nls\ndu -sh .git',
  )
  const sizes = [...text.matchAll(/([\d.]+)M\s+\.git/g)].map((m) => +m[1])
  assert.equal(sizes.length, 2, text)
  for (const s of sizes) assert(s >= 90 && s < 92, text)
  assert.match(text, /ferry\.txt\s+set\.txt/)
  // Two pages in this shell that cost nothing: a text and its history
  assert.doesNotMatch(run(solo, 'du -sh .git').text, /M/)
})
test('git reset --keep refuses to throw away what isn’t saved', () => {
  const at = `${solo}
@commit A second song
boats.txt=Paper boats
@commit Louder
ferry.txt~once~twice
@desk
`
  const lost = run(at + 'ferry.txt+=Not saved yet', 'git reset --keep HEAD~1\ncat ferry.txt')
  assert.match(
    lost.text,
    /error: Entry 'ferry\.txt' not uptodate\. Cannot merge\.\nfatal: Could not reset index file to revision 'HEAD~1'\./,
  )
  assert.match(lost.text, /Not saved yet/)
  // A change in another file simply comes along.
  const kept = run(
    at + 'set.txt+=Not saved yet',
    'git reset --keep HEAD~1\ncat set.txt\ngit log --oneline',
  )
  assert.match(kept.text, /Not saved yet/)
  assert.doesNotMatch(kept.text, /Louder|error/)
})
test('git fsck --lost-found finds commits and pages that nothing points to', () => {
  const { text } = run(
    `${solo}
@commit Louder
ferry.txt~once~twice`,
    `echo "A line for later" > idea.txt
git add idea.txt
git reset --hard HEAD~1
git fsck
echo half
git fsck --lost-found`,
  )
  const [plain, , all] = text.split('half')
  assert.match(plain, /dangling blob/)
  assert.doesNotMatch(plain, /dangling commit/)
  assert.match(all, /dangling commit [0-9a-f]{40}/)
  assert.match(all, /dangling blob [0-9a-f]{40}/)
})
test('a guest who clones the songs signs with their own name', () => {
  const { film } = run(
    `@people tilda june
@outside june
@commit First songs
${song}
@push`,
    `cd ~/june
gh repo fork band/songs --clone
cd songs
echo "Good night" >> ferry.txt
git commit -am "Say good night"`,
  )
  const row = film.frames
    .at(-1)
    .places.flatMap((p) => p.rows)
    .find((r) => r.say === 'Say good night')
  assert.equal(row.who, 'June')
})
