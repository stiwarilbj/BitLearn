export const briefs = [
  {
    title: 'Two sailings, one ramp',
    brief:
      'Design boarding for a commuter ferry and a freight crossing sharing a terminal. Boarding starts eight minutes before departure and the harbor link is unreliable.',
    nodes: ['Pass', 'Scanner', 'Admission', 'List', 'Desk'],
    asks: [
      [
        'Which wait do passengers see?',
        'From presenting a pass to a moving latch, under 300 ms at p95.',
      ],
      [
        'Who can admit an offline traveler?',
        'Only the assigned terminal, with a list no older than ten minutes.',
      ],
      ['What happens on an uncertain scan?', 'A staffed desk can resolve twelve exceptions a minute.'],
      ['What must survive a restart?', 'A used pass must stay used after a power cut.'],
    ],
    twists: [
      [
        'Pressing retry admits the same pass twice.',
        'Disable the retry button. A second scanner can still submit the pass.',
        'Record one admission per sailing and pass in durable storage before opening the latch. Return the recorded result on retry and have staff reconcile an uncertain latch movement.',
      ],
      [
        'The backup list is eleven minutes old.',
        'Reset the age on reconnect. The manifest may still be stale.',
        'Use the original snapshot time. Send people to the staffed desk after ten minutes, stop when that lane is full and fetch a fresh manifest before reopening.',
      ],
      [
        'A flood of trucks occupies all scan workers.',
        'Pool all the scanners. A stalled truck can take the last slot.',
        'Reserve a minimum for commuters and limit freight concurrency. Replay a simultaneous departure and inspect each lane’s p95 and exception queue separately.',
      ],
    ],
    refs: [2, 3, 7],
    load: [150, 220],
    labels: ['scan', 'decide', 'verify', 'refer'],
    actions: [
      'Timestamp the physical scan and carry its attempt key.',
      'Atomically mark admission once per sailing and pass.',
      'Read the assigned list only within its freshness window.',
      'Route unreadable passes to the desk with a reason, keeping the lane free.',
    ],
  },
  {
    title: 'Trays at the kiosk',
    brief:
      'Open a frozen-dough kiosk using our bakery software. Wholesale wants a different discount schedule, the ovens are changing and the till must still balance.',
    nodes: ['Kiosk', 'Basket', 'Kitchen', 'Stock', 'Invoice'],
    asks: [
      ['What unit do we reserve?', 'A tray contains twelve pieces and loose orders use pieces.'],
      ['What drives discounts?', 'Retail follows spend, wholesale follows trays purchased.'],
      [
        'Which formats are stable?',
        'The receipt must keep existing prices in cents, even during an oven upgrade.',
      ],
      ['Who owns preparation?', 'The kitchen can change its equipment weekly without a kiosk update.'],
    ],
    twists: [
      [
        'The same price shows up differently on a receipt.',
        'Copy the formula into the receipt template. Two releases can round differently.',
        'Have the pricing module issue an immutable quote with quantities, discounts, rounding and total. Print the accepted version even if a promotion ends before pickup.',
      ],
      [
        'Sales start importing inventory internals to resolve a reservation.',
        'Let sales read stock directly. A new stock schema would then force a kiosk release.',
        'Publish a reservation operation with an explicit shortage result. Have checkout pass quantities to that port and reject imports of private stock records in the build.',
      ],
      [
        'A supplier packs ten pieces instead of twelve.',
        'Change the global tray size to ten. Existing orders still mean twelve.',
        'Capture units per tray in the supplier agreement and freeze that conversion on each quote. Compare the same piece count across both package versions.',
      ],
    ],
    refs: [0, 3, 7],
    load: [120, 80],
    labels: ['order', 'prepare', 'reserve', 'quote'],
    actions: [
      'Accept trays at the edge and preserve channel identity.',
      'Price under the appropriate policy and pass a preparation request.',
      'Reserve pieces against the right pool before confirming.',
      'Issue an invoice from the accepted quote and reconcile discount totals.',
    ],
  },
  {
    title: 'One seat, two box offices',
    brief:
      'Let an agent and a kiosk sell the same last seat. Keep one Thursday release and make it possible to recover from a disconnected printer.',
    nodes: ['Kiosk', 'Use case', 'Seating', 'Tickets', 'Printer'],
    asks: [
      ['Do we need separate deployments?', 'Five developers share one release and on-call rotation.'],
      ['Who can change a seat?', 'Both sales channels must enforce the same capacity check.'],
      ['What do donors receive?', 'A nightly export of consenting patrons and their totals.'],
      ['Can a paid customer reprint?', 'Yes, a replacement uses the original ticket number.'],
    ],
    twists: [
      [
        'A clerk bypasses the seat check.',
        'Hide the button in the kiosk. The clerk uses another entry point.',
        'Route both sales channels through the same booking command. Enforce unique performance and seat ownership at commit and return a conflict for the losing sale.',
      ],
      [
        'The printer disconnects after payment.',
        'Roll back the charge and try again. The customer may already own a ticket.',
        'Commit the paid ticket once, queue a print request with its ID and offer reprints of that same ticket. Admission consumes the ID once, regardless of paper copies.',
      ],
      [
        'A donor export breaks on a schema rename.',
        'Give donors a database view of every column. A renamed field can still escape.',
        'Publish a versioned donor projection with only agreed fields. Run the old export against the next schema in the build, then switch its adapter independently.',
      ],
    ],
    refs: [1, 5, 4],
    load: [180, 140],
    labels: ['request', 'check', 'commit', 'print'],
    actions: [
      'Normalize the seat and show from either channel.',
      'Use one seating operation for both callers inside the process.',
      'Conditionally reserve and record the ticket in one transaction.',
      'Print a committed ticket by ID so a jam needs only a reprint.',
    ],
  },
  {
    title: 'A second supplier by Friday',
    brief:
      'Replace a bike shop’s parts vendor without taking orders twice. Workshops still need phone bookings, online bookings and warranty checks.',
    nodes: ['Desk', 'Booking', 'Repair', 'Adapter', 'Supplier'],
    asks: [
      [
        'Who owns bundle conversion?',
        'The workshop sells individual wheels and the supplier quotes pairs.',
      ],
      ['Can we send shadow orders?', 'Only their read-only quote endpoint is safe to compare.'],
      ['When is a warranty valid?', 'Through the thirtieth day in workshop local time.'],
      [
        'What test environment exists?',
        'A disposable parts store and a supplier sandbox with rate limits.',
      ],
    ],
    twists: [
      [
        'Quotes double during the switch.',
        'Halve every invoice. The other supplier still quotes single wheels.',
        'Require money per wheel at the quote port. Convert the pair price at the supplier boundary, specify odd quantities and compare read-only quotes before sending any orders.',
      ],
      [
        'A warranty test fails at midnight.',
        'Schedule tests at noon. Production will still cross midnight.',
        'Inject the business clock and zone. Check both sides of the warranty cutoff using a fixed instant, including a repair opened in a different zone.',
      ],
      [
        'The fake accepts duplicate serials.',
        'Patch this one fixture. The next fake can drift again.',
        'Run the same serial-number contract against the fake and the sandbox. Submit a repeat and verify the existing repair is returned or the agreed conflict occurs.',
      ],
    ],
    refs: [2, 4, 5],
    load: [90, 350],
    labels: ['book', 'check', 'convert', 'quote'],
    actions: [
      'Translate every channel to the same booking request.',
      'Read a supplied clock once and apply eligibility rules.',
      'Inject a parts port returning prices per wheel.',
      'Compare normalized read-only quotes, then choose a single purchase path.',
    ],
  },
  {
    title: 'Many growers, one search',
    brief:
      'Unify search across independent seed exchanges for the spring fair. Growers refuse to replace their inventory systems or share private batch details.',
    nodes: ['Visitor', 'Search', 'Grower', 'Batches', 'Listing'],
    asks: [
      ['Can listings lag?', 'Updates can take a minute but allocation must be current.'],
      ['What does a packet identify?', 'One listing can represent many separately expiring envelopes.'],
      [
        'Who decides whether stock is usable?',
        'Each grower controls available batches and their expiry.',
      ],
      [
        'Which feature distinguishes the exchange?',
        'Matching plant varieties to local soil wins most renewals.',
      ],
    ],
    twists: [
      [
        'A new distributor sends an unfamiliar availability code.',
        'Map every unknown code to available. That can promise a batch the grower withheld.',
        'Preserve the raw code at import, publish an unknown state and withhold ordering until the distributor maps it. Count and surface unfamiliar codes.',
      ],
      [
        'Catalog fields change without warning.',
        'Require every farm to release together. One late farm would block all imports.',
        'Name an owner for each incoming contract. Validate example feeds before accepting a version and quarantine only incompatible records with a visible freshness date.',
      ],
      [
        'A batch disappears after search.',
        'Treat the search result as an offer. The last packet may already be taken.',
        'Use the grower and batch IDs to request a hold from the authority. Expire stale listings on rejection and offer substitutes without promising a sale.',
      ],
    ],
    refs: [4, 3, 7],
    load: [360, 180],
    labels: ['query', 'reserve', 'check', 'publish'],
    actions: [
      'Search a read-only list of published varieties.',
      'Pass a reservation key to the owning grower.',
      'Check expiry and stock together against the private lot.',
      'Republish changed availability and reconcile withdrawn lots.',
    ],
  },
  {
    title: 'The last climbing place',
    brief:
      'Design a class waiting list that handles simultaneous cancellations, walk-ins and an invitation that can go missing. The oldest eligible climber gets ten minutes.',
    nodes: ['Coach', 'Class', 'Roster', 'Version', 'Invites'],
    asks: [
      ['What must be atomic?', 'Removing a booking and creating a hold consume the same place.'],
      ['Is equipment shared?', 'Harnesses have their own counter and can run out independently.'],
      ['What happens to suspended members?', 'They cannot join and should see only the account reason.'],
      [
        'How do we handle late responses?',
        'An expired offer loses its claim even if the link still works.',
      ],
    ],
    twists: [
      [
        'A clerk adds a seventh climber.',
        'Add a warning in the booking app. A clerk can ignore it.',
        'Make the session responsible for the six-person limit. Check and record membership in one transaction for every entry point, including staff overrides.',
      ],
      [
        'Both instructors read the same harness count.',
        'Refresh both screens faster. Both instructors can still read the same value.',
        'Write against the harness inventory version and decrement only if sufficient stock remains. On a conflict reload and reconsider the whole reservation.',
      ],
      [
        'A refund goes out before a failed save.',
        'Send the refund first so the member sees it quickly. A failed cancellation then leaves a free booking.',
        'Commit the cancellation and refund instruction together. A worker uses a stable refund ID, retries uncertain replies and reconciles the provider’s record.',
      ],
    ],
    refs: [2, 4, 6],
    load: [84, 250],
    labels: ['cancel', 'hold', 'compare', 'notify'],
    actions: [
      'Accept a cancellation against a specific class and climber.',
      'Replace the booking with an expiring offer inside one roster change.',
      'Check the roster version at save and re-evaluate a conflict.',
      'Send from a durable pending invitation with the original deadline.',
    ],
  },
  {
    title: 'A fleet stranded halfway',
    brief:
      'Upgrade parcel lockers across a storm-prone region. A truck may reach a new locker with an old handheld and no chance to update until Monday.',
    nodes: ['Courier', 'Handheld', 'Locker', 'Pickup', 'Receipt'],
    asks: [
      [
        'Can old readers ignore new fields?',
        'Some are strict. We can only upgrade them depot by depot.',
      ],
      ['What is the retry window?', 'Couriers may reconnect and retry within 48 hours.'],
      ['What is new in this release?', 'Door cooldown and shelf height with optional sensor support.'],
      ['What order do drivers need?', 'Uncollected parcels ordered by a stable pickup key.'],
    ],
    twists: [
      [
        'The door controller emits an unfamiliar state.',
        'Interpret an unfamiliar state as closed. Someone may still have the door open.',
        'Decode a distinct unknown state. Block collection, preserve the original signal for diagnosis and require a fresh known state or an operator check before release.',
      ],
      [
        'A duplicate collection arrives after a lost response.',
        'Treat a lost response as a new pickup. A second unlock may reach the wrong person.',
        'Persist a collection ID and its result with the state change. Replays return the recorded outcome. Reconcile uncertain physical actions before issuing another unlock.',
      ],
      [
        'Yesterday’s phone looks for an old field name.',
        'Rename the field everywhere tonight. Offline phones may miss the update.',
        'Add the new field alongside the old one. Verify both against captured client examples, measure old reads and retire the alias only after the compatibility window.',
      ],
    ],
    refs: [2, 5, 6],
    load: [420, 160],
    labels: ['scan', 'collect', 'record', 'return'],
    actions: [
      'Normalize old and new pickup requests with a stable operation key.',
      'Treat unfamiliar controller states as a reason to wait.',
      'Commit collection and the key together with the result.',
      'Replay the stored receipt and preserve fields until old clients retire.',
    ],
  },
  {
    title: 'The exam equipment desk',
    brief:
      'Build a library search and checkout desk for the week before finals. Students need laptops, projectors and immediate confirmation of successful renewals.',
    nodes: ['Student', 'Search', 'Loans', 'Records', 'Index'],
    asks: [
      ['Which answer must be fresh?', 'Your own renewal must be visible immediately.'],
      ['Can the search results lag?', 'Yes, up to thirty seconds if checkout verifies stock.'],
      ['Who owns due dates?', 'The equipment desk commits the official loan record.'],
      ['How do we recover the index?', 'We retain change history and can build a second copy.'],
    ],
    twists: [
      [
        'Two desks disagree on a due date.',
        'Trust the most recent screen. Its clock can be wrong.',
        'Use the loan record as the due-date authority. Return its revision with the checkout, and refresh any lagging desk projection before charging a fee.',
      ],
      [
        'Projector checkout fails after the laptop hold.',
        'Just retry the whole bundle. That can extend a hold indefinitely.',
        'Track each reservation by bundle ID. Release the laptop on a terminal projector failure and retry that release safely until the hold is gone or has expired.',
      ],
      [
        'A rebuild silently drops accented titles.',
        'Swap indexes when the row counts match. Equal counts can hide broken search.',
        'Build a second index from a checkpoint, replay changes and compare a multilingual set of expected results. Keep the previous index available until those checks pass.',
      ],
    ],
    refs: [0, 5, 4],
    load: [900, 110],
    labels: ['browse', 'borrow', 'commit', 'project'],
    actions: [
      'Read availability from a projection and mark the snapshot time.',
      'Send checkout to the authoritative desk with an item key.',
      'Conditionally create the loan and return the new version.',
      'Feed the search index and require that version for the borrower’s next read.',
    ],
  },
  {
    title: 'Bouquets promised by noon',
    brief:
      'Accept a morning rush of scheduled deliveries. Packing, transport and rentals are independent businesses. Finance also wants to replay last month’s orders.',
    nodes: ['Buyer', 'Orders', 'Outbox', 'Relay', 'Workshop'],
    asks: [
      [
        'Can we lose an accepted order?',
        'Every accepted order needs a shipment or a visible exception.',
      ],
      ['Who books the van?', 'Dispatch alone owns the van reservation.'],
      ['What happens on rejection?', 'Release unused stock and refund any captured deposit.'],
      ['Can we replay notifications?', 'Historical reports must never contact a customer.'],
    ],
    twists: [
      [
        'The relay dies between publishing and marking a row.',
        'Mark sent before publishing. A crash then loses the order.',
        'Save the event with the order and retry publishing the same event ID until acknowledged. Consumers must remember applied IDs because a relay crash can cause a repeat.',
      ],
      [
        'The same bouquet reaches the florist twice.',
        'Drop all repeated addresses. A customer may legitimately send two bouquets.',
        'Deduplicate by order and event identity at the florist. Commit the receipt and work item together and test two different orders going to the same address.',
      ],
      [
        'Rentals reject a paid wedding order.',
        'Erase the order. Payment and flower holds would still exist.',
        'Record the failed rental step, release confirmed holds and issue a tracked refund. Show a pending resolution until each compensating action is acknowledged.',
      ],
    ],
    refs: [1, 2, 4],
    load: [600, 260],
    labels: ['submit', 'save', 'publish', 'pack'],
    actions: [
      'Accept a delivery slot with an order key and a deadline.',
      'Write the outgoing obligation with the sale in one transaction.',
      'Retry unsent rows and monitor the oldest pending order.',
      'Deduplicate before packing and record rental and van commitments separately.',
    ],
  },
  {
    title: 'Radio that stays on air',
    brief:
      'Design an extensible radio studio for a three-day festival. Hosts supply effects, listeners expect live audio and the royalty office wants an exact daily record.',
    nodes: ['Studio', 'Mixer', 'Feed', 'Archive', 'Royalties'],
    asks: [
      ['Can we skip an effect?', 'Yes, play clean audio if it misses the deadline.'],
      ['How strict is live timing?', 'Each audio block has a budget of twenty milliseconds.'],
      ['Do shows use the same tools?', 'Each show can choose an independently versioned extension.'],
      ['How often can reports change?', 'Late track corrections are accepted for seven days.'],
    ],
    twists: [
      [
        'An effect loops forever.',
        'Rely on a timeout in the plug-in. A stuck plug-in cannot check its own clock.',
        'Run the effect outside the essential playback path. Bound its buffer and switch to the clean feed if it misses a frame deadline.',
      ],
      [
        'The archive encoder cannot keep up.',
        'Wait for the archive before sending audio. Listeners would hear the backlog.',
        'Give the archive an independent bounded queue and report lag. Preserve the live path and define when to spool, reduce quality or flag an archive gap.',
      ],
      [
        'An old extension loads after a host update.',
        'Load the extension and see what happens. It can take the host down during startup.',
        'Check the declared host interface and run a known audio sample in isolation. Keep the last accepted extension available and reject incompatible ones before activation.',
      ],
    ],
    refs: [3, 1, 2],
    load: [3000, 14],
    labels: ['mix', 'play', 'copy', 'report'],
    actions: [
      'Keep the clean signal available while an effect runs separately.',
      'Select the clean block whenever the processed one misses its deadline.',
      'Copy track facts to a bounded queue outside the live audio path.',
      'Recompute a closed reporting day when a late correction arrives.',
    ],
  },
  {
    title: 'Two cities, one payment rule',
    brief:
      'Open a second food market with local search ranking and shared checkout. Two operations teams can support exactly two independent release pipelines.',
    nodes: ['Shopper', 'Client API', 'Search', 'Basket', 'Payments'],
    asks: [
      ['What changes daily?', 'Ranking rules change independently for each city.'],
      [
        'Which changes require approval?',
        'Payment changes need a weekly review and coordinated rollback.',
      ],
      ['What must the app show?', 'Prices and available quantities, without vendor billing records.'],
      ['How large are wholesale carts?', 'A cart can contain two hundred distinct items.'],
    ],
    twists: [
      [
        'A basket triggers a call per item.',
        'Send one parallel request per item. Large baskets still multiply load.',
        'Collect item IDs into a bounded batch. Return per-item results with a shared pricing version and measure request counts for the largest permitted basket.',
      ],
      [
        'A delivery estimate never returns.',
        'Keep waiting because checkout needs a number. Every open request holds resources.',
        'Give estimates a deadline within the checkout budget. Show an explicitly pending estimate when allowed and require confirmation before accepting a delivery promise.',
      ],
      [
        'All services now ship on one calendar.',
        'Create a joint release calendar. The dependency still dictates every deployment.',
        'Trace changes that regularly cross services. Version truly independent contracts and reunite tightly coupled payment rules under one owner when they always change together.',
      ],
    ],
    refs: [2, 1, 4],
    load: [720, 320],
    labels: ['browse', 'rank', 'choose', 'pay'],
    actions: [
      'Shape the mobile response around a single basket view.',
      'Resolve the ranking policy from a versioned city setting.',
      'Pass chosen item keys in batches and verify current prices.',
      'Authorize a stable checkout key through the separately released payment boundary.',
    ],
  },
  {
    title: 'Printing through a failure',
    brief:
      'Keep graduation ticket printing alive while a yearbook job repeatedly fails. The print shop has one rendering pool and cannot buy capacity before the event.',
    nodes: ['Upload', 'Intake', 'Renderer', 'Spool', 'Printer'],
    asks: [
      ['What work is urgent?', 'Receipts and tickets need an answer within two seconds.'],
      ['What can degrade?', 'Preview resolution can fall. Final paper dimensions must remain exact.'],
      ['Can the producer slow down?', 'Batch uploaders support a retry delay.'],
      [
        'How are retries identified?',
        'Each submission has a job key but devices can lose acknowledgments.',
      ],
    ],
    twists: [
      [
        'A failing printer triggers retries in all three layers.',
        'Add one retry to each layer. These attempts multiply.',
        'Give the spooler one retry budget per print ID. Propagate its deadline, add jitter and stop when the printer is unavailable. Measure device attempts per accepted job.',
      ],
      [
        'Poster jobs occupy every worker.',
        'Buy more workers. The next poster burst can occupy them all.',
        'Reserve workers for small jobs and cap concurrent posters. Test with large files already in flight and measure small-job age and the cost of idle reserved capacity.',
      ],
      [
        'A giant banner consumes the spool disk.',
        'Accept the file and check disk later. Other jobs can lose their remaining space.',
        'Reserve a bounded spool allowance before upload. Enforce it while streaming, release it on abort and report a retryable capacity error before promising a print slot.',
      ],
    ],
    refs: [2, 4, 5],
    load: [300, 850],
    labels: ['submit', 'budget', 'stage', 'send'],
    actions: [
      'Classify urgency and estimate bytes before accepting the file.',
      'Reserve receipt slots and budget the remaining work by deadline.',
      'Bound the spool and persist each accepted job identity.',
      'Use one retry owner with probes and verify ambiguous device acknowledgments.',
    ],
  },
  {
    title: 'Three schools in one concert',
    brief:
      'Design a shared recital schedule without combining private records across music schools. Tutors rotate, jobs run overnight and a school may withdraw before the concert.',
    nodes: ['Tutor', 'School', 'Policy', 'Records', 'Concert'],
    asks: [
      ['Which fields can be shared?', 'Only the title, performer alias and running time.'],
      ['How long are tutors assigned?', 'A grant ends at the close of its workshop.'],
      ['Are identifiers global?', 'Each school assigns its own student numbers.'],
      ['What survives withdrawal?', 'Keep minimal decision records and drop future contributions.'],
    ],
    twists: [
      [
        'Two students have the same number.',
        'Assume student numbers are global. A lookup can return another school’s record.',
        'Bind the authenticated school to the local student ID in lookups, caches and uniqueness constraints. Exercise two schools with the same number in a regression test.',
      ],
      [
        'A queued message runs after withdrawal.',
        'Keep the permissions from enqueue time. The family may have withdrawn consent.',
        'Include the school and purpose in the job and recheck current permission immediately before delivery. Suppress withdrawn items and record the decision without copying private content.',
      ],
      [
        'A bulk report includes unrelated classes.',
        'Check that the caller is a teacher. That says nothing about the requested classes.',
        'Build the export from the teacher’s authorized class set. Apply the same policy to every row and retest the download after a class assignment changes.',
      ],
    ],
    refs: [0, 3, 2],
    load: [240, 130],
    labels: ['request', 'check', 'filter', 'publish'],
    actions: [
      'Resolve school identity from the current verified membership.',
      'Check resource, action and grant expiry on each operation.',
      'Fetch only rows in scope and keep private content out of audit records.',
      'Publish an allowlisted shared projection and refresh it on withdrawal.',
    ],
  },
  {
    title: 'Green checks, angry customers',
    brief:
      'Review a depot booking launch. The dashboard is green but customers report late confirmations. The old provider is available for one more week.',
    nodes: ['Customer', 'Booking', 'Queue', 'Worker', 'Confirm'],
    asks: [
      [
        'What counts as success?',
        'An eligible booking must receive a confirmation within five minutes.',
      ],
      ['Which failures count?', 'Timeouts count even if the dashboard currently drops them.'],
      [
        'Can we simulate an outage?',
        'A test depot accepts synthetic jobs without contacting customers.',
      ],
      ['What release evidence exists?', 'A few provider examples and a dependency baseline.'],
    ],
    twists: [
      [
        'A quiet depot returns null instead of a list.',
        'Make the dashboard ignore every missing value. An outage could masquerade as a quiet day.',
        'Define an empty collection for a successful empty result and a separate failure outcome. Publish both as consumer examples and exercise them in the producer build.',
      ],
      [
        'Workers keep slots after timeouts.',
        'Increase the timeout. Hung jobs will occupy slots longer.',
        'Simulate a stalled dependency and verify that cancellation reaches the worker. Check that active slots return to baseline after both a timeout and a client disconnect.',
      ],
      [
        'The chart creates one line for each repair.',
        'Give the graph more memory. Unique repair labels grow without a bound.',
        'Aggregate by depot and outcome. Put individual repair IDs in sampled traces, then send a large batch and confirm series counts stay bounded.',
      ],
    ],
    refs: [1, 5, 3],
    load: [480, 290],
    labels: ['book', 'enqueue', 'claim', 'send'],
    actions: [
      'Count every eligible request and track its final outcome.',
      'Store an enqueue time and carry the trace reference.',
      'Measure queue age separately from processing duration.',
      'Confirm delivery, count late attempts and release worker slots on every exit.',
    ],
  },
  {
    title: 'The final legacy departure',
    brief:
      'Replace a railway reservation application while honoring tickets sold a year ahead. Sales run around the clock and quarterly exporters still read the old format.',
    nodes: ['Traveler', 'Router', 'Fares', 'Bookings', 'Inspector'],
    asks: [
      ['What can move first?', 'Timetable reads have no external effects.'],
      ['Which writes must serialize?', 'Each train and date has exactly one authoritative seller.'],
      ['What does rollback mean?', 'Previous readers must accept tickets issued since cutover.'],
      [
        'Which consumers are easy to miss?',
        'Pass exporters run quarterly and some inspection devices stay offline.',
      ],
    ],
    twists: [
      [
        'An old request reaches storage after cutover.',
        'Wait a minute after switching the router. A delayed writer may still commit.',
        'Fence writes at storage with an ownership generation. Reject old generations after the handoff and replay rejected commands with their original request IDs.',
      ],
      [
        'The previous binary encounters a new cabin type.',
        'Roll back the binary immediately. It may misread newly sold cabins.',
        'Deploy a tolerant reader before allowing new cabin writes. If that window has closed, stop those sales and roll forward with a compatible reader.',
      ],
      [
        'Backfill revisits a recently edited row.',
        'Let the backfill win. That can restore a canceled itinerary.',
        'Copy the source revision with each row and update only older destination revisions. Repeat a batch after a live edit and compare the final versions.',
      ],
    ],
    refs: [4, 5, 3],
    load: [600, 220],
    labels: ['arrive', 'price', 'write', 'verify'],
    actions: [
      'Intercept timetable reads first and keep a route reversal switch.',
      'Compare fares on snapshots with all side effects disabled.',
      'Switch write authority per train and date using a checked generation.',
      'Inspect old and new ticket formats and run infrequent exports before retirement.',
    ],
  },
  {
    title: 'Corrections under deadline',
    brief:
      'Reorganize a newsroom where election corrections take thirty minutes to cross four teams. Keep editorial sign-off and independent recovery for web, app and archive.',
    nodes: ['Editor', 'Approval', 'Results', 'Dispatch', 'Archive'],
    asks: [
      ['Who approves a correction?', 'The duty editor is accountable for the result.'],
      ['What defines completion?', 'We need separate receipts from all three channels.'],
      ['Where is time lost?', 'Routine setup and technical handoffs dominate the delay.'],
      ['Who can cover specialists?', 'The graphics desk has two weeks to learn the map workflow.'],
    ],
    twists: [
      [
        'A routine correction waits for four teams.',
        'Schedule a daily meeting. Urgent corrections still wait for four handoffs.',
        'Give one team the canonical correction and its publication contract. Channel teams can consume a revision independently and report which version they have applied.',
      ],
      [
        'Specialists must approve every map.',
        'Add another permanent reviewer. Demand will still grow with every map.',
        'Have specialists publish a tested map component and examples. Pair on the first integration and reserve review for exceptions outside the supported interface.',
      ],
      [
        'The archive never acknowledges the corrected total.',
        'Assume a successful send means the archive updated. The archive can fail after delivery.',
        'Track applied revisions per channel. Alert the archive owner when lag crosses the agreed deadline and replay the missing revision without republishing other channels.',
      ],
    ],
    refs: [0, 3, 6],
    load: [72, 420],
    labels: ['correct', 'approve', 'fan out', 'record'],
    actions: [
      'Accept an attributed correction and assign a stable revision.',
      'Keep editorial approval explicit and publish one authoritative fact.',
      'Fan out to web, app and archive with independent delivery owners.',
      'Collect acknowledgments per revision and escalate missing destinations.',
    ],
  },
  {
    title: 'Island routes at dawn',
    brief:
      'Defend a phased launch for an island network. Bicycle spaces are scarce, partner vehicles use different units and a disconnected office must keep selling.',
    nodes: ['Office', 'Allocator', 'Sailing', 'Inventory', 'Audit'],
    asks: [
      ['Can we oversell offline?', 'No. We can tolerate empty seats in a disconnected allocation.'],
      ['How do bicycles count?', 'One passenger place and one rack per bicycle.'],
      ['Who sets vehicle prices?', 'The ferry operator owns price bands in meters.'],
      ['What would stop expansion?', 'Any fare mismatch or a rejection of an existing valid pass.'],
    ],
    twists: [
      [
        'Two offices sell against one pool.',
        'Let both offices sell the last seat offline. Reconciliation cannot create another seat.',
        'Allocate disjoint selling rights before disconnection. Require both passenger and bicycle rights for a combined sale and pause sales at an office when either quota runs out.',
      ],
      [
        'A partner quotes lengths in feet.',
        'Round lengths to a convenient integer. A small error can overbook the deck.',
        'Require an explicit unit at the partner boundary. Convert once to the deck’s canonical unit with a documented conservative rounding rule and test values at the capacity limit.',
      ],
      [
        'A cancellation generates a rebooking wave.',
        'Retry all affected bookings immediately. Each attempt competes with normal departures.',
        'Put rebooking in a bounded queue with stable request IDs. Reserve capacity for current sailings, publish the oldest waiting time and shed duplicate retries before increasing traffic.',
      ],
    ],
    refs: [2, 3, 4],
    load: [300, 310],
    labels: ['reserve', 'allocate', 'record', 'inspect'],
    actions: [
      'Pin the request to a sailing, office and operation key.',
      'Consume passenger and bicycle rights from the office allocation together.',
      'Store the allocation change locally and reconcile only disjoint rights.',
      'Compare pricing, check older tickets and pause route expansion on any mismatch.',
    ],
  },
]
