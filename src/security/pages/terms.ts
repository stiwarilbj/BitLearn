// Words with a dotted line under them, and what they mean
export const terms: Record<string, string> = {
  confidentiality:
    'The promise that only the right people can read something. It’s broken by a photo, a leak, or a look over your shoulder.',
  integrity:
    'The promise that something is correct and that nobody has changed it without being noticed.',
  availability: 'The promise that something is there and works when you need it.',
  'attacker model':
    'A short description of who you’re defending against: what they want, what they can do, and what they already know.',
  'expected loss':
    'How bad something would be, times how likely it is within a year. It’s a limit for what protection should cost.',
  'kerckhoffs’s principle':
    'A system should stay secure even if everything about it is known, except the key.',
  'security by obscurity':
    'Relying on the hope that nobody finds out how something works or where it is. It may help a little, but it can’t be the only protection.',
  'attack tree':
    'A drawing with a goal at the top and all the ways to reach it below. With a price at each leaf, it shows the cheapest way in.',
  'residual risk':
    'The danger that’s left after you’ve done everything you wanted to do. Somebody has to know it and accept it.',
  plaintext: 'A text that anybody can read, before it’s encrypted or after it’s been opened again.',
  ciphertext: 'What comes out of a cipher. Without the key, it shouldn’t tell you anything.',
  'one-time pad':
    'A key of random numbers that’s as long as the message and is used only once. It’s the only cipher that’s proven to be unbreakable.',
  xor: 'Compares two bits: different gives 1, and same gives 0. Doing it twice with the same key brings the first value back.',
  nonce: 'A number that’s used only once with a key. It may be public, but it must never come back.',
  seed: 'The number that a random generator starts with. The same seed always gives the same row of numbers.',
  entropy:
    'How much chance is in something, counted in coin tosses. A key with 17 bits of it can be found by trying 131,072 keys, no matter how long it looks.',
  aes: 'The most widely used cipher. It takes blocks of 16 bytes and stirs them in ten or more rounds with a secret key.',
  'avalanche effect':
    'If a single bit of the input changes, about half of all bits of the output change.',
  'counter mode':
    'A way to encrypt long messages: the cipher scrambles 1, 2, 3 and so on, and the result is laid over the text like a pad.',
  'message authentication code':
    'A short seal, calculated from a message and a secret key. If anything in the message changes, it doesn’t fit anymore. Short: MAC.',
  'authenticated encryption':
    'Encryption and a seal in one step. You get the real text back, or an error, but never a changed text.',
}
