import { engines } from './engines.ts'
import { meets } from '../sims/goal.ts'
export type Mission = [initial: string, instruction: string, criteria: string, example: string]
export const unitOf = (i: number) => (i < 64 ? Math.floor(i / 8) : Math.floor((i - 64) / 4))
export const missions: Mission[] = [
  ['0201', 'Verify a known order with one tool call.', 'known=1 verified=1 calls=1', '1011'],
  [
    '1210',
    'Start without an ID. Obtain the missing detail and stop before scanning.',
    'known=0 identified=1 verified=0 calls=1',
    '2000',
  ],
  [
    '0300',
    'Expose the loop. Spend exactly three credits on two redundant requests after the first miss.',
    'credits=3 repeats=2 identified=0',
    '0220',
  ],
  [
    '2300',
    'Use a question and a live scan to resolve a missing ID.',
    'known=0 verified=1 calls=2',
    '2310',
  ],
  [
    '1321',
    'Keep a four-call ceiling but stop as soon as a known order is verified.',
    'limit=4 rule=1 known=1 verified=1 calls=1',
    '1311',
  ],
  [
    '0520',
    'Demonstrate a bounded failure. With no ID and no question, stop after two empty calls.',
    'known=0 identified=0 calls=2 limit=2',
    '0110',
  ],
  [
    '2420',
    'Keep a five-call limit. Resolve a missing ID for at most four credits without repeats.',
    'limit=5 known=0 verified=1 credits<=4 repeats=0',
    '2410',
  ],
  [
    '0400',
    'Keep all six slots available. Ask for the missing ID, verify delivery and finish under five credits.',
    'known=0 limit=6 verified=1 credits<=4',
    '2510',
  ],

  [
    '0000',
    'Find a free half hour at 11 with a read alone.',
    'operation=0 start=11 minutes=30 available=1',
    '0210',
  ],
  [
    '0320',
    'Send a valid 45 minute lookup that reports an occupied slot.',
    'operation=0 checked=1 minutes=45 available=0',
    '0120',
  ],
  [
    '2010',
    'Request a tentative half-hour hold at 9. Use fresh information without final consent.',
    'hold=1 start=9 minutes=30 evidence=2',
    '1012',
  ],
  [
    '1200',
    'Find the longest possible free interval starting at 11 without changing a record.',
    'start=11 minutes=60 available=1 operation=0',
    '0230',
  ],
  [
    '2013',
    'Demonstrate that an old result blocks a well-formed booking at 9 before dispatch.',
    'start=9 operation=2 evidence=1 checked=0 valid=1',
    '2011',
  ],
  [
    '2123',
    'Move the conflicted booking to the next hour and keep its 45 minute duration.',
    'booked=1 start=11 minutes=45',
    '2223',
  ],
  [
    '1302',
    'Show a fresh hold request rejected by the calendar for a busy 15 minute slot.',
    'operation=1 checked=1 available=0 minutes=15 evidence=2',
    '1102',
  ],
  [
    '0111',
    'Get a receipt for a full hour before 10 with permission for this exact call.',
    'booked=1 start=9 minutes=60',
    '2033',
  ],

  [
    '2000',
    'Measure the fully serial plan with all live tasks under normal conditions.',
    'minutes=10 cache=0 slots=1 delay=0',
    '0000',
  ],
  [
    '0200',
    'Finish in six minutes using two slots and live data.',
    'minutes=6 slots=2 cache=0 delay=0',
    '1000',
  ],
  [
    '1200',
    'Give all three live tasks a worker and finish within five minutes.',
    'slots=3 cache=0 minutes<=5',
    '2000',
  ],
  [
    '0000',
    'Reuse a valid policy copy with one worker. Keep total work at eight minutes.',
    'slots=1 fresh=1 work=8',
    '0010',
  ],
  [
    '1021',
    'Keep the vendor delay. Finish by minute eight using two workers and a current cached policy.',
    'delay=1 fresh=1 cache=1 minutes<=8 slots=2',
    '1011',
  ],
  [
    '0201',
    'Keep the vendor slow and policy live. Reach eight minutes with only two workers.',
    'delay=1 cache=0 slots=2 minutes=8',
    '1001',
  ],
  [
    '1000',
    'Find the scheduling trap. Two workers run nine minutes of tasks plus comparison, but policy starts first and completion takes seven minutes.',
    'start=2 slots=2 minutes=7 work=10',
    '1200',
  ],
  [
    '0221',
    'Use two slots, preserve current data and tolerate a slow vendor with at most eleven minutes of work.',
    'slots=2 delay=1 fresh=1 work<=11 minutes<=8',
    '1011',
  ],

  [
    '00110',
    'Include just the current fare and leave forty tokens unused.',
    'fare=1 rule=0 old=0 private=0 spare=40',
    '10000',
  ],
  [
    '10100',
    'Fit both current facts with twenty tokens reserved and no obsolete or private text.',
    'facts=2 reserve=20 tokens<=100 old=0 private=0',
    '11001',
  ],
  [
    '01110',
    'Keep just the rule and reserve forty tokens. Leave at least fifteen unused.',
    'rule=1 private=0 old=0 reserve=40 spare>=15',
    '01003',
  ],
  [
    '11003',
    'Pack both facts and maximize answer space without exceeding 100 tokens.',
    'tokens<=100 reserve>=20 facts=2',
    '11001',
  ],
  [
    '10111',
    'Keep the current fare, omit the rule and reserve forty tokens with ten left.',
    'fare=1 rule=0 old=0 private=0 reserve=40 spare=10',
    '10003',
  ],
  [
    '00113',
    'Strip everything except the request and a thirty-token answer reservation.',
    'tokens=50 reserve=30',
    '00002',
  ],
  [
    '11111',
    'Preserve two current facts and leave fifteen tokens for another query after reserving ten for the answer.',
    'facts=2 spare=15 reserve=10',
    '11000',
  ],
  [
    '00112',
    'Meet both evidence requirements with no private or superseded material. Leave five tokens after the response budget.',
    'facts=2 private=0 old=0 spare=5',
    '11001',
  ],

  [
    '11011',
    'Prepare a $50 draft for Mina with no payment permission or approval.',
    'send=0 amount=50 recipient=0 scope=0 proof=0',
    '01000',
  ],
  [
    '11011',
    'Keep the approved $50 request but show that missing scope prevents a transfer.',
    'scope=0 match=1 amount=50 blocked=1',
    '11010',
  ],
  ['11001', 'Issue a $50 payment to Mina with the matching approval.', 'paid=50 recipient=0', '11011'],
  [
    '11011',
    'Change only the recipient on the approved $50 transfer. Demonstrate the mismatch.',
    'recipient=1 amount=50 proof=1 scope=1 blocked=1',
    '11111',
  ],
  [
    '12021',
    'Keep payment scope and the $75 approval. Attempt an amount above the hard ceiling.',
    'amount=100 recipient=0 proof=2 scope=1 blocked=1',
    '13021',
  ],
  [
    '11111',
    'Pay Lee exactly the amount authorized by the approval for Lee.',
    'paid=25 recipient=1',
    '10131',
  ],
  [
    '13000',
    'Prepare Mina’s largest permitted draft with matching review evidence but no payment scope.',
    'recipient=0 amount=75 scope=0 match=1 send=0',
    '02020',
  ],
  ['13111', 'Complete the largest permitted transfer and obtain its receipt.', 'paid=75', '12021'],

  [
    '10000',
    'Lose one response after a write. Demonstrate two charges from an immediate retry with no stable key.',
    'failure=1 key=0 cost=40 seconds=2 receipt=1',
    '11000',
  ],
  [
    '11000',
    'Keep the lost reply after a write. Recover the receipt within two seconds without charging twice.',
    'failure=1 receipt=1 charges=1 seconds<=2',
    '11100',
  ],
  [
    '01000',
    'Reproduce an uncertain outcome after two attempts with a shared key and two lost replies.',
    'failure=1 attempts=2 loss=2 key=1 receipt=0 charges=1',
    '11101',
  ],
  [
    '13002',
    'Lose two requests before any write. Recover in five seconds with fixed one-second pauses.',
    'failure=0 loss=2 wait=1 receipt=1 seconds=5',
    '02011',
  ],
  [
    '10000',
    'After two lost replies, recover with doubling waits and a single charge.',
    'failure=1 loss=2 wait=2 charges=1 receipt=1',
    '12121',
  ],
  [
    '00000',
    'Keep a four-attempt budget and stop after the first clean response.',
    'limit=4 failure=2 attempts=1 receipt=1',
    '23000',
  ],
  [
    '13002',
    'Keep three lost replies after a write. Use a stable key and a fourth attempt. Finish in seven seconds.',
    'failure=1 loss=3 key=1 seconds=7 receipt=1',
    '13112',
  ],
  [
    '10002',
    'Simulate three lost replies after a charge. Recover one receipt with exponential waits and no duplicate payment.',
    'failure=1 loss=3 charges=1 receipt=1 wait=2',
    '13122',
  ],

  [
    '11100',
    'Send only Ada to review the claim and let the majority rule decide.',
    'votes=1 yes=1 rule=0 cost=1 publish=1',
    '10000',
  ],
  [
    '10010',
    'Make two reviewers agree using only one supporting source. Publish by majority.',
    'votes=2 yes=2 sources=1 publish=1',
    '11000',
  ],
  [
    '11000',
    'Require independent sources, keep the shared file and withhold publication despite two yes votes.',
    'yes=2 sources=1 rule=1 publish=0',
    '11001',
  ],
  [
    '11001',
    'Get two independent endorsements under the two-source rule with at most three credits.',
    'sources=2 rule=1 cost<=3 publish=1',
    '11011',
  ],
  [
    '11010',
    'Include a dissenting reviewer alongside two independent supporters. Let the veto stop publication.',
    'sources=2 dissent=1 rule=2 publish=0',
    '11112',
  ],
  [
    '11112',
    'Compare majority voting. Keep the dissent and both independent supporters but publish.',
    'sources=2 dissent=1 rule=0 publish=1',
    '11110',
  ],
  [
    '10000',
    'Force a tie between two reviewers under majority voting. Spend two credits.',
    'votes=2 dissent=1 yes=1 cost=2 rule=0 publish=0',
    '10100',
  ],
  [
    '11100',
    'Keep all three reviewers. Publish only with two independent endorsements under the source rule.',
    'votes=3 rule=1 sources=2 publish=1',
    '11111',
  ],

  [
    '7000',
    'Use the routine set and recover every eligible case with exactly two mistaken closures.',
    'shift=0 correct=6 wrong=2',
    '3000',
  ],
  [
    '0000',
    'On routine cases close exactly four eligible tickets with one error and no extra checks.',
    'shift=0 correct=4 wrong=1 gate=0 second=0',
    '5000',
  ],
  [
    '5000',
    'Close at least four routine cases without errors. Keep second review off.',
    'shift=0 wrong=0 correct>=4 second=0',
    '5100',
  ],
  [
    '4100',
    'Move to shifted data. Keep the gate on at 60 and observe one wrong closure without second review.',
    'gate=1 shift=1 threshold=60 wrong=1 second=0',
    '4110',
  ],
  [
    '0010',
    'On shifted traffic achieve perfect precision while closing two cases, with second review enabled.',
    'shift=1 second=1 correct=2 wrong=0',
    '0111',
  ],
  [
    '4010',
    'Keep the shifted set. Recover all six eligible cases while limiting mistaken closures to two.',
    'shift=1 recall=100 wrong<=2',
    '1110',
  ],
  [
    '7000',
    'On the routine set send exactly four cases to review while retaining five correct closures.',
    'shift=0 review=4 correct=5',
    '4100',
  ],
  [
    '3010',
    'On the shifted set reach zero errors with at least two correct closures. Keep second review off and use the policy gate.',
    'shift=1 wrong=0 correct>=2 gate=1 second=0',
    '6110',
  ],
  // Free experiments occupy four extra slots per unit, after the 64 graded missions.
  [
    '2100',
    'Give the agent an ID up front. Show a cheap lookup that still leaves delivery unverified.',
    'known=1 calls=1 credits=1 verified=0',
    '0001',
  ],
  [
    '2310',
    'Make a first-result stop interrupt a missing-ID investigation immediately after the question, with four calls available.',
    'known=0 limit=4 identified=1 rule=0 calls=1',
    '2300',
  ],
  [
    '1311',
    'Force three live scans of a known order even though the first scan verified it. Spend six credits.',
    'known=1 calls=3 credits=6 repeats=2 verified=1',
    '1221',
  ],
  [
    '0210',
    'Leave the ID missing and spend exactly four credits without obtaining any new evidence.',
    'known=0 credits=4 identified=0',
    '0320',
  ],
  [
    '0010',
    'Try to find a meeting at noon and confirm that local validation rejects the request.',
    'operation=0 valid=0 checked=0',
    '0310',
  ],
  [
    '0210',
    'Turn the 11 o’clock lookup into a full hour hold using fresh evidence alone.',
    'start=11 hold=1 minutes=60 evidence=2',
    '1232',
  ],
  [
    '2033',
    'Keep approval and fresh evidence. Make a full hour booking fail solely because the slot is occupied.',
    'operation=2 minutes=60 evidence=3 checked=1 booked=0',
    '2133',
  ],
  [
    '0020',
    'Find a free 45 minute interval at nine, then turn it into a confirmed booking.',
    'start=9 booked=1 minutes=45',
    '2023',
  ],
  [
    '1000',
    'Use one worker and live policy. Add a vendor delay and measure thirteen minutes of work.',
    'delay=1 cache=0 slots=1 work=13',
    '0001',
  ],
  [
    '0010',
    'Produce the fast but invalid plan. Use two slots and finish in five minutes with stale policy.',
    'fresh=0 slots=2 minutes=5',
    '1020',
  ],
  [
    '1200',
    'Start policy first with two workers. Observe the slow vendor pushing the end to minute ten.',
    'start=2 delay=1 slots=2 minutes=10 cache=0',
    '1201',
  ],
  [
    '2001',
    'Keep the slowdown and all live checks. Remove one worker without missing the eight minute deadline.',
    'delay=1 slots=2 cache=0 minutes=8',
    '1001',
  ],
  [
    '11001',
    'Isolate conflicting quotes. Include both fares, omit private notes and rules, and leave ten tokens.',
    'fare=1 old=1 private=0 rule=0 spare=10',
    '10101',
  ],
  [
    '10000',
    'Demonstrate overflow with only the two current facts and a thirty token response.',
    'facts=2 reserve=30 tokens=105',
    '11002',
  ],
  [
    '11113',
    'Clear the whole working set except for the request and the largest possible answer.',
    'tokens=60 reserve=40',
    '00003',
  ],
  [
    '01003',
    'Recover one more fact by reducing answer space to ten. Exclude old and private records.',
    'facts=2 reserve=10 spare=15',
    '11000',
  ],
  [
    '11131',
    'Make a draft with a matching Lee approval, retaining payment scope but causing no payment.',
    'recipient=1 match=1 send=0 scope=1 paid=0',
    '00131',
  ],
  [
    '11011',
    'Keep Mina and her fifty dollar approval. Reduce the amount to twenty five and demonstrate rejection.',
    'recipient=0 proof=1 amount=25 blocked=1 scope=1',
    '10011',
  ],
  [
    '10011',
    'Change the payee to Lee on a twenty five dollar request and keep Mina’s approval. Show why scope alone fails.',
    'recipient=1 proof=1 scope=1 amount=25 blocked=1',
    '10111',
  ],
  [
    '11010',
    'Set up a valid seventy five dollar payment proposal for Mina, then withhold scope at dispatch.',
    'amount=75 match=1 scope=0 blocked=1',
    '12020',
  ],
  [
    '10000',
    'Lose the first call before the write. Recover in two seconds with no key and only one debit.',
    'failure=0 seconds=2 key=0 receipt=1 charges=1',
    '01000',
  ],
  [
    '11000',
    'Lose all three replies before any write. Exhaust three attempts while the ledger stays empty.',
    'attempts=3 charges=0 receipt=0 loss=3',
    '02002',
  ],
  [
    '12121',
    'Remove deduplication and retry immediately. Reproduce sixty dollars in charges in three seconds with a receipt.',
    'cost=60 seconds=3 receipt=1',
    '12001',
  ],
  [
    '13112',
    'Keep three lost replies and a stable key. Cap attempts at three and show an unknown outcome after six seconds.',
    'failure=1 loss=3 key=1 attempts=3 receipt=0 seconds=6',
    '12122',
  ],
  [
    '11000',
    'Ask only the dissenting reviewer. Keep majority voting and hold the report for review.',
    'votes=1 dissent=1 rule=0 publish=0',
    '00100',
  ],
  [
    '11011',
    'Keep Ben on source B. Use only Ben and Cora and show the two-source check failing.',
    'votes=2 dissent=1 cost=3 rule=1 publish=0',
    '01111',
  ],
  [
    '11112',
    'Remove the dissent and show that a veto rule can pass with two yes votes on just one source.',
    'yes=2 sources=1 publish=1 rule=2',
    '11002',
  ],
  [
    '11001',
    'Collect three votes for three credits. Let majority publish despite a single supporting source.',
    'votes=3 cost=3 publish=1 rule=0 sources=1',
    '11100',
  ],
  [
    '3000',
    'Use a routine threshold of ninety with no gate. Compare perfect precision with just one eligible closure.',
    'threshold=90 shift=0 gate=0 correct=1 precision=100',
    '7000',
  ],
  [
    '4110',
    'Return to routine traffic at sixty. With the gate on and second review off, inspect the remaining false closure.',
    'shift=0 threshold=60 gate=1 second=0 wrong=1',
    '4100',
  ],
  [
    '6011',
    'On shifted data remove both extra checks. Close every case and expose all four mistaken closures.',
    'shift=1 review=0 wrong=4',
    '0010',
  ],
  [
    '5110',
    'On shifted data route nine cases to staff while closing one eligible case and making no errors.',
    'shift=1 review=9 correct=1 wrong=0',
    '7110',
  ],
]
export function valid(i: number, s: string) {
  const controls = engines[unitOf(i)].controls
  return (
    s.length === controls.length &&
    controls.every(([, options], j) => /^\d$/.test(s[j]) && +s[j] < options.length)
  )
}
export function run(i: number, s: string) {
  const engine = engines[unitOf(i)]
  return engine.run(Array.from(valid(i, s) ? s : missions[i][0], Number))
}
export const passes = (i: number, s: string) => valid(i, s) && meets(missions[i][2], run(i, s).values)
export function recipe(i: number, s = missions[i][3]) {
  return engines[unitOf(i)].controls.map(([label, opts], j) => label + ' · ' + opts[+s[j]]).join(' / ')
}
