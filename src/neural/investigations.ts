// Each row names the two coordinates of a useful reference point and an experiment to try there.
export const investigations =
  `1 2 Halve the brightness, then reverse the weight. Which edit changes the direction of the vote?
2 4 Follow the zero score through the grid. For every extra unit of light, how much noise cancels it?
-1 1 Trace the boundary between positive and negative scores. Move the bias one step and compensate with evidence.
6 1 Move one row up to see when even the narrowest part fails.
0 0.25 Lower the threshold one step to meet the score. Follow the edge of the stop region to see which side owns ties.
3 3 Cross from label three to four. Compare the jump with the jump you get at a score of one.
2 0.25 The correction just cancels the old weight. Halve the feature and find a rate that restores the cancellation.
1 0 Swap the two switches. Now bring them together along the diagonal and look for blind spots.
1 2 Reverse both signs and see if the two layers can distinguish those inputs.
1 0 Slide the hinge right until the output goes quiet. Trace the edge of the silent region.
-4 0.1 Increase the leak. Compare the changing spacing on the negative side with the positive side.
1 0.5 Raise the gain and locate the point where all the curves still meet.
-1 0.5 Reflect both controls around zero and compare the sign and size of the response.
6 2 Extend the span to five. Compare the charge at distances five, six and seven to locate the new cap.
3 5 Move the center through hour three. Compare the two positions one hour away from the peak.
0.125 1 Follow this coordinate up the map. Watch repeated folding send an exact grid point back to zero.
0 8 Move from the last column of row zero to the first column of row one. Compare their addresses.
1 -1 Exchange the two features. Check which one has the larger effect per step.
8 4 Swap input and output counts. Use the difference to locate the cost of bias terms.
1 72 Try nine examples of width eight and compare the work.
2 -1 Move the row value up one unit and the bias down one. Find another pair that gives the same output.
16 7 Move from rank seven to nine. Catch the point where factoring starts costing more than a direct layer.
1 -2 Slide across the entire row. Nudge the branch weight up one step to break the cancellation.
17 2 Double the depth. Compare the extra memory with adding sixteen examples at the original depth.
2 4 Try an overshoot of two, then four. Watch how quickly the cost grows.
4 18 Keep the extreme sale fixed. Sweep the estimate to find the middle sale, then lower the outlier to two.
3 1 Increase delta through three until the quadratic rule covers the whole miss.
0.5 0.5 Make positives three quarters of the data. Look for the best sampled forecast on the new row.
1 1 Keep the leading scores tied. Raise both together to see what happens to the third option.
800 0 Add 100 to both scores by increasing the base and check the change in the log total.
0.9 0 Raise smoothing one step at a time. See when reducing confidence to 0.8 starts helping.
0.25 1 Raise the cost of a missed parcel. Track the cheapest recall setting from row to row.
1 0.01 Compare the measured slope with two. Enlarge the step to see the error in the forward estimate.
1 0.05 Try the opposite input before increasing epsilon.
1 1 Keep the score at one by halving the feature and doubling the weight. Compare the two gradients.
0 2 Slide left and right from the center. See how much gradient survives at either extreme.
1 -2 Follow the line where the two paths cancel. Flip the side weight and compare reinforcement.
-2 1 Increase just the first error by three and inspect the mean change.
0 2 Hold the scores tied. Add competing classes one by one to see how the pressure on the target changes.
1 9 Change the factor by one step in either direction and compare the nine-layer effects.
0.5 2 Double the rate twice and follow the sign and scale of the overshoot.
0.1 10 Triple the rate and compare that change with the same experiment at curvature two.
-1 1 Reduce the memory of past motion until the new gradient reverses the direction.
1 0 Increase history while holding the current gradient fixed. Compare how far a rare feature and a frequent one move.
1 0.9 Compare the first and ninth steps. Repeat with beta 0.1 and look for the faster start.
0.2 1 Track one weight through seventeen updates. Compare with zero decay while the data gradient stays off.
4 4 Double the warmup length. Find the new step at which the schedule first reaches its ceiling.
2 3 Move one step right to restart. Compare the last pre-restart rate with that of a longer cycle.
8 0.2 Quadruple the number of inputs. Adjust the spread to bring variance back to the pinned level.
8 32 Swap the two fan counts. Find a different layer shape with the same total and compare its scale.
32 0 Compare a rectifier with a fully open negative branch. Track the initial spread at fixed width.
0.5 -2 Keep the item fixed. Increase the neighbor through two to change which side of the batch mean it falls on.
2 1 Locate the pair of adjacent features where the response changes sign. Watch the effect of gain on either side.
0 9 Disable just the residual contribution. Compare the result with a mildly negative branch across nine blocks.
4 3 Raise the limit through five. Locate the first setting that preserves the full horizontal component.
-2 0.5 Compare the two extremes where only old or only new information survives.
2 0.5 Grow the burst one photo at a time. Compare a balanced split with a nine-to-one split.
2 0.08 Track the bottom of the validation curve as the penalty shrinks. Does it stay at the same epoch?
2 0 Raise tolerance while keeping patience fixed. Find a small improvement the stopping rule now ignores.
4 0.3 Double the chance of keeping this feature and compare the required compensation.
3 0 Increase the penalty and follow the lowest sampled loss toward smaller weights.
0.25 0 Swap the fraction to three quarters. Then bring the other label closer to one and compare the two targets.
8 0 Remove seven predictors. Repeat at perfect correlation and compare how much variance the ensemble saves.
8 0.01 Increase the batch to 72. Repeat at nine percent prevalence and look for batches that still miss every rare example.
3 0 Slide the filter one place either way. Now give the center a weight of two and look for a sharper peak.
8 0 Reverse the two end pixels. Follow the neutral diagonal where the edge detector stays silent.
8 2 Increase the input two places at a time. Compare the staircase for strides two and four.
7 2 Change the image width while keeping the border fixed. Check whether the filter still preserves width.
2 3 Reproduce the same span with neighboring taps. Compare how many locations each version samples.
8 0 Swap the peak and background. Compare a lone bright spot with a lone dark spot.
2 2 Raise green by one and look for a red change that cancels it.
8 8 Double the output count first. Compare the savings with doubling just the input channels.
3 1 Compare three layers at strides one, two and three.
3 9 Triple the area. Try restoring the old mean by tripling the number of bright pixels.
1 4 Double both the shift and the side length. Compare that with doubling only the shift.
0.6 0.5 Raise the threshold to a tie. Follow the boundary where a second box survives.
6 0 Trade one hit for a miss. Compare the cost with adding one extra pixel at the original hit count.
0.25 7 Move to the halfway point and compare with the two endpoints. Look for evenly spaced values.
0 32 Unfreeze one block. Double the width and compare the added cost of that block alone.
4 64 Double the patch edge. Compare the drop in token pairs with the drop from halving the image edge.
1 -1 Increase the old state until the new state changes sign. Compare that transition with an already saturated state.
8 0.9 Lower retention by a tenth. Repeat for one step to see the cumulative effect of forgetting.
-1 1 Swap the tokens. Track the sign change, then move to a pair of identical inputs.
0.5 1 Trace the gate settings that exactly cancel the old memory. Look for memories no write gate can erase here.
4 0 Open the gate slowly. Compare the exposed value with a weaker memory at the same gate setting.
1 -1 Move the update to the midpoint. Find the setting that restores the old state for every candidate.
5 4 Extend the window by one. Compare the sudden return of credit with the gradual decay inside the window.
3 9 Hold the useful sequence fixed. Add eight padding positions and compare with the true mean of three.
2000 64 Double the vocabulary and halve the width. Check the storage cost of the new representation.
1 2 Double both coordinates. Compare this rescaling with doubling only the horizontal component.
4 4 Quadruple the width. Find the dot product that restores the original routing score.
0 8 Give the first item a stronger match. Then set its value to two and see which controls still matter.
7 0 Give the last future word a larger score. Move to position eight to remove the last unseen word.
2 8 Trade wide heads for four narrower ones without changing the combined width.
1 0.1 Grow the distance to eight. Raise frequency and watch how often the direction changes.
256 8 Double the prefix length. Try regaining the original cache size by halving the layer count.
2 1 Keep raising the gain. Inspect the residual error when the decoder can no longer match the input.
1 0 Sweep through positive noise. Compare the restoration error with the error of leaving each noisy signal alone.
1 0.1 Increase the spread. Follow the sample relative to the mean while the noise draw stays fixed.
0 1 Compare deviations in mean on either side of zero. Then compare doubling and halving the variance.
0.5 1 Double beta. Estimate how much less distortion would be needed to keep the total unchanged.
-2 1 Increase the batch to eight. Compare dilution by averaging with raising the discriminator score.
0 2 Increase retention until the original signal returns. Compare with negative noise at the same settings.
0.1 0.25 Increase the noise estimate by a quarter. Repeat with retention 0.9 and compare the reconstruction shifts.
8 0 Exchange five misses for five false alerts. Note what the unchanged accuracy leaves out.
8 4 Double the false alerts. Look for another pair with the same fraction of useful alerts.
8 2 Halve both counts. Now add just one unseen event and compare its impact on each group.
0.2 0.8 Exchange precision and recall. Compare the result with two balanced values of 0.5.
1 0 Move the positive score just above the highest negative. Compare with landing exactly on the tie.
0.8 6 Raise observed hits to eight and then nine. Compare the gap with seven hits.
0.01 0.1 Improve the smaller group to 0.9. Repeat at nine percent representation and compare the overall gains.
100 0.5 Quadruple the sample count. Compare the uncertainty with a second increase to 900.
2 8 Halve the accumulation steps and double the microbatch. Find a second configuration with the same total.
4 4 Halve the bytes per value. Account for the optimizer memory that survives the change.
64 2 Sweep segment length from two to nine. Find where saving fewer boundaries stops helping.
2 0.1 Raise the scale until clipping stops. Look for a nearby setting with less rounding error.
0.2 1 Raise the threshold by a tenth. Check whether a weight exactly at the old cutoff was kept.
4 1 Increase temperature and compare the softened share with the result for an equally negative gap.
1 1 Raise the batch to nine, then 33. Compare the gain per added item as setup costs spread out.
0.125 80 Double the fallback fraction. Try restoring the original mean by making the second model faster.
0.125 0.03 Increase the new share. Compare the benefit of fixing older errors at both ends of the grid.
0.125 0.05 Double traffic, then lower the candidate error by one percentage point. Compare expected failures.`
    .split('\n')
    .map((line) => {
      const [x, y, ...words] = line.split(' ')
      return { x: Number(x), y: Number(y), prompt: words.join(' ') }
    })
