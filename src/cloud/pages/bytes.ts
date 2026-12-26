import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  cheat,
  compare,
  columns,
  labels,
  lengths,
  strip,
  runs,
  wire,
  table,
  race,
  lines,
  lanes,
  tiles,
  story,
  code,
  mock,
  note,
  stack,
} from '../../read/model.ts'

export default {
  1573: lesson(
    [
      page(
        'A drawer, a cupboard and a coat check',
        `Clouds rent out three kinds of storage, and they behave very differently. The first is [[block storage]]: a disk that belongs to one machine, like the drawer in your desk. Then there’s [[shared storage]], a folder that many machines open at once, like the cupboard in the hallway.

The third is called [[object storage]]. It works like the coat check in a theater. You hand something over, get a number, and later you get it back, whole. Nobody sews on a button while it’s hanging there.`,
        tiles(
          'Disk=for one machine, any spot can be changed|Shared folder=for many machines, like a network drive|Object storage=for everybody, only whole files, over the web',
        ),
      ),
      page(
        'What each of them is good at',
        `Pick one of the three, and see how a program talks to it. The words alone already show who should use it.`,
        choose(
          'disk|shared folder|object storage',
          [
            'A {} is read and written in tiny blocks, thousands of times a second. Databases love it. It belongs to a single machine.',
            'A {} looks like any other folder, only that ten machines see the same files. It’s comfortable, and the most expensive of the three.',
            'With {}, you send a whole file over the web and get it back the same way. It never fills up, and it’s the cheapest by far.',
          ],
          (i) =>
            code(
              [
                'write block 81,204\nread block 7',
                'open("/shared/cover.svg")\nsave()',
                'PUT /photos/81.jpg\nGET /photos/81.jpg',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Why one letter can cost 20 gigabytes',
        `Somebody at Owlbook had a clever idea: the order database is only a file, after all, and object storage is cheap. So they put it there.

A database changes a few kilobytes at a time, a thousand times an hour. The coat check doesn’t do buttons. It takes the whole coat back and hands out a new one. For each order, 20 gigabytes would have gone back and forth. On a disk, it’s eight kilobytes. The cheapest shelf had become the most expensive one, because of a habit nobody had thought about.`,
        lengths('On a disk:8|In object storage:20000000', 'kB', 'moved for a single order'),
      ),
      page(
        'Ask three questions',
        `The price lists have dozens of products. You don’t need to know them to choose. Three questions are enough, in this order.`,
        walk(
          'Does it change?=If small pieces change all the time, take a disk. A database usually comes with its own.|Who needs it?=If several machines change the same files, take a shared folder.|Everything else=Photos, videos, backups, logs, web pages: written once, read often. That’s object storage.',
          (i) => strip('disk|shared folder|object storage', [i]),
        ),
      ),
    ],
    [
      page(
        'Most of it ends up in the coat check',
        `If you look at a company’s data after a few years, nearly all of it was written once and never changed again. So start with object storage and look for reasons against it. You’ll find one for the database, and maybe one for an old program that insists on a folder.`,
        cheat(
          'Three kinds of storage',
          'Disk: One machine, tiny changes, very fast|Shared folder: Many machines, like a normal folder|Object storage: Whole files, over the web, no limit|Prices: The disk costs a few times as much as object storage, the shared folder even more|Paid for: The disk’s full size. In object storage, only what’s in there|Typical mistake: A log file that grows line by line in object storage',
        ),
      ),
    ],
  ),
  1574: lesson(
    [
      page(
        'One long name',
        `You open the storage in your browser and see folders: 2026, then Vienna, then photos. It looks just like your laptop. It isn’t.

A [[bucket]] is one big heap with a list of names. The photo is called \`2026/vienna/34.jpg\`, and the slashes are letters like all the others. The page in your browser cuts the names at each slash and draws a small folder in front, because people like folders.`,
        stack('2026/linz/31.jpg|2026/vienna/34.jpg|2026/vienna/38.jpg|readme.txt'),
      ),
      page(
        'What follows from that',
        `Without real folders, a few everyday things turn out differently than you’re used to from your laptop. These four surprise nearly everybody.`,
        parts(
          'grid',
          'Empty folder=Doesn’t exist. If the last photo is gone, so is the folder.|Rename=Every photo gets copied under its new name and then deleted.|Search=Only by the beginning of the name. The middle and the end aren’t searchable.|Size of a folder=Somebody has to list all names and add them up.',
        ),
      ),
    ],
    [
      page(
        'The order in a name decides',
        `Think of a phone book. It’s sorted by last name, so everybody called Novak is on one page. If you’re looking for all people called Eva, you have to read the whole book.

It’s the same here. \`2026/vienna/34.jpg\` answers “everything from 2026” right away. For “everything from Vienna”, you’d need one question for each year. Before the first photo arrives, think about the question you’ll ask most often. It belongs at the front.`,
        compare(
          'Year first=“All of 2026” is one question.',
          'City first=“All of Vienna” is one question.',
          stack('2025/graz|2025/vienna|2026/graz|2026/vienna', 3),
          stack('graz/2025|graz/2026|vienna/2025|vienna/2026', 3),
        ),
      ),
      page(
        'What does a rename cost?',
        `A folder on your laptop gets a new name in an instant, however full it is. Here, the number of photos counts, because each has to be touched twice.`,
        dial(
          'Photos in the folder',
          '10|1000|*100000|2000000',
          (n) =>
            `With {} photos, a rename takes ${(n * 2).toLocaleString('en-US')} steps. At 1,000 steps a second, that’s ${n < 500 ? 'over at once' : n < 5000 ? '2 seconds' : n < 500000 ? 'a bit more than 3 minutes' : 'more than an hour'}.`,
          (n) => columns(`On a laptop:1|In object storage:${n * 2}`, '', 'steps'),
        ),
      ),
    ],
    [
      page(
        'Names that will still fit in five years',
        `Once two million photos have their names, you won’t want to change them. Ten minutes at the beginning are well spent. And don’t put anything into a name that shouldn’t be read by others, because names turn up in logs and links.`,
        cheat(
          'Names in a bucket',
          'In front: What you’ll ask for most often|Dates: 2026/05/09, so that they sort themselves|Numbers: With zeros in front, 0081 instead of 81|Never: Names of people, mail addresses, secrets|Rename: Better not. Keep a list in the database that says what’s where|More questions: Then you need an index, such as a table with all names',
        ),
      ),
    ],
  ),
  1575: lesson(
    [
      page(
        'Eleven nines',
        `“99.999999999% durability”, say the price lists of the large storages. What’s that supposed to mean? Take ten million photos. On average, one of them gets lost every ten thousand years.

That’s [[durability]]: will it still be there? It’s different from availability: can I get it right now? A storage can be out for an hour without losing a single photo. The coat check is closed, and your coat is still hanging there.`,
        tiles(
          'Durability=Will it still be there tomorrow?|Availability=Can I have it right now?|Correctness=Is it still the same photo?',
        ),
      ),
      page(
        'The simple way: copies',
        `Disks break all the time. In a hall with 100,000 of them, a few die every day. So you keep copies. How many does it take?`,
        dial(
          'Copies',
          '1|2|*3|4',
          (n) =>
            n === 1
              ? 'With {} copy, about one photo in a hundred is lost each year, because that many disks break.'
              : `With {} copies, all of them have to break before somebody makes a new one. It takes ${n} times the space, and you pay for that.`,
          (n) => strip(Array.from({ length: n }, (_, i) => (i ? 'copy' : 'photo')).join('|')),
        ),
      ),
    ],
    [
      page(
        'The clever way: pieces',
        `Three copies are safe, and three times as expensive. There’s a trick that needs only half as much. Cut the photo into six pieces and compute three spare ones from them. Then put all nine on different disks.

Now any six are enough to compute the rest, no matter which. Three may break at once, and you’ve only used one and a half times the space. It’s called [[erasure coding]]. The price is some computing, and that reading takes several disks at the same time.`,
        strip('1|2|3|4|5|6|spare|spare|spare', [6, 7, 8]),
      ),
      page(
        'Racing against the next failure',
        `Safety isn’t only a question of how many pieces there are. It’s also about how quickly a missing one gets replaced.`,
        walk(
          'A disk dies=One of nine pieces is missing. The photo is fine.|Noticed=Programs compare all pieces with their checksums, day and night.|Computed=From six others, the missing piece is made again.|Placed=It goes onto a different disk, best in the same house.|Finished=Nine of nine. If it takes hours instead of weeks, hardly anything can happen in between.',
          (i) => strip('1|2|3|4|5|6|+|+|+'.replace('|4', i === 0 ? '|✕' : i < 3 ? '|?' : '|4'), [3]),
        ),
      ),
    ],
    [
      page(
        'What the nines don’t cover',
        `Eleven nines are about broken disks. They don’t help if you delete the photo yourself, if a program overwrites it, or if somebody gets hold of your password. The storage does exactly what it’s told, in three houses, reliably. Most data gets lost that way.`,
        cheat(
          'Will it still be there?',
          'Durability: Doesn’t get lost. Often eleven nines|Availability: Reachable now. Often three or four nines|Copies: Simple, three times the space|Pieces: Any six of nine, one and a half times the space|One house only: Cheaper kinds do that. If the house burns, it’s gone|Still needed: Versions, and a copy in another account',
        ),
      ),
    ],
  ),
  1576: lesson(
    [
      page(
        'At 97 percent',
        `Kim is on a train and uploads a wedding video, 5 gigabytes. After a quarter of an hour, the bar says 97%. Then there’s a tunnel. The bar says 0%.

One long file over one connection is all or nothing. The bigger it is, the more likely something gets in the way, and the more you lose when it does. Beyond some size, it never arrives at all.`,
        lines('Arrived:0 20 40 60 80 97 0 20 40', 'minutes', '%'),
      ),
      page(
        'In numbered boxes',
        `When you move, you don’t carry the apartment in one piece. You pack boxes and write numbers on them. That’s exactly what a [[multipart upload]] does.`,
        walk(
          'Announce=“I’m bringing a video.” The storage hands you a number for the whole move.|Cut=Your program divides the file into pieces of, say, 100 MB.|Carry=Several pieces travel at once, in any order.|Lost one?=Only that piece is sent again.|Complete=“That was all of them.” Now the storage puts them together, and the video appears.',
          (i) => strip('1|2|3|4|5|6', [[], [0, 1, 2, 3, 4, 5], [0, 1, 2], [2], [0, 1, 2, 3, 4, 5]][i]),
        ),
      ),
    ],
    [
      page(
        'Bigger or smaller?',
        `Large pieces hurt when one gets lost. Tiny ones mean thousands of questions and answers. In between, there’s a comfortable range, and it’s wide. With 50 to 100 megabytes, you’re rarely wrong.

For a phone on a bad line, 5 to 10 are better. That’s also the limit of the large storages: a piece has at least 5 megabytes, apart from the last one, and there may be 10,000 of them at most.`,
        columns(
          '5 GB:100|500 MB:80|100 MB:25|20 MB:20|1 MB:60',
          '',
          'effort by size of the piece, with a tunnel now and then',
        ),
      ),
      page(
        'Why several at once?',
        `Two boxes in two hands are quicker than one after the other. With uploads, there’s another reason: a single connection rarely gets the whole line.`,
        race(
          'One after the other:100|Three at once:34|Five at once:21',
          's',
          'Beyond a certain number, it doesn’t get any faster. Then the line is full.',
        ),
      ),
    ],
    [
      page(
        'Boxes that nobody picks up',
        `Somebody starts an upload and closes the laptop halfway. The pieces stay in the storage. You don’t see them in the list, but they’re on the bill, every month, for years. There’s a rule for that, and it takes a minute to set: throw away unfinished uploads after a week.`,
        cheat(
          'Big files',
          'From when: Beyond about 100 MB, always in pieces|Size: 50 to 100 MB, less for phones|At the same time: Four to eight|After a break: Ask which pieces have arrived|Check: Each piece has a checksum|Clean up: Throw away unfinished uploads after 7 days',
        ),
      ),
    ],
  ),
  1577: lesson(
    [
      page(
        'How does Eva get at the photo?',
        `Eva’s photos are private, so the storage is locked. Still, they have to show up on the page. The simple way is that the shop fetches each photo and passes it on. Then all ten terabytes squeeze through a machine that should be taking orders.

The better way is a pass. The shop checks who Eva is, and writes a link that opens one single photo for ten minutes. With it, Eva’s browser goes straight to the storage. It’s called a [[signed link]].`,
        lanes(
          'Eva|Shop|Storage',
          '0>1 my photo, please|1>0 here’s a pass, 10 minutes|0>2 GET photo + pass|2>0 the photo',
        ),
      ),
      page(
        'What’s in the link?',
        `It looks like letter salad, but each part has a purpose. Only the last one is hard to make, and that’s the point.`,
        parts(
          'stack',
          '/eva/81.jpg=Exactly this photo. Not the next one, and not the whole folder.|until 600=Good until minute 600. After that, it’s a piece of text without any value.|who=The key that signed it. If you lock that key, all of its links are dead.|sig 8f3a…=The signature. It’s computed from everything before it, plus a secret that only the shop and the storage know.',
        ),
      ),
    ],
    [
      page(
        'Why can’t I just change the time?',
        `The link lies open in front of everybody. Ben could replace the 600 with 9000. But then the signature no longer fits. The storage does the same calculation with the text it receives, gets a different result, and keeps the door shut.

To get the right signature for 9000, you’d need the secret. And from a signature, nobody can work backward to the secret. That’s what makes the pass trustworthy, although it’s passed through other people’s hands.`,
        code(
          '/eva/81.jpg?until=600&sig=8f3a21c0   open\n/eva/81.jpg?until=9000&sig=8f3a21c0  closed',
          [1],
        ),
      ),
      page(
        'It works in the other direction, too',
        `A link can also allow somebody to put something in. Then the photos don’t have to go through your shop on their way in, either.`,
        flip(
          'Through the shop=Every upload keeps one of its machines busy for as long as it takes. On a slow phone, that’s minutes.',
          'With a link=The shop signs “one photo, 20 MB at most, only here” and gets back to work. The phone does the carrying.',
          wire('Phone:0:0|Shop:1:0|Storage:2:0', '0>1x 20 MB|1>2x 20 MB', [1]),
          wire('Phone:0:0|Shop:1:0|Storage:1:1', '0>1 may I?|1>0 pass|0>2 20 MB', [2]),
        ),
      ),
    ],
    [
      page(
        'A pass is a pass',
        `The door doesn’t ask who’s holding the link. If Eva sends it to a friend, the friend sees the photo as well, until the time is up. That’s fine for a photo book, and for medical records, you’d think twice. Keep the time short, and don’t write links into logs.`,
        cheat(
          'Signed links',
          'Good for: Showing private files and taking uploads|Time: Minutes for a page, hours for a big download|Only one file: Never sign a whole folder|Uploads: Fix the size and the kind of file as well|Take it back: Only by locking the key or moving the file|In the log: Leave out everything after the question mark',
        ),
      ),
    ],
  ),
  1578: lesson(
    [
      page(
        'The new version of nothing',
        `On a Friday, a program at Owlbook was supposed to brighten 40,000 photos. It had a bug and saved 40,000 black pictures, each under its old name. The storage has eleven nines, and it kept the black pictures perfectly safe.

A switch would have helped, and it had been off. With [[versioning]], a new version doesn’t replace the old one. It goes on top, like a sheet on a pile.`,
        stack('v3 black|v2 brighter|v1 the photo', 0),
      ),
      page(
        'Even deleting is only a sheet',
        `With versions switched on, “delete” doesn’t mean what you think. Go through it step by step, and watch the pile.`,
        walk(
          'Before=Two versions. If you ask for the photo, you get the one on top.|Delete=A sheet goes on top that says “deleted”. It’s called a [[delete marker]].|Ask for it=“Not found.” That’s what everybody sees.|Take it off=You remove the sheet. The photo is back.|For good=If you name a version and delete exactly that one, it’s really gone.',
          (i) => stack(['v2|v1', 'deleted|v2|v1', 'deleted|v2|v1', 'v2|v1', 'v1'][i], 0),
        ),
      ),
    ],
    [
      page(
        'The pile keeps growing',
        `Ida switched it on for everything. Half a year later, the storage was four times as expensive. One program saved the same report every ten minutes, 50 megabytes each time. That’s 26,000 versions, and nobody would ever look at version 11,204.

So the switch needs a partner: a [[lifecycle rule]]. It says, for example, “throw away old versions after 30 days, but always keep the last three”. Then you have a month to notice a mistake, and the pile stays small.`,
        runs('January:v1|February:v1 v2 v3|March:v1 v2 v3 v4 v5|With a rule:- - v3 v4 v5', [], true),
      ),
      page(
        'And if somebody wants to do harm?',
        `Whoever steals an administrator’s key can delete old versions as well. For the most important data, there’s one more lock.`,
        flip(
          'Without a lock=First the versions go, then the backups. After that comes the letter with the demand for money.',
          'With a lock=For 30 days, nobody can delete them. Not Ida, not the boss, and not somebody with Ida’s key. That’s an [[object lock]].',
          strip('versions gone|backup gone|photos gone', [0, 1, 2]),
          strip('versions locked|backup locked|photos restored', [2]),
        ),
      ),
    ],
    [
      page(
        'Try it on a single file',
        `Take one photo that doesn’t matter. Overwrite it, delete it, and bring it back. If that takes you more than ten minutes, write down how it’s done. During a real accident, you’ll have 40,000 of them and less patience.`,
        cheat(
          'Nothing is ever gone',
          'Versions: On for everything that can’t be made again|Lifecycle: Old versions for 30 days, then away|Delete: Only puts a marker on top|Really gone: Delete a version by its number|Lock: For backups, so that nobody can delete them early|Another account: One more copy, with other keys|Practice: Bring back one file, then a thousand',
        ),
      ),
    ],
  ),
  1579: lesson(
    [
      page(
        'How often do you look at old photos?',
        `In the first week, a photo gets opened again and again. After a month, now and then. After a year, hardly ever. Still, nobody wants it to be gone.

A supermarket would put milk at the front and Christmas lights in the storeroom. Storages have places like that, too, called [[storage class]]es. The less often you need something, the cheaper it is to keep, and the more expensive it is to fetch.`,
        lines('How often it’s opened:100 45 22 12 7 5 3 2 2 1 1 1', 'months', ''),
      ),
      page(
        'What does it cost to look?',
        `A terabyte costs $23 by the door and $12 in the back room, where fetching it costs another $10. When does the back room pay off?`,
        dial(
          'Times a month',
          '0|*0.5|1|2|5',
          (n) =>
            `If everything is read {} times a month, the back room costs $${12 + 10 * n}. ${12 + 10 * n < 23 ? 'That’s cheaper than the door.' : 'By the door, it would be $23.'}`,
          (n) => columns(`Door:23|Back room:${12 + 10 * n}`, ' $'),
        ),
      ),
    ],
    [
      page(
        'Half a day down to the cellar',
        `The cellar costs about a twentieth of the price. In return, you don’t get your data at once. You order it, and it’s ready some hours later. For tax documents that have to be kept for ten years, that’s perfect. For Eva, who wants to show the book to a friend, it isn’t.

There’s a second catch, and it’s in the small print. What you put in there is paid for months, often 90 or 180 days, even if you delete it tomorrow.`,
        table(
          'Place,To keep a TB,Minimum,You wait/Door,$23,none,not at all/Back room,$12,30 days,not at all/Cellar,$1,180 days,hours',
        ),
      ),
      page(
        'Let a rule do the carrying',
        `Nobody moves two million photos by hand. You write one rule, and the storage moves everything when it’s old enough.`,
        parts(
          'row',
          'Day 0=By the door. New photos are opened all the time.|Day 60=Into the back room. Still there at once, for half the price.|Day 365=Into the cellar. Only if people know that it takes a while.|Day 3,650=Delete. Some data must be gone after a while, by law.',
        ),
      ),
    ],
    [
      page(
        'Beware of the small ones',
        `Moving costs a little for each file, no matter how small it is. For a million tiny previews, the move can cost more than you’d save in ten years. So pack small files together first, or leave them where they are. And if you don’t know how often something is read, there’s a class that watches and moves files by itself.`,
        cheat(
          'Warm, cool, cold',
          'First measure: How often is something opened, and how old is it?|Door: The first weeks or months|Back room: Less than once a month, but at once|Cellar: Duties and backups, where hours don’t matter|Small print: Minimum time, price for fetching, price for moving|Tiny files: Pack them together or leave them alone',
        ),
      ),
    ],
  ),
  1580: lesson(
    [
      page(
        'Everything you need is on the table',
        `Owlbook has two million photos now, about ten terabytes, and every Sunday evening, thousands more arrive. So far, they’re all on one disk, and they all go through the shop. In December, that disk will be full.

You know the pieces for a better plan: a shelf for whole files, good names, pieces for big ones, links with a signature, versions, and a cellar. Now they have to become one path.`,
        wire(
          'Phone:0:0|Shop:1:0|Storage:1:1|Previews:2:1|Visitors:2:0',
          '0>1 may I?|0>2 the photo|2>3 make it small|3>4 show it',
          [2],
        ),
      ),
      page(
        'Follow one photo',
        `Before you build anything, walk along the path once yourself. You’re photo number 2,000,001, and right now you’re in somebody’s pocket.`,
        walk(
          'Link=The shop checks who you are and signs a pass for one upload.|Upload=You travel in pieces, straight into the storage.|Name=You’re called 2026/12/5512/0081.jpg from now on.|Preview=A small program wakes up and makes three smaller versions of you.|Page=Visitors get the preview, from a copy nearby.|Old age=After two months, you move to the back room.',
          (i) => strip('Link|Upload|Name|Preview|Page|Old age', [i]),
        ),
      ),
    ],
    [
      page(
        'The most expensive line isn’t storage',
        `If you add up the old plan, something surprising comes out. Keeping the photos is only a part of it. The bigger part is showing them: originals with 5 megabytes each, for a picture the size of a thumb.

A preview has 60 kilobytes. That’s 80 times less on the way out, and the page appears at once. The original is only needed when somebody prints. So the best measure for your storage bill is a small picture.`,
        lengths('Original:5000|Preview:60', 'kB', 'for a picture the size of a thumb'),
      ),
      page(
        'What if two things happen at once?',
        `A house goes dark while the program for the previews is running. That’s when it shows whether the plan holds.`,
        parts(
          'grid',
          'Half a photo=Doesn’t exist. A file only appears when all its pieces have arrived.|Two uploads, one name=The later one wins. With versions, the earlier one is still underneath.|Preview missing=The page shows a gray box, and a nightly comparison finds it.|Preview twice=Doesn’t matter. The second one is identical and replaces the first.',
        ),
      ),
    ],
    [
      page(
        'Move two million photos',
        `The old disk stays on for a while. First, all new photos go to the new place. Then a program copies the old ones, night after night, and keeps a list. Whoever opens a photo that hasn’t been moved yet gets it from the old disk. After three weeks, the list is empty. Then you compare the numbers and the checksums, and only then does the disk go.`,
        cheat(
          'A storage for photos',
          'In: Signed link, in pieces, straight into the storage|Name: Date and customer number in front|Safe: Several houses, old versions for 30 days|Out: Previews, kept close to the visitors|Old: Back room after two months|Check: Compare both lists every night|Moving: New ones first, then the old ones, then compare',
        ),
      ),
    ],
  ),
}
