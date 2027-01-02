# Draws what a program keeps in memory. `show(x)` looks at a list, a chain of nodes, a tree or a
# dictionary and writes down a picture of it. The site plays the pictures one after the other.
# It's plain Python, so the same file runs in the browser and in CPython, which the tests compare.
import json

__all__ = ["show", "show_grid", "show_heap", "show_bits", "show_map", "show_levels", "Shelf", "watch", "say"]
_print = print
_left = [80]
_numbers = {}
_kept = []
_before = {}
_changed = {}


# A short name for an object that stays the same. Keeping the object means that its id is never reused.
def _key(thing):
    if id(thing) not in _numbers:
        _numbers[id(thing)] = "n" + str(len(_numbers))
        _kept.append(thing)
    return _numbers[id(thing)]


def _text(value):
    if value is None:
        return ""
    if isinstance(value, bool):
        return "yes" if value else "no"
    if isinstance(value, float):
        return str(round(value, 2))
    if isinstance(value, (tuple, list)):
        return " ".join([_text(v) for v in value])
    return str(value)


_labels = ("name", "item", "word", "letter", "key", "tag", "number", "value", "sum", "total", "low")


def _label(node):
    for word in _labels:
        if hasattr(node, word):
            return _text(getattr(node, word))
    return ""


def _is_node(thing):
    for word in ("next", "left", "right", "kids"):
        if hasattr(thing, word):
            return True
    return False


def _cell(node, under):
    cell = {"id": _key(node), "text": _label(node)}
    if under and getattr(node, under, None) is not None:
        cell["sub"] = _text(getattr(node, under))
    color = getattr(node, "color", None)
    if color in ("red", "black"):
        cell["tone"] = color
    return cell


# A list that counts how often somebody looks at a place or puts something there
class Shelf:
    def __init__(self, things=(), room=0):
        self._a = list(things)
        while len(self._a) < room:
            self._a.append(None)
        self.looks = 0
        self.moves = 0
        self._seen = []
        self._put = []
        self._film = ""

    def _at(self, i):
        if not -len(self._a) <= i < len(self._a):
            raise IndexError("there is no place " + str(i) + " on this shelf")
        return i % len(self._a)

    def __getitem__(self, i):
        if isinstance(i, slice):
            part = self._a[i]
            self.looks += len(part)
            return part
        i = self._at(i)
        self.looks += 1
        self._seen.append(i)
        if self._film == "looks":
            show(self)
        return self._a[i]

    def __setitem__(self, i, thing):
        i = self._at(i)
        self.moves += 1
        self._a[i] = thing
        self._put.append(i)
        if self._film:
            show(self)

    def __len__(self):
        return len(self._a)

    def __iter__(self):
        for i in range(len(self._a)):
            yield self[i]

    def __contains__(self, thing):
        for i in range(len(self._a)):
            if self[i] == thing:
                return True
        return False

    def index(self, thing):
        for i in range(len(self._a)):
            if self[i] == thing:
                return i
        raise ValueError(str(thing) + " is not on the shelf")

    def append(self, thing):
        self._a.append(None)
        self[len(self._a) - 1] = thing

    # Everything behind the gap moves over by one place, the last one first.
    def insert(self, i, thing):
        self._a.append(None)
        for j in range(len(self._a) - 1, i, -1):
            self[j] = self._a[j - 1]
        self[i] = thing

    def pop(self, i=-1):
        i = self._at(i)
        thing = self._a[i]
        for j in range(i, len(self._a) - 1):
            self[j] = self._a[j + 1]
        self._a.pop()
        if self._film:
            show(self)
        return thing

    def __repr__(self):
        return repr(self._a)


# Draws a shelf after every change, or with `looks=True` also whenever somebody looks at a place
def watch(shelf, looks=False):
    shelf._film = "looks" if looks else "moves"
    show(shelf)
    return shelf


def _row(cells, name, kind="row"):
    return {"kind": kind, "name": name, "cells": [{"text": _text(c)} for c in cells]}


def _list(thing, name):
    if isinstance(thing, Shelf):
        part = _row(thing._a, name)
        for i in set(thing._seen):
            if i < len(part["cells"]):
                part["cells"][i]["tone"] = "hot"
        for i in set(thing._put):
            if i < len(part["cells"]):
                part["cells"][i]["tone"] = "new"
        if thing.looks or thing.moves:
            part["count"] = [thing.looks, thing.moves]
        thing._seen = []
        thing._put = []
        return part
    things = [thing[i] for i in range(len(thing))] if hasattr(thing, "popleft") else list(thing)
    if isinstance(thing, set):
        things.sort(key=str)
    nested = [t for t in things if isinstance(t, (list, set))]
    if nested:
        return {
            "kind": "slots",
            "name": name,
            "slots": [
                {"name": str(i), "cells": [{"text": _text(c)} for c in (t if isinstance(t, (list, set)) else [] if t is None else [t])]}
                for i, t in enumerate(things)
            ],
        }
    return _row(things, name)


def _old(part, before, known):
    last = _before.get(before, [])
    _before[before] = [n for n in known]
    # Nothing in common means that this is another chain or tree, and not that everything is gone.
    return last if [n for n in known if n in last] else []


# Follows `next` from every start. Whoever was in the chain a moment ago and can't be reached anymore is
# drawn as lost.
def _chain(starts, name, under):
    nodes = []
    places = {}

    def follow(node, tone):
        while node is not None and _key(node) not in places and len(nodes) < 24:
            places[_key(node)] = len(nodes)
            cell = _cell(node, under)
            if tone:
                cell["tone"] = tone
            nodes.append([node, cell])
            node = getattr(node, "next", None)

    follow(starts[0], "")
    for extra in starts[1:]:
        follow(extra, "")
    for node in _old(None, "chain" + name, [n for n, c in nodes]):
        if _key(node) not in places:
            places[_key(node)] = len(nodes)
            cell = _cell(node, under)
            cell["tone"] = "gone"
            nodes.append([node, cell])
    for node, cell in nodes:
        for way in ("next", "prev"):
            other = getattr(node, way, None)
            if other is not None and _key(other) in places:
                cell[way] = _key(other)
    return {"kind": "chain", "name": name, "nodes": [c for n, c in nodes]}


def _kids(node):
    if hasattr(node, "kids"):
        kids = node.kids
        if hasattr(kids, "items"):
            return [[_text(k), kids[k]] for k in kids]
        return [["", k] for k in kids if k is not None]
    return [["", getattr(node, "left", None)], ["", getattr(node, "right", None)]]


def _tree(roots, name, under):
    nodes = []
    places = {}

    def visit(node, tone):
        places[_key(node)] = True
        cell = _cell(node, under)
        if tone:
            cell["tone"] = tone
        if getattr(node, "end", False) and "tone" not in cell:
            cell["tone"] = "good"
        cell["kids"] = []
        nodes.append([node, cell])
        for edge, kid in _kids(node):
            if kid is None or _key(kid) in places or len(nodes) > 63:
                cell["kids"].append(None)
            else:
                cell["kids"].append([_key(kid), edge])
                visit(kid, tone)
        if hasattr(node, "kids"):
            cell["kids"] = [k for k in cell["kids"] if k]

    tops = []
    for root in roots:
        if root is not None and _key(root) not in places:
            tops.append(_key(root))
            visit(root, "")
    for node in _old(None, "tree" + name, [n for n, c in nodes]):
        if _key(node) not in places:
            tops.append(_key(node))
            visit(node, "gone")
    return {"kind": "tree", "name": name, "roots": tops, "nodes": [c for n, c in nodes]}


def _pairs(thing, name):
    slots = []
    for k in thing:
        v = thing[k]
        cells = v if isinstance(v, (list, set)) else [v]
        slots.append({"name": _text(k), "cells": [{"text": _text(c)} for c in cells]})
    return {"kind": "slots", "name": name, "slots": slots, "wide": True}


def _part(thing, name, under, extra):
    if thing is None:
        return {"kind": "row", "name": name, "cells": []}
    if _is_node(thing):
        return (_chain if hasattr(thing, "next") else _tree)([thing] + extra, name, under)
    if isinstance(thing, dict):
        return _pairs(thing, name)
    if isinstance(thing, (list, tuple, set, str, Shelf)) or hasattr(thing, "popleft"):
        return _list(thing, name)
    return _row([thing], name)


def _send(parts, note):
    if _left[0] < 0:
        return
    _left[0] -= 1
    if _left[0] < 0:
        _print("\x05" + json.dumps({"parts": [], "more": True}))
        return
    _print("\x05" + json.dumps({"parts": parts, "note": note}))


# show(shelf)                       draws a shelf
# show(shelf, left=2, right=7)      points at two places
# show(head, slow=node)             points at a node
# show(undo=pile, redo=other)       draws several things with their names
# show(root, "after the turn")      adds a note, and so does note="after the turn"
def show(*things, **names):
    notes, kept = [], []
    for t in things:
        # A word on its own is drawn letter by letter. After something else, it's a note.
        if isinstance(t, str) and (" " in t or t == "" or kept and not isinstance(kept[0], str)):
            notes.append(t)
        else:
            kept.append(t)
    things = kept
    if isinstance(names.get("note"), str):
        notes.append(names.pop("note"))
    under = names.pop("under", None)
    marks = [[k, names[k]] for k in names if isinstance(names[k], int) and not isinstance(names[k], bool)]
    nodes = [[k, names[k]] for k in names if _is_node(names[k])]
    rest = [[k, names[k]] for k in names if not isinstance(names[k], int) and not _is_node(names[k]) and names[k] is not None]
    parts = []
    if not things and nodes:
        # show(head=head) draws the chain and points at it.
        things = [nodes[0][1]]
    for i, thing in enumerate(things):
        part = _part(thing, "", under, [n for k, n in nodes] if i == 0 else [])
        parts.append(part)
    for k, thing in rest:
        parts.append(_part(thing, k.replace("_", " "), under, []))
    if parts:
        part = parts[0]
        if part["kind"] == "row":
            # A place just behind the end is fine, and it gets a mark as well.
            part["marks"] = [[v, k.replace("_", " ")] for k, v in marks if -1 <= v <= len(part["cells"])]
        else:
            drawn = [c["id"] for c in part.get("nodes", [])]
            part["marks"] = [[_key(n), k.replace("_", " ")] for k, n in nodes if _key(n) in drawn]
    _send(parts, " ".join(notes))


# A table of cells, such as a map or a matrix
def show_grid(rows, note=""):
    _send([{"kind": "grid", "name": "", "rows": [[{"text": _text(c)} for c in r] for r in rows]}], note)


# The same list twice: as a row, and as the tree that it stands for
def show_heap(heap, note="", **marks):
    things = heap._a if isinstance(heap, Shelf) else heap
    nodes = []
    for i, thing in enumerate(things):
        kids = [["h" + str(j), ""] if j < len(things) else None for j in (2 * i + 1, 2 * i + 2)]
        nodes.append({"id": "h" + str(i), "text": _text(thing), "kids": kids if kids != [None, None] else []})
    row = _list(heap, "")
    if isinstance(heap, Shelf):
        for i, cell in enumerate(row["cells"]):
            if "tone" in cell:
                nodes[i]["tone"] = cell["tone"]
    row["marks"] = [[marks[k], k.replace("_", " ")] for k in marks if 0 <= marks[k] <= len(things)]
    tree = {"kind": "tree", "name": "", "roots": ["h0"] if nodes else [], "nodes": nodes}
    _send([tree, row], note)


# A number as switches, with place 0 on the right, or a list of switches with place 0 on the left
def show_bits(bits, wide=8, name="", hot=()):
    if isinstance(bits, int):
        text = "".join(["1" if bits >> i & 1 else "0" for i in range(wide - 1, -1, -1)])
        hot = [wide - 1 - i for i in hot]
    else:
        text = "".join(["1" if b else "0" for b in bits])
    _send([{"kind": "bits", "name": name, "bits": text, "hot": list(hot)}], "")


# A map of stops. `at` may say where each one is, as {"Museum": (0, 1)}.
def show_map(stops, note="", at=None, hot=(), done=(), one_way=False):
    nodes = []
    ways = []
    seen = []
    for stop in stops:
        cell = {"id": _text(stop), "text": _text(stop)}
        if at:
            cell["x"], cell["y"] = at[stop]
        if stop in hot:
            cell["tone"] = "hot"
        elif stop in done:
            cell["tone"] = "good"
        nodes.append(cell)
        for other in stops[stop]:
            pair = [_text(stop), _text(other)]
            if not one_way and [pair[1], pair[0]] in seen:
                continue
            seen.append(pair)
            way = {"from": pair[0], "to": pair[1]}
            if one_way:
                way["one"] = True
            if isinstance(stops[stop], dict):
                way["text"] = _text(stops[stop][other])
            ways.append(way)
    _send([{"kind": "web", "name": "", "nodes": nodes, "ways": ways}], note)


# A chain with express lines: `next` is a list with one way for every level.
def show_levels(head, note="", path=()):
    nodes = []
    node = head
    while node is not None and len(nodes) < 24:
        nodes.append({"id": _key(node), "text": _label(node), "high": len(node.next)})
        node = node.next[0]
    lit = [[level, _key(n)] for level, n in path]
    _send([{"kind": "levels", "name": "", "nodes": nodes, "lit": lit}], note)


def say(text):
    _send([], text)
