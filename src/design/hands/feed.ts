import { hands, lab, type Page } from '../../read/model.ts'
import { python, sql } from '../../run/model.ts'

export default {
  825: [
    hands(
      'What comes first?',
      'You can sort a feed by time or by what’s probably interesting. Both are fine, as long as everyone on the team means the same thing.',
      python(
        `friend = 5  # points for a friend, try 60
posts = [
    {"by": "News", "likes": 40, "age": 1, "friend": False},
    {"by": "Ann", "likes": 3, "age": 2, "friend": True},
    {"by": "Sport", "likes": 90, "age": 9, "friend": False},
]

def points(post):
    # Popular is good, old is bad, friends are special.
    return (post["likes"] - 5 * post["age"]
            + friend * post["friend"])

posts.sort(key=points, reverse=True)
for place, post in enumerate(posts, 1):
    print(str(place) + ".", post["by"], points(post), "points")`,
        'Weigh friends more: `friend = 60`.',
        'friend = 5 ~> friend = 60',
        '1. Ann',
      ),
    ),
    hands(
      'How fresh is it?',
      'A post goes through a few stations before it shows up. Each one takes a little time.',
      lab('Find the most stations with at most 20 seconds of delay.'),
    ),
  ],
  826: [
    hands(
      'Who follows whom?',
      '“Who does Ann follow?” and “Who follows Ann?” are two questions. Each needs its own order to be answered quickly.',
      sql(
        `CREATE INDEX i_follow ON follows (follower, followed);
CREATE INDEX my_fans ON follows (followed, follower);

-- Whom does Ann follow? Then ask who follows Ann.
SELECT followed AS person FROM follows WHERE follower = 'Ann';`,
        "Ask the other way around: `WHERE followed = 'Ann'`.",
        "SELECT followed AS person FROM follows WHERE follower = 'Ann' ~> SELECT follower AS person FROM follows WHERE followed = 'Ann'",
        'Cy',
        'follows(follower, followed): Ann, Bo; Ann, Di; Cy, Ann; Di, Bo',
      ),
    ),
    hands(
      'Every index costs room',
      'A second order makes reading fast. But it’s one more copy that has to be written each time.',
      lab('Find the most copies with at most 5,400 entries.'),
    ),
  ],
  827: [
    hands(
      'One post, many mailboxes',
      'When someone posts, the post goes straight into the mailbox of each follower. Opening the app is then as simple as it gets.',
      python(
        `followers = {"Ann": ["Bo", "Cy"],
             "Star": ["Ann", "Bo", "Cy", "Di", "Eve"]}
mailbox = {}
written = 0

def post(who, text):
    global written
    for name in followers[who]:
        # One entry for each follower, right now
        mailbox.setdefault(name, []).insert(0, who + ": " + text)
        written += 1

post("Ann", "hello")  # try "Star"

print("Bo opens the app:", mailbox.get("Bo"))  # just one look
print("written:", written)`,
        'Let `Star` post instead.',
        'post("Ann", "hello") ~> post("Star", "hello")',
        'written: 5',
      ),
    ),
    hands(
      'How many posts can the mailboxes take?',
      'Each post turns into many small writes, one for each follower. That adds up quickly.',
      lab('Find the most posts with at most 1,600 writes per second.'),
    ),
  ],
  828: [
    hands(
      'Put it together when somebody asks',
      'Instead of filling mailboxes, you can also look at all the people someone follows and merge their latest posts. That’s more work, but only when it’s needed.',
      python(
        `import heapq
follows = ["Ann", "Bo"]  # add "Di"
posts = {"Ann": [(9, "rain"), (4, "tea")],
         "Bo": [(8, "goal!"), (7, "kickoff")],
         "Di": [(10, "new song")]}

# Everyone's list is sorted already, so only look at the front.
front = [(-t, name, 0) for name in follows for t, _ in posts[name][:1]]
heapq.heapify(front)
while front:
    t, name, i = heapq.heappop(front)
    print(-t, name + ":", posts[name][i][1])
    if i + 1 < len(posts[name]):
        heapq.heappush(front, (-posts[name][i + 1][0], name, i + 1))

print("looked at:", len(follows), "people")`,
        'Follow one more: add `"Di"`.',
        'follows = ["Ann", "Bo"] ~> follows = ["Ann", "Bo", "Di"]',
        'looked at: 3',
      ),
    ),
    hands(
      'Ask in groups',
      'Hundreds of people at once are too many for one question. Several groups can be asked at the same time.',
      lab('Find the fewest groups with at most 150 people each.'),
    ),
  ],
  829: [
    hands(
      'One with a million fans',
      'For most people, mailboxes are ideal. For a star, a single post would mean a million writes. So those get mixed in when somebody looks.',
      python(
        `star_from = 10_000  # followers, try 10_000_000
authors = {"Ann": 200, "Club": 450, "Star": 1_000_000}

writes, pulled = 0, []
for name, fans in authors.items():
    if fans < star_from:
        writes += fans  # into every mailbox
    else:
        # One place, and everyone looks there on their own.
        pulled.append(name)

print("writes:", writes)
print("mixed in when reading:", pulled or "nobody")`,
        'Treat stars like everyone else: `star_from = 10_000_000`.',
        'star_from = 10_000 ~> star_from = 10_000_000',
        'writes: 1000650',
      ),
    ),
    hands(
      'How much do you leave for later?',
      'The more of the large accounts you mix in only when reading, the fewer writes there are.',
      lab('Find the smallest share with at most 2,400 writes per second.'),
    ),
  ],
  830: [
    hands(
      'A new post moves everything',
      'You’ve read two posts, and then a new one comes in on top. If you count places, you see one of them twice.',
      python(
        `use_marker = False  # try True
feed = [8, 7, 6, 5, 4, 3]

page1 = feed[:2]
print("page 1:", page1)

feed.insert(0, 9)  # something new, in the meantime

if use_marker:
    last = page1[-1]
    page2 = [n for n in feed if n < last][:2]  # older than the last
else:
    page2 = feed[2:4]  # "skip two"
print("page 2:", page2)

double = [n for n in page2 if n in page1]
print("seen twice:", double or "nothing")`,
        'Go on after the last one you saw: set `use_marker` to `True`.',
        'use_marker = False ~> use_marker = True',
        'page 2: [6, 5]',
      ),
    ),
    hands(
      'Skipping isn’t free',
      'To skip rows, the database has to read them first. The further back you go, the slower it gets.',
      lab('Find the furthest page with at most 100 skipped rows.'),
    ),
  ],
  831: [
    hands(
      'It’s private now',
      'A post was public, and it’s in many mailboxes. Then its author hides it. You can’t clean up everywhere in a second, so ask again when showing it.',
      python(
        `check = False  # try True
posts = {"p1": {"by": "Ann", "for": "friends"},  # was public
         "p2": {"by": "Bo", "for": "all"}}
friends = {"Ann": ["Cy"], "Bo": []}
mailbox = {"Zoe": ["p1", "p2"], "Cy": ["p1"]}  # filled before that

def may_see(who, post):
    return post["for"] == "all" or who in friends[post["by"]]

for who, ids in mailbox.items():
    # The mailbox is only a suggestion. The post itself decides.
    shown = [i for i in ids if not check or may_see(who, posts[i])]
    print(who, "sees:", shown)`,
        'Check when showing it: set `check` to `True`.',
        'check = False ~> check = True',
        "Zoe sees: ['p2']",
      ),
    ),
    hands(
      'Ask about several at once',
      'Asking about each post one by one means many small questions. In groups, it’s far fewer.',
      lab('Find the smallest group with at most 60 questions.'),
    ),
  ],
  832: [
    hands(
      'The mailboxes can’t keep up',
      'Three goals in one minute, and suddenly there are far more posts than the helpers can hand out. The delay shows how far behind they are.',
      python(
        `helpers = 3  # try 8
arrive = [40, 40, 300, 280, 260, 40, 40, 40]  # each minute
each = 40  # one helper per minute

waiting, delay = 0, []
for n in arrive:
    waiting = max(0, waiting + n - helpers * each)
    # How long would a new one have to wait now?
    delay.append(round(waiting / (helpers * each), 1))

chart(delay, "Minutes of delay")
print("longest delay:", max(delay), "minutes")
print("still waiting at the end:", waiting)`,
        'Let `8` help.',
        'helpers = 3 ~> helpers = 8',
        'longest delay: 0',
      ),
    ),
    hands(
      'Work off the pile',
      'A large pile has built up. How many helpers does it take to get it down?',
      lab('Find the fewest helpers that leave at most 700.'),
    ),
  ],
} as Record<number, [Page, Page]>
