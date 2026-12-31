import { samplePages } from '../sims/samplePages.ts'
import { rlLessons } from './course.ts'
import * as tools from './experiments.ts'
export const terms: Record<string, string> = {
  agent: 'The decision maker that observes a situation and chooses an action.',
  return: 'A sum of rewards from a given time onward, possibly discounted.',
  'discount factor': 'The fraction of a future value carried one step back.',
  truncation: 'An outside cutoff that interrupts a continuing task.',
  'reward hacking': 'Improving the measured reward by exploiting a mismatch with the intended outcome.',
  regret: 'Expected reward lost relative to a specified alternative.',
  'sample mean': 'The sum of observed outcomes divided by their count.',
  'epsilon greedy': 'A policy that mixes a greedy choice with uniform exploration.',
  'upper confidence bound': 'An optimistic score formed from an estimate and an uncertainty allowance.',
  'recency weighting': 'Giving newer measurements more influence as older weights decay.',
  'markov property':
    'Given the present state and action, earlier history provides no further predictive information about the next state and reward.',
  'transition kernel':
    'A distribution over the next state conditional on the present state and action.',
  'state value': 'Expected return starting in a state and following a specified policy.',
  'bellman equation':
    'A recursive relationship between a value and the expected immediate reward plus discounted continuation.',
  'belief state':
    'A probability distribution over hidden states given observations and previous actions.',
  'policy evaluation': 'Computing expected returns for the actions prescribed by a fixed policy.',
  'policy improvement':
    'Choosing actions that score at least as well under the current policy’s value estimates.',
  'value iteration': 'Repeatedly replacing each state estimate with its best expected one-step return.',
  'bellman residual': 'The largest absolute change produced by an exact Bellman backup.',
  'finite horizon': 'A fixed limit on the number of decisions remaining in a task.',
  'monte carlo': 'Estimating a quantity by averaging sampled outcomes.',
  'first visit': 'The earliest occurrence of a state in a particular episode.',
  'temporal difference':
    'A prediction error formed from a reward, a subsequent prediction and the current prediction.',
  'n-step return':
    'Several observed rewards followed by a discounted estimate of any remaining return.',
  'eligibility trace': 'A fading record of earlier visits used to distribute a later learning signal.',
  'q table': 'A table storing a return estimate for each state and action pair.',
  sarsa: 'An on-policy method that uses the next action sampled from the behavior policy.',
  'q-learning': 'An off-policy update that backs up the largest available next action estimate.',
  'expected sarsa': 'An update that averages possible next action values under the chosen policy.',
  'on-policy': 'Learning the value of the policy that generates the experience.',
  feature: 'A measured property of the current situation used as a model input.',
  'semi-gradient': 'An update differentiating the current estimate while treating the target as fixed.',
  relu: 'A rectified linear unit that passes positive inputs and clips negative ones to zero.',
  'huber loss': 'A loss that is quadratic near zero and linear beyond a chosen error magnitude.',
  'deadly triad':
    'The combination of off-policy data, function approximation and bootstrapping that can lead to instability.',
  'experience replay': 'Reusing stored transitions as training samples.',
  'prioritized replay':
    'Sampling stored experiences more often when their estimated learning signal is large.',
  'target network': 'A separate set of parameters used to compute steadier bootstrap targets.',
  'double dqn':
    'A deep Q-learning variant that selects the next action online and evaluates it with a target network.',
  'replay ratio':
    'The number of training updates per unit of new experience under a stated counting convention.',
  softmax: 'Converting real scores into a probability distribution by normalizing exponentials.',
  reinforce: 'A policy gradient method that weights a sampled log probability gradient by a return.',
  advantage: 'The return of an action relative to the policy’s usual value in that state.',
  gae: 'Generalized advantage estimation combines temporal difference errors with decaying weights.',
  ppo: 'Proximal policy optimization uses a surrogate objective to discourage overly large policy changes.',
  coverage: 'Evidence for the actions a target policy may choose in the states it visits.',
  'importance sampling':
    'Reweighting observations from one distribution to estimate an expectation under another.',
  'effective sample size':
    'A weight concentration diagnostic equal to squared total weight divided by the sum of squared weights.',
  'doubly robust':
    'Combining a model estimate with a weighted residual correction in off-policy evaluation.',
  canary: 'A limited rollout that gathers live evidence before expanding exposure.',
}
const notes =
  `A flat segment means the command ended before power ran out.|Limit the move by charge|Record the next state|In Drive, take two routes to the flag and compare the reward history.
The zero crossing moves one tile for each added bonus point.|Pay once on arrival|Include the final step|In Drive, take two routes to the flag and compare the reward history.
A high discount keeps the curve above four for longer.|Count intervening steps|Use zero for now|In Drive, take two routes to the flag and compare the reward history.
Larger future estimates amplify the cost of a mistaken stop.|Keep the last observation|Check the end reason|In Drive, take two routes to the flag and compare the reward history.
The slope reverses when one circuit costs more than it pays.|Subtract the round trip|Count distinct deliveries|In Drive, take two routes to the flag and compare the reward history.
Each extra visit adds exactly the current gap.|Accumulate mean gaps|Separate luck from policy|In Bandits, replay the same reward streams under three selection rules.
More history pulls each curve toward four.|Divide by the new count|Initialize each arm separately|In Bandits, replay the same reward streams under three selection rules.
More arms dilute only the random part of the leader’s share.|Add both routes to the leader|Include random repeats|In Bandits, replay the same reward streams under three selection rules.
Time increases the bonus slowly for a neglected bed.|Start with one visit|Compare on the same scale|In Bandits, replay the same reward streams under three selection rules.
Larger rates erase history faster and magnify recent noise.|Multiply retention factors|Count visits to this arm|In Bandits, replay the same reward streams under three selection rules.
Each new location adds an entire set of possible charge readings.|Pair position with energy|Exclude impossible combinations|In Forecast, change the slip chance and inspect each contribution to the backup.
Each tenth of additional slip trades part of the prize for part of a loss.|Weight every landing|Probabilities sum to one|In Forecast, change the slip chance and inspect each contribution to the backup.
The slope changes sign when the shortcut falls below five.|Average over actions|Keep later choices fixed|In Forecast, change the slip chance and inspect each contribution to the backup.
Larger continuation values translate the line upward at the discounted rate.|Add reward and continuation|Stop at a true terminal|In Forecast, change the slip chance and inspect each contribution to the backup.
With equal priors the posterior follows the symmetric sensor accuracy.|Predict then condition|Check the base rate|In Forecast, change the slip chance and inspect each contribution to the backup.
Successive sweeps make smaller and smaller changes.|Hold the policy fixed|Substitute the fixed point|In Planner, place a wall and run sweeps until the route changes.
The flat region contains all rejected actions.|Keep the stronger move|Reevaluate the new policy|In Planner, place a wall and run sweeps until the route changes.
A longer corridor delays the jump and lowers its final height.|Read the old snapshot|Discount after the entry tile|In Planner, place a wall and run sweeps until the route changes.
Near one, a tiny residual can still permit a large error.|Divide by one minus gamma|Check every state|In Planner, place a wall and run sweeps until the route changes.
The boundary follows the diagonal where available time equals travel.|Work backward from the deadline|Include unloading time|In Planner, place a wall and run sweeps until the route changes.
The failure count matters most when successful runs are scarce.|Average complete returns|Keep the failures|In Credit, switch between a true finish and a recording cutoff.
One more loop lowers this average by half a point.|Choose the visit rule|Keep trips together|In Credit, switch between a true finish and a recording cutoff.
Negative error means the prediction needs to fall.|Target minus prediction|Respect the sign|In Credit, switch between a true finish and a recording cutoff.
A high starting tail loses more value on the first few steps.|Fold from the far end|Zero a terminal tail|In Credit, switch between a true finish and a recording cutoff.
All traces agree at the current step and separate farther back.|Multiply gamma by lambda|Clear at episode end|In Credit, switch between a true finish and a recording cutoff.
The slope measures the discrepancy still left to learn.|Move partway toward the target|Leave other entries alone|In Control, train both agents with the same exploration setting and compare their paths.
Increasing the toll shifts all targets down together.|Use the sampled next action|Record all five fields|In Control, train both agents with the same exploration setting and compare their paths.
The plateau ends when north overtakes east.|Maximize over legal moves|Explore neglected exits|In Control, train both agents with the same exploration setting and compare their paths.
A severe downside makes the target more sensitive to exploration.|Weight by choice probability|Keep transition noise separate|In Control, train both agents with the same exploration setting and compare their paths.
The break-even point shifts toward zero as the rescue cost grows.|Price the downside once|Count risky exposures|In Control, train both agents with the same exploration setting and compare their paths.
Changing the slope shifts every energy score by the same amount.|Sum weighted inputs|Test an unseen region|In Network, change the terrain inputs and train a shared value estimate.
Large features amplify both the training step and its effect elsewhere.|Freeze the target|Inspect other predictions|In Network, change the terrain inputs and train a shared value estimate.
The curve stays flat until the input exceeds the threshold.|Clip negative signals|Inspect activation frequency|In Network, change the terrain inputs and train a shared value estimate.
The tail becomes steeper as the limit increases.|Use absolute error|Inspect rare failures|In Network, change the terrain inputs and train a shared value estimate.
The number of passes matters most away from unit gain.|Check amplification|Track held-out predictions|In Network, change the terrain inputs and train a shared value estimate.
Capacity shifts the point of complete replacement.|Keep recent transitions|Inspect age and coverage|In Replay, change online estimates and synchronize the target network.
Two ordinary records compete against one exceptional record.|Normalize priorities|Correct for sampling bias|In Replay, change online estimates and synchronize the target network.
The updated weight stays between the two inputs.|Blend matching weights|Measure target lag|In Replay, change online estimates and synchronize the target network.
Frozen east matters only after online east wins.|Select online then evaluate frozen|Keep action indices aligned|In Replay, change online estimates and synchronize the target network.
Batch size and update count multiply the work.|Count all sample slots|Distinguish expectation from probability|In Replay, change online estimates and synchronize the target network.
Equal scores always meet at one half.|Normalize exponential scores|Check the probability sum|In Policy, change the advantage and compare the raw and clipped objectives.
Probability near one leaves little room to reinforce the action.|Weight the log gradient|Average over sampled trips|In Policy, change the advantage and compare the raw and clipped objectives.
Every extra baseline point subtracts one from the actor signal.|Subtract a state baseline|Separate actor and critic updates|In Policy, change the advantage and compare the raw and clipped objectives.
Two steps of decay make the last contribution quadratic in lambda.|Decay successive errors|Respect episode boundaries|In Policy, change the advantage and compare the raw and clipped objectives.
Only ratios above the upper edge lose extra positive credit.|Compare both products|Reverse the plateau for losses|In Policy, change the advantage and compare the raw and clipped objectives.
More available actions require more distinct trials to cover.|Check support first|Audit each relevant state|In Audit, vary the logging policy and compare observed evidence with weighted estimates.
Rare logged actions can dominate a weighted average.|Target divided by behavior|Require positive support|In Audit, vary the logging policy and compare observed evidence with weighted estimates.
One heavy observation pulls the effective size toward one.|Square after summing on top|Check dependence separately|In Audit, vary the logging policy and compare observed evidence with weighted estimates.
Large weights amplify the effect of a misspecified prediction.|Correct the logged action residual|Separate model fitting and evaluation|In Audit, vary the logging policy and compare observed evidence with weighted estimates.
Doubling either percentage doubles the expected count.|Limit initial exposure|Stop on observed harm|In Audit, vary the logging policy and compare observed evidence with weighted estimates.`
    .split('\n')
    .map((s) => s.split('|'))
for (const [k, e] of tools.examples.entries()) {
  const input = tools.name(e.x) + ' at ' + e.xs[e.i]
  const base = e.grid[e.j][e.i]
  const row = Math.abs(e.grid[8][e.i] - base) >= Math.abs(e.grid[0][e.i] - base) ? 8 : 0
  notes[k][0] +=
    ' With ' +
    input +
    ', changing ' +
    tools.name(e.y) +
    ' to ' +
    e.ys[row] +
    ' moves ' +
    e.metric +
    ' from ' +
    base +
    ' to ' +
    e.grid[row][e.i] +
    '.'
}
const introductions = [
  'Limit travel by the available battery before recording the cost.',
  'Build the reward list and add the bonus to its last element.',
  'Move the same ten points through time with an exponent.',
  'Subtract a terminal target from the value carried across a recording cutoff.',
  'Measure how a repeatable payment changes the incentive to loop.',
  'Price repeated use of an inferior bed with the mean gap measured in tenths.',
  'Update the mean without storing any of the original readings.',
  'Turn exploratory tenths into the probability of selecting the current leader.',
  'Calculate the optimistic index of a bed with observed mean 0.4.',
  'Track how much of the original estimate survives repeated observations.',
  'Construct a table key for every location and charge level.',
  'Weight each landing by its probability and retain the negative sign of a fall.',
  'Average future returns under a randomized first decision.',
  'Convert the toll into a signed reward before adding the discounted valley value.',
  'Normalize the two joint probabilities to recover the chance of ice after blue.',
  'Repeat a one-state Bellman backup from a zero estimate.',
  'Compute only the improvement obtained by accepting a better move.',
  'Rebuild the whole corridor from a frozen copy on each pass.',
  'Translate a measured residual into a worst-case value error.',
  'Check reachability before comparing the two terminal prizes.',
  'Give a failed trip the same statistical weight as a successful trip.',
  'Enumerate returns in reverse visit order so the first visit appears last.',
  'Compute a signed surprise after a single costly move.',
  'Fold a sequence of travel costs backward from a predicted continuation.',
  'Measure one visit’s remaining weight before applying a new prediction error.',
  'Update just the action selected at this fork.',
  'Charge the cost now and discount the selected continuation once.',
  'Compare two possible exits before adding their best discounted value.',
  'Average both exits using the probabilities of an exploring controller.',
  'Compare the travel savings with the expected cost of one possible rescue.',
  'Compute a dot product to expose the contribution of each sensor.',
  'Apply a weight correction learned on one tile to a second tile.',
  'Inspect the positive part of the sensor signal after subtracting a bias.',
  'Split a prediction error into a quadratic core and a linear tail.',
  'Iterate an error multiplier without adding new disturbances.',
  'Append fresh transitions to a full queue and count surviving old examples.',
  'Normalize one rescue priority against two equally weighted routine transitions.',
  'Update one target parameter using a convex combination.',
  'Choose by the online row and gather from the same column of the frozen row.',
  'Count sample slots across a block of optimizer steps before averaging over storage.',
  'Use the two-action softmax to translate a preference gap into a sampling probability.',
  'Measure a single contribution to the east score before applying a step size.',
  'Center two trip outcomes against a state-specific forecast.',
  'Combine three errors by their temporal distance from the landing.',
  'Implement the positive-advantage branch and compare the plateau with the raw product.',
  'Count unseen actions under the most optimistic schedule for the trial budget.',
  'Convert two probabilities in tenths into the weight of one observed action.',
  'Square the total separately from the individual weights and compare the two sums.',
  'Use the prediction for the recorded move when computing the residual.',
  'Convert percentages twice, first for exposure and then for conditional risk.',
]
export const taught = samplePages(rlLessons, tools, terms, notes, introductions)
