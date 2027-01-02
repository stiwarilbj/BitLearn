# The hallway of the hotel. Programs send messages through it, and somebody listens: reads what can be read,
# collects keys, and lays letters on top of each other. Everything that happens goes to the editor as a list.
# The tools are the real ones: ChaCha20 and Poly1305 (RFC 8439), X25519 (RFC 7748), Ed25519 (RFC 8032), HMAC
# and SHA-256. They're plain Python, made for learning. Real programs take a well-tested library.
import json
import random
import hashlib

__all__ = ["send", "say", "listener", "show", "new_key", "lock", "unlock", "scramble", "unscramble", "xor",
           "seal", "same", "fingerprint", "stretch", "pair", "agree", "signing_pair", "sign", "signed_by",
           "text", "flip", "hours"]

_rows = []
_MANY = 60


def _bytes(x):
    if isinstance(x, (bytes, bytearray)):
        return bytes(x)
    return str(x).encode()


def _plain(data):
    # Text that somebody can read, or None
    try:
        s = bytes(data).decode()
    except Exception:
        return None
    return s if all(c >= " " or c == "\n" for c in s) else None


def show(x, room=46):
    # What a message looks like to somebody who passes by
    if isinstance(x, (tuple, list)):
        return " + ".join(show(i, 24 if len(x) < 3 else 16) for i in x)
    if isinstance(x, (bytes, bytearray)):
        s = _plain(x) if len(x) else None
        if s is None:
            h = "".join("%02x" % b for b in x[:room // 3])
            return " ".join(h[i:i + 4] for i in range(0, len(h), 4)) + ("…" if len(x) > room // 3 else "")
        x = s
    if isinstance(x, str) and len(x) > 40 and all(c in "0123456789abcdef" for c in x):
        return x[:24] + "…"
    if isinstance(x, str):
        return "“" + (x if len(x) <= room + 20 else x[:room + 18] + "…") + "”"
    x = str(x)
    return x if len(x) <= room else x[:room - 12] + "…" + x[-6:]


def _row(kind, who, to, shown, note="", tone="", more=""):
    if len(_rows) < _MANY:
        _rows.append([kind, who, to, shown, note, tone, more])


class Listener:
    # Writes down everything. `reads` is what the listener found out, and `keys` are all keys that were ever seen.
    def __init__(self):
        self.heard = []
        self.keys = []
        self.reads = []
        self.hand = None
        self.pads = []

    def learns(self, what):
        if what not in self.reads:
            self.reads.append(what)

    def says(self, words, good=False):
        # A move of the listener. It's bad news unless `good` is true.
        _row("act", "", "", words, "", "good" if good else "bad")

    def _parts(self, x):
        if isinstance(x, (tuple, list)):
            return [p for i in x for p in self._parts(i)]
        return [x]

    def _look(self, message):
        notes, bad = [], False
        size = 0
        for x in self._parts(message):
            if isinstance(x, (bytes, bytearray)):
                x = bytes(x)
                s = _plain(x) if len(x) else None
                if s is None:
                    size += len(x)
                    if len(x) == 32 and x not in self.keys:
                        self.keys.append(x)
                    opened = self._open(x)
                    if opened:
                        notes.append("opens it: " + show(opened))
                        self.learns(show(opened))
                        bad = True
                    twin = self._twin(x)
                    if twin:
                        notes.append("lays it on letter %d, and the key is gone" % twin)
                        self.learns("letters %d and %d without the key" % (twin, len(self.heard) + 1))
                        bad = True
                    continue
                x = s
            if isinstance(x, str):
                code = len(x) >= 32 and all(c in "0123456789abcdef" for c in x)
                if code:
                    size += len(x) // 2
                else:
                    notes.append("reads it")
                    self.learns(show(x))
                    bad = True
            else:
                notes.append("sees the number")
        if size:
            notes.append("sees %d bytes" % size)
        # An old letter can be opened as soon as the key turns up.
        for i, old in enumerate(self.heard):
            for x in self._parts(old):
                if isinstance(x, (bytes, bytearray)) and _plain(x) is None:
                    opened = self._open(bytes(x))
                    if opened and show(opened) not in self.reads:
                        notes.append("goes back to letter %d: %s" % (i + 1, show(opened)))
                        self.learns(show(opened))
                        bad = True
        return ", ".join(_once(notes)), bad

    def _open(self, x):
        for key in self.keys:
            if x != key and len(x) > 28:
                opened = unlock(x, key)
                if opened is not None:
                    return opened

    def _twin(self, x):
        # If two letters were locked with the same pad, the pad cancels out, and only text is left. Text has no
        # byte above 127, and noise is full of them.
        if len(x) < 12:
            return 0
        for i, old in enumerate(self.heard):
            for y in self._parts(old):
                if isinstance(y, (bytes, bytearray)) and _plain(y) is None and y != x:
                    n = min(len(x), len(y))
                    # Two boxes with the same number in front: their seals at the end don't count.
                    if x[:12] == y[:12] and n > 30:
                        n -= 16
                    if n >= 12 and all(a ^ b < 128 for a, b in zip(x[:n], y[:n])):
                        return i + 1
        return 0


def _once(items):
    out = []
    for i in items:
        if i not in out:
            out.append(i)
    return out


listener = Listener()


def _instead(sent, arrives):
    # What arrived, and where it's different if nobody could see it
    if sent == arrives:
        return ""
    if arrives is None:
        return "nothing"
    a, b = show(sent), show(arrives)
    if a == b and isinstance(sent, bytes) and len(sent) == len(arrives):
        at = [i for i in range(len(sent)) if sent[i] != arrives[i]]
        return "the same, except for byte " + ", ".join(str(i + 1) for i in at[:4])
    return b


def send(who, to, message, heard=True):
    # Sends a message and returns what arrives. That isn't always what was sent.
    note, bad = listener._look(message) if heard else ("doesn’t hear it", False)
    if heard:
        listener.heard.append(message)
    arrives = message
    if heard and listener.hand:
        arrives = listener.hand(who, to, message)
        # None lets a message pass, and False means that it never arrives.
        arrives = message if arrives is None else None if arrives is False else arrives
    _row("send", who, to, show(message), note, "bad" if bad else "good" if heard else "", _instead(message, arrives))
    return arrives


def say(who, *words):
    # What somebody does or thinks. A minus in front of it is bad news, a plus is good news.
    line = " ".join(w if isinstance(w, str) else show(w) for w in words)
    tone = {"-": "bad", "+": "good"}.get(line[:1], "")
    _row("say", who, "", line[1:].strip() if tone else line, "", tone)


def _done_():
    print("\x07" + json.dumps({"rows": _rows, "reads": [str(r) for r in listener.reads]}))


# ---- Keys, locks and seals

def new_key(size=32):
    return bytes(random.getrandbits(8) for _ in range(size))


def text(data):
    # The text in some bytes, or the bytes as they are
    return (_plain(data) if data is not None else None) or data


def xor(a, b):
    a, b = _bytes(a), _bytes(b)
    return bytes(x ^ y for x, y in zip(a, b))


def flip(message, place, change=1):
    # Changes one byte of a message, as somebody in the hallway could
    data = bytearray(_bytes(message))
    data[place] ^= change
    return bytes(data)


_M = 0xffffffff


def _block(key, count, nonce):
    w = [0x61707865, 0x3320646e, 0x79622d32, 0x6b206574]
    w += [int.from_bytes(key[i:i + 4], "little") for i in range(0, 32, 4)]
    w += [count] + [int.from_bytes(nonce[i:i + 4], "little") for i in range(0, 12, 4)]
    x = w[:]
    for _ in range(10):
        for a, b, c, d in ((0, 4, 8, 12), (1, 5, 9, 13), (2, 6, 10, 14), (3, 7, 11, 15),
                           (0, 5, 10, 15), (1, 6, 11, 12), (2, 7, 8, 13), (3, 4, 9, 14)):
            for b_, turn in ((16, 12), (8, 7)):
                x[a] = (x[a] + x[b]) & _M
                v = x[d] ^ x[a]
                x[d] = ((v << b_) | (v >> (32 - b_))) & _M
                x[c] = (x[c] + x[d]) & _M
                v = x[b] ^ x[c]
                x[b] = ((v << turn) | (v >> (32 - turn))) & _M
    return b"".join(((x[i] + w[i]) & _M).to_bytes(4, "little") for i in range(16))


def _stream(key, nonce, data, count=1):
    out = b""
    for i in range(0, len(data), 64):
        out += xor(data[i:i + 64], _block(key, count + i // 64, nonce))
    return out


def _tag(key, nonce, body):
    one = _block(key, 0, nonce)[:32]
    r = int.from_bytes(one[:16], "little") & 0x0ffffffc0ffffffc0ffffffc0fffffff
    s = int.from_bytes(one[16:], "little")
    p, total = (1 << 130) - 5, 0
    data = body + b"\0" * (-len(body) % 16) + (0).to_bytes(8, "little") + len(body).to_bytes(8, "little")
    for i in range(0, len(data), 16):
        total = (total + int.from_bytes(data[i:i + 16] + b"\x01", "little")) * r % p
    return ((total + s) & ((1 << 128) - 1)).to_bytes(16, "little")


def scramble(message, key, nonce=None):
    # ChaCha20 alone: nobody can read it, but nobody notices a change either.
    nonce = nonce or new_key(12)
    return nonce + _stream(key, nonce, _bytes(message))


def unscramble(box, key):
    return text(_stream(key, box[:12], box[12:]))


def lock(message, key, nonce=None):
    # ChaCha20-Poly1305: a nonce of 12 bytes, the scrambled text, and a seal of 16 bytes
    nonce = nonce or new_key(12)
    body = _stream(key, nonce, _bytes(message))
    return nonce + body + _tag(key, nonce, body)


def unlock(box, key):
    # The text, or None if the key is wrong or anybody has touched the box
    box = _bytes(box)
    if len(box) < 28 or not same(_tag(key, box[:12], box[12:-16]), box[-16:]):
        return None
    return text(_stream(key, box[:12], box[12:-16]))


def same(a, b):
    # Takes the same time whether the first letter is wrong or the last
    a, b = _bytes(a), _bytes(b)
    off = len(a) ^ len(b)
    for x, y in zip(a, b):
        off |= x ^ y
    return off == 0


def _sha(data):
    return hashlib.sha256(data).digest()


def fingerprint(x):
    return "".join("%02x" % b for b in _sha(_bytes(x)))


def _hmac(key, data):
    key = key if len(key) <= 64 else _sha(key)
    key = key + b"\0" * (64 - len(key))
    return _sha(bytes(k ^ 92 for k in key) + _sha(bytes(k ^ 54 for k in key) + data))


def seal(message, key):
    # HMAC-SHA256. Only somebody with the key can make it or check it.
    return "".join("%02x" % b for b in _hmac(_bytes(key), _bytes(message)))


def stretch(password, salt, rounds=100):
    # PBKDF2: makes each guess as slow as you like
    u = _hmac(_bytes(password), _bytes(salt) + b"\0\0\0\x01")
    total = int.from_bytes(u, "big")
    for _ in range(rounds - 1):
        u = _hmac(_bytes(password), u)
        total ^= int.from_bytes(u, "big")
    return total.to_bytes(32, "big")


def hours(seconds):
    # 90 -> “2 minutes”. Times that nobody has to count
    for size, name in ((31557600, "years"), (86400, "days"), (3600, "hours"), (60, "minutes")):
        if seconds >= 1.5 * size:
            n = seconds / size
            k, words = 0, ("", " thousand", " million", " billion", " trillion")
            while n >= 1000 and k < 4:
                n, k = n / 1000, k + 1
            return "longer than the sun will shine" if n >= 1000 else "%d%s %s" % (n, words[k], name)
    return "%.1f seconds" % seconds if seconds >= 0.1 else "no time"


# ---- Two strangers: X25519

_P = (1 << 255) - 19


def _ladder(k, u):
    a, b, c, d = 1, 0, u, 1
    swap = 0
    for t in range(254, -1, -1):
        bit = (k >> t) & 1
        if swap ^ bit:
            a, b, c, d = c, d, a, b
        swap = bit
        e, f = (a + b) % _P, (a - b) % _P
        g, h = (c + d) % _P, (c - d) % _P
        ee, ff = e * e % _P, f * f % _P
        x, y = h * e % _P, g * f % _P
        c, d = (x + y) * (x + y) % _P, u * ((x - y) * (x - y) % _P) % _P
        z = ee - ff
        a, b = ee * ff % _P, z * (ee + 121665 * z) % _P
    if swap:
        a, b = c, d
    return (a * pow(b, _P - 2, _P) % _P).to_bytes(32, "little")


def _clamp(secret):
    k = int.from_bytes(secret, "little")
    return k & ((1 << 254) - 8) | (1 << 254)


def pair(secret=None):
    # A secret half, and a public half that everybody may see
    secret = secret or new_key()
    return secret, _ladder(_clamp(secret), 9)


def agree(secret, public):
    # Both sides get the same 32 bytes, and nobody in between can calculate them.
    return _ladder(_clamp(secret), int.from_bytes(public, "little") & ((1 << 255) - 1))


# ---- Signatures: Ed25519, which needs SHA-512

def _roots(n, of):
    # The first 64 bits behind the point of the square or cube roots of the first n primes
    out, c = [], 2
    while len(out) < n:
        if all(c % p for p in range(2, int(c ** 0.5) + 1)):
            big = c << (64 * of)
            low, high = 0, 1 << 72
            while low < high - 1:
                mid = (low + high) // 2
                if mid ** of <= big:
                    low = mid
                else:
                    high = mid
            out.append(low & 0xffffffffffffffff)
        c += 1
    return out


_K = None


def _sha512(data):
    global _K
    _K = _K or (_roots(80, 3), _roots(8, 2))
    m = 0xffffffffffffffff
    h = _K[1][:]
    data2 = data + b"\x80" + b"\0" * (-(len(data) + 17) % 128) + (8 * len(data)).to_bytes(16, "big")

    def r(x, n):
        return (x >> n) | (x << (64 - n)) & m
    for at in range(0, len(data2), 128):
        w = [int.from_bytes(data2[i:i + 8], "big") for i in range(at, at + 128, 8)]
        for i in range(16, 80):
            x, y = w[i - 15], w[i - 2]
            w.append((w[i - 16] + (r(x, 1) ^ r(x, 8) ^ (x >> 7)) + w[i - 7] + (r(y, 19) ^ r(y, 61) ^ (y >> 6))) & m)
        a, b, c, d, e, f, g, hh = h
        for i in range(80):
            t = hh + (r(e, 14) ^ r(e, 18) ^ r(e, 41)) + ((e & f) ^ (~e & m & g)) + _K[0][i] + w[i]
            u = (r(a, 28) ^ r(a, 34) ^ r(a, 39)) + ((a & b) ^ (a & c) ^ (b & c))
            a, b, c, d, e, f, g, hh = (t + u) & m, a, b, c, (d + t) & m, e, f, g
        h = [(x + y) & m for x, y in zip(h, (a, b, c, d, e, f, g, hh))]
    return b"".join(x.to_bytes(8, "big") for x in h)


_Q = (1 << 252) + 27742317777372353535851937790883648493
_D = -121665 * pow(121666, _P - 2, _P) % _P


def _add(p, q):
    a = (p[1] - p[0]) * (q[1] - q[0]) % _P
    b = (p[1] + p[0]) * (q[1] + q[0]) % _P
    c = 2 * p[3] * q[3] * _D % _P
    d = 2 * p[2] * q[2] % _P
    e, f, g, h = b - a, d - c, d + c, b + a
    return e * f % _P, g * h % _P, f * g % _P, e * h % _P


def _times(n, p):
    q = (0, 1, 1, 0)
    while n:
        if n & 1:
            q = _add(q, p)
        p = _add(p, p)
        n >>= 1
    return q


def _x(y, sign):
    if y >= _P:
        return None
    xx = (y * y - 1) * pow(_D * y * y + 1, _P - 2, _P) % _P
    if not xx:
        return None if sign else 0
    x = pow(xx, (_P + 3) // 8, _P)
    if (x * x - xx) % _P:
        x = x * pow(2, (_P - 1) // 4, _P) % _P
    if (x * x - xx) % _P:
        return None
    return _P - x if (x & 1) != sign else x


_GY = 4 * pow(5, _P - 2, _P) % _P
_GX = _x(_GY, 0)
_G = (_GX, _GY, 1, _GX * _GY % _P)


def _pack(p):
    z = pow(p[2], _P - 2, _P)
    x, y = p[0] * z % _P, p[1] * z % _P
    return (y | ((x & 1) << 255)).to_bytes(32, "little")


def _unpack(s):
    y = int.from_bytes(s, "little")
    sign, y = y >> 255, y & ((1 << 255) - 1)
    x = _x(y, sign)
    return None if x is None else (x, y, 1, x * y % _P)


def _half(secret):
    h = _sha512(secret)
    return _clamp(h[:32]), h[32:]


def signing_pair(secret=None):
    secret = secret or new_key()
    return secret, _pack(_times(_half(secret)[0], _G))


def sign(message, secret):
    a, prefix = _half(secret)
    message = _bytes(message)
    public = _pack(_times(a, _G))
    r = int.from_bytes(_sha512(prefix + message), "little") % _Q
    big = _pack(_times(r, _G))
    k = int.from_bytes(_sha512(big + public + message), "little") % _Q
    return big + ((r + k * a) % _Q).to_bytes(32, "little")


def signed_by(message, signature, public):
    if len(signature) != 64:
        return False
    a, r = _unpack(public), _unpack(signature[:32])
    s = int.from_bytes(signature[32:], "little")
    if not a or not r or s >= _Q:
        return False
    k = int.from_bytes(_sha512(signature[:32] + public + _bytes(message)), "little") % _Q
    left, right = _times(s, _G), _add(r, _times(k, a))
    return (left[0] * right[2] - right[0] * left[2]) % _P == 0 and (left[1] * right[2] - right[1] * left[2]) % _P == 0
