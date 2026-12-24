import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  sim,
  versus,
  branch,
  cheat,
  thread,
  wire,
  lanes,
  links,
  strip,
  venn,
  note,
  code,
  runs,
  machine,
  compare,
  story,
  lengths,
  labels,
} from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  889: lesson(
    [
      page(
        'Ordering at the counter',
        `In a good café, you don't walk behind the counter and use the machine. You say what you'd like, somebody checks whether it's on the menu, and then it gets made.

A tool works the same way. The model writes down a name and some values, for example \`find_room\` and 30 minutes. That's an order, and nothing has happened yet. Your program reads it, checks it, and only then does something.`,
        machine('Find me a room for 30 minutes', 'Model', 'find_room|minutes: 30'),
      ),
      page(
        'What the model gets to see',
        `Before the first question, your program sends the model a short description of each tool. It never sees the code behind it. So the description is all it has to go by, and a vague one leads to wrong orders.`,
        code(
          `{
  "name": "find_room",
  "description": "Lists free rooms. Changes nothing.",
  "input_schema": {
    "type": "object",
    "properties": { "minutes": { "type": "integer" } },
    "required": ["minutes"]
  }
}`,
          [1, 2, 6],
          'The highlighted lines do most of the work.',
        ),
        parts(
          'stack',
          'Name=Short and clear. It should say what the tool does, like a verb.|Description=When to use it, when not to, and what it changes.|Input=Which values it needs, and what each of them may look like.',
        ),
      ),
    ],
    [
      page(
        'Two languages in one message',
        `The answer of a model is text, but a tool needs exact values. That's why the order comes as [[json]], a simple format with names and values that every programming language can read.

Watch what happens when the model writes a word where a number should be. The program doesn't guess. It says no, and it says why.`,
        js(
          `const order = '{ "tool": "find_room", "minutes": "thirty" }'

const call = JSON.parse(order) // text becomes data
if (Number.isInteger(call.minutes)) {
  console.log('Searching for', call.minutes, 'minutes')
} else {
  // This message goes back to the model
  console.log('minutes must be a whole number, like 30')
}`,
          'Write the number properly: `30` in place of the word.',
          '"minutes": "thirty" ~> "minutes": 30',
          'Searching for 30 minutes',
        ),
      ),
      page(
        'Who is responsible for what?',
        `When something goes wrong, it helps to know whose job it was. The model can't be blamed for a double booking, since it has never seen the calendar. And the calendar can't know that you meant Tuesday.`,
        lanes(
          'Model|Your program|Calendar',
          '0>1 find_room, 30 minutes|1 Check the values|1>2 Search|2>1 Rooms B and C|1>0 Rooms B and C|0 Suggest room B',
        ),
      ),
    ],
    [
      page(
        'A description worth reading',
        `Imagine a new colleague who gets nothing but this one sentence and has to start right away. Would they know what to do? That's the test for the description of a tool.

Teams often find that a better sentence helps more than a better model. It's also the cheapest thing to change.`,
        compare(
          'Too short=“Handles rooms.”',
          'Useful=“Lists rooms that are free for the given time. Doesn’t reserve anything. Use book_room after the user has said yes.”',
        ),
      ),
    ],
  ),
  890: lesson(
    [
      page(
        'Perfect grammar, impossible wish',
        `“I'd like a table for minus four people.” The sentence is flawless, and it makes no sense. Then there's “a table for four, tonight at eight”, which makes perfect sense and still fails, because the restaurant is full.

A tool call can go wrong on the same three levels. The form can be wrong. The content can be wrong. Or the world says no.`,
        strip('Form|Content|World', [0, 1, 2], 'Is it a number?|Does it make sense?|Is it still free?'),
      ),
      page(
        'Let the form catch the easy mistakes',
        `A [[json schema]] is a description of the form, and it can do more than check for numbers. It can list the allowed rooms, set a smallest and a largest value, and refuse fields that nobody asked for. Everything it catches is one less check in your code.`,
        sim(
          'form',
          { tool: 'room' },
          'Four of these calls are bad. Add rules until all four are sent back and both good ones still get through.',
          'blocked=4 kept=2',
        ),
      ),
    ],
    [
      page(
        'What no form can know',
        `A schema can say that a meeting takes 15 to 60 minutes. It can't say that this meeting would end after closing time, because that depends on two values together. And it surely can't say whether somebody else is sitting in the room.

So you need a check in ordinary code for the content, and an honest question to the calendar for the rest.`,
        python(
          `start, minutes = 17, 90  # 5 p.m., an hour and a half
closes = 18
taken = [9, 10, 14]

if not isinstance(minutes, int):
    print("Form: minutes must be a number")
elif start + minutes / 60 > closes:
    # Both values are fine alone, but not together
    print("Content: this would end after we close")
elif start in taken:
    print("World: somebody else has the room")
else:
    print("Go ahead")`,
          'Start at 2 p.m. instead: `14`.',
          'start, minutes = 17, 90 ~> start, minutes = 14, 90',
          'World: somebody else has the room',
        ),
      ),
      page(
        'Cheap checks first',
        `The order isn't random. Checking the form takes a fraction of a millisecond, and it needs nothing but the call itself. Asking the calendar means a trip over the network.

If the form is already wrong, you can save yourself the trip. That's the same reason why a passport is checked before the plane is boarded, and not in the air.`,
        lengths('Check the form:1|Check the content:1|Ask the calendar:80', 'ms', 'Rough values.'),
      ),
    ],
    [
      page(
        '“No” is a normal answer',
        `A room that's taken isn't an error in your program. Everything worked, and the answer is no. Treat it as a result that the model can work with, just like a list of free rooms.

Real errors are something else: a broken connection, a missing password, a crash. Mixing up the two is a classic mistake. An agent that takes “taken” for a crash tries again and again, and the room stays taken.`,
        versus(
          'A result: Room is taken; No order found; Limit reached',
          'An error: No connection; Wrong password; Server crashed',
        ),
      ),
    ],
  ),
  891: lesson(
    [
      page(
        'Before USB',
        `There was a time when every printer, mouse and camera had its own plug. Then came USB, and suddenly one socket was enough for all of them.

Tools for agents had the same problem. Each app had to be connected to each service by hand. The [[model context protocol]], or MCP for short, is the common plug: a service offers its tools once, and any app that speaks MCP can use them.`,
        links(
          'Chat app|Code editor|Your agent',
          'Calendar|Database|Mail',
          '0>0|0>2|1>1|2>0|2>1',
          'Apps|MCP servers',
        ),
      ),
      page(
        'Asking for the menu',
        `An app starts by asking a server which tools it has. The server answers with names, descriptions and the form of the input, which is exactly what the model needs to see. Try the conversation yourself and read the messages as they go by.`,
        sim(
          'mcp',
          {},
          'List the tools. Then allow `book_room` in the app and book a room for up to 60 minutes.',
          'booked=1',
        ),
      ),
    ],
    [
      page(
        'Every request stands on its own',
        `In the current version of the protocol, from July 2026, there's no greeting at the start and no session to keep alive. Every request says which version it speaks and what the app can do.

That sounds like a detail, but it's a relief for anyone who runs a server. Any copy of it can answer any request, and one that crashes doesn't take a conversation with it. Many guides on the web still describe the older handshake.`,
        code(
          `{
  "jsonrpc": "2.0",
  "id": 7,
  "method": "tools/call",
  "params": {
    "name": "find_room",
    "arguments": { "minutes": 30 },
    "_meta": {
      "io.modelcontextprotocol/protocolVersion":
        "2026-07-28"
    }
  }
}`,
          [3, 5, 6, 7, 8, 9, 10],
          'One message, and everything the server needs is in it.',
        ),
      ),
      page(
        'The server offers, the app decides',
        `A server can list a tool called \`delete_room\`. That doesn't mean your agent should have it. The list is an offer, and the app picks from it.

The same goes for the descriptions. They come from somebody else, so read them like any text from a stranger. A dishonest server could hide instructions for the model in there.`,
        choose('find_room|book_room|delete_room', [
          '{} only looks. The app lets it **run on its own**.',
          '{} changes the calendar. The app **asks a person** first.',
          '{} can’t be undone, and this agent doesn’t need it. The app **doesn’t pass it on** to the model.',
        ]),
      ),
    ],
    [
      page(
        'Who is who in MCP',
        `Three words come up in every conversation about MCP, and people mix them up all the time. Once you've got them straight, the documentation gets much easier to read.`,
        cheat(
          'MCP in short',
          'Host: The app the person uses. It decides what’s allowed|Client: The part of the app that talks to one server|Server: Offers tools, documents and ready-made prompts|List: Good for a while. The server says for how long|Input needed: The server asks back, and the app repeats the call with the answer',
        ),
      ),
    ],
  ),
  892: lesson(
    [
      page(
        'Window shopping is free',
        `You can look into a shop window as long as you like. Putting something in your basket already keeps it from others. And once you've paid, there's a contract.

Tools come in the same three strengths: *look*, *hold* and *commit*. It's worth sorting them, because nearly every question about safety starts with the same one: what can this change?`,
        story(
          'Look=Lists free rooms. Nobody notices.|Hold=Keeps a room for ten minutes. Others can’t take it.|Commit=Books it. Colleagues get an invitation.',
        ),
      ),
      page(
        'Can you take it back?',
        `There's a second question behind the first. Some changes are easy to undo, and some aren't. An agent may try things out as long as every step can be taken back. Where it can't, a person or a hard rule should be in the way.`,
        parts(
          'grid',
          'Read a calendar=Changes nothing. Let it run.|Write a draft=Only you can see it. Let it run.|Hold a room=Expires by itself. Usually fine.|Send an email=Out is out. Ask first.|Pay a bill=Hard to get back. Ask, and set a limit.|Delete a file=Fine with a trash can, dangerous without.',
        ),
      ),
    ],
    [
      page(
        'Split the tool that does everything',
        `A single tool called \`calendar\` with an option for “read”, “book” and “delete” looks tidy. But then you can only allow all of it or nothing.

Three small tools are better. Each has a clear name, and your program can treat them differently. The rule fits into one line.`,
        js(
          `const tools = {
  find_room: { changes: false },
  book_room: { changes: true },
}
const plan = ['find_room', 'book_room', 'wipe_all']

for (const name of plan) {
  const tool = tools[name]
  // Unknown tools are never run, whatever the model wants.
  if (!tool) console.log(name, '-> no such tool')
  else console.log(name, tool.changes ? '-> ask a person' : '-> run it')
}`,
          'Someone adds `wipe_all` to the tools. It does change something: `wipe_all: { changes: true },`',
          '  book_room: { changes: true }, ~>   book_room: { changes: true },\\n  wipe_all: { changes: true },',
          'wipe_all -> ask a person',
        ),
      ),
      page(
        'Start with the weakest tool',
        `An agent that only wants to know whether there's a free room doesn't need to hold one. It sounds obvious, but models like to do a bit more than they were asked for.

You can help by giving it the strong tools late. In the first phase, it only gets the ones that read. When the user has picked a room, the one for booking is added.`,
        runs('Look:on on on on|Hold:- - on on|Book:- - - on', [2, 3], true),
      ),
    ],
    [
      page(
        'Label it, but don’t rely on the label',
        `MCP lets a server mark its tools, for example as “only reads” or “may destroy something”. That's handy for showing the right symbol to the user.

But the label comes from the server, and nobody has checked it. For a server you don't know, a hint like that is about as good as a sign that says “I'm not a burglar”. Your own list of rules decides.`,
        venn('What the server says', 'Run it', 'What you’ve checked', 'b'),
      ),
    ],
  ),
  893: lesson(
    [
      page(
        'Yesterday’s weather report',
        `Nobody would plan a picnic with yesterday's weather report. An agent does things like that quite easily. It looks up a room, talks to the user for five minutes and then books with what it saw at the beginning.

Between looking and acting, the world moves on. The longer the gap, the bigger the risk. This kind of mistake is so common that it has a name: *time of check to time of use*.`,
        lanes(
          'Agent|Calendar',
          '0>1 Is room B free?|1>0 Yes|0 Talks to the user|1 Someone books B|0>1 Book room B|1>0x Too late',
        ),
      ),
      page(
        'Give every answer a number',
        `The fix is an old trick from databases. Each time something changes, its version goes up by one. The agent sends along the version it has seen. If it doesn't match anymore, the calendar refuses, and nobody gets a double booking.`,
        python(
          `room = {"name": "B", "version": 7, "taken_by": None}
seen = room["version"]  # the agent looks

# In the meantime, somebody changes the room.
room["version"] += 1

def book(who, version):
    if version != room["version"]:
        return "refused: look again, it has changed"
    room["taken_by"] = who
    return "booked for " + who

print(book("Mina", seen))`,
          'Look again right before booking: replace `seen` in the last line with `room["version"]`.',
          'print(book("Mina", seen)) ~> print(book("Mina", room["version"]))',
          'booked for Mina',
        ),
      ),
    ],
    [
      page(
        'Old isn’t the same as useless',
        `An answer from five minutes ago is fine for a suggestion: “Room B looks free around three.” It isn't fine for a booking.

So mark every result with the moment it was made, and let the next step decide whether that's fresh enough. Suggesting, holding and paying all have different needs.`,
        dial('Age of the answer in minutes', '0|2|*10|600', (n) =>
          n === 0
            ? 'At {} minutes, you may **book** right away, if the version still matches.'
            : n === 2
              ? 'At {} minutes, it’s good for a **suggestion** and maybe for a hold. Look again before you book.'
              : n === 10
                ? 'At {} minutes, you can still say “**it looked free** a moment ago”.'
                : 'At {} minutes, that’s **history**. Look again before you say anything.',
        ),
      ),
      page(
        'Check at the very last moment',
        `Where should the check sit? As close to the change as possible, and best of all in the same step. If the calendar compares and books in one go, there's no gap left in which someone could slip in.

If your program compares first and books afterward, the gap is only smaller. With enough users, someone will hit it.`,
        compare(
          'Two steps=Check, then book. Someone can get in between.',
          'One step=“Book B if it’s still version 7.” There’s no in-between.',
          runs('You:check - book|Other:- book -', [1]),
          runs('You:both - -|Other:- no -'),
        ),
      ),
    ],
    [
      page(
        'What to keep with each result',
        `A tool result that only says “B is free” is hard to use later. Three small extras make it safe to work with, and they cost next to nothing.`,
        labels(
          'stack',
          'When=The time of the answer, so that its age can be checked.|Version=A number that changes with the data, so a write can be compared.|Source=Which system said it. If two of them disagree, you’ll want to know.',
        ),
      ),
    ],
  ),
  894: lesson(
    [
      page(
        'Meeting at ten? Taken.',
        `You wanted 45 minutes at ten, and the room is gone. What now? A person thinks for a second: ten was only a wish, but the 45 minutes are needed, because there are three topics.

An agent has to know the difference as well. Otherwise, it “solves” the problem by cutting the meeting to 15 minutes. That's easy to book, and it's useless.`,
        versus(
          'Must stay: 45 minutes; A room with a screen; This week',
          'May move: Start at ten; Room B; Coffee',
        ),
      ),
      page(
        'Must and nice to have',
        `So write down two lists before the search begins. One holds what must not change. The other holds what may, in the order in which you'd give it up.`,
        flip(
          'Without lists=The agent changes whatever makes the error go away.',
          'With lists=It keeps the 45 minutes and moves the start, because that was only a wish.',
          thread('result: 10:00 is taken|model: I’ve booked 15 minutes at 9:45!'),
          thread('result: 10:00 is taken|model: 11:00 is free for the full 45 minutes. Is that okay?'),
        ),
      ),
    ],
    [
      page(
        'Search in the right order',
        `With the two lists, repairing a plan is a small search. Try the nearest alternative first and move further away step by step. The part that must not change isn't even in the loop.`,
        python(
          `minutes = 45  # must stay
wish = 10  # may move
free = {9: 30, 11: 60, 14: 60}  # hour: free minutes

# Closest to the wish first
for hour in sorted(free, key=lambda h: abs(h - wish)):
    if free[hour] >= minutes:
        print("Suggest", hour, "o'clock")
        break
    print(hour, "o'clock is too short")
else:
    print("Nothing fits, ask the team")`,
          'The meeting needs 90 minutes now: change `minutes`.',
          'minutes = 45 ~> minutes = 90',
          'Nothing fits, ask the team',
        ),
      ),
      page(
        'A new plan needs a new yes',
        `The user agreed to ten o'clock. They haven't agreed to eleven. Even if it's obvious to the agent that eleven is just as good, there may be a dentist's appointment it knows nothing about.

So when something changes that the person has said yes to, ask again. One short message is enough, and it should show exactly what's different.`,
        thread(
          'model: Room B at 10:00 is gone. 11:00 to 11:45 is free. Shall I take it?|user: Yes, please|call: book_room({"room": "B", "start": "11:00", "minutes": 45})|result: {"booked": true, "id": "R-118"}',
        ),
      ),
    ],
    [
      page(
        'When there’s nothing left to try',
        `Some wishes can't be fulfilled, and the agent should be able to say so. It has looked at all the options that were allowed, and none of them fits.

That's a finished job. It becomes a useful one if the message says which rule was in the way: “Nothing with 90 minutes before Friday. With 60 minutes, there would be three options.” Now the person can decide what to give up.`,
        branch(
          'Does something fit?{yes~Suggest it;no~Which wish is in the way?{one~Say which one;several~Hand over}}',
        ),
      ),
    ],
  ),
  895: lesson(
    [
      page(
        '“Something went wrong”',
        `You know this message, and you know how helpful it is. Now imagine a reader who has nothing else to go on. It can't look at the server and it can't call a colleague.

That's the situation of a model. Whatever your tool returns is the next thing it reads. A good error message is therefore part of the prompt, and it decides what the agent does next.`,
        thread(
          'call: book_room({"room": "B"})|result: Error 500|call: book_room({"room": "B"})|result: Error 500|call: book_room({"room": "B"})',
        ),
      ),
      page(
        'Three things a good message says',
        `What was wrong, what would be right, and whether trying again makes sense. With these three, a model usually gets it right on the second try.`,
        parts(
          'row',
          'What was wrong=“minutes is missing.” Name the field and not just the error.|What would be right=“Send a whole number from 15 to 60.” Show an example.|Try again?=“Yes, right away” or “not before 14:00” or “no, ask the user”.',
        ),
        thread('result: minutes is missing. Send a whole number from 15 to 60, then try again.'),
      ),
    ],
    [
      page(
        'Fix the form of a refund',
        `This tool pays money back, and its form lets nearly everything through. Every call that's sent back with a reason gives the model a chance to correct itself. One that slips through costs real money.`,
        sim(
          'form',
          { tool: 'refund', done: 1 },
          'Add rules until all four bad calls are sent back and both good ones get through.',
          'blocked=4 kept=2',
        ),
      ),
      page(
        'Different problems, different next steps',
        `Your tools should use a few fixed words for what happened. Then your program can react without having to read a sentence, and the model gets the explanation on top.`,
        branch(
          'What came back?{missing~Ask the user;taken~Try another slot;busy~Wait and retry;denied~Stop and say so}',
        ),
      ),
    ],
    [
      page(
        'Not every error is for the model',
        `Some details have no business in the conversation: the address of your database, a full stack trace, the name of another customer. They confuse the model, they cost tokens, and in the worst case they end up in an answer.

Write them to your log, and give the model a short version with a number. That way you can find the case later, and the customer never sees it.`,
        compare(
          'For your log=Timeout after 30 s at db-7, table bookings, request 81f3',
          'For the model=“The calendar isn’t answering. Try once more in a minute. Case 81f3.”',
        ),
      ),
    ],
  ),
  896: lesson(
    [
      page(
        'The brief: a room for the team',
        `“Our people waste time looking for rooms. Build an agent that books them.” The calendar already exists, 2,000 people use it, and two of them will always want the same room at the same time.

Ask before you draw. May it cancel meetings? Whose rights does it use? What happens with a room that nobody shows up to? Every answer removes a part of the design that you don't have to build.`,
        note(
          'Answers you might get',
          'Cancel meetings: no|Rights: those of the person|No-shows: free after 10 min',
        ),
      ),
      page(
        'From wish to booking number',
        `Follow one request through the system. The interesting part is the second look at the calendar, right at the end. It looks unnecessary until the day it isn't.`,
        lanes(
          'Person|Agent|Calendar',
          '0>1 45 minutes tomorrow|1>2 What’s free?|2>1 B at 11, version 7|1>0 B at 11?|0>1 Yes|1>2 Book B if still 7|2>1 Booked, R-118|1>0 It’s yours: R-118',
        ),
        walk(
          'Search=The agent only reads. It may do that without asking.|Offer=The person sees room, day and time, exactly as they’ll be booked.|Yes=The answer belongs to this offer and to no other.|Book=The calendar compares the version and books in one step.|Report=Only the booking number counts as success.',
        ),
      ),
    ],
    [
      page(
        '“The booking call timed out”',
        `Here's the follow-up that nearly always comes. The agent has sent the booking, and no answer arrives. Is the room booked or not?

It doesn't know, and it must not pretend otherwise. So every booking carries a number that the agent has made up beforehand. It asks the calendar for this number, or it sends the same booking again. The calendar recognizes it and doesn't book twice.`,
        thread(
          'call: book_room({"room": "B", "key": "m-31"})|app: No answer after 10 seconds|call: book_room({"room": "B", "key": "m-31"})|result: {"booked": true, "id": "R-118", "note": "already booked with this key"}',
        ),
      ),
      page(
        'Send it into the busy room',
        `A clear yes and a fresh look are no guarantee. The slot itself can be taken, and then the answer is no. Set it up so that everything is right and the booking still fails for that one reason.`,
        sim(
          'contract',
          { index: 65 },
          'With a fresh look and a yes, try to book a full hour that’s already taken.',
          'resolved=1',
        ),
      ),
    ],
    [
      page(
        'The one-minute version',
        `If you only had a minute left on the whiteboard, this is what should be on it. Each arrow is one of the lessons from this unit.`,
        wire(
          'Person:0:0|Agent:1:0|Checks:1:1|Calendar:2:1|Log:0:1',
          '0>1 Wish, and later a yes|1>2 Every tool call|2>3 Reads freely, books with version and key|2>4 Who, what, when|3>1 Results and helpful errors',
          [2],
        ),
      ),
    ],
  ),
}
