// Small deterministic environments. Each result follows from the selected inputs.
// A digit addresses one option per control. The same choices work with a keyboard.
export type Control = [string, string[]]
export type Tile = [label: string, detail: string, state?: number]
export type Result = { tiles: Tile[]; values: Record<string, number>; note: string }
export type Engine = { name: string; about: string; controls: Control[]; run: (x: number[]) => Result }
const knob = (label: string, values: string): Control => [label, values.split('|')]
const bit = (label: string): Control => knob(label, 'Off|On')
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
export const engines: Engine[] = [
  {
    name: 'Dispatch loop',
    about:
      'Resolve a parcel inquiry. A lookup costs one credit. A live scan or a question costs two. A receipt requires both an order match and a current scan.',
    controls: [
      knob('Next move', 'Repeat lookup|Read live scan|Ask then scan'),
      knob('Call limit', '1|2|3|4|5|6'),
      knob('Stop rule', 'First result|Verified|Use budget'),
      bit('Order ID supplied'),
    ],
    run: ([policy, cap, stop, known]) => {
      let order = !!known,
        verified = false,
        credits = 0,
        repeats = 0
      const tiles: Tile[] = []
      for (let n = 0; n <= cap; n++) {
        const ask = !order && policy === 2,
          scan = order && policy > 0
        const action = ask ? 'Ask user' : scan ? 'Live scan' : 'Lookup'
        const value = ask ? 'Order 42' : scan ? 'Delivered' : order ? 'Old status' : 'ID missing'
        credits += ask || scan ? 2 : 1
        const repeat = tiles.some((t) => t[0] === action)
        if (repeat) repeats++
        if (ask) order = true
        if (scan) verified = true
        tiles.push([action, value, repeat ? 3 : scan ? 2 : 0])
        if (!stop || (stop === 1 && verified)) break
      }
      return {
        tiles,
        values: {
          known,
          limit: cap + 1,
          rule: stop,
          calls: tiles.length,
          credits,
          repeats,
          verified: +verified,
          identified: +order,
        },
        note: verified
          ? repeats
            ? 'Delivery is known. Another scan repeats the same work.'
            : 'A current scan confirms the parcel status.'
          : order
            ? 'The order is known. A cached lookup alone cannot establish delivery.'
            : 'The tool needs an order ID. Repeating the same call cannot supply it.',
      }
    },
  },
  {
    name: 'Tool contract',
    about:
      'Find a room between 9 and 12. Room B is occupied from 10 to 11. A hold needs a fresh check. Booking also needs permission for that exact request.',
    controls: [
      knob('Operation', 'Find|Hold|Book'),
      knob('Start', '09:00|10:00|11:00|12:00'),
      knob('Length', '15 min|30 min|45 min|60 min'),
      knob('Evidence', 'None|Old result|Fresh result|Fresh + consent'),
    ],
    run: ([op, start, size, e]) => {
      const mins = 15 * (size + 1),
        hour = 9 + start,
        end = hour * 60 + mins
      const valid = end <= 720,
        free = valid && hour !== 10,
        fresh = e >= 2,
        allowed = !op || (fresh && (op === 1 || e === 3))
      const sent = valid && allowed,
        ok = sent && free
      const result = !valid
        ? 'Outside hours'
        : !allowed
          ? 'Missing evidence'
          : !free
            ? 'Occupied'
            : ['Available', 'Held', 'Booked'][op]
      return {
        tiles: [
          ['Request', ['Find', 'Hold', 'Book'][op], 1],
          ['Window', hour + ':00 + ' + mins + 'm', valid ? 2 : 3],
          ['Gate', !valid ? 'Invalid' : allowed ? 'Passed' : 'Blocked', sent ? 2 : 3],
          ['Calendar', result, ok ? 2 : 3],
        ],
        values: {
          start: hour,
          minutes: mins,
          valid: +valid,
          checked: +sent,
          available: +(free && sent),
          hold: +(op === 1 && ok),
          booked: +(op === 2 && ok),
          evidence: e,
          operation: op,
        },
        note: !valid
          ? 'The end must be no later than noon. Nothing was sent.'
          : !allowed
            ? 'Check the current room state and the authority required for this operation.'
            : !free
              ? 'The service received a valid call but the slot was taken.'
              : op === 0
                ? 'A read returned a candidate. No reservation exists.'
                : 'The service confirmed the requested change.',
      }
    },
  },
  {
    name: 'Travel planner',
    about:
      'Flights take 4 minutes, hotels 3 and a policy check 2. A vendor delay adds 3 to flights. Each uses one slot. A final comparison takes 1 minute after all three finish. A cached policy takes no time but may be stale.',
    controls: [
      knob('Worker slots', '1|2|3'),
      knob('First task', 'Flights|Hotels|Policy'),
      knob('Policy source', 'Live|Fresh cache|Stale cache'),
      bit('Vendor delay'),
    ],
    run: ([extra, first, cache, slow]) => {
      const len = [4 + slow * 3, 3, cache ? 0 : 2],
        slots = Array(extra + 1).fill(0)
      const tiles: Tile[] = []
      for (const job of first === 2 ? [2, 1, 0] : [first, 1 - first, 2]) {
        const worker = slots.indexOf(Math.min(...slots)),
          begin = slots[worker]
        slots[worker] += len[job]
        tiles.push([
          ['Flights', 'Hotels', 'Policy'][job],
          len[job] ? begin + '–' + slots[worker] + ' min' : cache === 1 ? 'Fresh copy' : 'Old copy',
          len[job] ? worker : cache === 2 ? 3 : 2,
        ])
      }
      const end = Math.max(...slots)
      tiles.push(['Compare', end + '–' + (end + 1) + ' min', cache === 2 ? 3 : 2])
      return {
        tiles,
        values: {
          minutes: end + 1,
          work: sum(len) + 1,
          slots: extra + 1,
          fresh: +(cache !== 2),
          delay: slow,
          start: first,
          cache,
        },
        note:
          cache === 2
            ? 'This plan finishes with an outdated policy. Short elapsed time cannot repair that.'
            : `The longest worker lane ends at minute ${end}. The comparison waits for it. Work includes all occupied minutes.`,
      }
    },
  },
  {
    name: 'Context packer',
    about:
      'Pack the current fare and its cancellation rule. The request always costs 20 tokens. You have 100 tokens including the answer. Remove private notes and superseded fares.',
    controls: [
      bit('Fare · 30'),
      bit('Rule · 25'),
      bit('Old fare · 20'),
      bit('Private note · 15'),
      knob('Answer reserve', '10|20|30|40'),
    ],
    run: ([fare, rule, old, privateData, size]) => {
      const reserve = (size + 1) * 10,
        used = 20 + 30 * fare + 25 * rule + 20 * old + 15 * privateData + reserve
      const labels = ['Request', 'Fare', 'Rule', 'Old fare', 'Private', 'Answer']
      const pieces = [20, fare * 30, rule * 25, old * 20, privateData * 15, reserve]
      return {
        tiles: pieces.map((n, i): Tile => [
          labels[i],
          n ? n + ' tokens' : 'Out',
          !n ? 5 : i === 3 || i === 4 ? 3 : i === 5 ? 0 : 2,
        ]),
        values: {
          tokens: used,
          spare: 100 - used,
          facts: fare + rule,
          old,
          private: privateData,
          reserve,
          fare,
          rule,
        },
        note: privateData
          ? 'This note belongs to another account. Filter before ranking.'
          : old
            ? 'The obsolete fare can contradict the current quote.'
            : used > 100
              ? 'The response has no room to finish. Reduce the payload.'
              : `${100 - used} tokens remain. ${fare + rule} of 2 required facts are available.`,
      }
    },
  },
  {
    name: 'Approval desk',
    about:
      'A draft is free to prepare. Sending a reimbursement requires payment scope, a matching approval for the current amount and recipient, and a hard ceiling of $75.',
    controls: [
      knob('Request', 'Draft|Send'),
      knob('Amount', '$25|$50|$75|$100'),
      knob('Recipient', 'Mina|Lee'),
      knob('Approval', 'None|Mina $50|Mina $75|Lee $25'),
      bit('Payment scope'),
    ],
    run: ([send, a, who, proof, scope]) => {
      const amount = (a + 1) * 25,
        recipient = who ? 'Lee' : 'Mina'
      const match =
        proof !== 0 &&
        proof ===
          [
            ['', 1, 2, ''],
            [3, '', '', ''],
          ][who][a]
      const paid = !!send && !!scope && amount <= 75 && match
      const reason = !send
        ? 'Draft only'
        : !scope
          ? 'No scope'
          : amount > 75
            ? 'Over ceiling'
            : !match
              ? 'No matching approval'
              : 'Receipt issued'
      return {
        tiles: [
          ['Intent', recipient + ' · $' + amount, 1],
          ['Authority', scope ? 'Can pay' : 'Draft only', scope ? 2 : 0],
          ['Approval', match ? 'Matches' : 'Unbound', match ? 2 : 3],
          ['Ledger', paid ? 'Paid $' + amount : 'No transfer', paid ? 2 : 0],
        ],
        values: {
          amount,
          paid: paid ? amount : 0,
          match: +match,
          scope,
          send,
          recipient: who,
          blocked: +(send && !paid),
          proof,
        },
        note:
          reason +
          '. ' +
          (paid
            ? 'The ledger records a single payment for the approved tuple.'
            : 'A proposal can exist without changing the balance.'),
      }
    },
  },
  {
    name: 'Retry timeline',
    about:
      'One order costs $20. A timeout can happen before or after a charge. Every attempt takes one second. A stable key lets the service return an existing receipt on retry.',
    controls: [
      knob('Failure', 'Before write|After write|Clean reply'),
      knob('Attempts', '1|2|3|4'),
      bit('Stable key'),
      knob('Backoff', 'None|1 second|Doubling'),
      knob('Lost replies', '1|2|3'),
    ],
    run: ([fail, limit, key, wait, loss]) => {
      let charges = 0,
        t = 0,
        receipt = false
      const tiles: Tile[] = []
      for (let i = 0; i <= limit; i++) {
        if (i && wait) t += wait === 1 ? 1 : 2 ** (i - 1)
        t++
        const lost = fail !== 2 && i <= loss
        const writes = !(fail === 0 && lost)
        const replay = writes && key && charges > 0
        if (writes && !replay) charges++
        tiles.push([
          'At ' + t + ' s',
          replay ? 'Reuse ID' : writes ? 'Charge' : 'No write',
          replay ? 2 : writes && charges > 1 ? 3 : 1,
        ])
        if (!lost) {
          receipt = true
          break
        }
      }
      tiles.push(['Client', receipt ? 'Receipt' : 'Unknown', receipt ? 2 : 3])
      return {
        tiles,
        values: {
          limit: limit + 1,
          charges,
          cost: charges * 20,
          seconds: t,
          attempts: tiles.length - 1,
          receipt: +receipt,
          failure: fail,
          key,
          wait,
          loss: loss + 1,
        },
        note: !receipt
          ? 'The caller still lacks confirmation. Inspect the actual ledger above.'
          : charges > 1
            ? 'A successful response hid duplicate charges.'
            : 'The client has a receipt and the ledger has one order.',
      }
    },
  },
  {
    name: 'Evidence council',
    about:
      'Three reviewers cost one credit each. Ada and Ben both initially read file A. Cora reads C. File B costs one extra credit. A veto requires two yes votes and no dissent.',
    controls: [
      bit('Ada · A'),
      bit('Ben'),
      bit('Cora · C'),
      bit('Give Ben source B'),
      knob('Decision', 'Majority|Two sources|Veto'),
    ],
    run: ([ada, ben, cora, independent, rule]) => {
      const votes = ada + ben + cora,
        yes = ada + ben,
        unique = ada + ben - (ada && ben && !independent ? 1 : 0)
      const publish = rule === 0 ? yes > votes / 2 : rule === 1 ? unique >= 2 : yes >= 2 && !cora
      return {
        tiles: [
          ['Ada', ada ? 'A · yes' : 'Idle', ada ? 2 : 5],
          ['Ben', ben ? (independent ? 'B · yes' : 'A · yes') : 'Idle', ben ? 2 : 5],
          ['Cora', cora ? 'C · no' : 'Idle', cora ? 3 : 5],
          ['Decision', publish ? 'Publish' : 'Review', publish ? 1 : 0],
        ],
        values: {
          votes,
          yes,
          sources: unique,
          cost: votes + ben * independent,
          publish: +publish,
          dissent: cora,
          rule,
        },
        note:
          yes > unique
            ? 'Two votes repeat the same underlying evidence. Count the sources.'
            : cora
              ? 'Cora disputes the claim. See how the aggregation rule treats disagreement.'
              : 'The votes shown here are illustrative. Agreement alone cannot establish truth.',
      }
    },
  },
  {
    name: 'Release evaluator',
    about:
      'Ten support cases have human labels. Second review defers scores below 80. A higher score suggests a case can close automatically. Tickets below the threshold go to review. The gate flags case 7.',
    controls: [
      knob('Threshold', '20|30|40|50|60|70|80|90'),
      bit('Policy gate'),
      knob('Test set', 'Routine|Shifted'),
      bit('Second review'),
    ],
    run: ([tick, gate, shift, review]) => {
      const threshold = 20 + 10 * tick
      const scores = shift
        ? [94, 82, 73, 61, 48, 36, 91, 76, 55, 25]
        : [94, 88, 81, 74, 63, 54, 83, 62, 38, 22]
      let good = 0,
        bad = 0
      const tiles: Tile[] = scores.map((score, i) => {
        const eligible = i < 6
        const close = score >= threshold && !(gate && i === 6) && !(review && score < 80)
        if (close) {
          if (eligible) good++
          else bad++
        }
        return [
          'Case ' + (i + 1),
          score + ' · ' + (close ? 'close' : 'review'),
          close ? (eligible ? 2 : 3) : eligible ? 0 : 1,
        ]
      })
      const closed = good + bad
      return {
        tiles,
        values: {
          correct: good,
          wrong: bad,
          review: 10 - closed,
          recall: Math.round((100 * good) / 6),
          precision: closed ? Math.round((100 * good) / closed) : 0,
          shift,
          gate,
          second: review,
          threshold,
        },
        note:
          'Cases 1–6 are eligible. Cases 7–10 need a person. ' +
          (closed
            ? 'Precision counts correct closures among all closures. Recall uses all six eligible cases.'
            : 'With no closures, precision is undefined and displayed as zero.'),
      }
    },
  },
]
