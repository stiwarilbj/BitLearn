# Python that remembers its steps. The site puts calls of `_at_`, `_see_`, `_for_`, `_in_` and `_out_` between the
# lines of a program (see weave.ts). Here, they become a film: which line was next, what the names stood
# for, and which call was made by which other one. It's plain Python, so the same file runs in the
# browser and in CPython, which the tests compare.
import json
import shapes
from shapes import *

_print = print
_ROOM = 600
_CALLS = 300
_END = 400000


class TooLong(Exception):
    pass


class _Frame:
    def __init__(self, no):
        self.no = no
        self.names = []
        self.shown = {}


class _Log:
    def __init__(self):
        self.all = 0
        self.total = 0
        self.quiet = False
        self.times = {}
        self.film = []
        self.calls = []
        self.made = 0
        self.frames = [_Frame(0)]


_log = _Log()
# The program itself
_me_ = _all_ = _log.frames[0]


def _one(value):
    if isinstance(value, float):
        return str(round(value, 4))
    if isinstance(value, str):
        return "'" + value + "'"
    if isinstance(value, (list, tuple, set, frozenset, dict)):
        return _short(value)
    for word in ("name", "key", "value"):
        if hasattr(value, word) and not callable(getattr(value, word)):
            return str(getattr(value, word))
    text = str(value)
    return type(value).__name__ if text[:1] == "<" else text


# What a name stands for, in at most about 50 letters
def _short(value, room=46):
    if isinstance(value, dict):
        ends, parts = "{}", [_one(k) + ": " + _one(value[k]) for k in list(value)[:20]]
    elif isinstance(value, (set, frozenset)):
        ends, parts = "{}", sorted([_one(v) for v in value])
    elif isinstance(value, list):
        ends, parts = "[]", [_one(v) for v in value[:20]]
    elif isinstance(value, tuple):
        ends, parts = "()", [_one(v) for v in value[:20]]
    else:
        text = _one(value)
        return text if len(text) <= room else text[: room - 1] + "…"
    out = ", ".join(parts)
    if len(value) > len(parts) or len(out) > room:
        kept = []
        used = 0
        for p in parts:
            used += len(p) + 2
            if kept and used > room - 12:
                break
            kept.append(p)
        out = ", ".join(kept) + ", … " + str(len(value)) + " in all"
    return ends[0] + out + ends[1]


def _take(line):
    frame = _log.frames[-1]
    now = []
    for pair in frame.names:
        text = _short(pair[1])
        if frame.shown.get(pair[0]) != text:
            frame.shown[pair[0]] = text
            now.append([pair[0], text])
    _log.film.append([line, frame.no, now])


# The next step is this line. `me` is the call that it belongs to. Everything that this call has called
# is over by then, no matter how it ended.
def _at_(line, me):
    log = _log
    log.all += 1
    if log.all > _END:
        raise TooLong("400,000 steps, and it still isn’t done")
    if not log.quiet:
        if me and me is not log.frames[-1]:
            _back(me)
        log.total += 1
        log.times[line] = log.times.get(line, 0) + 1
        if len(log.film) < _ROOM:
            _take(line)
    return False


def _back(me):
    frames = _log.frames
    if me not in frames:
        return
    while frames[-1] is not me:
        no = frames.pop().no
        if 0 < no <= _CALLS:
            _log.calls[no - 1][5] = len(_log.film)


def _see_(me, *pairs):
    if not me or _log.quiet:
        return
    for i in range(0, len(pairs), 2):
        value = pairs[i + 1]
        if callable(value) or type(value) is type(json):
            continue
        for pair in me.names:
            if pair[0] == pairs[i]:
                pair[1] = value
                break
        else:
            me.names.append([pairs[i], value])


def _for_(line, me, things):
    for thing in things:
        _at_(line, me)
        yield thing


# Somebody has called this function.
def _in_(name, *pairs):
    log = _log
    if log.quiet:
        return None
    log.made += 1
    me = _Frame(log.made)
    if log.made <= _CALLS:
        said = ", ".join([_short(a, 24) for a in [pairs[i] for i in range(1, len(pairs), 2)] if not callable(a)])
        log.calls.append([log.frames[-1].no, name, said, None, len(log.film), -1])
    log.frames.append(me)
    _see_(me, *pairs)
    return me


# It gives something back.
def _out_(me, value):
    log = _log
    if me and not log.quiet:
        _back(me)
        if me.no <= _CALLS and value is not None and not callable(value):
            log.calls[me.no - 1][3] = _short(value, 30)
        if log.frames[-1] is me and me.no:
            log.frames.pop()
            if me.no <= _CALLS:
                log.calls[me.no - 1][5] = len(log.film)
    return value


# What the site shows at the end
def _done_():
    log = _log
    if not log.total:
        return
    _back(_all_)
    if len(log.film) < _ROOM + 1:
        _take(0)
    times = [[line, log.times[line]] for line in sorted(log.times)]
    _print(
        "\x06"
        + json.dumps(
            {"times": times, "steps": log.film, "calls": log.calls, "total": log.total, "made": log.made}
        )
    )


# A shuffled deck with the cards 1 to n. The same number always gives the same deck.
def deck(n, seed=7):
    cards = list(range(1, n + 1))
    for i in range(n - 1, 0, -1):
        seed = (seed * 48271) % 2147483647
        j = seed % (i + 1)
        cards[i], cards[j] = cards[j], cards[i]
    return cards


# How many lines run while this function works
def steps(function, *args):
    was, log = _log.quiet, _log
    log.quiet = True
    start = log.all
    try:
        function(*args)
    finally:
        log.quiet = was
    return log.all - start


# Lets several functions work on larger and larger decks and draws how many steps they need
def race(ways, sizes=(10, 20, 40, 80), cards=deck):
    lines = []
    for name in ways:
        points = [[n, steps(ways[name], cards(n))] for n in sizes]
        lines.append({"name": name, "points": points})
    rows = [[{"text": name}] + [{"text": "{:,}".format(p[1])} for p in line["points"]] for name, line in zip(ways, lines)]
    shapes._send(
        [
            {"kind": "curve", "lines": lines, "x": "cards", "y": "steps"},
            {"kind": "grid", "heads": ["cards"] + [str(n) for n in sizes], "rows": rows},
        ],
        "",
    )


# Puts cards on the table. `hot` and `done` are places, and names point at a place: lay(cards, low=2)
def lay(cards, note="", hot=(), done=(), **names):
    cells = []
    for i, card in enumerate(cards):
        cell = {"text": "" if card is None else str(card)}
        if i in hot:
            cell["tone"] = "hot"
        elif i in done:
            cell["tone"] = "good"
        cells.append(cell)
    marks = [[names[name], name] for name in names if isinstance(names[name], int)]
    shapes._send([{"kind": "row", "cards": True, "cells": cells, "marks": marks}], note)
