import { samplePages } from '../sims/samplePages.ts'
import { retrievalLessons } from './course.ts'
import * as tools from './experiments.ts'
export const terms: Record<string, string> = {
  intent: 'The task a reader hopes to complete with a query.',
  frontier: 'Discovered URLs waiting for a crawler to schedule a visit.',
  tokenization: 'Splitting input into smaller units that an index can store and retrieve.',
  shingle: 'A sequence of consecutive tokens, often used to compare pages.',
  postings:
    'Per-term records that identify matching documents and may include frequencies or positions.',
  conjunction: 'A rule that requires every listed condition to hold.',
  idf: 'Inverse document frequency. A weight based on how rare a term is across documents.',
  bm25: 'A lexical ranking function that combines term rarity, repeated matches and document length.',
  pagerank:
    'The long-run distribution of a visitor who follows links and occasionally jumps to another page.',
  threshold: 'The lowest score currently held by a full set of leading candidates.',
  precision: 'The fraction of returned results that are relevant.',
  recall: 'The fraction of all relevant results that were returned.',
  cutoff: 'The last rank included in a measurement.',
  shard: 'An independently searchable portion of the collection.',
  cache: 'Storage for previously computed answers that may be reused.',
  refresh: 'Publishing a view of new indexed records for searching.',
}
const notes =
  `The slope changes sign when planet results start helping more readers than the four map results do.|Weight usefulness by traffic|Break out both tasks|In Search, replace moon with atlas. Read the hits as a photographer and then as a cartographer.
Increasing the delay cuts visits per host. More independent queues can compensate until the shared worker pool fills.|Budget each host separately|Watch the slowest queue|Open Serving. Replay repeated addresses and compare a cached answer with another trip to the host.
Read a longer prefix of the catalog entry. Each extra word raises only the part of the curve it survives.|Keep analysis consistent|Try short identifiers|In Search, add M 31 on one line and M31 on another. Try both spellings.
Each extra shingle unique to one side adds to the denominator. Look for the perfectly flat curve of exact copies.|Count distinct windows|Inspect borderline pairs|Duplicate a line in Search, edit a single word and compare the two posting lists.
Each repeat adds a position to every matching record. Watch the slope as the number of occurrences grows.|One record per matching document|Count positions separately|Add another moon to one document in Search. Inspect which numbers change under the term.
Every additional document pays for another gap. The first absolute ID costs the same on both sides of the jump.|Accumulate gaps from a base|Check the 127 boundary|Use Search to read the document numbers for moon. Subtract adjacent IDs to get the gaps.
Look at the curves for steps two and three. Even steps already guarantee one of the two membership tests.|Advance the smaller ID|Check list skew|In Search, switch Any to All and open Trace the intersection. Move the two pointers one comparison at a time.
A wider allowance keeps each start alive for more positions. Notice where two windows begin to cover the same ending.|Match in order|Preserve position gaps|In Search, try Phrase with zero and one extra word. Inspect the new hit.
When the target prefix grows, the cheapest edit can change from deleting a letter to keeping that same letter.|Minimize over three moves|Keep exact spellings available|In Search, compare telescope and telesocpe. Inspect the edit cost and try the suggested correction. Is the nearest spelling always what you wanted?
Grow the collection without adding new matches. The same term becomes more selective and moves up the scale.|Count documents once|Use compatible collection counts|In Scoring, add moon to a page that lacked it. Inspect its IDF before and after.
As length increases, a single match has less influence. Trace where repeated occurrences start to close that gap.|Dampen repeated matches|Inspect length variation|In Scoring, set length weight to zero. Compare the longest page with the shortest.
Raising the body count lowers the margin by smaller and smaller amounts. Look where the lines cross zero.|Calibrate fields together|Inspect winners near zero|In Scoring, repeat one word in a long body and check how much that term contributes.
Find the point where incoming share equals the uniform share. Changing the probability of following links then has no effect.|Split votes across outgoing links|Conserve total mass|Open Links. Remove every outgoing link from one page and watch how the next step handles it.
Increasing the second maximum makes every block harder to rule out. Compare the staircase against the original cut points.|Skip only below a safe bound|Include every scoring feature|In Scoring, compare the sum of the strongest colored pieces with the top actual score.
Adding relevant documents beyond the displayed list changes recall even though the reader sees exactly the same first page.|Balance both denominators|Define the judgment pool|Use Judge to move a hit below the cutoff, then move the cutoff down one place.
Space the second hit farther away. Its contribution drops while the credit earned by the first hit stays fixed.|Average precision at hits|Include missed relevant items|Use Judge to move the first relevant page down. Keep the number of hits unchanged.
Vary the importance of the delayed answer. A steep curve means placement matters even though both answers remain visible.|Divide by ideal gain|Use the same cutoff|Open Judge. Promote the highest grade, then try exchanging two equal grades and compare normalized gain.
An appealing result can still earn very few clicks near the bottom. The slope measures the reward for more exposure.|Separate seeing from choosing|Compare within positions|In Judge, move a promising result up without changing its grade. Consider which measures now reward it.
Raising the local depth increases traffic only on shards with another match. The smallest lists stop contributing extra items first.|Merge comparable scores|Check for concentrated winners|Use Scoring to split the results into two groups. Check whether keeping one per group preserves the top two.
Higher miss rates make the first few shards expensive. Eventually almost every request encounters at least one slow reply.|Multiply on-time probabilities|Test shared failures|In Serving, count the requests that still need a full search when the cache has two slots.
A longer trace rewards memory only if an earlier request comes back. Find where more space stops buying hits.|Promote every hit|Include permissions in keys|In Serving, step through the same letters at two capacities. Watch the oldest entry leave.
Lengthening the interval moves the boundaries themselves. A particular arrival can wait less if it lands on a new boundary.|Separate receipt from visibility|Test reads across refresh|In Serving, replay a popular query. Clear the cache with Restart to model invalidation after publication.`
    .split('\n')
    .map((s) => s.split('|'))
export const taught = samplePages(retrievalLessons, tools, terms, notes)
