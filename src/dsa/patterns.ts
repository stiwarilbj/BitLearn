import { total, length, problem as p, row, bars, cards, select, path, span, dial } from './model.ts'
export const windows = [
  p(
    'Meet in the Middle',
    row('1 3 5 9 12', 'Sorted · target 14'),
    'The outer pair sums to 13. Which item can you rule out completely?',
    '1|12|5',
    'Pair the smallest value with the largest possible partner.',
    'Even the largest partner falls short with 1. Moving the left pointer discards only impossible pairs. If the sum overshoots, use the symmetric argument on the right.',
    select(
      'Select the unique pair with sum 16.',
      row('1 3 5 10 11 14'),
      '24',
      '1 + 14 falls short. Drop 14 after 3 + 14 overshoots. Drop 3 next and meet at 5 + 11.',
      total,
    ),
    'O(n) time · O(1) space',
    `a, target
l, r = 0, len(a)-1
while l < r:
    total = a[l]+a[r]
    trace(a,[l,r],"Sum = "+str(total))
    if total == target:
        return [l,r]
    if total < target:
        l += 1
    else:
        r -= 1
return []`,
    '[1,3,5,9,12],14 => [2,3];[2],4 => [];[-3,3],0 => [0,1]',
  ),
  p(
    'Mirror a String',
    row('r a c e c a r', 'Compare from both ends'),
    'When the cursors meet at e, what remains to check?',
    'Nothing|Compare e with the next letter|Restart from the left',
    'Every outer pair matched.',
    'Each comparison settles two positions. A lone center mirrors itself. Ask whether punctuation and case count before adding any normalization.',
    select(
      'Select the first mismatched mirror pair, working inward.',
      row('a b c d x b a'),
      '24',
      'After a and b match their mirrors, c faces x. No inner pair can repair this mismatch.',
    ),
    'O(n) time · O(1) extra space',
    `s
i, j = 0, len(s)-1
while i < j:
    trace(s,[i,j],"Compare mirrors")
    if s[i] != s[j]:
        return False
    i += 1
    j -= 1
return True`,
    '"racecar" => True;"abc" => False;"" => True',
  ),
  p(
    'Compact Sorted Runs',
    row('1 1 2 2 2 5', 'Keep one copy in place'),
    'A write cursor marks the next free slot. After reading the first five values, where should 5 go?',
    'Index 2|Index 3|Index 5',
    'Count the distinct values already kept.',
    'The written prefix contains exactly one copy of each completed run. Writing never overtakes reading, so unread values stay intact. Return the prefix length.',
    path(
      'Pick the first position of each run in order.',
      row('1 1 1 3 4 4 8'),
      '0346',
      'Keep 1, 3, 4 and 8. The first position where a new run differs from its predecessor is enough.',
    ),
    'O(n) time · O(1) space',
    `a
w = 0
for i,x in enumerate(a):
    if w == 0 or a[w-1] != x:
        a[w] = x
        w += 1
    trace(a,[i],"Unique prefix length "+str(w))
return w`,
    '[1,1,2,2,2,5] => 3;[] => 0;[3,3] => 1',
  ),
  p(
    'Move Zeroes Stably',
    row('0 4 0 3 2', 'Keep nonzero order'),
    'Why can swapping each zero with the very last nonzero fail?',
    'It can move 2 ahead of 4|It uses a second list|It always misses a zero',
    'Read the nonzero values in original order.',
    'Swap each incoming nonzero into the first free slot on the left. Between the write and read cursors there are only zeroes. That invariant preserves order.',
    path(
      'Pick the original positions of the nonzeros in their final order.',
      row('0 6 0 2 7 0 1'),
      '1346',
      'The nonzeros become 6, 2, 7, 1. A sort would change their order.',
    ),
    'O(n) time · O(1) extra space',
    `a
w = 0
for i,x in enumerate(a):
    if x != 0:
        a[w],a[i] = x,a[w]
        w += 1
    trace(a,[i],"Kept "+str(w))
return a`,
    '[0,4,0,3,2] => [4,3,2,0,0];[0] => [0];[] => []',
  ),
  p(
    'Roll a Fixed Window',
    bars('4 2 5 7 1', 'Width 3 · first sum 11'),
    'Slide right once. How does the sum change?',
    'Add 7 and subtract 4|Add 7 and subtract 5|Add 1 and subtract 4',
    'The middle two entries belong to both windows.',
    'Cancel the shared entries to update in constant time. Initialize from a real window so negative sums remain valid. Reject impossible widths.',
    span(
      'Mark the highest-sum window of exactly three entries.',
      row('8 1 3 6 7 2'),
      '24',
      'The four sums are 12, 10, 16 and 15. Each shift changes just two terms.',
      (idx, v) => length(idx, v) + ' · ' + total(idx, v),
    ),
    'O(n) time · O(1) working space',
    `a, k
if k < 1 or k > len(a):
    return None
total = 0
best = None
for i,x in enumerate(a):
    total += x
    if i >= k:
        total -= a[i-k]
    if i >= k-1:
        trace(a,[i-k+1,i],"Sum "+str(total))
        if best is None or total > best:
            best = total
return best`,
    '[4,2,5,7,1],3 => 14;[-4,-1],1 => -1;[5],2 => None',
  ),
  p(
    'Never Slide Backward',
    row('a b b a', 'Longest substring without repeats'),
    'After the second b moves left to index 2, the last a arrives. Where should left be now?',
    'Stay at 2|Move back to 1|Skip to 4',
    'The earlier a is already outside.',
    'Remember the last index of each character. The new left edge is the larger of its old value and one past the previous occurrence. Moving backward could restore a duplicate.',
    span(
      'Find the longest contiguous block with no repeated letter.',
      row('a b b c a d a'),
      '25',
      'The second b starts b c a d. Adding another a repeats a letter. Both edges move forward only.',
      (idx, v) =>
        length(idx, v) +
        ' · ' +
        (new Set(idx.map((i) => 'abbcada'[i])).size === idx.length ? 'All distinct' : 'Repeated letter'),
    ),
    'O(n) expected time · O(distinct characters) space',
    `s
last = {}
left = best = 0
for i,x in enumerate(s):
    left = max(left,last.get(x,-1)+1)
    last[x] = i
    best = max(best,i-left+1)
    trace(s,[left,i],"Best length "+str(best))
return best`,
    '"abba" => 2;"abbcada" => 4;"" => 0',
  ),
  p(
    'When Shrinking Breaks',
    row('2 3 1 2 4 3', 'Positive values · target at least 7'),
    'Why keep shrinking a valid window before adding the next value?',
    'A shorter valid suffix might exist|Removing an item increases the sum|Only the first match matters',
    'We are minimizing length.',
    'Positive entries make the sum fall as the left edge advances. Once below target, further removals cannot help. A negative entry breaks that proof.',
    select(
      'Pick every input where shrinking only after reaching 5 misses a length-one answer.',
      cards('[-2, 5]|[5, -2]|[1, -4, 6]|[2, 3]'),
      '02',
      'The running sums stop at 3 in both failing cases. Removing a negative prefix would reveal a valid singleton. For arbitrary signs consider prefix sums with a monotone deque.',
    ),
    'O(n) time · O(1) space for positive values',
    `a, target
left = total = 0
best = len(a)+1
for i,x in enumerate(a):
    total += x
    while left <= i and total >= target:
        trace(a,[left,i],"Valid sum "+str(total))
        best = min(best,i-left+1)
        total -= a[left]
        left += 1
return best if best <= len(a) else 0`,
    '[2,3,1,2,4,3],7 => 2;[1,2],5 => 0;[7],7 => 1',
  ),
  p(
    'Challenge · A Wider Tank',
    bars('2 8 4 6 7', 'Area = gap × shorter wall'),
    'Start with both ends. Which wall can you discard after scoring this pair?',
    'The wall of height 2|The wall of height 7|Neither until sorting',
    'Hold the short wall fixed and move its partner inward.',
    'The gap shrinks and the height remains capped by the shorter wall. No closer partner could improve its score. Sorting destroys the original distances.',
    select(
      'Choose the two walls holding the greatest area.',
      bars('1 7 3 4 2 6 2'),
      '15',
      'Indices 1 and 5 hold 4 × 6 = 24. Wider pairs all include a wall of height 2 or less.',
      (idx, v) =>
        idx.length !== 2
          ? 'Pick two walls'
          : 'Area ' +
            (idx[1] - idx[0]) +
            ' × ' +
            Math.min(...v) +
            ' = ' +
            (idx[1] - idx[0]) * Math.min(...v),
    ),
    'O(n) time · O(1) space',
    `h
l, r = 0, len(h)-1
best = 0
while l < r:
    area = (r-l)*min(h[l],h[r])
    best = max(best,area)
    trace(h,[l,r],"Area "+str(area))
    if h[l] <= h[r]:
        l += 1
    else:
        r -= 1
return best`,
    '[2,8,4,6,7] => 21;[5] => 0;[1,1] => 1',
  ),
]
export const search = [
  p(
    'Halve the Candidates',
    row('1 4 6 8 9 12 20', 'Find 12 · closed interval [0,6]'),
    'After comparing with 8 at index 3, what is the next left boundary?',
    '4|3|5',
    'The midpoint has already failed.',
    'Both endpoints are candidates in a closed interval. Discard mid as well as every smaller value. Allow one last comparison when the bounds meet.',
    path(
      'Pick each midpoint inspected while looking for 5. Round down.',
      row('1 3 5 7 9 11 13'),
      '312',
      'Compare 7, then 3, then 5. Stop on equality when any match is enough.',
    ),
    'O(log n) time · O(1) space',
    `a, target
l, r = 0,len(a)-1
while l <= r:
    m = (l+r)//2
    trace(a,[m],"Bounds "+str([l,r]))
    if a[m] == target:
        return m
    if a[m] < target:
        l = m+1
    else:
        r = m-1
return -1`,
    '[1,4,6,8,9,12,20],12 => 5;[],0 => -1;[1],0 => -1',
  ),
  p(
    'Find the First Fit',
    row('1 3 3 3 6 9', 'First value ≥ 3 · [left, right)'),
    'If the middle value equals 3, how do you keep an earlier match possible?',
    'Set right to mid|Set left to mid + 1|Return immediately',
    'A qualifying position can be the boundary.',
    'All indices before left are too small. Every index from right onward qualifies. At equality, mid is a valid upper boundary for the answer.',
    select(
      'Choose the insertion position for 4 before any equals.',
      row('1 2 4 4 4 6'),
      '2',
      'Index 2 is the first qualifying position. If nothing qualifies the result is the array length.',
    ),
    'O(log n) time · O(1) space',
    `a, x
lo, hi = 0,len(a)
while lo < hi:
    m = (lo+hi)//2
    trace(a,[m],"First at least "+str(x))
    if a[m] < x:
        lo = m+1
    else:
        hi = m
return lo`,
    '[1,3,3,3,6,9],3 => 1;[1,2],3 => 2;[],1 => 0',
  ),
  p(
    'Pass the Last Equal',
    row('2 4 4 4 7', 'Insert after all fours'),
    'Which comparison sends the midpoint to the discarded left side?',
    'Value ≤ 4|Value < 4|Value > 4',
    'The boundary is the first strictly greater value.',
    'The choice between < and ≤ decides which side owns a tie. The position just before the upper bound is the last candidate for an equal value. Check it exists.',
    select(
      'Select every item strictly before the upper bound of 6.',
      row('1 5 6 6 7 8'),
      '0123',
      'Both sixes are included. Index 4 holds the first larger item.',
    ),
    'O(log n) time · O(1) space',
    `a, x
l,r = 0,len(a)
while l < r:
    m = (l+r)//2
    trace(a,[m],"Skip values up to "+str(x))
    if a[m] <= x:
        l = m+1
    else:
        r = m
return l`,
    '[2,4,4,4,7],4 => 4;[4],4 => 1;[9],3 => 0',
  ),
  p(
    'Measure a Run',
    row('1 2 2 2 2 3 4', 'Lower bound 1 · upper bound 5'),
    'How many twos appear without scanning the run?',
    '4|5|3',
    'One boundary is exclusive.',
    'Equal keys form one contiguous range. Subtracting the first equal index from the first larger index gives the count, even when both bounds coincide.',
    span(
      'Mark the inclusive run counted by upper(7) − lower(7).',
      row('2 5 7 7 7 7 7 8'),
      '26',
      'The half-open range [2,7) contains indices 2 through 6. Repeated keys never turn these searches into a linear scan.',
      length,
    ),
    'O(log n) time · O(1) space',
    `a, x
def bound(upper):
    l,r = 0,len(a)
    while l < r:
        m = (l+r)//2
        trace(a,[m],"Upper" if upper else "Lower")
        if a[m] < x or (upper and a[m] == x):
            l = m+1
        else:
            r = m
    return l
return bound(True)-bound(False)`,
    '[1,2,2,2,2,3,4],2 => 4;[],3 => 0;[2,4],3 => 0',
  ),
  p(
    'Find the Rotation',
    row('6 7 9 1 2 4', 'Distinct keys · minimum index'),
    'The midpoint 9 exceeds the rightmost value 4. Where must the minimum lie?',
    'Strictly right of 9|At 9 or to its left|Always at index 0',
    'A sorted stretch has increasing endpoints.',
    'A descent separates two sorted stretches. A high midpoint places the descent to its right. Otherwise keep mid as a possible minimum. Tied endpoints can remove this signal.',
    path(
      'Pick each midpoint in order while left < right. Round down.',
      row('5 6 7 8 9 1 3'),
      '354',
      'Index 3 sends left to 4. Index 5 holds 1, so right becomes 5. Index 4 sends left to 5. The minimum is at 5.',
    ),
    'O(log n) time · O(1) space',
    `a
if not a:
    return -1
l,r = 0,len(a)-1
while l < r:
    m = (l+r)//2
    trace(a,[m,r],"Compare mid with right")
    if a[m] > a[r]:
        l = m+1
    else:
        r = m
return l`,
    '[6,7,9,1,2,4] => 3;[1,2] => 0;[] => -1',
  ),
  p(
    'Climb to a Peak',
    bars('1 6 2 4 7 3', 'Adjacent heights differ · outside is lower'),
    'The middle at index 2 is below its right neighbor. What does that prove?',
    'Some peak lies to the right|The global maximum is last|There is exactly one peak',
    'Follow the rise until it stops.',
    'A rising slope either continues to the edge or ends at a local peak. Keep a side with a guaranteed peak. This proof needs no global sorting and gives no guarantee of the tallest peak.',
    select(
      'Choose every strict local peak, including eligible endpoints.',
      bars('5 2 4 7 3 6'),
      '035',
      'The endpoints beat their sole neighbors. Height 7 beats both neighbors. A search only needs to return one.',
    ),
    'O(log n) time · O(1) space',
    `a
if not a:
    return -1
l,r = 0,len(a)-1
while l < r:
    m = (l+r)//2
    trace(a,[m,m+1],"Check slope")
    if a[m] < a[m+1]:
        l = m+1
    else:
        r = m
return l`,
    '[1,6,2,4,7,3] => 4;[4] => 0;[2,1] => 0',
  ),
  p(
    'A Search That Stalls',
    row('F T', 'First true · left 0 · right 1'),
    'Rounding down gives mid = 0. Why does left = mid on false loop forever?',
    'The interval never shrinks|The predicate changes|The midpoint is outside',
    'Compare the bounds before and after.',
    'A false midpoint is ruled out. Advance to mid + 1. A true midpoint remains possible, so right = mid is safe with a floor midpoint. Prove progress on two elements.',
    select(
      'Which sequences permit first-true search with the false-then-true contract?',
      cards('F F T T|F T F T|T T T|F F F'),
      '023',
      'All-false returns the end sentinel and all-true returns 0. A true followed by false violates the contract.',
    ),
    'O(log n) probes · O(1) space',
    `flags
l,r = 0,len(flags)
while l < r:
    m = (l+r)//2
    trace(flags,[m],"Width "+str(r-l))
    if flags[m]:
        r = m
    else:
        l = m+1
return l`,
    '[0,0,1,1] => 2;[0,0] => 2;[1] => 0',
  ),
  p(
    'Challenge · A Delivery Deadline',
    bars('3 6 7 11', 'One pile per hour · up to k items from it'),
    'Can increasing k ever make a feasible eight-hour schedule impossible?',
    'No, each pile takes no longer|Yes, if piles differ|Yes, when k exceeds a pile',
    'A partial last hour still counts.',
    'For positive piles, sum the per-pile ceilings. Feasibility switches from false to true at most once. Binary search speeds between 1 and the largest pile M when hours cover every pile.',
    dial(
      'Find the lowest hourly capacity that clears these piles within 6 hours.',
      bars('4 8 12'),
      12,
      4,
      (k) => (k ? [4, 8, 12].reduce((s, v) => s + Math.ceil(v / k), 0) + ' hours' : 'No deliveries'),
      'Capacity 4 takes 1 + 2 + 3 hours. Capacity 3 needs 2 + 3 + 4 hours. These neighboring results certify minimality.',
    ),
    'O(n log(M + 1)) time · O(1) space',
    `piles, hours
if not piles:
    return 0
if hours < len(piles):
    return -1
l,r = 1,max(piles)
while l < r:
    k = (l+r)//2
    used = sum((x+k-1)//k for x in piles)
    trace(piles,[],"Speed "+str(k)+" needs "+str(used)+" hours")
    if used <= hours:
        r = k
    else:
        l = k+1
return l`,
    '[3,6,7,11],8 => 4;[4,8,12],6 => 4;[1,1],1 => -1',
  ),
]
