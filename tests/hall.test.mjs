// Python with a listener: the ciphers, seals and signatures are the real ones. They give what the official
// documents list, and what Node’s own library calculates. The listener only finds out what can be found out.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as crypto from 'node:crypto'
import { run } from './engines.mjs'
import { printed } from '../src/run/model.ts'

const say = async (code, before = '') => {
  const list = await run({ lang: 'hall', code, before })
  assert.ok(!list.some((e) => e.error), list.find((e) => e.error)?.error.text)
  return list
}
const lines = async (code) => printed((await say(code)).filter((e) => e.out !== undefined)).split('\n')
const hallOf = async (code, before) => (await say(code, before)).find((e) => e.hall).hall
const hex = (b) => Buffer.from(b).toString('hex')

test('the official examples come out right', async () => {
  const out = await lines(`
from hall import _stream, _tag, _sha512
u = bytes.fromhex
key = u("000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f")
words = b"Ladies and Gentlemen of the class of '99: If I could offer you only one tip for the future, sunscreen would be it."
print(_stream(key, u("000000000000004a00000000"), words).hex())
print(agree(u("a546e36bf0527c9d3b16154b82465edd62144c0ac1fc5a18506a2244ba449ac4"), u("e6db6867583030db3594c1a424b15f7c726624ec26b3353b10a903a6d0ab1c4c")).hex())
me, mine = signing_pair(u("4ccd089b28ff96da9db6c346ec114e0f5b8a319f35aba624da8cf6ed4fb8a6fb"))
print(mine.hex())
print(sign(b"\\x72", me).hex())
print(seal("what do ya want for nothing?", "Jefe"))
print(fingerprint("abc"))
print(_sha512(b"abc").hex())`)
  assert.deepEqual(out, [
    // RFC 8439, 2.4.2
    '6e2e359a2568f98041ba0728dd0d6981e97e7aec1d4360c20a27afccfd9fae0bf91b65c5524733ab8f593dabcd62b3571639d624e65152ab8f530c359f0861d807ca0dbf500d6a6156a38e088a22b65e52bc514d16ccf806818ce91ab77937365af90bbf74a35be6b40b8eedf2785e42874d',
    // RFC 7748, 5.2
    'c3da55379de9c6908e94ea4df28d084f32eccf03491c71f754b4075577a28552',
    // RFC 8032, 7.1, test 2
    '3d4017c3e843895a92b70aa74d1b7ebc9c982ccf2ec4968cc0cd55f12af4660c',
    '92a009a9f0d4cab8720e820b5f642540a2b27b5416503f8fb3762223ebdb69da085ac1e43e15996e458f3613d0f11d8c387b2eaeb4302aeeb00d291612bb0c00',
    // RFC 4231, test 2
    '5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843',
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    hex(crypto.createHash('sha512').update('abc').digest()),
  ])
})
test('locks and signatures work together with Node’s own library', async () => {
  const key = crypto.randomBytes(32),
    nonce = crypto.randomBytes(12),
    words = 'Zimmer 12, bitte nicht stören. ' + crypto.randomBytes(20).toString('hex')
  const them = crypto.generateKeyPairSync('x25519'),
    signer = crypto.generateKeyPairSync('ed25519')
  const raw = (k) => k.export({ format: 'der', type: 'spki' }).subarray(-32)
  const signature = crypto.sign(null, Buffer.from(words), signer.privateKey)
  const [box, mine, shared, good, bad, slow] = await lines(`
u = bytes.fromhex
words = ${JSON.stringify(words)}
print(lock(words, u("${hex(key)}"), u("${hex(nonce)}")).hex())
secret, public = pair()
print(public.hex())
print(agree(secret, u("${hex(raw(them.publicKey))}")).hex())
print(signed_by(words, u("${hex(signature)}"), u("${hex(raw(signer.publicKey))}")))
print(signed_by(words + ".", u("${hex(signature)}"), u("${hex(raw(signer.publicKey))}")))
print(stretch("marabou", "salt", 20).hex())`)
  const c = crypto.createCipheriv('chacha20-poly1305', key, nonce, { authTagLength: 16 })
  const body = Buffer.concat([c.update(words), c.final()])
  assert.equal(box, hex(Buffer.concat([nonce, body, c.getAuthTag()])))
  const head = Buffer.from('302a300506032b656e032100', 'hex')
  const publicKey = crypto.createPublicKey({
    key: Buffer.concat([head, Buffer.from(mine, 'hex')]),
    format: 'der',
    type: 'spki',
  })
  assert.equal(shared, hex(crypto.diffieHellman({ privateKey: them.privateKey, publicKey })))
  assert.deepEqual([good, bad], ['True', 'False'])
  assert.equal(slow, hex(crypto.pbkdf2Sync('marabou', 'salt', 20, 32, 'sha256')))
})
test('a lock notices every change, and scrambling alone notices none', async () => {
  const out = await lines(`
key = new_key()
box = lock("Room 214", key)
print(unlock(box, key), unlock(box, new_key()))
print([unlock(flip(box, i), key) for i in range(len(box))].count(None) == len(box))
print(unscramble(flip(scramble("Room 214", key), 12 + 5, ord("2") ^ ord("7")), key))`)
  assert.deepEqual(out, ['Room 214 None', 'True', 'Room 714'])
})
test('the listener reads what’s open, collects keys, and goes back to old letters', async () => {
  const shut = await hallOf('key = new_key()\nsend("Ana", "Ben", lock("Room 214", key))')
  assert.deepEqual(shut.reads, [])
  const late = await hallOf(
    'key = new_key()\nsend("Ana", "Ben", lock("Room 214", key))\nsend("Ana", "Ben", key)',
  )
  assert.deepEqual(late.reads, ['“Room 214”'])
  assert.match(late.rows[1][4], /goes back to letter 1/)
  const open = await hallOf('send("Ana", "Ben", "Hello")')
  assert.deepEqual(open.reads, ['“Hello”'])
  const agreed = await hallOf(`
a, A = pair()
b, B = pair()
send("Ana", "Ben", A)
send("Ben", "Ana", B)
send("Ana", "Ben", lock("Room 214", agree(a, B)))
say("Ben", "+", unlock(listener.heard[-1], agree(b, A)))`)
  assert.deepEqual(agreed.reads, [])
  assert.equal(agreed.rows.at(-1)[3], 'Room 214')
})
test('a pad that’s used twice is noticed, and two good locks never are', async () => {
  for (let i = 0; i < 12; i++) {
    const twice = await hallOf(`
pad = new_key(30)
send("Ana", "Ben", xor("meet me at the lake", pad))
send("Ana", "Ben", xor("bring the red suitcase", pad))`)
    assert.match(twice.rows[1][4], /lays it on letter 1/)
    const fine = await hallOf(`
key = new_key()
send("Ana", "Ben", lock("meet me at the lake", key))
send("Ana", "Ben", lock("bring the red suitcase", key))`)
    assert.deepEqual(fine.reads, [])
  }
})
test('somebody in the hallway can change a message, and the picture says so', async () => {
  const h = await hallOf(
    'send("App", "Door", "open 214")\nkey = new_key()\nbox = send("App", "Door", lock("open 214", key))\nsay("Door", str(unlock(box, key)))',
    'listener.hand = lambda who, to, m: m.replace("214", "314") if isinstance(m, str) else flip(m, 20)',
  )
  assert.equal(h.rows[0][6], '“open 314”')
  assert.equal(h.rows[1][6], 'the same, except for byte 21')
  assert.equal(h.rows[2][3], 'None')
})
