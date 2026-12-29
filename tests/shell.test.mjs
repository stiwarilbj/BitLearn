import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { session } from '../src/run/shell.ts'
import { machines } from '../src/sims/machines.ts'

// What real bash 5 printed for these scripts, recorded once
const bash = JSON.parse(readFileSync(new URL('./bash.json', import.meta.url), 'utf8'))
const squeeze = (s) => s.replace(/\n+/g, '\n').replace(/^\n|\n$/g, '')
const parts = (events) => {
  const bad = (e) => e.tone === 'bad' || e.error
  return {
    out: squeeze(
      events
        .filter((e) => e.out && e.tone !== 'note' && !bad(e))
        .map((e) => e.out)
        .join('\n'),
    ),
    err: events.filter(bad).map((e) => e.out ?? e.error.text),
  }
}
const open = (before = '') => {
  const s = session(before)
  const ask = (line) => {
    const { out, err } = parts(s.type(line))
    return [out, ...err].filter(Boolean).join('\n')
  }
  return { s, ask }
}

test('grep -x matches only whole lines, including with literal and alternative patterns', () => {
  const { ask } = open()
  ask("printf '%s\\n' 'ERROR disk' ERROR INFO 'xINFO' 'a.b' 'axb' > events")
  assert.equal(ask("grep -xE 'ERROR|INFO' events"), 'ERROR\nINFO')
  assert.equal(ask("grep -xF 'a.b' events"), 'a.b')
})

test('the shell answers like bash', () => {
  assert(bash.length >= 140)
  for (const { code, out, status, err } of bash) {
    const s = session('')
    const now = parts(s.run(code))
    assert.equal(now.out, squeeze(out), code)
    assert.equal(s.code(), status, code)
    assert.equal(!!now.err.length, err, code)
  }
})
test('a session remembers the folder, the variables and the files', () => {
  const { s, ask } = open()
  ask('mkdir -p trip/paris')
  ask('cd trip/paris')
  assert.equal(s.cwd(), '/home/ann/trip/paris')
  ask('day=Monday')
  ask('echo "See you on $day" > note.txt')
  assert.equal(ask('cat ~/trip/paris/note.txt'), 'See you on Monday')
  assert.match(ask('cat missing.txt'), /No such file or directory/)
  assert.equal(ask('echo $?'), '1')
  ask('cd -')
  assert.equal(s.cwd(), '/home/ann')
})
test('a line that is not finished, or nonsense, never breaks the session', () => {
  const { ask } = open('a.txt=x')
  for (const line of [
    'echo "open',
    "awk '{ print",
    'if true; then',
    'cat <',
    '| wc',
    ')',
    'grep "[" a.txt',
    'sed s/a',
    'cut',
    'find -name',
    'chmod 999 a.txt',
    'kill',
    'kill abc',
    'head -n x a.txt',
    '${',
    '$(',
    'nosuchcommand',
  ]) {
    const said = ask(line)
    assert.doesNotMatch(said, /undefined|NaN|\[object|is not a function/, line)
    assert.equal(ask('echo still here'), 'still here', line)
  }
})
test('programs can be listed, stopped and killed, and ports are free afterward', () => {
  const { s, ask } = open(machines.port)
  assert.match(ask('ss -ltnp'), /8080.*pid=812/)
  assert.match(ask('ps aux'), /812 .*node old-shop\.js/)
  assert.equal(ask('pgrep -f mail'), '904')
  ask('kill 812')
  assert.doesNotMatch(ask('ss -ltnp'), /8080/)
  assert(!s.procs().some((p) => p.pid === 812))
  assert.match(ask('kill 812'), /No such process/)
})
test('a deleted file keeps its space while a program has it open', () => {
  const { s, ask } = open(machines.disk)
  const full = s.disk().used
  ask('rm /var/log/shop/app.log')
  assert.equal(s.ghosts().length, 1)
  assert.equal(s.disk().used, full)
  assert.match(ask('lsof +L1'), /app\.log.*deleted/)
  ask('sudo systemctl restart shop')
  assert.equal(s.ghosts().length, 0)
  assert(s.disk().used < full - 1e10)
  // Emptying the file works at once.
  const other = open(machines.disk)
  other.ask('truncate -s 0 /var/log/shop/app.log')
  assert.equal(other.s.ghosts().length, 0)
  assert(other.s.disk().used < full - 1e10)
})
test('a program is found once its folder is in PATH', () => {
  const { s, ask } = open(machines.tools)
  assert.match(ask('hello'), /command not found/)
  assert.equal(s.code(), 127)
  ask('PATH="$PATH:$HOME/bin"')
  assert.doesNotMatch(ask('hello'), /not found/)
  assert.equal(s.code(), 0)
  assert.equal(ask('which hello'), '/home/ann/bin/hello')
})
test('the web server only sees what strangers may see', () => {
  const { s, ask } = open(machines.site)
  ask('cd /var/www/shop')
  assert.match(ask('sudo -u www-data cat images/logo.svg'), /Permission denied/)
  assert.doesNotMatch(ask('sudo -u www-data cat config/secret.env'), /denied/)
  ask('chmod 755 images')
  ask('chmod 640 config/secret.env')
  assert.doesNotMatch(ask('sudo -u www-data cat images/logo.svg'), /denied/)
  assert.match(ask('sudo -u www-data cat config/secret.env'), /Permission denied/)
  assert.equal(s.probe('cat config/secret.env'), 0)
})
test('a folder without x lets nobody through, and the owner can open it again', () => {
  const { s, ask } = open('box/note.txt=x')
  ask('chmod 644 box')
  assert.match(ask('cat box/note.txt'), /Permission denied/)
  assert.match(ask('cd box'), /Permission denied/)
  assert.match(ask('rm box/note.txt'), /Permission denied/)
  assert.equal(ask('ls box'), 'note.txt')
  // The drawing next to the terminal still works.
  ask('chmod 000 box')
  assert(s.entries().length > 1)
  assert.match(ask('ls box'), /cannot open directory/)
  ask('chmod 755 box')
  assert.equal(ask('cat box/note.txt'), 'x')
})
test('a restart needs the administrator, and the shop reads its settings again', () => {
  const { s, ask } = open(machines.shop)
  assert.match(ask('curl localhost:8080/checkout'), /went wrong/)
  assert.match(ask('systemctl restart shop'), /Access denied/)
  ask('sudo systemctl restart shop')
  assert.match(ask('curl localhost:8080/checkout'), /went wrong/)
  ask('cp backup/shop.conf shop.conf')
  assert.match(ask('curl localhost:8080/checkout'), /went wrong/)
  ask('sudo systemctl restart shop')
  assert.equal(ask('curl localhost:8080/checkout'), 'Paid. Thank you!')
  ask('sudo systemctl stop shop')
  assert.match(ask('systemctl status shop'), /inactive/)
  assert.match(ask('curl localhost:8080/checkout'), /Connection refused/)
  ask('sudo systemctl start shop')
  assert.equal(s.procs().filter((p) => /^shop/.test(p.name)).length, 1)
  assert.match(ask('systemctl status nothing'), /could not be found/)
})
test('jobs in the background share the time', () => {
  const slow = 'wait_for() { sleep "$1"; }\n'
  const seconds = (code) =>
    parts(session('').run(slow + code + '\nwait\necho $SECONDS'))
      .out.split('\n')
      .at(-1)
  assert.equal(seconds('wait_for 3\nwait_for 2'), '5')
  assert.equal(seconds('wait_for 3 &\nwait_for 2 &'), '3')
})
test('Tab finishes names, or lists what fits', () => {
  const { s } = open('notes.txt=x\nnews.txt=x\nphotos/cat.jpg=x')
  assert.equal(s.finish('cat not').line, 'cat notes.txt ')
  assert.equal(s.finish('cd ph').line, 'cd photos/')
  assert.deepEqual(s.finish('cat n').choices, ['news.txt', 'notes.txt'])
})
test('a pipe can be looked at between its commands', () => {
  const { s } = open('votes.txt=tea\\ncoffee\\ntea')
  const { stages } = s.belt('cat votes.txt | sort | uniq -c')
  assert.deepEqual(
    stages.map((x) => x.source),
    ['cat votes.txt', 'sort', 'uniq -c'],
  )
  assert.equal(stages[1].out, 'coffee\ntea\ntea\n')
  assert.match(stages[2].out, /1 coffee\n\s+2 tea/)
})
test('a check leaves the folder and the variables as they are', () => {
  const { s, ask } = open('a.txt=x')
  assert.equal(s.probe('[ -d trip ]'), 1)
  assert.equal(s.probe('cd / && x=1 && [ -f ~/a.txt ]'), 0)
  assert.equal(ask('echo "$x"'), '')
  assert.equal(s.cwd(), '/home/ann')
})
test('sed swaps a range of lines for a single one', () => {
  const { ask } = open('song.txt=one\\ntwo\\nthree\\nfour')
  assert.equal(ask("sed '2,3c\\both' song.txt"), 'one\nboth\nfour')
  assert.equal(ask("sed '/two/,/three/c\\both' song.txt"), 'one\nboth\nfour')
})
