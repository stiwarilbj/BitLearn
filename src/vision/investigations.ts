// A reference observation, then an open-ended experiment. Coordinates use the lesson units.
export const investigations = `4 60 Can you brighten the stripe one step without losing its texture?
80 2 Compare the improvement from gathering more light with reducing read noise.
500 2 How much faster could the belt move if the exposure were halved?
60 180 Look for a different pair of horizontal readings that gives the same green.
160 80 Raise the sample until the red channel saturates.
0 248 Lift only the dark value. Where does its influence become most visible?
120 2 Raise the bit depth until two adjacent inputs have distinct shades.
7 8 Try to make a slower pattern that gives the same apparent frequency.
48 240 Compare an almost equal blend with one near the right edge.
3 12 How wide must the stripe be to fill half the cell?
240 2 Move toward a heavier center. How much of the hot pixel survives?
2 2 Keep distance equal to sigma. Compare the weights at three scales.
240 80 Can you change the outlier without moving the middle value?
100 20 Widen the range until a bright neighbor visibly leaks into the center.
2 160 Find the strongest setting that still preserves variation in the highlights.
180 30 Reverse the transition while keeping the steepness.
30 40 Hold the length of the gradient fixed and turn it across an axis.
70 82 Move the next response just below the peak. Does a boundary reappear?
50 40 Raise the cutoff one step at a time. Identify the first lost link.
95 130 Find the interval of thresholds that assigns the middle sample to ink.
5 2 Remove a pixel from the run. Can the dilation bring it back?
6 3 Widen the crack by one pixel and look for a sudden change.
2 10 Make the right lobe as heavy as the left and locate the midpoint.
20 100 Find a point twice as far away that projects to the same location.
24 12 Compare a smaller sensor with a longer lens.
15 125 Can a taller marker farther away look identical?
64 50 Compare with a crop of zero. How much of the crop survives resizing?
80 -30 Halve the radius and check how quickly the distortion fades.
90 60 Slide the starting point sideways. At this angle where does that motion go?
160 6 Compare the last twenty pixels of input with the first twenty.
6 4 Add accurate corners. Is the bad corner really fixed?
9 1 Balance the two axes while keeping their total constant.
3 2 Move one octave up. Restore the original footprint with a new radius.
45 315 Cross the wrap point by rotating both directions one step.
0 7 Try a larger byte value with fewer differing bits.
2 16 Keep the second match fixed. Find when the ratio crosses one half.
50 61 Drop the fraction of good matches by ten points. Can more draws compensate?
90 20 Move along the row. Find a second point that casts the same vote.
20 40 Stretch the overlap to twice its width and recover the original blend.
-3 1 Rectify the pair more accurately. Count the search rows saved.
8 10 Move the cameras apart and match a nearby object at the same depth.
2 0 Increase the exposure offset and check whether another candidate wins.
3 8 Reverse the two costs. Watch the direction of the fitted shift.
18 4 Find two different depth edges that hide equally wide strips.
2 1 Increase disparity while keeping the error fixed. Compare the range errors.
80 3 Mirror the column around the center and compare the two rays.
115 2 Keep the measurement fixed and double its uncertainty.
720 30 Match this frame displacement at a slower speed and frame rate.
-20 8 Reverse both changes in brightness to preserve the estimated motion.
-4 3 Trace all the speeds consistent with this normal motion.
6 -12 Strengthen the third gradient without changing its time response.
48 3 Descend until the coarse displacement is small enough for a two-pixel solver.
6 -3 Make the same prediction from a shorter gap with a different speed.
8 2 Exchange the two uncertainties. Which position pulls harder?
80 20 Slide the detections toward one another until the assignment loses its margin.
240 1 Find a stride that misses the strongest rising edge entirely.
3 16 Trade input channels for filters. Does the bias count stay the same?
3 2 Match the span using twice as many layers without gaps.
128 2 Try a three-wide pool. Estimate how many border samples go unused.
1 4 Spread the same clue over a larger image. Watch its contribution shrink.
128 16 Halve the patch size twice. Compare the pair counts at each step.
2 7 Add one more competing patch. Recover the target share as closely as possible.
2 80 Use a narrower anchor to produce the same displacement.
40 80 Double the shift. Watch the intersection disappear.
60 60 Move the threshold one step below the overlap and inspect the survivors.
120 20 Shift the row and padding together. Keep the source location unchanged.
0 70 Find the first score that moves the pixel into the mask.
40 50 Enlarge only the prediction. How much does the surplus area cost?
30 50 Move the second seed and track the midpoint.
5 2 Increase tolerance until four predicted points count as matches.
4 0 Keep duplicates constant while reducing the number of real hits.
1 18 Move the earliest false alarm down the ranking and compare the gain.
8 40 Trade a rare hit for ten common hits and compare class balance.
10 50 Try a heavily skewed split. Does leakage disappear?
80 6 Change the confidence to line up with the observed hit rate.
40 35 Find the slowest worker that can keep up without accumulating delay.
1 30 Avoid a miss at the cost of extra reviews. Find the better shift.`
  .split('\n')
  .map((line) => {
    const [x, y, ...words] = line.split(' ')
    return { x: Number(x), y: Number(y), prompt: words.join(' ') }
  })
