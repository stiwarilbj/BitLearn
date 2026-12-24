import { problem as p, row, bars, cards, dial } from './model.ts'

export const reading = [
  p(
    'Can You Use a Value Twice?',
    row('4 1 6 4 9', 'Target 8 · return two different indices'),
    'A pair must add to 8. Both fours are equal. What determines whether they can form a valid pair?',
    'Clarify whether the rule concerns indices or values. Check for the missing partner before recording the current index. This prevents an element from matching itself.',
    'O(n) expected time · O(n) space',
    `a, target
seen = {}
for i, x in enumerate(a):
    need = target - x
    trace(a, [i], "Need " + str(need))
    if need in seen:
        return [seen[need], i]
    seen[x] = i
return []`,
    '[4,1,6,4,9],8 => [0,3];[4],8 => [];[-2,7],5 => [0,1]',
  ),
  p(
    'Define the Empty Case',
    bars('3 1 7 4', 'Maximum value'),
    'An empty list should return None. How do you initialize a maximum that must also work on all-negative input?',
    'Guard the empty case first. After processing each item, best must be the largest value seen so far. Zero could be larger than every real item.',
    'O(n) time · O(1) extra space',
    `a
if not a:
    return None
best = a[0]
for i, x in enumerate(a):
    best = max(best, x)
    trace(a, [i], "Best " + str(best))
return best`,
    '[3,1,7,4] => 7;[] => None;[-7,-3] => -3',
  ),
  p(
    'Count the Pairs',
    row('A B C D E', 'Each unordered pair once'),
    'If A with B is the same as B with A, how many pairs can you test among five items?',
    'Pair each index i only with j greater than i. The counts form a staircase of lengths n−1 through 1. Its area is n(n−1)/2.',
    'O(n²) time · O(1) extra space',
    `a
count = 0
for i in range(len(a)):
    for j in range(i+1, len(a)):
        count += 1
        trace(a, [i,j], "Pair " + str(count))
return count`,
    '"ABCDE" => 10;"" => 0;[2,2,2] => 3',
    dial(
      'A budget allows 45 pair checks. Choose the largest input size that fits.',
      row('n × (n−1) ÷ 2', 'Pair checks'),
      16,
      10,
      (n) => (n * (n - 1)) / 2 + ' checks',
      'Ten items need 45 checks. Eleven would need 55.',
    ),
  ),
  p(
    'Estimate the Work',
    bars('1 2 4 8 16', 'Double the input at each step'),
    'Which cost grows by a factor of four each time the input doubles?',
    'Big O describes an upper bound. For a model doing exactly n² checks, doubling both loop lengths quadruples the work. Constants still matter at small sizes.',
    'O(log n) time for the halving loop · O(1) space',
    `n
size = n
steps = 0
while size > 0:
    size //= 2
    steps += 1
    trace([n,n*n,steps], [2], "Remaining " + str(size))
return [n,n*n,steps]`,
    '20 => [20,400,5];0 => [0,0,0];1 => [1,1,1]',
    dial(
      'Pick the largest n that keeps n² within 400 checks. Compare it with a scan and repeated halving.',
      cards('Scan|All pairs with repeats|Halve', 'Three ways to process n values'),
      32,
      20,
      (n) =>
        n + ' visits · ' + n * n + ' checks · ' + (n ? Math.floor(Math.log2(n)) + 1 : 0) + ' halvings',
      'At n = 20, a scan uses 20 visits, a square loop uses 400 and repeated integer halving needs 5 steps to reach zero.',
    ),
  ),
  p(
    'Prove the Scan',
    row('7 3 8 2 5', 'Cheapest earlier purchase, then a sale'),
    'You may buy once and sell on a later day. What one fact about earlier days is enough to price a sale today?',
    'For each sale day, the cheapest previous day dominates every other purchase. Track that minimum and the best completed profit. Return zero if no trade helps.',
    'O(n) time · O(1) space',
    `a
if not a:
    return 0
low = a[0]
profit = 0
for i, x in enumerate(a):
    profit = max(profit, x-low)
    low = min(low, x)
    trace(a,[i],"Low %d, profit %d" % (low,profit))
return profit`,
    '[7,3,8,2,5] => 5;[5,4,2] => 0;[] => 0',
  ),
  p(
    'Trade Space for Time',
    row('8 2 4 2 8', 'Return the first value encountered twice'),
    'Which structure replaces a full scan of the earlier prefix with an expected constant-time membership test?',
    'A set remembers distinct earlier values. The first successful membership test finds the earliest second occurrence, which can differ from the earliest first occurrence.',
    'O(n) expected time · O(n) space',
    `a
seen = set()
for i,x in enumerate(a):
    trace(a,[i],"Seen before? " + str(x in seen))
    if x in seen:
        return x
    seen.add(x)
return None`,
    '[8,2,4,2,8] => 2;[1,2] => None;[0,0] => 0',
  ),
  p(
    'Keep a Simple Oracle',
    row('3 -2 5 -6 4', 'Maximum nonempty contiguous sum'),
    'You have a fast solution but suspect a boundary bug. What gives you an independent check on small inputs?',
    'Anchor the left end, extend the right end and update a running total. This checks every nonempty segment, including singletons. Compare a faster method with this oracle on short lists.',
    'O(n²) time · O(1) extra space',
    `a
best = None
for i in range(len(a)):
    total = 0
    for j in range(i,len(a)):
        total += a[j]
        if best is None or total > best:
            best = total
        trace(a,list(range(i,j+1)),"Sum %d, best %d" % (total,best))
return best`,
    '[3,-2,5,-6,4] => 6;[-5,-2] => -2;[] => None',
  ),
  p(
    'Put it together · The Missing Badge',
    row('3 0 1 4', 'Four distinct IDs drawn from 0 through 4'),
    'Exactly one ID is missing from 0 through n. What makes subtraction from n(n+1)/2 valid here?',
    'Each expected ID contributes exactly once to the total. Subtract the input and only the absent ID remains. Ask about duplicates and fixed-width overflow before choosing this solution.',
    'O(n) time · O(1) auxiliary integers',
    `a
n = len(a)
left = n*(n+1)//2
for i,x in enumerate(a):
    left -= x
    trace(a,[i],"Unaccounted sum " + str(left))
return left`,
    '[3,0,1,4] => 2;[] => 0;[0,1] => 2',
  ),
]

export const arrays = [
  p(
    'Count What Matters',
    row('b a n a n a', 'One counter per distinct letter'),
    'How many counters does a dictionary need for this word?',
    'A histogram stores one count per key. Updating a counter preserves the number of copies in the processed prefix. The maximum count is the frequency of a mode.',
    'O(n) expected time · O(k) space for k keys',
    `s
counts = {}
best = 0
for i,x in enumerate(s):
    counts[x] = counts.get(x,0)+1
    best = max(best,counts[x])
    trace(s,[i],x + " has " + str(counts[x]))
return best`,
    '"banana" => 3;"" => 0;"aba" => 2',
  ),
  p(
    'First Unique Character',
    row('s w i s s', 'First position with total frequency 1'),
    'Why can’t you return a character the first time you see it?',
    'Count the whole input, then scan the original order. The first item with frequency one is the earliest valid answer. Return −1 if no such position exists.',
    'O(n) expected time · O(k) space',
    `s
freq = {}
for x in s:
    freq[x] = freq.get(x,0)+1
for i,x in enumerate(s):
    trace(s,[i],"Frequency " + str(freq[x]))
    if freq[x] == 1:
        return i
return -1`,
    '"swiss" => 1;"aabb" => -1;"" => -1',
  ),
  p(
    'Build a Prefix Table',
    row('2 5 -1 4', 'P[0] = 0 · P[i] sums the first i values'),
    'Which entry includes the first three numbers and excludes the fourth?',
    'The leading zero represents an empty prefix. Appending each value to the previous total builds a table with n + 1 entries.',
    'O(n) time · O(n) output space',
    `a
out = [0]
for x in a:
    out.append(out[-1]+x)
    trace(out,[len(out)-1],"Append running sum")
return out`,
    '[2,5,-1,4] => [0,2,7,6,10];[] => [0];[-3,0] => [0,-3,-3]',
  ),
  p(
    'Subtract Two Prefixes',
    row('0 3 7 8 13 15', 'Prefix table for 3, 4, 1, 5, 2'),
    'What is the sum of the original half-open range [1,4)?',
    'For [left,right), subtract P[left] from P[right]. The shared prefix cancels even when the data contains negative numbers.',
    'O(n) preparation · O(1) per query · O(n) space',
    `a, left, right
prefix = [0]
for x in a:
    prefix.append(prefix[-1]+x)
trace(prefix,[left,right],"Subtract left from right")
return prefix[right]-prefix[left]`,
    '[3,4,1,5,2],1,4 => 10;[2],0,0 => 0;[-3,4],0,2 => 1',
  ),
  p(
    'Count Target Sums',
    row('1 -1 1 1', 'Target sum 1'),
    'The current prefix sum is S. Which earlier prefix value starts a segment of sum k ending here?',
    'Store frequencies of earlier prefix sums, including the empty prefix. Query before incrementing so a zero target never counts an empty segment.',
    'O(n) expected time · O(n) space',
    `a, k
freq = {0:1}
s = count = 0
for i,x in enumerate(a):
    s += x
    count += freq.get(s-k,0)
    freq[s] = freq.get(s,0)+1
    trace(a,[i],"Sum %d, matches %d" % (s,count))
return count`,
    '[1,-1,1,1],1 => 5;[0,0],0 => 3;[],1 => 0',
  ),
  p(
    'Group Anagrams',
    row('tea eat tan ate bat', 'Words with the same letter counts belong together'),
    'Which key distinguishes repeated letters and ignores order?',
    'Sorting each word produces a canonical spelling. Words collide exactly when their characters and counts match. Keep a separate group list to preserve first-seen group order.',
    'O(Σ m log m) time for word lengths m · O(total characters) space',
    `words
index = {}
groups = []
for i,w in enumerate(words):
    key = "".join(sorted(w))
    if key not in index:
        index[key] = len(groups)
        groups.append([])
    groups[index[key]].append(w)
    trace(words,[i],"Group key " + key)
return groups`,
    '["tea","eat","tan","ate","bat"] => [["tea","eat","ate"],["tan"],["bat"]];[] => [];["ab","aa","ba"] => [["ab","ba"],["aa"]]',
  ),
  p(
    'Multiply Except Here',
    row('2 0 3 4', 'Return one product per excluded position'),
    'Why can dividing the total product by each value fail?',
    'Write the product strictly to the left into each output slot. Sweep back with the product strictly to the right. Multiplying these two parts excludes exactly one element.',
    'O(n) multiplications · O(1) space beyond output',
    `a
out = [1]*len(a)
left = right = 1
for i,x in enumerate(a):
    out[i] = left
    left *= x
    trace(out,[i],"Left products")
for i in range(len(a)-1,-1,-1):
    out[i] *= right
    right *= a[i]
    trace(out,[i],"Include right product")
return out`,
    '[2,0,3,4] => [0,24,0,0];[0,2,0] => [0,0,0];[3] => [1]',
  ),
  p(
    'Put it together · Consecutive IDs',
    row('100 4 200 1 3 2', 'Find the longest consecutive run, ignoring input order'),
    'When should a value x launch a forward scan through a set?',
    'The leftmost value of each chain lacks a predecessor. Starting only there visits each distinct value in one chain. Iterate the set to avoid restarting from duplicate minima.',
    'O(n) expected time · O(n) space',
    `a
values = set(a)
best = 0
for x in values:
    if x-1 in values:
        continue
    y = x
    while y in values:
        y += 1
    best = max(best,y-x)
    trace([x,y-1,best],[2],"Start, end, best")
return best`,
    '[100,4,200,1,3,2] => 4;[1,1,2] => 2;[] => 0',
  ),
]
