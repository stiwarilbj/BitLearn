import { hands, lab, sim, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  889: [
    hands(
      'The model only writes a wish',
      'A model can’t open a calendar. It writes down what it would like, and a program checks this wish before it carries it out.',
      js(
        `const call = { hour: 11, minutes: 30 } // try '30' with quotes
const tool = {
  name: 'find_room',
  input: { hour: 'number', minutes: 'number' },
  run: ({ hour }) => (hour === 11 ? 'Room B is free' : 'nothing free'),
}

function use(call) {
  for (const [field, type] of Object.entries(tool.input)) {
    const got = typeof call[field]
    if (got !== type) return \`\${field} must be a \${type}, not a \${got}\`
  }
  return tool.run(call) // only now does something really happen
}

console.log('wish:  ', tool.name, JSON.stringify(call))
console.log('answer:', use(call))`,
        "Write the length as text: `minutes: '30'`.",
        "minutes: 30 } ~> minutes: '30' }",
        'minutes must be a number',
      ),
    ),
    hands(
      'Write the rule yourself',
      'The model can send whatever it likes. What counts is the definition of the tool. At the moment, any text is fine as a room. Change that, and the first bad call bounces off.',
      sim(
        'form',
        { tool: 'room' },
        'Send back at least two of the bad calls, and keep both good ones.',
        'blocked>=2 kept=2',
      ),
    ),
  ],
  890: [
    hands(
      'Right, allowed, and still taken',
      'A request can fail in three places. Only the last one depends on the world out there, and it can change every minute.',
      python(
        `hour = 10  # try 11
taken = [10]

def check(hour):
    if not isinstance(hour, int):
        return "form: the hour has to be a number"
    if not 9 <= hour < 12:
        return "rule: the office is open from 9 to 12"
    if hour in taken:
        # Nothing is wrong with the request. It's just taken.
        return "calendar: taken at " + str(hour)
    return "fine, free at " + str(hour)

for wish in ("ten", 14, hour):
    print(wish, "->", check(wish))`,
        'Ask for another time: `hour = 11`.',
        'hour = 10 ~> hour = 11',
        'fine, free at 11',
      ),
    ),
    hands(
      'A good question with a sad answer',
      'Your request is flawless, and the room is taken anyway. That’s a result, and not an error.',
      lab('Look up 45 minutes at a time that’s taken.'),
    ),
  ],
  891: [
    hands(
      'What can you do?',
      'With MCP, an app asks a server which tools it has. The server answers with a list. What the agent may use is still up to the app.',
      js(
        `const allowed = ['find', 'hold'] // try adding 'book'
const server = {
  'tools/list': () => ['find', 'hold', 'book', 'delete_all'],
  'tools/call': ({ name }) => name + ' done',
}
// Both sides send each other plain messages like these.
function send(method, params) {
  const message = { jsonrpc: '2.0', id: 1, method, params }
  console.log('->', JSON.stringify(message))
  return server[method](params)
}

const offered = send('tools/list', {})
console.log('offered:', offered.join(', '))
const usable = offered.filter((name) => allowed.includes(name))

for (const name of ['find', 'book']) {
  if (usable.includes(name)) console.log(send('tools/call', { name }))
  else console.log(name, 'is offered, but the app says no')
}`,
        "Allow the booking as well: add `'book'`.",
        "allowed = ['find', 'hold'] ~> allowed = ['find', 'hold', 'book']",
        'book done',
      ),
    ),
    hands(
      'The list has changed',
      'Your app has read the list of tools and keeps it for a while. In the meantime, the server gets a new tool. Make the list go stale, and then bring it up to date again.',
      sim(
        'mcp',
        { listed: true },
        'Let the server add a tool, and get your app to know all three.',
        'known=3 fresh=1',
      ),
    ),
  ],
  892: [
    hands(
      'Looking, holding, booking',
      'Looking is harmless. A hold already takes something away from the others. So the agent starts with the weakest right that will do.',
      python(
        `may = "read"  # try "hold"
power = {"read": 0, "hold": 1, "book": 2}
calendar = {"10:00": "free", "11:00": "free"}

def use(tool, time):
    if power[tool] > power[may]:
        return tool + ": not allowed"
    if tool == "read":
        return "read: " + ", ".join(calendar)  # changes nothing
    calendar[time] = "held" if tool == "hold" else "booked"
    return tool + ": " + time + " is " + calendar[time]

for tool in ("read", "hold", "book"):
    print(use(tool, "11:00"))

# This is what everybody else sees now.
print(calendar)`,
        'Allow it to hold: `may = "hold"`.',
        'may = "read" ~> may = "hold"',
        'hold: 11:00 is held',
      ),
    ),
    hands(
      'The longest gap',
      'You’re looking for as much time as possible, and nobody should notice that you’re looking.',
      lab('Find the longest free time from 11, without changing anything.'),
    ),
  ],
  893: [
    hands(
      'Only if nothing has changed',
      'The agent looked at the room and thought about it. In the meantime, someone changed it. The number of the version gives it away.',
      sql(
        `-- Book it, but only if it's still the version I've seen.
UPDATE rooms SET booked_by = 'Ann', version = version + 1
WHERE room = 'B' AND version = 7; -- try 8

-- "0 rows" tells the agent: look again, then ask again.
SELECT * FROM rooms;`,
        'The agent looks again: `version = 8`.',
        'AND version = 7 ~> AND version = 8',
        'B | 9 | Ann',
        'rooms(room, version, booked_by): B, 8, null',
      ),
    ),
    hands(
      'Yesterday’s answer',
      'The room was free when you looked. But that was a while ago, and a booking needs something newer.',
      lab('Try to book at 9 with an old result, and get turned away.'),
    ),
  ],
  894: [
    hands(
      'Change the right thing',
      'The room is taken at 10. The user doesn’t mind a later start, but the meeting needs its 45 minutes. A “solution” that makes it shorter isn’t one.',
      python(
        `keep_length = False  # try True
start, minutes = 10 * 60, 45
busy = (600, 660)  # 10:00 to 11:00, in minutes since midnight

def free(start, minutes):
    return start >= busy[1] or start + minutes <= busy[0]

if keep_length:
    while not free(start, minutes):
        start += 15  # a later start is fine
else:
    start, minutes = 585, 15  # fits, but nobody asked for that

clock = str(start // 60) + ":" + ("0" + str(start % 60))[-2:]
print("proposal:", clock, "for", minutes, "minutes")
print("does that help?", "yes" if minutes >= 45 else "no, too short")`,
        'Keep the length: set `keep_length` to `True`.',
        'keep_length = False ~> keep_length = True',
        'proposal: 11:00 for 45',
      ),
    ),
    hands(
      'One hour later',
      'The meeting at 10 doesn’t work. Move it, but don’t cut it short.',
      lab('Book the 45 minutes at the next free hour.'),
    ),
  ],
  895: [
    hands(
      'An error message that helps',
      '“Something went wrong” leaves the agent in the dark, and it tries the same thing again. A better message says what’s free.',
      python(
        `useful = False  # try True

def hold(hour):
    if hour in (9, 10):
        if useful:
            return {"error": "taken", "free": [11]}
        return {"error": "something went wrong"}
    return {"ok": "held at " + str(hour)}

hour = 9
for attempt in range(1, 4):
    answer = hold(hour)
    print("try", attempt, "at", hour, "->", answer)
    if "ok" in answer:
        break
    # With a hint, the agent knows what to change.
    hour = answer.get("free", [hour])[0]

print("worked" if "ok" in answer else "gave up")`,
        'Give it a useful answer: set `useful` to `True`.',
        'useful = False ~> useful = True',
        'worked',
      ),
    ),
    hands(
      'See the calendar say no',
      'You did everything right and looked just now. Somebody else was there first.',
      lab('Try to hold 15 minutes at a time that’s taken.'),
    ),
  ],
  896: [
    hands(
      'The yes came too late',
      'Between looking and booking, the team has to agree. That takes a while, and the room is popular. So look again at the very last moment.',
      python(
        `yes_after = 10  # minutes until the team agrees, try 2
room = {"holder": None}

def time_passes(minute):
    # The sales team wants the room, too, at minute 5.
    if minute >= 5 and room["holder"] is None:
        room["holder"] = "the sales team"

print("look: Room B is free at 9")
print("ask: from 9 to 10?")
time_passes(yes_after)
print("the team says yes after", yes_after, "minutes")

# Look and book in one single step
if room["holder"] is None:
    room["holder"] = "you"
    print("booked, number R-17")
else:
    print("sorry, now", room["holder"], "has it")`,
        'Let the team answer after `2` minutes.',
        'yes_after = 10 ~> yes_after = 2',
        'booked, number R-17',
      ),
    ),
    hands(
      'The whole way to a booking',
      'A look that’s fresh, a clear yes, and then the booking. Only with a number is it really yours.',
      lab('Book a full hour that ends before 10.'),
    ),
  ],
} as Record<number, [Page, Page]>
