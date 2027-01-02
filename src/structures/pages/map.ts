import {
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  lengths,
  lesson,
  page,
  story,
  table,
  tiles,
  walk,
} from '../../read/model.ts'
import { cells, row, shape, slots, web } from '../draw.ts'

const spots = 'Depot:0:1 Zoo:1:0 Market:1:1 School:1:2 Park:2:0 Station:2:1 Harbor:2:2 Museum:3:1'
const roads =
  'Depot-Market Depot-Zoo Zoo-Park Park-Museum Park-Station Station-Museum Market-Station Market-School School-Harbor Harbor-Museum'
// The city with signs and small numbers: city('Zoo* Park/2=')
const city = (signs = '', ways = roads, high = 190) =>
  web(
    spots
      .split(' ')
      .map((s) => {
        const [name, ...at] = s.split(':'),
          own = signs.split(' ').find((w) => w.match(/^\w+/)?.[0] === name)
        if (!own) return s
        const sign = own.match(/[*=!+~-]$/)?.[0] ?? ''
        return [sign ? own.slice(0, -1) : own, ...at].join(':') + sign
      })
      .join(' '),
    ways,
    '',
    high,
  )
const sure = (n: number) => n.toLocaleString('en-US')

export default {
  2950: lesson(
    [
      page(
        'The map on the wall',
        `Behind Odile hangs the map of the tram network. It’s wrong in every detail: the river is straight, all streets have the same length, and the zoo isn’t really next to the depot. Nobody minds. The only thing that matters is what’s connected to what.

Stops and lines, and nothing else. That’s called a [[graph]], and the stops right next to a stop are its *neighbors*.`,
        shape(city('Market* Depot= Station= School=', roads), 'Market has three neighbors'),
      ),
      page(
        'Not only for trams',
        `As soon as something’s connected to something else, you can draw it like this. What’s a stop, and what’s a line? You decide.`,
        choose(
          'a city|friends|web pages|a recipe',
          [
            'In {}, the stops are crossings, and the lines are streets.',
            'With {}, each person is a stop. A line means: these two know each other.',
            'With {}, each link is a line, and it only goes one way.',
            'In {}, each step is a stop, and an arrow says what has to be done first.',
          ],
          (i) =>
            shape(
              web(
                [
                  'Corner:0:0 Bridge:1:0 Square:0:1 Market:1:1',
                  'Ada:0:0 Kim:1:0 Noor:0:1 Sam:1:1',
                  'home:0:0 news:1:0 shop:0:1 help:1:1',
                  'flour:0:0 mix:1:0 eggs:0:1 bake:1:1',
                ][i],
                [
                  'Corner-Bridge Corner-Square Square-Market Bridge-Market',
                  'Ada-Kim Ada-Noor Kim-Noor Kim-Sam',
                  'home>news home>shop shop>help news>help',
                  'flour>mix eggs>mix mix>bake',
                ][i],
                '',
                120,
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Seven bridges, and no walk',
        `In 1736, people in Königsberg had a riddle: can you take a walk that crosses each of the city’s seven bridges exactly once? Leonhard Euler threw everything away except pieces of land and bridges, and then it was easy.

Each time you come to a piece of land, you leave it again. So bridges are used up in pairs. If their number is *odd*, you have to start or end there, and a walk only has two ends. In Königsberg, all four numbers were odd.`,
        shape(
          web(
            'North/3:0:0* Island/5:0:1* South/3:0:2* East/3:1:1*',
            'North-Island:2 South-Island:2 North-East:1 South-East:1 Island-East:1',
            '',
            210,
          ),
          'On the lines: how many bridges. In the boxes: how many end there',
        ),
      ),
    ],
    [
      page(
        'Nearly everything is missing',
        `How many lines *could* there be? If every stop were connected to every other one, each of *n* stops would have *n* − 1 lines. Real maps are nowhere near that.`,
        dial(
          'Stops',
          '10|*1000|1000000',
          (n) =>
            `With {} stops, there could be **${sure((n * (n - 1)) / 2)}** lines. A city map has about **${sure(n * 2)}**, because most crossings have four streets.`,
          (n) => columns(`Possible:${(n * (n - 1)) / 2}|On a real map:${n * 2}`, '', 'Lines'),
        ),
      ),
      page(
        'Four things to ask first',
        `Maps with few lines are called *sparse*. Nearly all of them are: streets, friends, links, wires. That decides how you should write them down, and the next three lessons are only about that.

Before you start, though, be clear about what you’re drawing.`,
        tiles(
          ':pin: What’s a stop?=A person, a page, a crossing, or a whole position in a game.|:link: What’s a line?=Being friends, a street, or one allowed move.|:send: One way?=You can follow a link. The page doesn’t follow you back.|:clock: Is there a number?=Minutes, meters, or a price on each line.',
        ),
      ),
    ],
  ),
  2951: lesson(
    [
      page(
        'The city as a table',
        `A computer can’t look at a drawing. So make a table: one row and one column for each stop. Is there a line between the two? Then write a 1, and otherwise a 0. That’s an [[adjacency matrix]].

Look at the diagonal from the top left to the bottom right. Both sides are mirror images, because each line goes both ways.`,
        shape([
          web('Zoo:0:0 Park:1:0 Hill:0:1 Dock:1:1', 'Zoo-Park Zoo-Hill Park-Dock', '', 110),
          cells('0 1= 1= 0/1= 0 0 1=/1= 0 0 0/0 1= 0 0', 'Zoo Park Hill Dock', 'Zoo Park Hill Dock'),
        ]),
      ),
      page(
        'One look, one answer',
        `For one kind of question, nothing’s quicker. You know the row, you know the column, so you know the place. Just like on a shelf.`,
        walk(
          'Is there a line from Park to Dock?=Row Park, column Dock. There’s a 1, so yes. One look.|And from Hill to Dock?=Row Hill, column Dock. There’s a 0. Also just one look.|Who are the neighbors of Hill?=Now you have to read the whole row, including all the zeros.',
          (i) =>
            shape(
              cells(
                [
                  '0 1 1 0/1 0 0 1*/1 0 0 0/0 1 0 0',
                  '0 1 1 0/1 0 0 1/1 0 0 0*/0 1 0 0',
                  '0 1 1 0/1 0 0 1/1* 0* 0* 0*/0 1 0 0',
                ][i],
                'Zoo Park Hill Dock',
                'Zoo Park Hill Dock',
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'You also pay for the zeros',
        `A city with 1,000 stops needs a table with a million squares. But there are only about 2,000 lines, so 4,000 squares have a 1 in them. All the others say the same thing: no.

And it grows quickly. Twice as many stops are *four* times as many squares.`,
        lengths('All squares:1000000|Squares with a 1:4000', 'squares', 'A city with 1,000 stops'),
      ),
      page(
        'How far does it go?',
        `Squeeze it as much as you can: a single bit for each square. Would that be enough? Remember that every stop needs a full row, no matter how few lines it has.`,
        dial(
          'Stops',
          '1000|*100000|1000000|3000000000',
          (n) => {
            const b = (n * n) / 8
            const [v, u] =
              b < 1e9 ? [b / 1e6, 'MB'] : b < 1e15 ? [b / 1e9, 'GB'] : [b / 1e18, 'million TB']
            return `{} stops need a table of **${v < 1 ? v : v < 10 ? v.toFixed(1) : Math.round(v)} ${u}**${n > 1e9 ? '. That’s everybody who uses the largest social network' : ''}.`
          },
          (n) =>
            columns(
              `The table:${n * n}|The lines:${n * 4}`,
              '',
              'Squares, and how many have a 1 in them',
            ),
        ),
      ),
    ],
    [
      page(
        'When the table wins',
        `If nearly every square has something in it, there’s nothing wasted, and no list can beat the table. And tables have a superpower that the program has just shown: if you *multiply* a table by itself, you get the number of ways with one stop in between. Do it again, and it’s two stops.

Graphics cards are very good at exactly that.`,
        tiles(
          ':ruler: All distances=How far is it from each city to each other one? No empty squares.|:brain: Neural networks=Each neuron is connected to all neurons of the next layer.|:crown: Small games=A chessboard has 64 squares. Each row of the table fits into one number.|:table: Tiny maps=With 20 stops, 400 squares are nothing. Keep it simple.',
        ),
      ),
    ],
  ),
  2952: lesson(
    [
      page(
        'Only what’s there',
        `Go to any stop in the city, and there’s a note on the pole: from here, you can get to these places. Nobody writes down where you *can’t* go.

Do the same in a program. Each stop has a list of its neighbors, and that’s all. This is an [[adjacency list]], and most programs that work with maps use one.`,
        shape(slots('Zoo=Park Hill|Park=Zoo Dock|Hill=Zoo|Dock=Park', true)),
      ),
      page(
        'The same city, written down twice',
        `Each line is on two notes, one at each end. So with the notes, you write two names for each line. With the table, you write a number for each pair of stops, connected or not.`,
        flip(
          'The table=64 squares for eight stops. 20 of them are used.',
          'The notes=Eight notes with 20 names on them. Nothing’s empty.',
          shape(
            cells(
              '0 1= 1= 0 0 0 0 0/1= 0 0 0 1= 0 0 0/1= 0 0 1= 0 1= 0 0/0 0 1= 0 0 0 1= 0/0 1= 0 0 0 1= 0 1=/0 0 1= 0 1= 0 0 1=/0 0 0 1= 0 0 0 1=/0 0 0 0 1= 1= 1= 0',
            ),
          ),
          shape(
            slots(
              'Depot=Zoo Market|Zoo=Depot Park|Market=Depot School Station|School=Market Harbor|Park=Zoo Station Museum|Station=Market Park Museum|Harbor=School Museum|Museum=Park Station Harbor',
              true,
            ),
          ),
        ),
      ),
    ],
    [
      page(
        'Each form has its question',
        `“Who are your neighbors?” is what you’ll ask most of the time, because every walk through a map consists of nothing else. And for that, the note is perfect: everything on it is an answer.

“Is there a line between these two?” is harder. You have to read the whole note.`,
        table(
          '|The table|The notes\nIs there a line?|one look!!|read the note\nWho are the neighbors?|read the row|just the answers!!\nRoom for a city|all pairs|only the lines!!',
        ),
      ),
      page(
        'What kind of note?',
        `Nobody says it has to be a list. You’ve met a few things by now that hold names, and each of them is good at something else. So think of what you’ll ask the most.`,
        choose(
          'a list|a set|a dictionary',
          [
            'With {}, you go through the neighbors as quickly as possible, and it takes the least room.',
            'With {}, you can also ask whether somebody’s a neighbor in one look, and no line is there twice.',
            'With {}, each neighbor comes with a value: how many minutes it takes, or the number of the line.',
          ],
          (i) =>
            code(
              [
                "lines['Zoo'] = [\n    'Park',\n    'Hill',\n]",
                "lines['Zoo'] = {\n    'Park',\n    'Hill',\n}",
                "lines['Zoo'] = {\n    'Park': 4,\n    'Hill': 7,\n}",
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The notes of a social network',
        `In a database, the notes look a little different. There’s one long table with two columns: who, and whom. One row is one name on one note. Then an index on the first column makes sure that everything on the same note is found at once.

“People you may know” is just a walk of two steps: the neighbors of your neighbors, and the ones that turn up most often come first.`,
        table('who|knows\nAda|Kim\nAda|Noor\nKim|Ada\nKim|Sam!!\nNoor|Ada\nNoor|Sam!!'),
      ),
    ],
  ),
  2953: lesson(
    [
      page(
        'A million little notes',
        `Each note is a thing of its own, somewhere in memory. To visit the whole city, the computer follows a string to the first note, then a string to the next one, all over the place. You know from the unit about shelves what that costs.

But the map of a city doesn’t change much. So you could take down all the notes and glue them together.`,
        shape(
          slots('Zoo=Park Hill|Park=Zoo|Hill=Zoo Dock Mill|Dock=Hill|Mill=Hill', true),
          'Five notes in five places',
        ),
      ),
      page(
        'One after the other',
        `Put all the notes on a single shelf, without any gaps. Now you only have to remember where each one begins. And where does it end? Where the next one begins.`,
        flip(
          'Glued together=Nobody can tell anymore whose neighbors these are.',
          'With the beginnings=Hill begins at 3, and Dock at 6. So places 3, 4 and 5 belong to Hill.',
          shape(row('Park Hill Zoo Zoo Dock Mill Hill Hill')),
          shape([
            row('0/Zoo 2/Park 3/Hill* 6/Dock* 7/Mill 8/end', '', { from: false, name: 'begins at' }),
            row('Park Hill Zoo Zoo= Dock= Mill= Hill Hill', '', { name: 'goes to' }),
          ]),
        ),
      ),
    ],
    [
      page(
        'The streets of a whole country',
        `The road map of the United States that researchers like to use has about 24 million crossings and 58 million pieces of road, each one counted in its direction. With three lists, that’s 140 million small numbers. They’d fit into the memory of a phone, without a single string.

The third list is for the minutes. It has the same order as the second one, so you need no names at all.`,
        lengths(
          'Where each crossing begins:96|Where the roads go:233|How long they take:233',
          'MB',
          'With 4 bytes for each number',
        ),
      ),
      page(
        'How do you build it?',
        `The lines come in any order, as in a pile of forms. You can’t know where Hill begins until you know how many lines all stops *before* it have. So count first.`,
        walk(
          'Count=How many lines begin at each stop?|Add up=Running totals, as in the last unit. Now everybody knows where their part begins.|Put in place=Go through the pile once more, and put each line into the next free place of its stop.',
          (i) =>
            shape([
              row(
                [
                  '2*/Zoo 1*/Park 3*/Hill 1*/Dock 1*/Mill',
                  '0+/Zoo 2+/Park 3+/Hill 6+/Dock 7+/Mill',
                  '0/Zoo 2/Park 3/Hill 6/Dock 7/Mill',
                ][i].replace(/(\d)([*+])(\/\w+)/g, '$1$3$2'),
                '',
                { from: false, name: ['lines', 'begins at', 'begins at'][i] },
              ),
              row(i < 2 ? '_ _ _ _ _ _ _ _' : 'Park _ Zoo Zoo* Dock* _ Hill _', '', { name: 'goes to' }),
            ]),
        ),
      ),
    ],
    [
      page(
        'Built at night, used all day',
        `There’s a catch, and you’ve seen it in the simulator: a new line in the middle, and everything behind it has to move. That’s why this form is for maps that are finished. Route planners build it once from the newest street data, and then answer millions of questions with it.

It’s called [[compressed sparse row]], because it’s a table in which the empty squares have been squeezed out.`,
        story(
          ':moon: At night=The streets are read, counted and packed. That may take a few minutes.|:sun: During the day=Everybody only reads. All neighbors lie next to each other.|:bell: A street is closed=Don’t rebuild anything. Keep a short list of exceptions next to it.|:moon: The next night=The exceptions are worked in, and the list is empty again.',
        ),
      ),
    ],
  ),
  2954: lesson(
    [
      page(
        'Only in this direction',
        `The tram runs from School to Harbor, but not back, because the old street is too narrow. So the line becomes an *arrow*. Now “neighbor” has two meanings: where can I get to from here, and who can get to me?

On the notes, that’s easy. Each arrow is only written down where it *begins*.`,
        shape(
          city(
            'School* Harbor=',
            'Depot>Market Depot>Zoo Zoo>Park Park>Station Station>Market Market>School School>Harbor Harbor>Museum Station>Museum',
          ),
          'You can get from School to Harbor, but not the other way around',
        ),
      ),
      page(
        'What does the number mean?',
        `Each line can carry a number, too. But what you do with the numbers along the way depends on what they stand for.`,
        choose(
          'minutes|seats|chances',
          [
            'With {}, you add them up. 3 and 4 make 7 minutes, and you want as few as possible.',
            'With {}, only the smallest counts. If the second tram has 20 seats, 50 people won’t get through.',
            'With {}, you multiply. If each connection works 9 times out of 10, both of them work 81 times out of 100.',
          ],
          (i) =>
            shape(
              web(
                'Depot:0:0 Zoo:1:0 Park:2:0',
                ['Depot>Zoo:3 Zoo>Park:4', 'Depot>Zoo:50 Zoo>Park:20', 'Depot>Zoo:90% Zoo>Park:90%'][i],
                '',
                50,
              ),
              ['3 + 4 = 7', 'the smaller one: 20', '0.9 × 0.9 = 0.81'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The nearest one isn’t the best one',
        `Zoo is only three minutes away, and Market seven. So go to Zoo first? That’s what most people do. And then it’s always the nearest next stop, and the next, and in the end you’ve seen the whole city.

Each step was the best one *at that moment*. Together, they’re five minutes too long.`,
        compare(
          ':x: Always the nearest=Zoo, Park, Station, Market, School, Harbor, Museum: 21 minutes.',
          ':check: Looking ahead=Market, School, Harbor, Museum: 16 minutes.',
          shape(
            city(
              'Depot* Zoo* Park* Station* Market* School* Harbor* Museum*',
              'Depot>Zoo:3* Zoo>Park:4* Park>Station:2* Station>Market:3* Market>School:2* School>Harbor:3* Harbor>Museum:4* Depot>Market:7',
            ),
          ),
          shape(
            city(
              'Depot= Market= School= Harbor= Museum=',
              'Depot>Zoo:3 Zoo>Park:4 Park>Station:2 Station>Market:3 Market>School:2* School>Harbor:3* Harbor>Museum:4* Depot>Market:7*',
            ),
          ),
        ),
      ),
      page(
        'Turn all the arrows around',
        `An ambulance asks: from which stops can I get to School at all? You could try every single one. Or you turn around each arrow in the whole map, and take *one* walk that begins at School.`,
        flip(
          'The real arrows=Who can get to School? You can’t see it from there.',
          'Turned around=Start at School, and just follow the arrows. Whoever you reach can reach you.',
          shape(
            city(
              'School*',
              'Depot>Market Depot>Zoo Zoo>Park Park>Station Station>Market Market>School School>Harbor Harbor>Museum',
            ),
          ),
          shape(
            city(
              'School* Market= Station= Depot= Park= Zoo=',
              'Market>Depot* Zoo>Depot* Park>Zoo* Station>Park* Market>Station* School>Market* Harbor>School Museum>Harbor',
            ),
          ),
        ),
      ),
    ],
    [
      page(
        'When a way gives something back',
        `An electric bus needs power on every street. But downhill, its motors work as generators, and the battery gets *fuller*. So a street can have a number below zero.

That’s a real problem for route planners. Many of the quick methods rely on one thing: a way can only get longer, and never shorter. Always know what your numbers can do before you choose a method.`,
        shape(
          web('Hilltop:0:0 Tower:1:0 Valley:2:0', 'Hilltop>Tower:+2 Tower>Valley:-5', '', 50),
          'Power used. After the second street, there’s more than before',
        ),
      ),
    ],
  ),
  2955: lesson(
    [
      page(
        'The same four lines every time',
        `How do you visit a whole map without forgetting anybody? With a waiting room. Take somebody out, visit them, and send all of their neighbors into the waiting room. Repeat until it’s empty.

These few lines are behind route planners, search engines and the tool that fills an area with paint. The only thing that’s different is *who’s next*.`,
        code(
          'waiting = [start]\nwhile waiting:\n    stop = next_one(waiting)\n    if stop not in visited:\n        visited.add(stop)\n        waiting += lines[stop]',
          [2],
          'Everything depends on this line',
        ),
      ),
      page(
        'Three waiting rooms, three journeys',
        `You’ve built all three yourself: the line, the pile and the heap. The number in each stop says when it was visited.`,
        choose(
          'a line|a pile|a heap',
          [
            'With {}, you go around the start in circles: first everything close by, then everything a bit farther away.',
            'With {}, you run ahead as far as you can, and only turn around when there’s nothing new.',
            'With {}, whoever’s the quickest to reach comes first. The circles are made of minutes now.',
          ],
          (i) =>
            shape(
              city(
                [
                  'Depot/1= Market/2= Zoo/3= Station/4 School/5 Park/6 Museum/7*',
                  'Depot/1= Zoo/2= Park/3= Station/4= Market/5 School/6 Harbor/7 Museum/8*',
                  'Depot/1= Zoo/2= Market/3= School/4= Park/5 Harbor/6 Station/7 Museum/8*',
                ][i],
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Why the line finds the shortest way',
        `In a line, whoever comes first leaves first. So all stops that are *one* line away leave before any stop that’s two lines away. And those leave before the third circle.

When you get to the museum for the first time, there can’t be a shorter way. It would have been in an earlier circle. The names for it: with a line, it’s a [[breadth-first search]], and with a pile a [[depth-first search]].`,
        shape(
          city('Depot/0* Zoo/1= Market/1= Park/2+ Station/2+ School/2+ Museum/3! Harbor/3!'),
          'How many lines away? The colors are the circles',
        ),
      ),
      page(
        'How can the heap be so sure?',
        `With minutes on the lines, fewer stops can take longer. So the heap always lets out the one with the smallest total. And then it’s certain: that’s the quickest way there. But why?`,
        walk(
          'Zoo is next=Three minutes. Every other way would have to begin with Market, and that’s four already.|Market is next=Four minutes. Everything else in here has at least seven, and ways only get longer.|School is next=Six minutes. The same again: whoever’s on top can’t be overtaken anymore.',
          (i) =>
            shape(
              row(['Zoo/3* Market/4', 'Market/4* Park/7', 'School/6* Park/7 Station/10'][i], '', {
                from: false,
                name: 'in the waiting room, with minutes',
              }),
            ),
        ),
      ),
    ],
    [
      page(
        'And don’t go in circles',
        `There’s one more thing in those four lines: the set of stops you’ve *visited*. Without it, you’d go from Zoo to Park and back to Zoo, and so on, until somebody pulls the plug. A tree has no circles, so it doesn’t need this. A map does.

Here are the three methods with their names, and a fourth one that you know from your phone.`,
        tiles(
          ':quote: Breadth-first=A line. The fewest stops.|:archive: Depth-first=A pile. Good for mazes, and for finding circles.|:bolt: Dijkstra=A heap with minutes. The quickest way.|:star: A*=A heap with minutes *plus* a guess for the rest. It walks toward the goal, and not in all directions.',
        ),
      ),
    ],
  ),
  2956: lesson(
    [
      page(
        'Two buckets and a leak',
        `It’s dripping through the roof. Bram has a bucket for 3 liters and one for 5, and needs exactly 4 liters of water for the plaster. You can fill a bucket, empty it, or pour one into the other.

This is a map, too! Each stop is a *state*: how much is in each bucket? Each line is one action. Nobody has ever drawn this map, and you don’t have to, either.`,
        shape(
          web(
            '0,0:0:1* 3,0:1:0 0,5:1:2 0,3:2:0 3,2:2:2 3,5:2:1',
            '0,0>3,0 0,0>0,5 3,0>0,3 0,5>3,2 3,0>3,5 0,5>3,5',
            '',
            190,
          ),
          'The beginning of the map. Small bucket, large bucket',
        ),
      ),
      page(
        'Most of these maps don’t fit anywhere',
        `The number of states can be tiny, or larger than anything you can imagine. That’s why the stops are only made when you get there.`,
        choose(
          'two buckets|a small sliding puzzle|a Rubik’s Cube',
          [
            'For {}, there are at most 24 states. They’d fit on a note.',
            'For {} with eight tiles, there are 181,440 positions. That’s nothing for a computer.',
            'For {}, there are about 43 quintillion positions. Nobody will ever have a complete map of it.',
          ],
          (i) =>
            columns(
              ['States:24', 'States:181440', 'States:43000000000000000000'][i] +
                '|A million, to compare:1000000',
              '',
              'How many stops does the map have?',
            ),
        ),
      ),
    ],
    [
      page(
        'A rule instead of a note',
        `The walk only ever asks one question: who are your neighbors? It doesn’t care where the answer comes from. Up to now, it was read from a note. Here, a function *calculates* it.

In a maze, that’s four squares: up, down, left and right, unless there’s a wall. The walk itself stays exactly the same.`,
        code(
          'def neighbors(row, column):\n    for r, c in [\n        (row - 1, column),\n        (row + 1, column),\n        (row, column - 1),\n        (row, column + 1),\n    ]:\n        if is_free(r, c):\n            yield r, c',
          [7],
          'A maze without a map',
        ),
      ),
      page(
        'From both ends',
        `If each state has three new neighbors, the circles grow terribly fast. But often you know the goal, too. Then start a second walk there, and let the two meet in the middle.`,
        dial(
          'Steps',
          '6|*10|16|20',
          (n) =>
            `For a way of {} steps, one walk sees about **${sure(3 ** n)}** states. Two walks of ${n / 2} steps see about **${sure(2 * 3 ** (n / 2))}**.`,
          (n) => columns(`From one end:${3 ** n}|From both ends:${2 * 3 ** (n / 2)}`, '', 'States'),
        ),
      ),
    ],
    [
      page(
        'Where you find such maps',
        `All of these are the same program with a different rule for the neighbors. And all of them need what you learned about hash tables: a large set of states that have been seen already. So a state has to be something that can be a key, like a pair of numbers or a short text.`,
        tiles(
          ':letters: Word ladders=From “cold” to “warm”, changing one letter at a time.|:target: Robots=Each position of the arm is a stop.|:lock: Sliding puzzles=Each move is a line to a new position.|:wrench: Planning=Which steps turn what you have into what you want?',
        ),
      ),
    ],
  ),
  2957: lesson(
    [
      page(
        'The office at six in the morning',
        `Unlock the door, turn on the lights, bring in the bags from the trams. Nobody can sort the bags before they’re inside, and nobody opens the counter before everything has a tag. Some things don’t depend on each other at all: coffee or the mail first? It doesn’t matter.

So each arrow means: first this, then that. What you’re looking for is an order in which every arrow points *forward*.`,
        shape(
          web(
            'Unlock:0:1 Lights:1:0 Bags:1:2 Coffee:2:0 Mail:2:1 Sort:2:2 Tag:3:2 Open:4:1',
            'Unlock>Lights Unlock>Bags Lights>Coffee Lights>Mail Lights>Sort Bags>Sort Sort>Tag Coffee>Open Mail>Open Tag>Open',
            '',
            190,
          ),
        ),
      ),
      page(
        'Count the arrows that point at you',
        `For each task, write down how many others it’s waiting for. Whoever’s at zero can begin. And when a task is done, everybody behind it waits for one less. The method is from 1962 and named after Arthur Kahn.`,
        walk(
          'Who’s at zero?=Only Unlock. Nobody has to do anything before that.|Unlock is done=Lights and Bags were waiting for it. Both are at zero now.|Lights are done=Coffee and Mail are free, and Sort only waits for the bags.|Bags are done=Sort is free as well. And so on, until nobody’s left.',
          (i) =>
            shape(
              row(
                [
                  '0/Unlock* 1/Lights 1/Bags 1/Coffee 1/Mail 2/Sort',
                  '✓/Unlock= 0/Lights* 0/Bags* 1/Coffee 1/Mail 2/Sort',
                  '✓/Unlock= ✓/Lights= 0/Bags* 0/Coffee* 0/Mail* 1/Sort',
                  '✓/Unlock= ✓/Lights= ✓/Bags= 0/Coffee* 0/Mail* 0/Sort*',
                ][i],
                '',
                { from: false, name: 'waits for how many?' },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'If nobody is ever at zero',
        `No key without coffee, no coffee without light, and no light before somebody unlocks. All three are waiting for each other, and no order in the world will help.

The nice thing is that you don’t have to search for such circles. Just do everything that’s possible. If something’s *left over* at the end, there’s a circle in it. Your spreadsheet says “circular reference” when it finds one.`,
        shape(
          web(
            'Unlock:0:0! Lights:1:0! Coffee:1:1! Bags:0:1',
            'Unlock>Lights! Lights>Coffee! Coffee>Unlock! Unlock>Bags',
            '',
            130,
          ),
          'Three tasks that wait for each other, and one behind them',
        ),
      ),
      page(
        'And with more hands?',
        `Everything that’s at zero *at the same time* can be done at the same time. So the same counters also tell you how much a second pair of hands will help.`,
        flip(
          'Bram alone=Eight tasks, one after the other.',
          'As many hands as you like=Five rounds. It can’t get any shorter, because Unlock, Bags, Sort, Tag and Open have to wait for each other.',
          shape(slots('1=Unlock|2=Lights|3=Bags|4=Coffee|5=Mail|6=Sort|7=Tag|8=Open')),
          shape(slots('1=Unlock|2=Lights Bags|3=Coffee Mail Sort|4=Tag|5=Open')),
        ),
      ),
    ],
    [
      page(
        'The tram map on a card',
        `When you install a program, something like this runs in the background: each package needs others first. Build tools do it with files, and spreadsheets with cells.

Next, a question that sounds easy: do these two belong together? You could take a walk for it each time. But there’s a structure that answers it nearly at once, even while the map is still growing.`,
        cheat(
          'The tram map',
          'A table: is there a line? One look|Notes: who are the neighbors? The usual choice|Three lists: for large maps that stay as they are|A line: the fewest stops|A pile: as deep as possible|A heap: the fewest minutes|Counters: first this, then that',
        ),
      ),
    ],
  ),
}
