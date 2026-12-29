import type { Lesson } from '../course.ts'

type Unit = {
  name: string
  project: string
  term: string
  definition: string
  // Units that build on this one, for the concept map
  next: number[]
  lessons: [title: string, brief: string][]
}
export const outline: Unit[] = [
  {
    name: 'Design starts with a promise',
    term: 'quality attribute',
    definition: 'A property such as speed or recoverability, stated so that someone can observe it.',
    next: [1, 10, 13],
    lessons: [
      [
        'A line on the pier',
        'A ferry terminal wants a faster boarding app. A thousand scans per minute sounds impressive until a family waits four seconds at a gate.',
      ],
      [
        'The last slow passenger',
        'An average of 106.5 milliseconds hides a long pause every twentieth scan. Those pauses keep one lane backed up through departure.',
      ],
      [
        'A rule carved in steel',
        'The harbor buys a new scanner. It speaks a different protocol, but the gate must still release only one passenger per pass.',
      ],
      [
        'Boarding without a signal',
        'The network fails halfway through boarding. The crew has a signed morning list, but a cancellation ten minutes ago changed the manifest.',
      ],
      [
        'Price the alternative',
        'A vendor quotes a monthly fee for a busy route. A team proposes building a custom manifest reader and keeping a developer on call.',
      ],
      [
        'The cheapest useful prototype',
        'A proposed camera promises hands-free boarding. Nobody knows whether a wet pass can be read through a plastic wallet on a moving deck.',
      ],
      [
        'A decision with an expiry date',
        'A year later the new lead asks why the crew still carries that local list. The original designer has left.',
      ],
      [
        'Put it together · Departure day',
        'Two ferries now leave together. Management wants one gate app for commuters and trucks, with different deadlines and no double boarding.',
      ],
    ],
    project: 'The ferry gate',
  },
  {
    name: 'What changes together',
    term: 'coupling',
    definition: 'How much one piece of software needs to know about another to work or change.',
    next: [2, 3, 15],
    lessons: [
      [
        'One price in three places',
        'A bakery changes the weekend discount. The counter gets it right, the website keeps the old rate and the emailed receipt disagrees with both.',
      ],
      [
        'Hide the oven settings',
        'A scheduler stores temperatures as integers. Switching ovens forces every client to learn that the new dial measures half degrees.',
      ],
      [
        'Count reasons to edit',
        'The nutrition label and the daily cash report both produce PDFs. One changes when ingredients change, the other when tills close differently.',
      ],
      [
        'A cycle on the order board',
        'Orders ask inventory for available loaves. Inventory imports orders to find how many loaves are reserved. Neither can start without the other.',
      ],
      [
        'A small door to a big kitchen',
        'A self-service kiosk calls seven preparation functions in sequence. A change to proofing now requires a software update at every kiosk in town.',
      ],
      [
        'A dependency with many callers',
        'A tiny currency helper rounds cake prices. A change of rounding direction affects every wholesale invoice and the monthly tax export.',
      ],
      [
        'Two kinds of duplication',
        'Retail and wholesale both happen to waive delivery above fifty dollars. Next month wholesalers switch to a minimum number of trays.',
      ],
      [
        'Put it together · A second storefront',
        'A kiosk partner wants frozen dough by the tray. Existing online orders sell individual loaves and reserve fresh stock at checkout.',
      ],
    ],
    project: 'The neighborhood bakery',
  },
  {
    name: 'Inside one deployable',
    term: 'modular monolith',
    definition:
      'One deployment with internal boundaries that keep features independently understandable and testable.',
    next: [3, 4, 10],
    lessons: [
      [
        'One process with rooms',
        'A small theater rebuilds its box office. Five engineers on the same team handle tickets, programs and donations, with one release every Thursday.',
      ],
      [
        'A request through layers',
        'A clerk changes a seat using a browser. Tomorrow a telephone agent needs the same change through a different interface.',
      ],
      [
        'When a layer earns its keep',
        'Four methods pass a show ID down unchanged. Reading a running time requires opening every layer to find a single lookup.',
      ],
      [
        'Follow a complete feature',
        'Adding gift tickets touches five folders named after technical layers. The same team owns validation, storage and fulfillment for gifts.',
      ],
      [
        'Keep the tables private',
        'The donation module joins a ticket table for patrons. Renaming a ticket column suddenly breaks the fundraising export before opening night.',
      ],
      [
        'A transaction has edges',
        'Charging a theater credit and assigning a seat happen in one database. The printer can run out of paper at any time.',
      ],
      [
        'Police imports at build time',
        'A hurried fix uses a seating repository from the marketing package. The code works, yet now private storage has two callers.',
      ],
      [
        'Put it together · Opening night',
        'A sold-out preview brings a hundred refreshes per seat. The director needs live occupancy while clerks keep selling the last balcony seats.',
      ],
    ],
    project: 'The repertory theater',
  },
  {
    name: 'Ports and adapters',
    term: 'port',
    definition:
      'An operation the application offers or needs, expressed in its own vocabulary and independent of the device that implements it.',
    next: [5, 6, 13],
    lessons: [
      [
        'The workshop speaks first',
        'A mechanic wants a text when a part arrives. The repair desk already knows the phone provider’s numeric response codes.',
      ],
      [
        'Two doors into one repair',
        'A customer books a tune-up online. A mechanic enters walk-ins on a tablet. Both can take the last stand at noon.',
      ],
      [
        'Which way does the arrow point',
        'The quote engine calls a supplier. A developer concludes that the engine must therefore import the supplier’s entire client library.',
      ],
      [
        'The assembly bench',
        'Testing a new discount on spare parts unexpectedly sends a customer an email. The repair object creates a real mailer in its constructor.',
      ],
      [
        'A clock you can wind',
        'A warranty lasts thirty days. The test passes most mornings but fails just after midnight because two calls read different dates.',
      ],
      [
        'An honest substitute',
        'The fake parts store accepts the same serial twice. The production database rejects duplicates after the mechanic has finished a repair.',
      ],
      [
        'Pure decisions, visible effects',
        'A reminder process both picks overdue repairs and sends messages inside one loop. Previewing the list would contact every customer.',
      ],
      [
        'Put it together · A supplier disappears',
        'A repair chain switches parts suppliers on Friday. The replacement lists bundles in euros and sometimes omits an expected shipping date.',
      ],
    ],
    project: 'The bicycle workshop',
  },
  {
    name: 'Drawing domain boundaries',
    term: 'bounded context',
    definition:
      'A boundary inside which a word, model and set of business rules have one agreed meaning.',
    next: [5, 7, 15],
    lessons: [
      [
        'Two meanings of a packet',
        'A seed catalog calls a packet a product with a picture. The warehouse calls it a physical envelope with a batch and expiry date.',
      ],
      [
        'Listen for verbs',
        'A grower says reserve a bed. A dispatcher says reserve a van. The backlog contains one ticket labeled reservation service.',
      ],
      [
        'A wall of past events',
        'Staff describe a lost order differently. One remembers a request, another a confirmed allocation and a third a shipping label.',
      ],
      [
        'Map the upstream owner',
        'The catalog publishes variety names for the whole region. Three warehouses import them independently and discover a renamed variety during the spring rush.',
      ],
      [
        'Quarantine a legacy code',
        'A distributor reports availability using letters left over from a paper ledger. The exchange wants to promise only confirmed stock.',
      ],
      [
        'A tiny shared kernel',
        'Two breeders need the same variety identifier. One wants to share the entire genealogy package to avoid writing a five-line parser.',
      ],
      [
        'Where to spend the winter',
        'Members choose this exchange for matching seeds to soil. The team spends most of December writing its own address formatter.',
      ],
      [
        'Put it together · The spring seed fair',
        'Three exchanges pool listings for a weekend. Customers expect one search, but each grower controls whether a particular batch may ship.',
      ],
    ],
    project: 'The seed exchange',
  },
  {
    name: 'Rules that survive a write',
    term: 'aggregate',
    definition:
      'A small group of objects whose rules a single entry point keeps true across a committed change.',
    next: [6, 7, 8],
    lessons: [
      [
        'Things with identity',
        'Two climbers have the same name and the same membership tier. A renewal applied by name extends the wrong account.',
      ],
      [
        'A duration has no history',
        'A coach books a ninety-minute class at the front counter. A second screen describes the same amount as one hour and thirty minutes.',
      ],
      [
        'One doorway to a class',
        'A climbing class takes six people. Staff can edit the roster directly, bypassing the capacity check on the enrollment screen.',
      ],
      [
        'Shrink the collision area',
        'Every check-in saves the entire gym including every class on the calendar for that week. Independent instructors keep encountering conflicts on different walls.',
      ],
      [
        'The last harness',
        'Two clerks read one remaining harness at version seven. One hands it out while the other is still filling in a form.',
      ],
      [
        'Keep the reason for refusal',
        'A suspended member tries to enter a full class. Support needs to explain which rule blocked enrollment without exposing other attendees.',
      ],
      [
        'Save a complete change',
        'A class cancellation returns passes and frees the wall. A failed save leaves a pass restored while the original booking still exists.',
      ],
      [
        'Put it together · The waiting list moves',
        'A cancellation releases a place just as another customer joins online. The oldest waiting climber expects first refusal for ten minutes.',
      ],
    ],
    project: 'The climbing gym',
  },
  {
    name: 'Contracts across releases',
    term: 'compatibility',
    definition:
      'The ability of two versions to keep working together for the documented operations and data they share.',
    next: [7, 8, 14],
    lessons: [
      [
        'Start with the caller',
        'A parcel kiosk downloads an entire customer account to show whether one locker is ready. The account format changes every month.',
      ],
      [
        'A new optional field',
        'New lockers include a shelf height. Older firmware has no sensor, and a missing measurement must never appear as a shelf at floor level.',
      ],
      [
        'A new kind of failure',
        'The network adds a cooling-down response after a jam. Old clients interpret every unfamiliar status as permission to open the door.',
      ],
      [
        'Put the unit in the name',
        'A provider changes pickup timeouts from seconds to milliseconds. Every response still contains an integer, so all type checks pass.',
      ],
      [
        'A page that moves',
        'A courier loads the second page of waiting parcels just as another courier collects the first item. A parcel vanishes between pages.',
      ],
      [
        'A repeated pickup request',
        'A driver presses collect twice after a slow response. Two identical requests could mean one retry or two different deliveries.',
      ],
      [
        'Retire a public name',
        'A mobile app still reads lockerNumber even though a new dashboard uses compartment. The team cannot upgrade every installed phone tonight.',
      ],
      [
        'Put it together · The locker fleet upgrade',
        'An overnight rollout reaches half the lockers before a storm disconnects the rest. Both generations must accept pickups from yesterday’s app.',
      ],
    ],
    project: 'The parcel locker',
  },
  {
    name: 'Who owns the truth',
    term: 'projection',
    definition:
      'A view calculated from authoritative data and usually arranged for one particular kind of read.',
    next: [8, 11, 14],
    lessons: [
      [
        'One writer for a loan',
        'Catalog and checkout each update their own copy of a book’s due date. A student gets two reminders for different days.',
      ],
      [
        'Queries shaped for a desk',
        'The returns desk asks for titles, borrowers and due dates together. Reconstructing that screen from four services delays every return.',
      ],
      [
        'Show my own renewal',
        'A renewal succeeds but the next screen shows the old date. A background reader has only processed version thirty while the write returned thirty-one.',
      ],
      [
        'Cache the right question',
        'The public catalog and an instructor see different reserve shelves. A shared cache keyed only by title shows both the same result.',
      ],
      [
        'Rebuild a search shelf',
        'A typo in the indexing job drops every title beginning with an accent. Correct source records still exist in the library database.',
      ],
      [
        'A hold that crosses desks',
        'A student wants a laptop and a projector together. The equipment desk may refuse after the media desk has already accepted.',
      ],
      [
        'Find drift before patrons do',
        'A missed return event leaves six books flagged as borrowed even though they are sitting on the shelf. The feed looks healthy now.',
      ],
      [
        'Put it together · The exam week rush',
        'A library opens overnight equipment loans. Students refresh search constantly, but two students must never leave with the same laptop.',
      ],
    ],
    project: 'The campus library',
  },
  {
    name: 'Events and long work',
    term: 'outbox',
    definition:
      'Records of messages saved with a business change so a separate sender can deliver them after commit.',
    next: [9, 11, 13],
    lessons: [
      [
        'A fact or a request',
        'A bouquet service emits SendFlowers and three listeners each create a dispatch. Everyone believed they were responsible for the same instruction.',
      ],
      [
        'Close the silent gap',
        'An order commits successfully. The process dies before announcing the sale to the packing floor, which never sees the new order.',
      ],
      [
        'One bouquet per event',
        'The relay restarts and sends the same order twice. Two florists begin assembling identical arrangements with the same delivery address.',
      ],
      [
        'A late cancellation',
        'A van reports delivery before a delayed packing message arrives. Replacing status on every arrival moves a finished order back to packing.',
      ],
      [
        'A conductor for the wedding',
        'A wedding booking needs flowers, rental vases and transport. One supplier can reject the date several hours after the others confirm.',
      ],
      [
        'Replay without redelivery',
        'Finance requests last month’s totals in a new format. Replaying all order events through live handlers would contact past customers again.',
      ],
      [
        'Park one broken message',
        'A malformed bouquet record blocks hundreds of healthy orders in a partition. Retrying it immediately consumes the entire worker pool.',
      ],
      [
        'Put it together · Mother’s Day delivery',
        'The shop accepts a day of orders in twenty minutes. A relay falls behind, a van cancels and a payment notice arrives twice.',
      ],
    ],
    project: 'The neighborhood florist',
  },
  {
    name: 'Choosing an architectural style',
    term: 'architectural style',
    definition:
      'A set of constraints on what kinds of parts a design uses and how those parts can connect.',
    next: [10, 11],
    lessons: [
      [
        'A pipeline for recordings',
        'Volunteers trim recordings, normalize volume and encode clips for broadcast. Every producer currently performs those steps in a different order.',
      ],
      [
        'Find the slow filter',
        'Ten recording booths send clips to one encoder. Adding a second trimming worker makes the waiting pile grow even faster.',
      ],
      [
        'A plug-in for every show',
        'A jazz host requests a vinyl effect while the news team wants silence removal. The core editor has started importing every show’s custom code.',
      ],
      [
        'Who runs untrusted effects',
        'An experimental audio effect enters an endless loop during a live program. The entire studio console stops responding to the operator.',
      ],
      [
        'A shared blackboard',
        'Several recognition tools suggest artists, song titles and language for an unlabeled tape. Some tools can run only after others add evidence.',
      ],
      [
        'Client or server rendering',
        'A public station guide must load on old tablets. Studio operators also need an editor that stays responsive between updates.',
      ],
      [
        'A stream or a batch',
        'A station publishes a daily royalty report and a now-playing bar. Both read the same track log but have very different deadlines.',
      ],
      [
        'Put it together · The live festival',
        'For a weekend festival the station mixes live commentary, listener effects and an overnight archive. An effect crash must never cut the main feed.',
      ],
    ],
    project: 'The community radio station',
  },
  {
    name: 'Where a process ends',
    term: 'deployment unit',
    definition: 'The smallest package a team can install, replace or roll back on its own.',
    next: [11, 14, 15],
    lessons: [
      [
        'A split with a reason',
        'A wholesale market uses one large application. The search team needs daily ranking releases while payments can change only on approved dates.',
      ],
      [
        'A local call grows teeth',
        'A delivery estimator used to return a number immediately. After extraction it can time out even when the calculation has already completed.',
      ],
      [
        'A call for every apple',
        'The shopping cart fetches a separate description for each apple variety. A basket of twenty items creates twenty remote round trips.',
      ],
      [
        'A front door for each client',
        'A vendor console needs inventory history and invoices. The shopper app downloads both just to display the latest available quantity.',
      ],
      [
        'Separate boxes tied together',
        'Six services share one table, one release script and one integration environment. A tax change forces every team to stop shipping.',
      ],
      [
        'A background job with a name',
        'A market manager requests a yearly invoice export. The browser times out after thirty seconds and another click creates a second job.',
      ],
      [
        'A sidecar with a bill',
        'Every inventory instance needs the same traffic logger. A sidecar makes upgrades independent of application code but runs beside every replica.',
      ],
      [
        'Put it together · The market doubles',
        'A second city joins the market. It needs local search ranking and shared payments. The operations team can support only two release pipelines.',
      ],
    ],
    project: 'The city food market',
  },
  {
    name: 'Design for a bad afternoon',
    term: 'bulkhead',
    definition:
      'A limit that reserves capacity for one workload so trouble in another cannot occupy every slot.',
    next: [12, 13],
    lessons: [
      [
        'Measure the critical path',
        'A print order loads artwork and customer details independently before quoting. The trace shows two equal spans and a small final calculation.',
      ],
      [
        'A deadline travels downstream',
        'The web desk promises an answer in half a second. Each of three internal services independently waits half a second for its dependency.',
      ],
      [
        'Retries have a multiplier',
        'A printer disconnects. The client retries three times, the spooler retries and the device driver also retries each individual request.',
      ],
      [
        'Stop calling a broken printer',
        'An unavailable color printer takes ten seconds to fail each request. New jobs keep waiting even after dozens of identical failures.',
      ],
      [
        'Reserve the receipt lane',
        'A student sends a thousand posters to the cooperative. The shared rendering pool fills up and cash registers cannot print receipts.',
      ],
      [
        'Push back at the entrance',
        'The upload form accepts files faster than the workshop can rasterize them. Disk use keeps growing even after new printers arrive.',
      ],
      [
        'A cheaper preview',
        'An intricate poster takes seconds to render at print resolution. Most visitors need only a rough layout before choosing paper.',
      ],
      [
        'Put it together · Graduation morning',
        'A yearbook upload fails repeatedly just as graduation tickets go on sale. One operator must keep essential printing alive and recover the backlog.',
      ],
    ],
    project: 'The print cooperative',
  },
  {
    name: 'Trust and tenancy',
    term: 'tenant',
    definition:
      'A customer organization whose records, access rules and resource limits must stay distinct from those of other customers.',
    next: [13, 14],
    lessons: [
      [
        'Which school owns this note',
        'Two schools both have a student numbered seventeen. A teacher opens a practice note and sees the other school’s homework instead.',
      ],
      [
        'Roles have a horizon',
        'A visiting tutor may edit a lesson during a workshop. A permanent teacher role would also authorize changes to future classes.',
      ],
      [
        'Authorization belongs near the data',
        'A student cannot see the grades button. A new report builder offers a second path to the same underlying records.',
      ],
      [
        'A queue forgets the school',
        'An instructor schedules weekly reminders. The web request ends before a worker starts, taking the original school context with it.',
      ],
      [
        'One school fills the room',
        'A large school uploads recital videos during a smaller school’s live assessment. The shared converter leaves no capacity for the assessment.',
      ],
      [
        'Record a decision safely',
        'A parent asks who changed a lesson time. Current logs contain entire messages and student details yet never identify the approving actor.',
      ],
      [
        'A school leaves',
        'A school ends its subscription. Its records appear in the main store, search, queued reminders and exported reports with different lifetimes.',
      ],
      [
        'Put it together · A shared recital',
        'Three schools stage a single concert. Directors need a shared running order, while attendance, tuition and private feedback stay within each school.',
      ],
    ],
    project: 'The music school',
  },
  {
    name: 'Make the design observable',
    term: 'fitness function',
    definition:
      'A repeatable check that tells a team whether a design still meets a particular architectural goal.',
    next: [14, 16],
    lessons: [
      [
        'A rule that runs every day',
        'A depot forbids the dispatch screen from writing directly to the parts database. Nobody notices when a quick repair adds that dependency.',
      ],
      [
        'Check the boundary twice',
        'A replacement scheduling service accepts the documented fields. The dispatcher still fails because it expects an empty list on a quiet day.',
      ],
      [
        'A trace across a queue',
        'The depot accepts a bike repair in milliseconds, yet customers wait an hour for confirmation. The worker runs on a different schedule.',
      ],
      [
        'A chart with too many lines',
        'A team puts the ticket ID into a dashboard label. A busy depot now creates a new time series for every single repair.',
      ],
      [
        'A useful error budget',
        'A service promises successful bookings for 99.5 percent of eligible attempts. During a promotion the team must decide whether to ship risky changes.',
      ],
      [
        'Rehearse a partial outage',
        'A maintenance window makes inventory slow without taking it fully offline. The normal test environment always responds instantly with successful replies.',
      ],
      [
        'Put it together · A review backed by evidence',
        'The depot has a new booking flow ready. Logs look clean but nobody has compared the old and new rules on cancellations.',
      ],
    ],
    project: 'The repair depot',
  },
  {
    name: 'Replace a living system',
    term: 'migration seam',
    definition:
      'A place where traffic or behavior can be redirected while the rest of the application keeps working.',
    next: [15, 16],
    lessons: [
      [
        'Draw a line around the old station',
        'A rail operator wants to replace a decades-old reservation system. Tickets sold today must still be honored next summer on every train.',
      ],
      [
        'A branch without a long merge',
        'Two teams need months to replace fare calculation. A long-lived source branch would drift away from weekly timetable and discount updates.',
      ],
      [
        'Watch without selling twice',
        'A new seat allocator needs realistic demand. Sending live requests to both systems would reserve two seats for a single traveler.',
      ],
      [
        'Fill history in small bites',
        'A new ticket column needs values for years of past sales. One huge update would block transactions during the evening departure rush.',
      ],
      [
        'One authority during cutover',
        'Both booking engines now run on the same route. A team proposes accepting writes in either system until the holiday rush has passed.',
      ],
      [
        'Rollback meets new data',
        'A new sleeper ticket includes a cabin category the previous software cannot interpret. A rollback drill restores the binary but breaks ticket inspection.',
      ],
      [
        'Put it together · The last night train',
        'The replacement has handled weekly bookings for a month. A quarterly overnight pass exporter still contacts the old reservation service silently.',
      ],
    ],
    project: 'The overnight train',
  },
  {
    name: 'Architecture across teams',
    term: 'team topology',
    definition: 'How ownership and communication between teams shape the design they can maintain.',
    next: [16],
    lessons: [
      [
        'Read the communication diagram',
        'A simple correction to a breaking headline crosses editorial, web, data and release teams. The code change itself takes less than five minutes.',
      ],
      [
        'A team owns a reader journey',
        'Subscribers report a broken renewal link. Every component team is meeting its local targets, but nobody owns the failed journey.',
      ],
      [
        'A platform with customers',
        'The newspaper infrastructure team wants every desk to use a new publishing platform. Editors still file tickets for every routine setup.',
      ],
      [
        'Choose a temporary collaboration',
        'The graphics desk needs help rendering election maps. A specialist team could approve every map forever or teach the desk for two weeks.',
      ],
      [
        'A lightweight proposal',
        'The archive team wants a new search service. Five reviewers disagree in chat because each assumes a different freshness target.',
      ],
      [
        'Make technical debt measurable',
        'The newsroom wants a month for cleanup. Management sees no concrete reason to delay a new feature before the election.',
      ],
      [
        'Put it together · Election night ownership',
        'A correction to live results must reach the website, app and archive within minutes. Three desks each assume another desk controls publication.',
      ],
    ],
    project: 'The local newspaper',
  },
  {
    name: 'Defend the whole design',
    term: 'architecture review',
    definition:
      'A structured examination of how a design responds to specific changes, failures and competing stakeholder needs.',
    next: [],
    lessons: [
      [
        'The brief changes at the dock',
        'An island network adds bicycle reservations and walk-up fares. The sales team asks for one unified inventory number for every vessel.',
      ],
      [
        'Show three views of a crossing',
        'A whiteboard has a single box labeled reservations. Operators ask what restarts, engineers ask what imports it and staff ask what happens on cancellation.',
      ],
      [
        'An offline sales allowance',
        'An island ticket office loses connectivity every afternoon. Passengers still need tickets while online buyers continue booking the same sailing.',
      ],
      [
        'A new operator joins',
        'A private operator joins with a different vehicle classification system. Its invoice uses lengths in feet while existing ferries price by meter.',
      ],
      [
        'The second-order failure',
        'A canceled afternoon ferry pushes customers into the same rebooking flow. Automated notifications generate another traffic surge when everyone opens the link.',
      ],
      [
        'Choose what to prove',
        'The review panel has time for one rehearsal before launch. Engineers propose a happy-path demo and operators propose losing an island connection.',
      ],
      [
        'Put it together · A launch with a way back',
        'The ferry network can open one route tomorrow. The panel wants evidence that new fares are right and existing tickets will still scan.',
      ],
    ],
    project: 'The island ferry network',
  },
]
export const softwareUnits = outline.map((u) => u.name)
export const softwareLinks = outline.map((u) => u.next)
let nextId = 2125
export type SoftwareLesson = Lesson & { software: true; step: number; last: boolean }
export const softwareLessons: SoftwareLesson[] = outline.flatMap((u, unit) =>
  u.lessons.map(([title, brief], step) => ({
    id: nextId++,
    unit,
    step,
    last: step === u.lessons.length - 1,
    software: true as const,
    title,
    prompt: brief,
    why: brief,
    display: '',
    minutes: step === u.lessons.length - 1 ? 10 : 8,
    task: undefined,
  })),
)
