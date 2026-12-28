// The songs that many programs of this course begin with
export const ferry =
  'ferry.txt=The last ferry leaves at ten\\nI missed it once\\nSo I count the lights\\nAcross the bay'
export const songs = `@git
@commit First songs
${ferry}
set.txt=The Last Ferry\\nPaper Boats`
export const people = (names = 'tilda kofi') => `@people ${names}
@commit First songs
${ferry}
set.txt=The Last Ferry\\nPaper Boats
@push`
// The small Python in the browser doesn’t come with SHA-1, so here’s one to put in front of a program
export const sha1 = `# SHA-1, the calculation behind Git's names, written out
def sha1(data):
    turn = lambda x, n: ((x << n) | (x >> (32 - n))) & 0xffffffff
    h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0]
    full = data + b"\\x80" + bytes((55 - len(data)) % 64)
    full += (len(data) * 8).to_bytes(8, "big")
    for at in range(0, len(full), 64):
        w = [int.from_bytes(full[at + i:at + i + 4], "big") for i in range(0, 64, 4)]
        for i in range(16, 80):
            w.append(turn(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1))
        a, b, c, d, e = h
        for i in range(80):
            if i < 20: f, k = (b & c) | (~b & d), 0x5a827999
            elif i < 40: f, k = b ^ c ^ d, 0x6ed9eba1
            elif i < 60: f, k = (b & c) | (b & d) | (c & d), 0x8f1bbcdc
            else: f, k = b ^ c ^ d, 0xca62c1d6
            a, b, c, d, e = (turn(a, 5) + f + e + k + w[i]) & 0xffffffff, a, turn(b, 30), c, d
        h = [(x + y) & 0xffffffff for x, y in zip(h, (a, b, c, d, e))]
    return "".join("%08x" % x for x in h)`
