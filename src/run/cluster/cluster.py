# The practice cluster. A program describes what one machine does, as a class, and this file runs several
# of them at once: messages take time, get lost or arrive twice, and machines crash, freeze or lose touch.
# It's plain Python, so the same file runs in the browser and in CPython, which the tests compare.
import json
from heapq import heappush, heappop

__all__ = ["Node", "machines", "node", "nodes", "names", "delay", "lose", "twice", "in_order", "crash",
           "restart", "pause", "split", "heal", "skew", "at", "stop", "seed", "watch", "runs", "every_order",
           "no_picture", "now", "chance", "between", "pick", "shuffled", "print", "ms"]
_print = print
_plan = []
_rules = {}
_made = []
nodes = []
names = []


class Node:
    def start(self):
        pass

    def send(self, to, what, *facts):
        _w.send(self, to, what, facts)

    def tell(self, what, *facts):
        for name in self.others:
            _w.send(self, name, what, facts)

    def after(self, wait, what, *facts):
        _w.timer(self, wait, what, facts)

    def clock(self):
        off, rate = _w.skews.get(self.name, (0, 1))
        return int(_w.t * rate + off)

    def __repr__(self):
        return self.name


# Setting the scene. Each call is written down and played again for every run.
def machines(kind, who):
    if not _made:
        names.clear()
    _made.append((kind, who.split() if isinstance(who, str) else list(who)))
    names.extend(_made[-1][1])
    return [_Named(name) for name in _made[-1][1]]


# `Ana, Ben = machines(Server, "Ana Ben")` gives names to machines that are built anew for every run.
class _Named:
    def __init__(self, name):
        self._name = name

    def __getattr__(self, what):
        return getattr(node(self._name), what)

    def __repr__(self):
        return self._name


def _note(name, *facts):
    _plan.append((name, facts))


def delay(low, high=None, way=None):
    _note("delay", low, low if high is None else high, way)


def lose(what, times=1):
    _note("lose", what, times)


def twice(what, times=1):
    _note("twice", what, times)


def in_order():
    _rules["fifo"] = True


def crash(who, at):
    _note("event", at, "crash", who)


def restart(who, at):
    _note("event", at, "restart", who)


def pause(who, at, ms):
    _note("event", at, "pause", who, ms)


def split(group, at=0):
    _note("event", at, "split", group)


def heal(at):
    _note("event", at, "heal")


def skew(who, ms=0, rate=1):
    _note("skew", who, ms, rate)


def at(time, who, what, *facts):
    _note("event", time, "call", who, what, facts)


def stop(time):
    _rules["stop"] = time


def seed(n):
    _rules["seed"] = n


def watch(what):
    _rules["watch"] = what.split() if isinstance(what, str) else list(what)


def runs(n, good=None):
    _rules["runs"], _rules["good"] = n, good


def every_order(good=None, most=2000):
    _rules["orders"], _rules["good"] = most, good


def no_picture():
    _rules["dark"] = True


def ms(n):
    return "%d ms" % n


def node(name):
    for n in nodes:
        if n.name == name:
            return n
    raise ValueError("There’s no machine called " + str(name))


def now():
    return _w.t


# Dice that fall the same way in every Python, also in front of the first message
_loose = [48271]


def _roll():
    if _w is not None:
        return _w.roll()
    _loose[0] = _loose[0] * 48271 % 2147483647
    return _loose[0] / 2147483647


def chance(share):
    return _roll() < share


def between(low, high):
    return low + int(_roll() * (high - low + 1))


def pick(things):
    return list(things)[int(_roll() * len(things))]


# The same things in another order
def shuffled(things):
    rest, out = list(things), []
    while rest:
        out.append(rest.pop(int(_roll() * len(rest))))
    return out


# What a machine prints stands next to it in the picture.
def print(*things, sep=" ", end="\n"):
    text = sep.join([str(x) for x in things])
    if _w is not None and _w.here is not None:
        _w.here["say"].append(text)
    elif _w is None or not _w.mute:
        _print(text)


def _copy(x):
    if isinstance(x, list):
        return [_copy(y) for y in x]
    if isinstance(x, tuple):
        return tuple([_copy(y) for y in x])
    if isinstance(x, set):
        return set(x)
    if isinstance(x, dict):
        d = {}
        for k in x:
            d[k] = _copy(x[k])
        return d
    return x


def _say(x):
    if isinstance(x, set):
        return "{" + ", ".join([_say(y) for y in sorted(x)]) + "}" if x else "{}"
    if isinstance(x, (list, tuple)):
        return "[" + ", ".join([_say(y) for y in x]) + "]"
    if isinstance(x, dict):
        return "{" + ", ".join([_say(k) + ": " + _say(x[k]) for k in x]) + "}"
    if isinstance(x, float):
        return "%g" % round(x, 3)
    return str(x)


def _short(s, n=60):
    return s if len(s) <= n else s[: n - 1] + "…"


class _World:
    def __init__(self, seed, mute, orders=None):
        self.t, self.dice, self.mute = 0, seed % 2147483646 + 1, mute
        self.queue, self.count, self.here = [], 0, None
        self.delays, self.ways = (20, 20), []
        self.losses, self.doubles, self.skews = [], [], {}
        self.wall, self.last = None, {}
        self.rows, self.links, self.first, self.broken = [], [], [], None
        self.seen, self.frozen, self.orders, self.choices = {}, {}, orders, []
        self.watch = _rules.get("watch", [])
        for i in range(10):
            self.roll()

    def roll(self):
        self.dice = self.dice * 48271 % 2147483647
        return self.dice / 2147483647

    def boot(self):
        nodes.clear()
        names.clear()
        for kind, who in _made:
            for name in who:
                n = kind()
                n.name, n.others = name, [x for x in who if x != name]
                n.disk, n.up, n._life = {}, True, 0
                nodes.append(n)
                names.append(name)
        for what, facts in _plan:
            if what == "event":
                self.push(facts[0], facts[1:])
            elif what == "delay":
                if facts[2]:
                    self.ways.append((facts[2], facts[0], facts[1]))
                else:
                    self.delays = facts[:2]
            elif what == "lose":
                self.losses.append([facts[0], facts[1]])
            elif what == "twice":
                self.doubles.append([facts[0], facts[1]])
            elif what == "skew":
                self.skews[facts[0]] = facts[1:]
        for n in list(nodes):
            self.moment(n, "start", "starts", n.start, (), quiet=True)

    def push(self, t, what):
        self.count += 1
        heappush(self.queue, (t, self.count, what))

    # One thing happens on one machine. Whatever it sends or prints belongs to this row.
    def moment(self, n, kind, say, do, facts, quiet=False, link=None):
        row = {"t": self.t, "who": names.index(n.name) if n else -1, "kind": kind, "text": say, "say": []}
        self.here, had = row, len(self.links)
        row["at"] = at = len(self.rows)
        self.rows.append(row)
        if do:
            do(*facts)
        self.here = None
        fresh = self.states(n) if n else []
        if fresh:
            row["state"] = fresh
        if quiet and not row["say"] and len(self.links) == had and (kind == "start" or not fresh):
            self.rows.pop()
            self.first += [[row["who"], k, v] for k, v in fresh]
        elif link is not None:
            self.links[link]["to_row"] = at
        check = _rules.get("check")
        if check and n and kind != "start":
            wrong = check()
            if wrong:
                self.broken = str(wrong)
                row["bad"] = self.broken

    def states(self, n):
        out = []
        for w in self.watch:
            v = n.disk.get(w[5:]) if w[:5] == "disk." else getattr(n, w, None)
            # A restart or a write of None can erase a value shown on the previous card.
            if v is None and (n.name, w) not in self.seen:
                continue
            s = "cleared" if v is None else _short(_say(v), 44)
            if self.seen.get((n.name, w)) != s:
                self.seen[(n.name, w)] = s
                out.append([w[5:] if w[:5] == "disk." else w, s])
        return out

    def hits(self, rules, way, what):
        for r in rules:
            if isinstance(r[0], (int, float)):
                if self.roll() < r[0]:
                    return True
            elif r[1] > 0 and all([p == way or p == what or p == way[way.find(">"):] for p in r[0].split()]):
                r[1] -= 1
                return True
        return False

    def apart(self, a, b):
        return self.wall is not None and (a in self.wall) != (b in self.wall)

    def send(self, n, to, what, facts):
        to = to.name if isinstance(to, Node) else to
        if to not in names:
            raise ValueError("There’s no machine called " + str(to))
        way = n.name + ">" + to
        text = " ".join([what] + [_say(f) for f in facts])
        low, high = self.delays
        for w, a, b in self.ways:
            if w == way or w == n.name + "-" + to or w == to + "-" + n.name or w == n.name or w == to:
                low, high = a, b
        facts = _copy(tuple(facts))
        for i in range(2 if to != n.name and self.hits(self.doubles, way, what) else 1):
            wait = 0 if to == n.name else between(low, high) if low != high else low
            when = self.t + wait
            if _rules.get("fifo"):
                when = max(when, self.last.get(way, 0))
                self.last[way] = when
            link = {"from": n.name, "to": to, "row": self.here["at"] if self.here else 0, "text": _short(text)}
            self.links.append(link)
            if to != n.name and (self.apart(n.name, to) or self.hits(self.losses, way, what)):
                link["lost"] = "cut" if self.apart(n.name, to) else "lost"
            else:
                self.push(when, ("message", to, n.name, what, facts, len(self.links) - 1))

    def timer(self, n, wait, what, facts):
        self.push(self.t + wait, ("timer", n.name, n._life, what, _copy(tuple(facts))))

    def call(self, n, what):
        do = getattr(n, what, None)
        if do is None:
            raise AttributeError("%s has no function called %s" % (type(n).__name__, what))
        return do

    # Which event is next? Usually the earliest one. In a search through all orders, any message may be.
    def next(self):
        if self.orders is None:
            return heappop(self.queue)
        can = []
        for e in sorted(self.queue, key=lambda e: e[:2]):
            if e[2][0] == "message" or not can:
                can.append(e)
            if e[2][0] != "message":
                break
        n = len(self.choices)
        at = self.orders[n] if n < len(self.orders) else 0
        self.choices.append((at, len(can)))
        self.queue.remove(can[at])
        return can[at]

    def run(self):
        end, most = _rules.get("stop", 5000), 3000
        while self.queue and most and not self.broken:
            t, order, e = self.next()
            if t > end:
                break
            most -= 1
            kind = e[0]
            if kind in ("message", "timer", "call") and self.frozen.get(e[1], 0) > t:
                self.push(self.frozen[e[1]], e)
                continue
            self.t = max(self.t, t)
            if kind == "message":
                to, sender, what, facts, link = e[1:]
                n = node(to)
                if self.apart(sender, to):
                    self.links[link]["lost"] = "cut"
                elif not n.up:
                    self.links[link]["lost"] = "down"
                else:
                    self.moment(n, "message", self.links[link]["text"] + " from " + sender,
                                self.call(n, "on_" + what), (sender,) + facts, link=link)
            elif kind == "timer":
                n = node(e[1])
                if n.up and n._life == e[2]:
                    self.moment(n, "timer", e[3].replace("_", " "), self.call(n, e[3]), e[4], quiet=True)
            elif kind == "call":
                n = node(e[1])
                if n.up:
                    text = " ".join([e[2].replace("_", " ")] + [_say(f) for f in e[3]])
                    self.moment(n, "call", _short(text), self.call(n, e[2]), e[3])
            elif kind == "crash":
                n = node(e[1])
                if n.up:
                    self.moment(n, "crash", "crashes", None, ())
                    n.up, n._life = False, n._life + 1
            elif kind == "restart":
                old = node(e[1])
                if not old.up:
                    n = type(old)()
                    n.name, n.others, n.disk = old.name, old.others, old.disk
                    n.up, n._life = True, old._life + 1
                    nodes[nodes.index(old)] = n
                    self.moment(n, "restart", "starts again", n.start, ())
            elif kind == "pause":
                n = node(e[1])
                self.frozen[e[1]] = t + e[2]
                self.moment(n, "pause", "freezes for " + ms(e[2]), None, ())
            elif kind == "split":
                group = e[1].split() if isinstance(e[1], str) else list(e[1])
                self.wall = group
                rest = [x for x in names if x not in group]
                self.moment(None, "split", "The network splits: " + " ".join(group) + " | " + " ".join(rest), None, ())
            elif kind == "heal":
                self.wall = None
                self.moment(None, "heal", "The network is whole again", None, ())
        if not most:
            self.broken = "It never comes to rest"

    def picture(self, title):
        keep = 70
        rows, at = self.rows[:keep], {}
        links = []
        for link in self.links:
            if link["row"] < len(rows):
                to = link.get("to_row")
                links.append([names.index(link["from"]), link["row"], names.index(link["to"]),
                              to if to is not None and to < keep else -1, link["text"], link.get("lost", "")])
        out = [[r["t"], r["who"], r["kind"], r["text"], r["say"], r.get("state", []), r.get("bad", "")] for r in rows]
        _print("\x03" + json.dumps({"names": names, "first": self.first, "rows": out, "links": links, "title": title,
                                    "more": max(0, len(self.rows) - keep)}))


_w = None


# A function called scene() sets everything up. It's played again for every run, so it may roll dice.
def _set_up():
    scene = _rules.get("scene")
    if scene:
        scene()


def _once(seed, mute, orders=None):
    global _w
    _w = _World(seed, mute, orders)
    made, plan = len(_made), len(_plan)
    _set_up()
    _w.watch = _rules.get("watch", [])
    _w.boot()
    _w.run()
    end = _rules.get("end")
    text = _w.broken or (end() if end else None)
    del _made[made:]
    del _plan[plan:]
    return "" if text is None else str(text)


def _go(names_there, luck):
    global _w
    for key in ("check", "end", "scene"):
        if key in names_there:
            _rules[key] = names_there[key]
    # Once without a picture, to find out what the scene asks for
    made, plan = len(_made), len(_plan)
    _w = _World(luck, True)
    _set_up()
    _w = None
    if not _made:
        return
    del _made[made:]
    del _plan[plan:]
    first, good = _rules.get("seed", luck), _rules.get("good")
    fine = lambda text: good is None or any([g in text for g in ([good] if isinstance(good, str) else good)])
    many = _rules.get("runs", 0)
    if not many and "orders" not in _rules:
        text = _once(first, False)
        if not _rules.get("dark"):
            _w.picture("")
        _w = None
        if text:
            _print(text)
        return
    seen, bad, n, cut = {}, None, 0, False
    if many:
        for i in range(many):
            text = _once(first + i * 7919, True)
            seen[text] = seen.get(text, 0) + 1
            n += 1
            if bad is None and not fine(text):
                bad = (first + i * 7919, None, i + 1)
    else:
        way = []
        while way is not None:
            text = _once(first, True, way)
            seen[text] = seen.get(text, 0) + 1
            n += 1
            took = _w.choices
            if bad is None and not fine(text):
                bad = (first, [c[0] for c in took], n)
            if n >= _rules["orders"]:
                cut = True
                break
            while took and took[-1][0] + 1 >= took[-1][1]:
                took.pop()
            way = [c[0] for c in took[:-1]] + [took[-1][0] + 1] if took else None
    ranked = sorted(seen, key=lambda s: -seen[s])
    _print("\x04" + json.dumps({"runs": n if many else 0, "orders": 0 if many else n, "cut": cut,
                                "rows": [[s or "nothing", seen[s], 0 if fine(s) else 1] for s in ranked]}))
    if not _rules.get("dark"):
        seed_, way, no = bad or (first, None if many else [], 1)
        _once(seed_, True, way)
        kind = "run" if many else "order"
        _w.picture("%s number %d of %d%s" % (kind[0].upper() + kind[1:], no, n, ", which goes wrong" if bad else ""))
    _w = None
