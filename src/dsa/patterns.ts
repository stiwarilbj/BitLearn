import { problem as p, row, bars, dial } from './model.ts'
export const windows = [
  p(
    'Meet in the Middle',
    row('1 3 5 9 12', 'Sorted · target 14'),
    'The outer pair sums to 13. Which item can you rule out completely?',
    'Even the largest partner falls short with 1. Moving the left pointer discards only impossible pairs. If the sum overshoots, use the symmetric argument on the right.',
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
    'Each comparison settles two positions. A lone center mirrors itself. Ask whether punctuation and case count before adding any normalization.',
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
    'The written prefix contains exactly one copy of each completed run. Writing never overtakes reading, so unread values stay intact. Return the prefix length.',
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
    'Swap each incoming nonzero into the first free slot on the left. Between the write and read cursors there are only zeroes. That invariant preserves order.',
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
    'Cancel the shared entries to update in constant time. Initialize from a real window so negative sums remain valid. Reject impossible widths.',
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
    'Remember the last index of each character. The new left edge is the larger of its old value and one past the previous occurrence. Moving backward could restore a duplicate.',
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
    'Positive entries make the sum fall as the left edge advances. Once below target, further removals cannot help. A negative entry breaks that proof.',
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
    'Put it together · A Wider Tank',
    bars('2 8 4 6 7', 'Area = gap × shorter wall'),
    'Start with both ends. Which wall can you discard after scoring this pair?',
    'The gap shrinks and the height remains capped by the shorter wall. No closer partner could improve its score. Sorting destroys the original distances.',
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
    'Both endpoints are candidates in a closed interval. Discard mid as well as every smaller value. Allow one last comparison when the bounds meet.',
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
    'All indices before left are too small. Every index from right onward qualifies. At equality, mid is a valid upper boundary for the answer.',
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
    'The choice between < and ≤ decides which side owns a tie. The position just before the upper bound is the last candidate for an equal value. Check it exists.',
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
    'Equal keys form one contiguous range. Subtracting the first equal index from the first larger index gives the count, even when both bounds coincide.',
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
    'A descent separates two sorted stretches. A high midpoint places the descent to its right. Otherwise keep mid as a possible minimum. Tied endpoints can remove this signal.',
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
    'A rising slope either continues to the edge or ends at a local peak. Keep a side with a guaranteed peak. This proof needs no global sorting and gives no guarantee of the tallest peak.',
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
    'A false midpoint is ruled out. Advance to mid + 1. A true midpoint remains possible, so right = mid is safe with a floor midpoint. Prove progress on two elements.',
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
    'Put it together · A Delivery Deadline',
    bars('3 6 7 11', 'One pile per hour · up to k items from it'),
    'Can increasing k ever make a feasible eight-hour schedule impossible?',
    'For positive piles, sum the per-pile ceilings. Feasibility switches from false to true at most once. Binary search speeds between 1 and the largest pile M when hours cover every pile.',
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
    dial(
      'Find the lowest hourly capacity that clears these piles within 6 hours.',
      bars('4 8 12'),
      12,
      4,
      (k) => (k ? [4, 8, 12].reduce((s, v) => s + Math.ceil(v / k), 0) + ' hours' : 'No deliveries'),
      'Capacity 4 takes 1 + 2 + 3 hours. Capacity 3 needs 2 + 3 + 4 hours. These neighboring results certify minimality.',
    ),
  ),
]
