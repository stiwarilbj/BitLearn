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
  'hash function':
    'Turns anything into a short number of a fixed length, its fingerprint. The same input always gives the same number, and there’s no way back.',
  'merkle tree':
    'A tree of fingerprints: each one is calculated from the two below it. Whoever knows the top can check any single piece.',
  'birthday attack':
    'Looking for any two texts with the same fingerprint, and not for a certain one. That’s much easier, just as with birthdays at a party.',
  'key exchange':
    'Two sides send each other numbers in public, and both calculate the same secret from them. Diffie–Hellman was the first one.',
  'public key':
    'The half of a pair of keys that everybody may have. You lock boxes or check signatures with it.',
  'private key':
    'The half of a pair of keys that never leaves its owner. It opens boxes and makes signatures.',
  'digital signature':
    'A number that only the owner of a private key can make for a text, and that everybody can check with the public key.',
  ed25519:
    'A modern method for signatures. Keys have 32 bytes, signatures have 64, and it needs no random number for signing.',
  'machine in the middle':
    'Somebody who talks to both sides and pretends to be the other one. Each side has an encrypted connection, but with the wrong person.',
  certificate:
    'A statement signed by an office that everybody trusts: this public key belongs to this name, until this date.',
  tls: 'The protocol behind https. It agrees on a fresh key, checks who the other side is, and then encrypts and seals everything.',
  'forward secrecy':
    'Each conversation has a key of its own that’s thrown away afterward. Whoever steals a long-lived key later can’t open old recordings.',
  origin:
    'The beginning of an address: https or http, the name, and the port. Pages with the same origin may read each other, and all others may not.',
  'cross-site scripting':
    'Somebody gets a script of their own into your page. Your visitors’ browsers run it as if it were yours. Short: XSS.',
  escaping:
    'Writing signs with a special meaning in a harmless way, so that a text stays a text. In HTML, &lt; stands for <.',
  'content security policy':
    'A list that a server sends along with a page. It says which scripts, pictures and frames are allowed, and the browser enforces it.',
  cookie:
    'A short text that a website gives to your browser, and that the browser sends back with each later request.',
  'cross-site request forgery':
    'Another page makes your browser send a request to a website where you’re logged in. Your cookie comes along, so it looks as if it came from you.',
  clickjacking:
    'A page is laid invisibly over another one, so that a click lands on a button that the visitor doesn’t see.',
  session:
    'The time between login and logout. A random number in a cookie stands for it, and whoever has the number counts as logged in.',
  sanitizer:
    'A program that takes HTML from strangers and only lets harmless parts through, such as bold text and links.',
  'buffer overflow':
    'A program writes more into a piece of memory than fits. The rest lands in whatever comes next, and changes it.',
  'return address':
    'A note in memory that says where a program goes on when a function is done. Whoever can change it decides where the program goes.',
  'address space layout randomization':
    'Each time a program starts, its parts are put at different places in memory. So an attacker doesn’t know where anything is.',
  fuzzing:
    'Feeding a program with huge numbers of odd inputs to see which ones make it crash. Good fuzzers keep the inputs that reach something new.',
  worm: 'A harmful program that copies itself from computer to computer through a network, without anybody having to click on anything.',
  sandbox:
    'A closed-off room for a program. It only gets what it needs for its job, and can’t reach anything else, even if somebody takes it over.',
  ransomware:
    'A harmful program that encrypts your files and asks for money for the key. Often, the thieves also copy the files first.',
  spoofing:
    'Giving a false answer or a false sender, so that somebody takes you for somebody else. It works wherever nobody asks for proof.',
  firewall:
    'A program or device that decides for each connection if it may pass. It reads a list of rules from the top, and the first one that fits counts.',
  'virtual private network':
    'An encrypted line to another computer, which passes your traffic on. Everybody in between only sees that line. Short: VPN.',
  phishing:
    'A message that pretends to come from somebody you trust, to get you to give away a password, money or access.',
  'out of band':
    'Checking something through a second, independent way, for example with a call to a number that you already had.',
  log: 'A list that a program writes while it runs: who did what, when, and if it worked. It’s read afterward, when somebody has questions.',
  'alert fatigue':
    'So many alarms are for nothing that people stop looking at them, and then miss the one that mattered.',
  'anomaly detection':
    'A program learns what’s usual and points out whatever doesn’t fit. Unusual isn’t the same as dangerous, though.',
  honeypot:
    'Something that looks valuable and has no real use. Whoever touches it is very likely up to no good, so the alarm is almost never false.',
  'lateral movement':
    'After the first break-in, a thief goes from computer to computer through the network, until there’s something worth taking.',
  segmentation:
    'Dividing a network into parts with guarded doors in between, so that somebody in one part can’t simply walk into the next.',
  forensics:
    'Collecting traces after something has happened, without changing them, and putting them in order so that others can check it.',
  'data trail':
    'Everything that machines write down about you while you live your life: payments, antennas, clicks, doors.',
  'data broker':
    'A company that buys data about people from many places, puts it together, and sells it. Most people have never heard of it.',
  metadata:
    'Data about a message and not the message itself: who wrote to whom, when, from where and how much.',
  'third party':
    'Somebody who’s on a page but isn’t the website you wanted to visit, such as an ad company or a service that counts visitors.',
  'tracking pixel':
    'A picture so small that nobody sees it. Your browser asks for it, and the question tells who’s reading what, and when.',
  bit: 'The answer to one yes-or-no question that cuts the possibilities in half. With 33 of them, you can pick one person out of all humans.',
  fingerprinting:
    'Recognizing a browser by its many small peculiarities, such as fonts, screen and language, without leaving a note in it.',
  'anonymity set':
    'All the people it could’ve been. The larger this group is, the better each one in it is hidden.',
  're-identification':
    'Finding out who somebody is in data without names, usually by laying it next to a second list.',
  'k-anonymity':
    'A rule for publishing data: each line has to look exactly like at least k − 1 others, so that nobody stands alone.',
  'differencing attack':
    'Asking two harmless questions about large groups that differ by one person. What’s left over is about that person.',
  'data minimization':
    'Only asking for what’s needed for a purpose, as coarsely as possible, and for as short a time as possible.',
  'retention period':
    'How long something is kept before it’s deleted. It’s decided when the data is collected, and a program takes care of it.',
  'randomized response':
    'A way to ask embarrassing questions: a secret coin decides who tells the truth. The sum can be worked out, and single answers prove nothing.',
  'local model':
    'The noise is added on your own device, so the real answer never leaves it, and you don’t have to trust the company.',
  'differential privacy':
    'An answer is blurred so much that it looks nearly the same whether or not you’re in the data. So nobody can learn much about you from it.',
  epsilon:
    'The dial of differential privacy. Small means a lot of noise and good protection, and large means exact numbers and little protection.',
  'secret sharing':
    'A secret is turned into several pieces. Enough of them together give the secret back, and fewer give away nothing at all.',
  'secure computation':
    'Several computers calculate a result together from hidden pieces, and none of them ever sees the numbers that went in.',
  'zero-knowledge proof':
    'Convincing somebody that you know something, or that something is true, without telling them anything else.',
  'end-to-end encryption':
    'Only the devices of the people who talk to each other have the keys. Whoever carries the messages in between can’t read them.',
  ratchet:
    'A way to change keys all the time. Old keys can’t be worked out from new ones, and fresh secrets shut out a thief again.',
  'privacy by design':
    'Building something in such a way that it can’t know too much, instead of only promising not to look.',
}
