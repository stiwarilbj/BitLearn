// Unit order. Select a lesson calculation, then supply evidence, design decisions and failure drills.
export const briefs =
  `7|The jammed loading dock|A dock conveyor jams when two limit switches disagree. Design an alarm that also works during partial contact.|Can you explain why a single linear score fails and defend a better representation?
What does a switch send?|Each controller reports a continuous value from zero to one.|Sensors|Record both channels together with timestamps. Verify the scale on an empty belt.
What should stop the belt?|Opposite ends of the range always require inspection.|Difference|Build two opposite rectifiers. Add the positive differences to obtain a symmetric measure.
Who sets the limit?|Maintenance has labeled traces from thirty jams.|Alarm|Replay traces before choosing a cutoff. Report missed jams and nuisance stops per shift.
Timing|The two channels arrive 40 milliseconds apart. Is that a jam?|Stop on any nonzero difference.|Align readings by acquisition time, limit the acceptable skew and route stale pairs to a separate fault state.
Drift|One switch now tops out at 0.7. How will you catch this?|Lower the alarm threshold everywhere.|Measure both endpoints during known states. Alert on drift and validate any recalibration against recorded jams.
6|Rush hour, twice|Build a small neural feature for delivery demand around train arrivals. The team needs predictable behavior between stops.|Can you express a local response with hinges and identify where extrapolation fails?
What does the curve look like?|Demand peaks at the arrival and fades within two hours.|Clock|Convert timestamps to local hours relative to each train. Keep day boundaries explicit.
Are peaks symmetric?|The morning reference is symmetric within measurement noise.|Hinges|Build a triangular feature from distance and a rectifier. Validate at the center and both edges.
How will we judge it?|Understaffing during an arrival is the most expensive mistake.|Staffing|Compare staffing shortfalls around peaks with a constant demand baseline on unseen days.
Timetable|A second train now arrives three hours later. Can one peak cover both?|Double the width of the morning peak.|Add a separate shifted feature and inspect the overlap. Widening alone predicts a crowd during a quiet gap.
Midnight|The last train is delayed past midnight. What fails?|Clip the arrival to the end of the day.|Compute elapsed time on an absolute timeline before mapping to the local schedule. Test both sides of midnight.
5|The tiny recommender|An on-device ranker has room for only 1,600 weights in a square projection. Decide whether a learned bottleneck can fit.|Can you translate a parameter limit into a rank decision and defend the quality trade?
Which layer dominates?|A square map with up to 64 channels runs on every item.|Profile|Measure the dense baseline on the slowest phone and isolate the projection cost.
What is included?|The limit covers projection weights only. Biases are separate.|Factor|Replace the square matrix with two thin maps. Use the savings to check the original count against the cap.
What matters to users?|The first five suggestions must stay relevant.|Rank|Compare top five relevance with a dense teacher. Stratify by new and returning users.
Latency|Storage shrank but time doubled. Do you keep it?|Assume the device needs a warm restart.|Profile both multiplications and the intermediate write. Benchmark fused execution and a smaller single map before shipping.
Quality|Rare categories vanish. What evidence would change your design?|Use the average relevance gain.|Measure per category recall and the energy discarded by compression. Try a wider intermediate space within the cap or compress a different layer.
7|Parcel triage|Route suspicious parcels to a limited review queue. Finance gives you a cost per miss and operations gives you a hard staffing cap.|Can you separate training loss from the economics of the final operating point?
How many events?|A planning batch contains forty actual positives.|Audit|Collect outcomes for a random sample of cleared parcels as well as reviewed ones.
How many false alerts?|For sizing, use eighty times recall squared. A review costs one unit.|Cost curve|Sweep recall and charge the agreed cost per miss. Keep a separate count of all reviews.
How big is the queue?|At most seventy parcels can be opened per batch.|Dispatch|Reject settings where forty times recall plus expected false alerts exceeds seventy.
Surge|Positive volume doubles at the holidays. What changes?|Keep the cutoff because the network is unchanged.|Recalculate queue demand with fresh prevalence and measured false alert rates. Set an overflow policy before the surge.
Labels|Only reviewed items have labels. Is the estimated recall usable?|Treat every cleared item as a negative.|Reserve audit capacity for a random sample of cleared items. Estimate misses with sampling weights and show an uncertainty range.
1|A faulty backward pass|Training stops improving after a cubic activation is added. Decide whether its custom derivative is wrong before spending another training day.|Can you isolate a local gradient bug from floating point noise?
What is the smallest reproduction?|One scalar cubic gives the same discrepancy.|Isolate|Freeze data and remove stochastic layers. Log the exact incoming value and upstream derivative.
What precision is available?|The reference machine supports double precision.|Probe|Compare centered differences with three times the input squared using several probe distances.
When may we restart?|The reviewer needs a regression case and a reason for the threshold.|Verify|Check absolute error near zero and relative error elsewhere. Repeat on a tiny composed loss.
Randomness|Two identical forward calls disagree. What do you check?|Increase the tolerance until the test passes.|Snapshot the random state and disable changing statistics. Confirm repeatability before subtracting close outputs.
Branches|The scalar passes but the full graph fails on a reused feature.|Throw out the activation implementation.|Check gradient accumulation with two known branches. Compare the sum with a perturbation of the shared source.
1|The runaway trainer|A forecasting network oscillates after adding new features. The team wants a learning rate by the next scheduled run.|Can you reason about curvature and choose a bounded experiment?
Where does it oscillate?|One direction is ten times as steep as the other.|Geometry|Project updates onto steep and flat directions. Check whether a step crosses the valley.
What is fixed?|Both coordinates start at one and share a rate.|Rate|Sweep the rate below and above twice the reciprocal of the steep curvature. Compare loss across multiple steps.
What is the run budget?|Only three full runs fit tonight.|Trials|Spend a short pilot on feature scaling, then compare the baseline and two stable rates with fixed seeds.
Rollback|Resuming an old checkpoint changes the first step. Why?|Restore just the network weights.|Restore momentum, scheduler and step count. Compare the next update on one saved batch before restarting the stream.
Spikes|Most steps are fine but one batch dominates the run.|Drop the offending batch permanently.|Check data validity and gradient norms. Try global clipping with logs of how often it activates and evaluate the rare examples.
3|Night shift mismatch|A factory classifier passes validation but changes its predictions when several camera feeds share a batch.|Can you diagnose normalization state without retraining the entire model?
Which input changes?|One identical frame changes when other feeds arrive.|Replay|Fix the frame and vary its neighbors. Record activations before and after normalization.
What mode runs in production?|A custom serving wrapper loads a training checkpoint.|Statistics|Verify evaluation mode and stored channel statistics. Compare single and mixed batches under both modes.
What is the rollout risk?|Night shift has only one live camera.|Canary|Replay single camera traffic and report daytime and nighttime errors separately.
New camera|Changing modes fixes coupling but not the dark images.|Refresh running means on every customer request.|Compare brightness distributions with the calibration set. Refresh offline on approved representative samples and verify both shifts.
Tiny batches|Training must shrink to one image per worker. How do you adapt?|Expect gradient accumulation to fix batch statistics.|Check spatial sample count. Compare synchronized statistics or group normalization with the old pipeline on a controlled split.
0|Wildlife without leakage|A classifier identifies animals from burst photography. Validation accuracy looks implausibly good and field crews report many misses.|Can you design an evaluation split that represents an actual future deployment?
Where do labels come from?|Each camera captures several photos of one visit.|Group|Reconstruct visit identifiers from timestamps and camera identity. Detect duplicates across folders.
How was the split made?|Frames went into train and test independently.|Split|Estimate the probability of a shared visit. Rebuild the split by visit and keep a separate camera holdout.
Where will it run?|The next deployment uses cameras in a different valley.|Validate|Report errors per new location and per animal species. Keep one untouched valley for the final check.
Metadata|Visit identifiers are missing in an old export.|Randomize the filenames and split again.|Use conservative camera and time groups. Quarantine ambiguous duplicates and report coverage lost to grouping.
Rare species|All examples of one animal live at one site.|Move a few images across the boundary.|Report the unsupported slice explicitly. Collect a second site or narrow the generalization claim before deployment.
7|The camera power limit|A battery camera needs a cheaper detector while keeping small animal recall. Compare a dense filter bank with a split convolution.|Can you explain compute savings and the constraints imposed on the filters?
What kernel runs now?|A three by three filter maps each input channel to every output.|Profile|Count coefficients per spatial position and measure time spent in this layer.
Which operators are supported?|The chip can run depthwise and pointwise filters.|Split|Use one spatial kernel per channel followed by a learned channel mixer. Compare parameter totals.
Which constraint wins?|A missed small animal is worse than a modest power increase.|Device|Benchmark the full pipeline on battery and check recall by object area before accepting the change.
Bandwidth|The chip saves products but drains faster. How is that possible?|Promise savings based on the multiply count.|Measure intermediate writes and memory traffic. Compare a fused implementation under sustained recording.
Detail|Fine textures no longer activate the detector.|Increase stride to regain speed.|Test several spatial filters per channel or restore a dense first block. Compare small object recall under the same energy budget.
2|Bicycles at the curb|An object detector triggers a rental count when a bicycle overlaps a marked zone. Decide how localization errors affect the count.|Can you relate box geometry to errors on differently sized objects?
What are the labels?|Auditors drew square reference boxes on sample frames.|Measure|Separate localization failures from missing detections and count both by box size.
How does the camera move?|A mounting vibration causes mostly horizontal shifts.|Overlap|Sweep the offset and compare intersection over union across several side lengths.
What decision follows?|Duplicate counts also trigger unnecessary collection trips.|Count|Track identities across frames. Evaluate counts as well as box overlap on a held out route.
Crowding|Two bikes parked side by side overlap. One disappears.|Suppress any pair with a shared pixel.|Tune suppression with crowded examples. Compare a score decay method and inspect counts after tracking.
Small boxes|The distant bikes fail the overlap threshold first.|Use one lower threshold for everything.|Plot overlap against pixel error by size. Improve resolution or calibrate the criterion to the actual counting decision.
6|The disappearing cue|A speech model misses negations when the relevant word comes much later. The team processes long audio in short chunks.|Can you distinguish retained state from available credit during training?
Is state reset between chunks?|The hidden value is carried over but detached.|Trace|Measure accuracy by cue distance and mark every chunk boundary on the trace.
What limits training?|We can save at most nine recurrent transitions in the toy trace.|Credit|Compare the signal inside the backward window with the same cue just beyond it.
Can the labels change?|A reviewer can mark the cue as well as the final decision.|Supervise|Add an auxiliary short range objective and compare with longer unrolls on selected examples.
Boundaries|Errors spike exactly at chunk starts. What do you inspect?|Replace every recurrent cell immediately.|Verify stream identity, padding masks and hidden state handoff. Compare with a continuous run on one clip.
Cost|Longer windows fix the issue but double memory.|Cut the audio context at inference too.|Try recomputation or occasional long unrolls. Track cue distance accuracy separately from throughput.
4|The clairvoyant captioner|Offline caption accuracy is extraordinary but live captions are poor. Check whether the decoder has been reading words that have yet to arrive.|Can you prove causal behavior with a counterfactual input?
What can a query see?|A position may see itself and all earlier input tokens.|Prefix|Map labels to shifted inputs and document exactly which token is being predicted.
Where is masking applied?|The current code zeros future values after normalization.|Mask|Exclude future scores before softmax. Measure forbidden attention mass and verify visible weights sum to one.
What would prove the fix?|The reviewer wants an automated prefix check.|Replay|Perturb the suffix while keeping the prefix fixed and compare every earlier logit in evaluation mode.
Cache|A cached decode disagrees with full causal replay.|Clear the cache after every word.|Compare position offsets and key lengths step by step. Confirm the new token sees the full cached prefix once.
Padding|A short sample produces an invalid number on a padded row.|Replace every invalid output with zero afterward.|Identify completely masked rows and skip their normalization. Exclude padded queries from the loss and test mixed lengths.
7|Faint details in a restoration|A denoising model produces wildly different clean predictions near the noisiest timesteps. Decide whether the noise estimator or reconstruction formula is responsible.|Can you explain where an error is amplified during inversion?
What is the model predicting?|One scalar noise coordinate per observed coordinate.|Target|Confirm that training and sampling use the same prediction convention on a known synthetic pair.
What schedule is used?|Retention is cumulative from the clean image.|Invert|Compare the clean estimate across retention levels for one fixed perturbation of the predicted noise.
What is costly?|A full sampling run takes minutes per image.|Inspect|Run cheap single step probes before comparing complete trajectories from the same random seed.
Schedule|Changing the number of steps broke the preview.|Reuse the old array by numeric index.|Match noise levels across schedules and test a forward then inverse calculation using known noise.
Diversity|The cleanest output always looks like the same image.|Choose the sharpest example for the report.|Evaluate multiple seeds per condition, compare reconstruction with diversity and inspect rare subjects separately.
5|Can we trust the score?|A recommendation model reports a 90 percent chance of a click. Product wants to use the number directly to reserve inventory.|Can you separate rank quality from probability quality?
What does a positive mean?|A click within one day of an impression.|Labels|Wait for complete observation windows and define how repeated clicks count.
How many examples are available?|The pilot contains ten observations in each confidence bucket.|Reliability|Compare mean predicted scores with empirical rates and show the uncertainty from small buckets.
Who sees the policy?|Initially only returning customers.|Decision|Validate on that slice and simulate inventory costs across thresholds before a staged launch.
Ranking|A recalibration leaves ranking unchanged. Was it pointless?|Reject any change with identical ranking.|Compare log loss and reliability on a fresh split. A monotone change can improve a probability based decision without changing order.
Feedback|Only displayed items can receive a click.|Assume hidden products would never be clicked.|Create a bounded randomized exposure sample and log selection probabilities. Evaluate on comparable traffic.
9|The Friday launch|A candidate model could reduce errors on 8,000 requests per hour. Operations will pause a rollout if expected extra failures exceed twenty per hour.|Can you put a numerical limit on exposure and still protect small user groups?
What is the baseline?|The current system fails on three percent of requests.|Control|Keep a concurrent randomized control and verify that both arms log outcomes consistently.
How bad could it get?|The conservative scenario has nine percent candidate error.|Exposure|Sweep traffic shares against plausible candidate rates. Check the first nonzero grid step against the budget.
Can we stop immediately?|Labels arrive an hour later but latency arrives immediately.|Rollback|Start below the first grid step if necessary. Use a shadow phase, immediate latency guardrails and delayed outcome checks.
Budget|Even one eighth traffic is too much. What is safe in expectation?|Round up to the smallest preset.|At a six point excess rate allow at most 20 divided by 480 of traffic. Start lower and reserve margin for uncertainty.
Segments|Overall errors improve but a small device group regresses.|Promote on the overall average.|Hold that group on the previous version, verify sample size and investigate preprocessing before increasing exposure.`.split(
    '\n',
  )
