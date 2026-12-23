import { hands, lab, type Page } from '../../read/model.ts'
import { python, sql } from '../../run/model.ts'

export default {
  817: [
    hands(
      'Answer first, count later',
      'A person scans a code and wants to get to the page. Counting the visit can wait, so it goes on a list for later.',
      python(
        `count_first = False  # try True
links = {"tour": "https://band.com/oslo"}
look_up, count = 35, 26  # ms
to_do = []

def scan(code):
    ms = look_up
    if count_first:
        ms += count  # the person waits for this, too
    else:
        to_do.append(code)  # a helper does it later
    target = links.get(code)
    if not target:
        return "404 after " + str(ms) + " ms"
    return "302 to " + target + " after " + str(ms) + " ms"

print(scan("tour"))
print(scan("tuor"))  # a typo
print("left for the helper:", to_do)`,
        'Count before you answer: set `count_first` to `True`.',
        'count_first = False ~> count_first = True',
        'after 61 ms',
      ),
    ),
    hands(
      'How much may happen before the answer?',
      'Every extra call makes the person wait a bit longer. The answer should be there within 80 ms.',
      lab('Find the most extra calls that still fit into 80 ms.'),
    ),
  ],
  818: [
    hands(
      'A day isn’t flat',
      'The daily total sounds harmless. But at noon, the whole city hears about it at once, and the servers have to survive that hour.',
      python(
        `rush = 5  # times the average, try 12
per_day = 8_640_000
average = per_day / 86_400  # seconds in a day

shape = [0.3, 0.2, 0.4, 0.9, 1.1, rush, 1.6, 1.0, 0.8, 0.5]
load = [round(average * x) for x in shape]
chart(load, "Scans per second over the day")

print("average:", round(average), "per second")
# You have to build for this one, not for the average.
print("busiest:", max(load), "per second")`,
        'Let the announcement be bigger: `rush = 12`.',
        'rush = 5 ~> rush = 12',
        'busiest: 1200',
      ),
    ),
    hands(
      'A limit for the rush',
      'The average is fixed. You decide how much higher the peak may be.',
      lab('Find the highest peak with at most 700 scans per second.'),
    ),
  ],
  819: [
    hands(
      'Two want the same name',
      'Two people want “summer” at the same moment. If the database guards the name itself, only one of them can win.',
      sql(
        `CREATE TABLE links (alias TEXT PRIMARY KEY, owner TEXT);

-- Both arrive at almost the same time.
INSERT OR IGNORE INTO links VALUES ('summer', 'Ann');
INSERT OR IGNORE INTO links VALUES ('summer', 'Ben');

-- "0 rows" means: taken, please choose another one.
SELECT * FROM links;`,
        "Let Ben take another name: `'summer-ben'`.",
        "VALUES ('summer', 'Ben') ~> VALUES ('summer-ben', 'Ben')",
        'summer-ben | Ben',
      ),
    ),
    hands(
      'Spread the writing',
      'Each name belongs to one part of the database. More parts mean less work for each of them.',
      lab('Use as few parts as possible, with at most 120 writes per second each.'),
    ),
  ],
  820: [
    hands(
      'A number becomes a short code',
      'Six letters and digits are enough for billions of links. The code is simply the number of the link, written with 62 characters.',
      python(
        `n = 125_000  # the number of the link, try 1_000_000_000
signs = ("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
         "abcdefghijklmnopqrstuvwxyz")

def to_code(n):
    code = ""
    while n:
        code = signs[n % 62] + code  # like binary, but with 62
        n //= 62
    return code or "0"

print("code:", to_code(n))
for length in (4, 6, 7):
    print(length, "characters:", 62 ** length, "links")`,
        'Turn a larger number into a code: `n = 1_000_000_000`.',
        'n = 125_000 ~> n = 1_000_000_000',
        'code: 15ftgG',
      ),
    ),
    hands(
      'How long does the code have to be?',
      'Every additional character multiplies the number of possible codes. Here, each one can be one of four signs.',
      lab('Find the shortest code with at least 4,096 possibilities.'),
    ),
  ],
  821: [
    hands(
      'Everybody wants the same link',
      'One link gets almost all the scans. A small copy close to the people takes that off the database.',
      python(
        `places = 3  # in the cache, try 0
scans = (["tour"] * 9 + ["old-1"]) * 5 + (["tour"] * 8
         + ["shop", "old-2"]) * 5

cache, database = [], 0
for code in scans:
    if code in cache:
        cache.remove(code)
    else:
        database += 1  # the long way
    cache = ([code] + cache)[:places]  # newest in front

# Three places are enough, because almost everyone wants the same.
print("scans:", len(scans))
print("database:", database)`,
        'Remember nothing: `places = 0`.',
        'places = 3 ~> places = 0',
        'database: 100',
      ),
    ),
    hands(
      'What’s left for the database?',
      'The better the cache, the fewer scans get through. A few percent make a big difference.',
      lab('Find the lowest hit rate with at most 1,200 reads per second.'),
    ),
  ],
  822: [
    hands(
      'The poster is printed, the address changes',
      'The old address still sits in a cache somewhere. Until its time is up, people end up in the wrong place.',
      python(
        `tell_cache = False  # try True
ttl = 15  # seconds the cache keeps it
database = {"tour": "Oslo"}
cache = {"tour": ("Oslo", ttl)}

wrong = 0
for second in range(30):
    if second == 3:
        database["tour"] = "Rome"
        if tell_cache:
            cache.clear()  # forget it, please
    place, until = cache.get("tour", (None, 0))
    if second >= until:
        place = database["tour"]
        cache["tour"] = (place, second + ttl)
    wrong += place != database["tour"]

print("people end up in", place)
print("wrong for", wrong, "s")`,
        'Tell the cache right away: set `tell_cache` to `True`.',
        'tell_cache = False ~> tell_cache = True',
        'wrong for 0 s',
      ),
    ),
    hands(
      'One cache behind the other',
      'Each layer may keep the old address for a while, and in the worst case, that adds up.',
      lab('Find the most layers with at most 60 seconds of old answers.'),
    ),
  ],
  823: [
    hands(
      'The same scan twice',
      'A helper counts a scan and crashes before it can say so. The scan comes again, to somebody else. The number of the scan prevents counting it twice.',
      sql(
        `CREATE TABLE scans (number TEXT PRIMARY KEY, city TEXT);

INSERT OR IGNORE INTO scans VALUES ('s1', 'Oslo');
INSERT OR IGNORE INTO scans VALUES ('s2', 'Oslo');
INSERT OR IGNORE INTO scans VALUES ('s3', 'Rome');
-- The first helper crashed, so this one comes again:
INSERT OR IGNORE INTO scans VALUES ('s1', 'Oslo');

SELECT city, COUNT(*) AS visits FROM scans GROUP BY city;`,
        'Forget the check: use `INSERT INTO` without `OR IGNORE`.',
        'number TEXT PRIMARY KEY ~> number TEXT',
        'Oslo | 3',
      ),
    ),
    hands(
      'Enough helpers',
      'The scans are piling up, and more helpers get through them faster.',
      lab('Find the smallest number of helpers that leaves at most 600.'),
    ),
  ],
  824: [
    hands(
      'One region goes dark',
      'Scans go to the nearest region that’s still working. The others have to be able to take on its share.',
      python(
        `down = ["Europe"]  # try ["Europe", "Asia"]
room = 1000  # scans per second that each region can do
scans = {"Oslo": 400, "Paris": 300, "Tokyo": 350, "Boston": 450}
nearest = {"Oslo": ["Europe", "America", "Asia"],
           "Paris": ["Europe", "Asia", "America"],
           "Tokyo": ["Asia", "America", "Europe"],
           "Boston": ["America", "Europe", "Asia"]}

load = {}
for city, n in scans.items():
    # The nearest one that still answers
    region = [r for r in nearest[city] if r not in down][0]
    load[region] = load.get(region, 0) + n
    print(city, "->", region)

chart(load, "Scans per second")
for region, n in load.items():
    print(region, "is overloaded" if n > room else "is fine")`,
        'Switch off two of them: `down = ["Europe", "Asia"]`.',
        'down = ["Europe"] ~> down = ["Europe", "Asia"]',
        'America is overloaded',
      ),
    ),
    hands(
      'Enough regions for everyone',
      'If the load is spread over more regions, each of them has less to do.',
      lab('Find the fewest regions with at most 300 scans per second each.'),
    ),
  ],
} as Record<number, [Page, Page]>
