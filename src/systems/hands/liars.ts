import { hands, sim, type Page } from '../../read/model.ts'
import { cluster, python } from '../../run/model.ts'

export default {
  2007: [
    hands(
      'Will they both ride at six?',
      'Send more letters, then send more riders. The bars show how the morning goes, if each general attacks only after getting the last letter that’s still owed to them.',
      sim(
        'twohills',
        {},
        'At least *3 of 10* riders get caught, and still, both attack *99.5 percent* of the time. One of them is alone in fewer than *1 of 400* cases.',
        'caught>=3 all>=99.5 alone<0.25',
      ),
      'More letters make it worse, because each of them can get lost. More riders help. But red never reaches zero.',
    ),
    hands(
      'One decides, the other asks',
      'Hill A decides on six o’clock and writes to B. In every one of these 200 mornings, a third of the letters gets lost. B may ask again if nothing’s come.',
      cluster(
        `keep_asking = False                  # try True

class Hill(Node):
    def start(self):
        self.plan = "six" if self.name == "A" else ""
        if self.name == "A":
            self.send("B", "attack_at", self.plan)
        else:
            self.after(100, "ask")

    def ask(self):
        if keep_asking and not self.plan:
            self.send("A", "what_time")
            self.after(100, "ask")

    def on_what_time(self, sender):
        self.send(sender, "attack_at", self.plan)

    def on_attack_at(self, sender, time):
        self.plan = time`,
        'Let B ask until it knows. Set `keep_asking` to `True`.',
        'keep_asking = False                  # try True ~> keep_asking = True',
        'both know: 200 of 200',
        `def scene():
    machines(Hill, "A B")
    delay(10, 40)
    lose(0.33)
    no_picture()
    stop(4000)
    runs(200, "both know")
def end():
    know = all(n.plan == "six" for n in nodes)
    return "both know" if know else "B doesn't know"`,
      ),
      'B can’t tell *when* it’ll hear from A. But it’ll never do something else. That’s enough for nearly every system.',
    ),
  ],
  2008: [
    hands(
      'Five who can’t agree',
      'Three want “yes”, and two want “no”. Everybody waits for four votes and goes with the majority. But the network delays one vote in each round, and always the most annoying one.',
      sim(
        'stubbornroom',
        {},
        'The network stays *as mean as it can be*, and still, all five agree.',
        'mean>=1 done>=1',
      ),
      'With the coin, nobody can say *when* it’ll be over. Start again a few times: sometimes it’s one round, and sometimes six.',
    ),
    hands(
      'All at the same moment',
      'Three servers are looking for a leader. Whoever waits long enough votes for itself and asks the others. If all of them wait exactly the same time, each of them has already given its vote away.',
      cluster(
        `spread = 0                           # try 200

class Server(Node):
    def start(self):
        self.round = 0
        self.leader = ""
        self.wait()

    def wait(self):
        self.after(300 + between(0, spread), "stand")

    def stand(self):
        if not self.leader:
            self.round += 1              # my vote goes to me
            self.votes = 1
            self.tell("vote_for_me", self.round)
            self.wait()

    def on_vote_for_me(self, sender, number):
        if number > self.round:          # still have a vote
            self.round = number
            self.send(sender, "yes", number)`,
        'Let each of them wait a different time. Set `spread` to `200`.',
        'spread = 0                           # try 200 ~> spread = 200',
        '/^[ABC] leads after \\d+ ms$/',
        `def on_yes(self, sender, number):
    if number == self.round:
        self.votes += 1
        if self.votes == 2 and not self.leader:
            self.leader = self.name
            self.won = now()
            self.tell("i_lead")
def on_i_lead(self, sender):
    self.leader = sender
def scene():
    Server.on_yes, Server.on_i_lead = on_yes, on_i_lead
    machines(Server, "A B C")
    delay(20)
    watch("round leader")
    stop(1500)
def end():
    for n in nodes:
        if n.leader == n.name:
            return f"{n.name} leads after {n.won} ms"
    return f"still no leader after {max(n.round for n in nodes)} rounds"`,
      ),
      'Staggered timers make another tie less likely. A candidate still needs a majority of replies.',
    ),
  ],
  2009: [
    hands(
      'Blue against Red',
      'Two servers want to propose something, and three keep the notes. Let Blue win first. Then switch something off, and see what Red finds.',
      sim(
        'promisekeepers',
        {},
        '*Both* Blue and Red have gotten something through, and still, only *one* value has ever been chosen.',
        'both>=2 chosen=1 listen>=1',
      ),
      'Now turn the rule off and do the same again. Two values are chosen, and nobody notices.',
    ),
    hands(
      'Two cousins at the same time',
      'Blue and Red call the three aunts at almost the same moment. The program plays 200 afternoons, each with different delays, and counts the names that were ever final.',
      cluster(
        `listen = False                       # try True

class Cousin(Node):
    def ask(self, number, name):
        self.number, self.name_ = number, name
        self.yes, self.found = 0, (0, "")
        for aunt in "XYZ":
            self.send(aunt, "promise", number)

    def on_yes(self, aunt, number, has):
        if number != self.number:
            return
        self.yes += 1
        self.found = max(self.found, has)    # the newest one
        if self.yes == 2:                    # a majority
            name = self.name_
            if listen and self.found[1]:
                name = self.found[1]
            for aunt in "XYZ":
                self.send(aunt, "write", number, name)`,
        'Let them take over the name they find. Set `listen` to `True`.',
        'listen = False                       # try True ~> listen = True',
        'one name: 200 of 200',
        `class Aunt(Node):
    def start(self):
        self.promised, self.has = 0, (0, "")
    def on_promise(self, cousin, number):
        if number > self.promised:
            self.promised = number
            self.send(cousin, "yes", number, self.has)
    def on_write(self, cousin, number, name):
        if number >= self.promised:
            self.promised, self.has = number, (number, name)
            wrote.setdefault((number, name), set()).add(self.name)
wrote = {}
def scene():
    wrote.clear()
    machines(Cousin, "Blue Red")
    machines(Aunt, "X Y Z")
    delay(5, 60)
    no_picture()
    at(0, "Blue", "ask", 1, "Momo")
    at(40, "Red", "ask", 2, "Pepper")
    at(400, "Blue", "ask", 3, "Momo")
    stop(900)
    runs(200, "one name")
def end():
    final = {name for (_, name), who in wrote.items() if len(who) >= 2}
    return "one name" if len(final) == 1 else f"{len(final)} names"`,
      ),
      'Two hundred runs can expose a broken rule. The argument about overlapping majorities explains why the rule works beyond those runs.',
    ),
  ],
  2010: [
    hands(
      'Dinner with a liar',
      'The chief gives an order, and the honest ones must all do the same. If the chief is honest, they also have to obey. The model tries 400 different ways of lying.',
      sim(
        'liarcouncil',
        {},
        '*Two liars* are at the table, and the honest ones never disagree, in all *400* tries. With as few people as possible.',
        'traitors>=2 broken=0 people<=7',
      ),
      'Seven participants can tolerate two liars here. After the initial order, the helpers relay reports for two more rounds.',
    ),
    hands(
      'What did it tell you?',
      'A is the chief and orders an attack. C lies and claims that it heard “stay”. Everyone tells everyone what they heard, and goes with the majority.',
      cluster(
        `helpers = "B C"                      # try "B C D"

class Helper(Node):
    def start(self):
        self.heard = []

    def on_order(self, sender, order):
        self.heard.append(order)
        if self.name == "C":             # C is lying
            order = "stay"
        self.tell("i_heard", order)
        self.after(100, "decide")

    def on_i_heard(self, sender, order):
        self.heard.append(order)

    def decide(self):
        attack = self.heard.count("attack")
        stay = self.heard.count("stay")
        self.act = "attack" if attack > stay else "stay"`,
        'Bring in one more honest helper. Set `helpers` to `"B C D"`.',
        'helpers = "B C"                      # try "B C D" ~> helpers = "B C D"',
        'all honest ones attack',
        `class Chief(Node):
    def start(self):
        for h in helpers.split():
            self.send(h, "order", "attack")
def scene():
    machines(Chief, "A")
    machines(Helper, helpers)
    delay(10, 30)
    watch("heard act")
    stop(200)
def end():
    good = [n for n in nodes if n.name not in "AC"]
    for n in good:
        print(n.name, "heard", ", ".join(n.heard), "->", n.act)
    ok = all(n.act == "attack" for n in good)
    return "all honest ones attack" if ok else "the honest one stays home"`,
      ),
      'One word against one word is a tie. With a third one, the liar’s outvoted.',
    ),
  ],
  2011: [
    hands(
      'Find the number of votes',
      'One group has said “blue”, and another one “red”. The boxes in the middle are in both. If they’re all liars, both can become final. And the liars may also just stay silent.',
      sim(
        'overlapgroups',
        {},
        '*Two liars*, and it’s still *impossible* to get two results, and it *never gets stuck*. With as few servers as possible.',
        'liars>=2 safe>=1 live>=1 servers<=7',
      ),
      'One liar takes 4 servers and 3 votes. Two take 7 and 5. Three take 10 and 7. Do you see the pattern?',
    ),
    hands(
      'The waiter lies, and so does a cook',
      'The waiter tells Ben to cook pasta and tells Cem and Dora to cook fish. Ana backs both orders. Her vote reaches Ben before the others. Watch which cooks start work.',
      cluster(
        `needed = 2                           # try 3

class Cook(Node):
    def on_order(self, waiter, dish):
        self.votes = {self.name: dish}
        self.done = "waits"
        if self.name != "Ana":
            self.tell("i_have", dish)
        else:                            # Ana agrees with all
            for cook, dish in orders.items():
                self.send(cook, "i_have", dish)

    def on_i_have(self, cook, dish):
        self.votes[cook] = dish          # one vote for each
        same = list(self.votes.values()).count(dish)
        if self.name != "Ana" and same >= needed:
            if self.done == "waits":
                self.done = dish
                print(self.name, "cooks", dish)`,
        'Wait for three equal votes. Set `needed` to `3`.',
        'needed = 2                           # try 3 ~> needed = 3',
        '/^never two dishes$/',
        `orders = {"Ben": "pasta", "Cem": "fish", "Dora": "fish"}
class Waiter(Node):
    def start(self):
        for cook, dish in orders.items():
            self.send(cook, "order", dish)
        self.send("Ana", "order", "?")
def scene():
    machines(Waiter, "Waiter")
    machines(Cook, "Ana Ben Cem Dora")
    delay(10, 14, "Waiter")
    delay(20, 40)
    delay(6, 9, "Ana>Ben")
    watch("done")
    stop(200)
def end():
    made = {n.done for n in nodes[2:]} - {"waits"}
    return "never two dishes" if len(made) < 2 else "two dishes for one table!"`,
      ),
      'With three votes required, Cem and Dora can start. Ben waits. Any two groups of three share at least two cooks, so at least one honest cook would have to vote twice for the orders to conflict.',
    ),
  ],
  2012: [
    hands(
      'Forge a page',
      'Four payments, each in its own block. Change an amount in the first or second one, and look at the names below. Then try to repair it by digging.',
      sim(
        'blockdigger',
        {},
        'You’ve *changed* a payment, and all *4 blocks* count again. And a name has to begin with at least *3 zeros*.',
        'changed>=1 valid>=4 zeros>=3',
      ),
      'You had to dig again for every block after it. In the real chain, thousands of computers would have gone on building in the meantime.',
    ),
    hands(
      'The race to the longest chain',
      'Somebody has a quarter of all the computers and wants to undo a payment. They start as many blocks behind as you’ve waited. The program plays 300 of these races.',
      python(
        `from random import random, seed
seed(4)
wait = 1                         # try 6
share = 0.25                     # of all the computers

def race():
    behind = wait
    while behind < 25:           # after that, they give up
        if random() < share:
            behind -= 1          # they find a block
        else:
            behind += 1          # all the others do
        if behind < 0:
            return True          # theirs is longer now
    return False

won = sum(race() for _ in range(300))
print("waited for", wait, "blocks")
print("taken back:", won, "of 300")`,
        'Wait a bit longer before you hand over the car. Set `wait` to `6`.',
        'wait = 1                         # try 6 ~> wait = 6',
        '/^taken back: \\d of 300$/',
      ),
      'Now set `share` to 0.5. Waiting doesn’t help anymore. A chain like this is only as good as its honest majority.',
    ),
  ],
  2013: [
    hands(
      'Pick a book for four',
      'Four banks, one shared book, and one of them lies. Compare the four ways, and see what each one does with crashes and liars.',
      sim(
        'bankledger',
        {},
        '*Four banks*, and one *lies*. It goes on, nobody can change the book, a payment’s certain within *2 s*, and there are *1,000 a second*.',
        'banks=4 liars>=1 runs>=1 honest>=1 wait<=2 per>=1000',
      ),
      'Now let another bank go down as well. One liar and one crash are two problems, and four banks can only take one. For both, they’d need seven.',
    ),
    hands(
      'An order in Rome’s name',
      'Cairo’s been hacked. It sends the others an order: “Rome pays Cairo 500.” Each bank has its own seal, and nobody else can copy it. Does anyone look?',
      cluster(
        `check_seal = False                   # try True

class Bank(Node):
    def start(self):
        self.book = dict.fromkeys(names, 1000)
        self.seen = set()

    def on_order(self, sender, number, who, to, much, seal):
        if number in self.seen:
            return                       # had it already
        if check_seal and seal != sealed(who, number, to, much):
            print(self.name, "refuses number", number)
            return
        self.seen.add(number)
        self.book[who] -= much
        self.book[to] += much`,
        'Look at the seal before you write it down. Set `check_seal` to `True`.',
        'check_seal = False                   # try True ~> check_seal = True',
        'Rome has 800, and all books are the same',
        `secret = {"Rome": 71, "Oslo": 19, "Cairo": 53, "Lima": 37}
def sealed(who, number, to, much, by=None):
    from binascii import crc32
    return crc32(f"{secret[by or who]} {who} {number} {to} {much}".encode())
def pay(self, number, who, to, much):
    # A bank can only use its own secret
    seal = sealed(who, number, to, much, self.name)
    self.on_order(self.name, number, who, to, much, seal)
    self.tell("order", number, who, to, much, seal)
def scene():
    Bank.pay = pay
    machines(Bank, "Rome Oslo Cairo Lima")
    delay(10, 40)
    at(50, "Rome", "pay", 1, "Rome", "Oslo", 200)
    at(150, "Cairo", "pay", 2, "Rome", "Cairo", 500)
    at(250, "Rome", "pay", 1, "Rome", "Oslo", 200)
    stop(400)
def end():
    books = [n.book for n in nodes]
    same = "the same" if all(b == books[0] for b in books) else "different"
    return f"Rome has {books[0]['Rome']}, and all books are {same}"`,
      ),
      'The seal stops the forged order, and the number stops the one that came twice. Two small checks, and each is useless without the other.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
