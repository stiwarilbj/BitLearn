import { build, fill, match, place, primer, rank, sketch, sort, spot, type Play } from './model.ts'

export const machine: Record<number, Play> = {
  // Learning from Data
  2: primer(
    'A model reads some columns and predicts another. The ones it reads are features, and the one it predicts is the label.',
    sort(
      'You want to predict what an apartment will sell for. Where does each column belong?',
      'Feature|Label|Useless',
      'Area in square meters>0|Number of rooms>0|Sale price>1|Color of the listing’s font>2',
      'What would you know before the sale, and what are you trying to find out?',
      'Area and rooms are known in advance and tell you something. The price is the answer. The font color is a column too, but nothing about the apartment depends on it.',
    ),
  ),
  3: primer(
    'A pattern is only worth using if it fits every example, not just the first one you check.',
    fill(
      'One rule explains all three trips. Fill it in.',
      '2 hours → 10 km, 3 hours → 15 km, 6 hours → 30 km. So distance = time × [5], and 4 hours gives [20] km.',
      '4|8|24',
      '“Add 8” explains the first trip. Does it explain the second?',
      'Multiplying by five fits all three, so it is a fair bet for a fourth. A rule that fits one row is a coincidence waiting to be found out.',
    ),
  ),
  4: primer(
    'Once a model has found a trend, predicting means following it to a point nobody has measured yet.',
    place(
      'Weekly demand was 12, then 16, then 20. If the trend holds, what comes in week 4?',
      [0, 40, 24],
      ' units',
      'By how much does demand grow each week?',
      'Four more each week makes 24. The model has never seen week 4. It is betting that the pattern continues.',
    ),
  ),
  5: primer(
    'Ask what the answer looks like. If it is an amount, you have regression. If it is one of a few names, you have classification.',
    sort(
      'Sort these predictions by the kind of answer they give.',
      'Regression|Classification',
      'Minutes until a machine overheats>0|Tomorrow’s temperature>0|Is this email spam?>1|Which bird is in the photo?>1|The digit in a scanned zip code>1',
      'Would it make sense to be off by 0.5?',
      'The digit is the tricky one. It is written as a number, but a 7 is not “more” than a 4. It is one of ten names.',
    ),
  ),
  7: primer(
    'Without labels, there is no right answer to imitate. What a model can still do is notice which examples resemble each other.',
    sort(
      'You have purchase records and no labels. What can come from the data alone?',
      'Possible|Needs more than this',
      'Groups of shoppers who buy alike>0|Items often bought together>0|Which shoppers are students>1|Who will cancel next month>1',
      'Could you check the answer using nothing but purchases?',
      'Similarity is in the data. Being a student or canceling is not, unless somebody recorded it for at least some customers.',
    ),
  ),
  // Data and Leakage
  9: primer(
    'A model can get a perfect score by remembering every row it was shown. Rows it has never seen tell a different story.',
    match(
      'Three scores for the same decision tree. Match each one with what it tells you.',
      '100% on its own training rows=It has a good memory|68% on rows it never saw=How it will probably do in real life|84%, the average of the two=Nothing you can use',
      'Which rows could the tree have memorized?',
      'Only the unseen rows resemble real life. Averaging in the training score just mixes a useful number with a flattering one.',
    ),
  ),
  10: primer(
    'Deeper trees fit the training data ever more closely. Validation error shows when that stops being useful.',
    sketch(
      'Sketch the validation error as a tree grows from depth 1 to 12. It is best around depth 5.',
      '1|3|5|8|12',
      '95357',
      ['Tree depth', 'Validation error'],
      'It should fall, reach its lowest point at depth 5, then rise.',
      'Too shallow misses the pattern, and too deep learns the noise. The bottom of the U is the depth you want.',
    ),
  ),
  11: primer(
    'A leak is a column that already contains the answer. It makes a model look brilliant until the day you need it.',
    spot(
      'You must predict refunds at the moment of purchase. Tap every column that would not exist yet.',
      'Price|Category|Refund date|Day of the week|Reason for return|Country',
      '24',
      3,
      'Imagine you are at the checkout. What can you fill in?',
      'Both columns are filled in only after a refund happens. A model using them would be reading the answer, and at the checkout they would be empty.',
    ),
  ),
  14: primer(
    'Preparing the data is part of the model. Whatever you measure for it has to come from the training rows only.',
    fill(
      'Training values are 2, 4 and 6. Validation values are 9 and 11. Center them all the right way.',
      'The number to subtract is the [training] mean, which is [4]. The validation value 9 then becomes [5].',
      'overall|10|6|3',
      'The validation rows are playing the part of the future. Can you know their average yet?',
      'In real use you will have only the training mean at hand. Using it everywhere keeps the test honest.',
    ),
  ),
  15: primer(
    'When a value is missing, you can fill in something typical. The median is a good choice if the data has a few extremes.',
    place(
      'Observed values are 5, 6, 7, 9 and 400. What would you fill in for a missing one?',
      [0, 12, 7],
      '',
      'Line up the values and take the middle one.',
      'The median is 7, and it would still be 7 if the 400 were 4 million. The mean would be 85.4, which resembles none of the values.',
    ),
  ),
  // Regression
  17: primer(
    'If you may only give one number for everything, some numbers do better than others. With squared errors, the balance point wins.',
    place(
      'Values are 2, 4 and 9. Which single guess gives the smallest total of squared errors?',
      [0, 12, 5],
      '',
      'Try the average.',
      'The mean, 15 ÷ 3 = 5, gives errors of 3, 1 and 4, for a total of 26. Guessing the middle value, 4, gives 29.',
    ),
  ),
  18: primer(
    'A line needs two facts: where it starts, and how steeply it climbs.',
    match(
      'A taxi fare is $2 plus $3 for each mile. Match each part.',
      'Intercept=$2|Slope=$3|Fare for 1 mile=$5|Fare for 4 miles=$14',
      'What do you pay before the taxi moves?',
      'The intercept is the price at zero miles, and the slope is what each extra mile adds. Those two numbers settle every fare.',
    ),
  ),
  19: primer(
    'A residual is what really happened minus what the model said. Its sign tells you which way the model was wrong.',
    sort(
      'Sort these by the sign of the residual, observed minus predicted.',
      'Positive|Zero|Negative',
      'Said 5, was 8>0|Said 10, was 11>0|Said 6, was 6>1|Said 9, was 4>2',
      'If the truth is higher than the guess, the residual is positive.',
      'Positive means the model guessed too low, negative that it guessed too high. Throwing the sign away loses that clue.',
    ),
  ),
  20: primer(
    'Squaring an error makes big mistakes count far more than small ones.',
    rank(
      'Each model made two errors. Rank them by mean squared error, best first.',
      'Errors 1 and 1|Errors 2 and 2|Errors 0 and 4|Errors 0 and 6',
      ['Lowest MSE', 'Highest MSE'],
      'Square each error, then take the average.',
      'The averages are 1, 4, 8 and 18. Two errors of 2 and one error of 4 add up to the same amount, but squared loss dislikes the single big miss twice as much.',
    ),
  ),
  23: primer(
    'A model can be linear and still draw a curve. The trick is to feed it a transformed input.',
    sketch(
      'Sketch y = x² for x from 0 to 4.',
      '0|1|2|3|4',
      '01259',
      ['x', 'y'],
      'The values are 0, 1, 4, 9 and 16. Which gaps are largest?',
      'Plotted against x, this bends. Plotted against x², the same points form a straight line, so a linear model can handle it.',
      1,
    ),
  ),
  // Optimization
  25: primer(
    'A loss curve shows how bad the predictions are for each possible weight. Training looks for the bottom.',
    sketch(
      'The loss is (weight − 3)². Sketch it.',
      '0|1|2|3|4|5|6',
      '9410149',
      ['Weight', 'Loss'],
      'At which weight is the loss zero?',
      'The bowl touches zero at weight 3 and rises equally on both sides. Real loss surfaces are lumpier, but the goal is the same.',
      1,
    ),
  ),
  26: primer(
    'The slope tells you which way is up. To make the loss smaller, go the other way.',
    sort(
      'You know only the slope of the loss at your current weight. Which way should the weight move?',
      'Increase it|Decrease it|Leave it',
      'Slope +6>1|Slope +0.5>1|Slope −4>0|Slope 0>2',
      'A positive slope means that the loss grows as the weight grows.',
      'Always step against the slope. Its size suggests how far to go, and its sign tells you which way.',
    ),
  ),
  27: primer(
    'Every step of gradient descent is the same small sum: old weight, minus the learning rate times the slope.',
    fill(
      'The weight is 8, the slope is 6 and the learning rate is 0.5. Take one step.',
      'new weight = 8 − 0.5 × [6] = 8 − [3] = [5]',
      '11|0.5|2',
      'First work out how far to move.',
      'The slope says how steep it is here, and the learning rate says how much of that to trust. Half of 6 is a step of 3.',
    ),
  ),
  28: primer(
    'The learning rate is the length of your stride. Too short and you barely move, too long and you leap over the valley.',
    match(
      'Four training runs. Match each loss history with its learning rate.',
      '9, 8.9, 8.8, 8.7=Far too small|9, 4, 1.5, 0.6=About right|9, 2, 9, 2=Hopping back and forth|9, 20, 55, 160=Far too large',
      'Which of them ends up worse than it began?',
      'A loss that grows is diverging. Making the stride shorter usually fixes it at once.',
    ),
  ),
  31: primer(
    'Training longer always looks good on the training data. On fresh data, there is usually a best moment to stop.',
    spot(
      'These are validation losses by epoch. Tap the checkpoint you should keep.',
      'Epoch 1: 0.90|Epoch 2: 0.61|Epoch 3: 0.48|Epoch 4: 0.41|Epoch 5: 0.44|Epoch 6: 0.52',
      '3',
      3,
      'Lower is better. Later is not automatically better.',
      'Epoch 4 has the lowest validation loss. After that, the model is learning details of the training rows that don’t carry over.',
    ),
  ),
  // Classification
  33: primer(
    'A classifier gives you a score. Someone still has to decide how high is high enough.',
    spot(
      'The alarm rings at scores of 0.6 or more. Tap every record that sets it off.',
      'A: 0.35|B: 0.60|C: 0.59|D: 0.82|E: 0.12|F: 0.71',
      '135',
      3,
      '“Or more” includes 0.6 itself.',
      'B makes it exactly, and C misses by a hair. The two are nearly the same case, yet the threshold treats them as opposites.',
    ),
  ),
  35: primer(
    'A raw score can be any number. The sigmoid squeezes it into a probability between 0 and 1.',
    sketch(
      'Sketch the probability for raw scores from −4 to 4.',
      '−4|−2|0|2|4',
      '01589',
      ['Raw score', 'Probability'],
      'A score of 0 means no opinion either way.',
      'It is an S-curve through 50% at zero. The probabilities are about 2%, 12%, 50%, 88% and 98%, and they never quite reach 0 or 100%.',
      1,
    ),
  ),
  36: primer(
    'With several classes, the usual rule is to pick the one with the highest probability. It wins even when it isn’t convincing.',
    match(
      'Match each set of probabilities with what it is telling you.',
      'Cat 98, dog 1, fox 1=A confident cat|Cat 34, dog 33, fox 33=Cat wins, but it is a guess|Cat 48, dog 50, fox 2=Between dog and cat',
      'Look at the gap between first and second place.',
      'The first two both produce the answer “cat”. If you report only the winner, you hide the difference between knowing and guessing.',
    ),
  ),
  37: primer(
    'Log loss grades confidence. Being unsure and wrong costs a little. Being certain and wrong costs a lot.',
    rank(
      'It really did rain. Rank these forecasts from smallest penalty to largest.',
      '95% rain|60% rain|30% rain|1% rain',
      ['Smallest penalty', 'Largest penalty'],
      'How much chance did each forecast give to what happened?',
      'The penalties are about 0.05, 0.51, 1.2 and 4.6. The last forecast said rain was almost impossible, and it pays for that.',
    ),
  ),
  38: primer(
    'Moving the threshold trades one kind of mistake for the other.',
    sort(
      'You raise the threshold from 0.4 to 0.7. What can happen to each of these?',
      'Can only go down or stay|Can only go up or stay',
      'Number of cases flagged>0|False alarms>0|Real cases caught>0|Real cases missed>1',
      'A stricter rule can never flag somebody the looser rule let through.',
      'Being stricter means fewer flags of every kind. You lose some false alarms, and usually some real cases along with them.',
    ),
  ),
  39: primer(
    'Two mistakes are rarely equally bad. Put a price on each one and add up the bill.',
    build(
      'A missed case costs $10 and a false alarm costs $1. Which mistakes add up to $23?',
      'One miss:10|Another miss:10|Three false alarms:3|Five false alarms:5',
      23,
      ' dollars',
      'Start with the misses.',
      'Two misses cost more than twenty false alarms would. With prices like these, it pays to accept quite a few false alarms.',
    ),
  ),
  // Generalization
  41: primer(
    'The gap between training error and validation error says a lot about a model.',
    match(
      'Match each pair of errors with a diagnosis.',
      'Training 1%, validation 24%=Memorized its examples|Training 22%, validation 23%=Too simple for the job|Training 7%, validation 8%=Healthy',
      'First ask whether it can do the training data at all. Then compare.',
      'High on both means that it never got the pattern. Low on one and high on the other means it learned the wrong thing very well.',
    ),
  ),
  42: primer(
    'A model can be too stiff to follow the shape of the data. More training won’t help, because the model has no way to bend.',
    sort(
      'The data follows a clear curve and the model is a straight line. Which steps could help?',
      'Could help|Won’t help',
      'Add x² as an input>0|Use a more flexible model>0|Collect 100 times more of the same data>1|Train the line for longer>1',
      'Which of these lets the prediction bend?',
      'The best possible line is still a line. Only the changes that give the model more shape can reduce the error.',
    ),
  ),
  43: primer(
    'With enough flexibility, a model fits even the noise. Its training error then says little about how good it is.',
    sketch(
      'Sketch the training error as a model becomes more and more flexible.',
      '1|3|5|7|10',
      '86320',
      ['Flexibility', 'Training error'],
      'Can extra flexibility make it harder to fit the same points?',
      'It keeps falling, all the way to zero if you let it. Validation error turns around somewhere on the way, which is why you need both curves.',
    ),
  ),
  45: primer(
    'Regularization adds a charge for large weights, so a model has to earn its complexity.',
    rank(
      'The total cost is loss + weight². Rank these models, cheapest first.',
      'Loss 3, weight 2|Loss 8, weight 1|Loss 1, weight 4|Loss 0, weight 5',
      ['Cheapest', 'Most expensive'],
      'Square each weight before adding.',
      'The totals are 7, 9, 17 and 25. The model with a perfect fit comes last, because it needed such a large weight to get there.',
    ),
  ),
  47: primer(
    'One validation split can be lucky. Cross-validation takes turns, so every row gets to be the test once.',
    fill(
      'Three folds have errors of 6%, 9% and 15%. Summarize them.',
      'Each row is used for validation [once]. The average error is [10]%, and the folds differ by up to [9] points.',
      'three times|15|30',
      'Add the three errors and divide by three.',
      'The spread matters as much as the average. A single split might have told you 6% or 15%, and you wouldn’t have known how lucky you were.',
    ),
  ),
  // Trees and Ensembles
  49: primer(
    'A decision tree is a game of yes-or-no questions. Each example follows exactly one path to an answer.',
    match(
      'Rule: is the size below 6? If yes, green. If not, ask whether it is heavy: heavy is red, light is orange. Follow each one.',
      'Size 5, heavy=Green|Size 6, light=Orange|Size 9, heavy=Red',
      'Is 6 below 6?',
      'The heavy one with size 5 never reaches the second question. And 6 is not below 6, so it goes on to the next one.',
    ),
  ),
  50: primer(
    'A leaf is pure when everything that landed there has the same label.',
    spot(
      'Tap every pure leaf.',
      '● ● ● ●|● ▲ ● ●|▲ ▲|● ▲ ▲|●|▲ ●',
      '024',
      3,
      'Even a leaf with one example can be pure.',
      'Three leaves contain a single shape. The lone circle counts as pure too, but one example is thin evidence for a rule.',
    ),
  ),
  51: primer(
    'Gini impurity measures how mixed a group is: 2 × p × (1 − p), where p is the share of one class.',
    sketch(
      'Sketch the impurity as the share of blue goes from none to all.',
      '0%|25%|50%|75%|100%',
      '07970',
      ['Share of blue', 'Impurity'],
      'When is a group as mixed as it can be?',
      'It peaks at a fifty-fifty mix and is zero at both ends. An all-coral group is as pure as an all-blue one.',
      1,
    ),
  ),
  54: primer(
    'A forest asks many trees and goes with the majority. A single tree’s odd mistake gets outvoted.',
    build(
      'Nine trees vote on a photo. Which groups together make exactly the smallest majority?',
      'Trees that saw fur:3|Trees that saw whiskers:2|Trees that saw a leash:4',
      5,
      ' votes',
      'What is the smallest number that beats half of nine?',
      'Five of nine wins. The trees looked at different things and made different mistakes, and that is what makes the vote worth taking.',
    ),
  ),
  55: primer(
    'Boosting works like touching up a painting. Each new model fixes part of what is still wrong.',
    fill(
      'The target is 10 and the models so far predict 7. Add one more, using half of its correction.',
      'The next model learns the leftover [3]. Half of it is [1.5], so the new prediction is [8.5].',
      '7|10|−3',
      'The leftover is target minus prediction.',
      'It moves closer but not all the way. Small, careful corrections usually end up generalizing better than one big jump.',
    ),
  ),
  // Neighbors and Margins
  57: primer(
    'Nearest-neighbor methods have a simple belief: things that are close together are probably alike.',
    rank(
      'You stand at 5 on a number line. Rank these points, nearest first.',
      'B at 6|C at 8|A at 1|D at 12',
      ['Nearest', 'Furthest'],
      'Direction doesn’t matter, only distance.',
      'The distances are 1, 3, 4 and 7. With k = 1, B alone decides the answer. With k = 3, C and A get a say as well.',
    ),
  ),
  58: primer(
    'k is the number of neighbors you ask. Asking one is quick but risky, since that one may be wrong.',
    place(
      'The nearest neighbor is mislabeled as coral, and all the others are blue. What is the smallest odd k that gives the right answer?',
      [1, 9, 3],
      '',
      'How many correct neighbors do you need to outvote one wrong one?',
      'With k = 3, two blues beat the one coral. Larger values also work here, but in a crowded area they start to ask strangers.',
      2,
    ),
  ),
  59: primer(
    'Straight-line distance is the Pythagorean theorem in action.',
    fill(
      'How far is it from (1, 2) to (4, 6)?',
      'Across: [3]. Up: [4]. Distance = √(9 + 16) = [5].',
      '7|25|6',
      'Subtract the coordinates first.',
      'You would walk 7 along the streets, but a bird flies 5. The same formula works with a hundred coordinates.',
    ),
  ),
  60: primer(
    'Distance adds up differences. A column with huge numbers can drown out all the rest.',
    sort(
      'Two people are compared using raw numbers. Which column has a real say in the distance?',
      'Dominates|Barely counts',
      'Income: 40,000 and 52,000>0|Age: 20 and 70>1|Children: 0 and 4>1',
      'Compare the size of the differences: 12,000, 50 and 4.',
      'A difference of 50 years vanishes next to 12,000 dollars. Put all columns on a similar scale and age matters again.',
    ),
  ),
  61: primer(
    'Many boundaries can separate two groups. The safest one keeps its distance from both.',
    place(
      'The last blue point is at 3 and the first coral point is at 9. Place the boundary with the widest margin.',
      [0, 12, 6],
      '',
      'Leave the same gap on both sides.',
      'At 6, both sides have 3 to spare. A new point that lands slightly off will still be on the right side.',
    ),
  ),
  // Unsupervised Learning
  66: primer(
    'K-means repeats two steps. In the first, every point joins its nearest center.',
    sort(
      'Center A is at 2 and center B is at 9. Which center does each point join?',
      'A|B',
      'Point at 1>0|Point at 5>0|Point at 6>1|Point at 7>1',
      'The halfway mark is 5.5.',
      'Everything below 5.5 is closer to A. The points at 5 and 6 are neighbors, and they still end up in different clusters.',
    ),
  ),
  67: primer(
    'In the second step of k-means, each center moves to the average of its members.',
    place(
      'A cluster contains 2, 3 and 10. Where does its center move?',
      [0, 12, 5],
      '',
      'Add them up and divide by three.',
      'The center lands on 5, although no member lives there. The single 10 pulled it away from the other two.',
    ),
  ),
  69: primer(
    'More clusters always reduce the cost, so the lowest cost is not the goal. Look for the point where improvement slows down.',
    sketch(
      'Sketch the cost of a dataset with two natural groups as k goes from 1 to 6.',
      '1|2|3|4|5|6',
      '921110',
      ['Number of clusters', 'Cost'],
      'One cluster is a poor fit, two is good. How much can the others add?',
      'A steep drop to 2, then almost nothing. The bend is called the elbow. It is a hint, not a law.',
      1,
    ),
  ),
  70: primer(
    'Reducing dimensions is like casting a shadow. Some things that were apart may land on the same spot.',
    match(
      'Keep only the x coordinate of these pairs of points. What happens to each pair?',
      '(3, 1) and (3, 9)=They land on the same spot|(1, 5) and (8, 5)=Their distance stays the same|(0, 0) and (3, 4)=They end up closer together',
      'Cover the second coordinate and compare.',
      'Which information you lose depends on the direction you choose. That is why PCA picks the direction with the most spread.',
    ),
  ),
  72: primer(
    'The mean listens to everyone, including the one who is shouting. The median only cares who stands in the middle.',
    fill(
      'A cluster has the values 2, 3 and 100. Compare two possible centers.',
      'The mean is [35], far from everyone. The median is [3], close to most of them.',
      '50|100|2',
      'The mean is 105 divided by 3.',
      'One extreme value dragged the mean to a place where nobody lives. If outliers are likely, the median is the calmer choice.',
    ),
  ),
  // Evaluating Models
  73: primer(
    'There are two ways to be right and two ways to be wrong. It pays to know them by name.',
    match(
      'A smoke alarm. Match each night with its name.',
      'Fire, and it rings=True positive|Burnt toast, and it rings=False positive|Fire, and it is silent=False negative|A quiet night, and it is silent=True negative',
      '“Positive” is what the alarm said. “True” or “false” is whether it was right.',
      'The two mistakes feel very different. Burnt toast costs you sleep, and silence during a fire costs much more.',
    ),
  ),
  74: primer(
    'If something is rare, you can be right nearly all the time by never expecting it.',
    place(
      'Ten of 1,000 bags contain something dangerous. A lazy scanner calls every bag safe. What is its accuracy?',
      [0, 100, 99],
      '%',
      'How many bags does it get right?',
      '990 of 1,000 is 99%, and it catches nothing at all. For rare events, accuracy can be a very comfortable lie.',
    ),
  ),
  75: primer(
    'Precision answers one question: when the alarm rings, how often is it right?',
    build(
      'An alarm rang 10 times and its precision is 80%. Which groups are the true alarms?',
      'Fires in the kitchen:5|Fires in the garage:3|Burnt toast:2',
      8,
      ' alarms',
      'What is 80% of ten?',
      'Eight real fires in ten alarms. Fires that never set it off don’t appear in this number at all. You need recall for those.',
    ),
  ),
  76: primer(
    'Recall looks from the other side. Of everything you should have found, how much did you find?',
    spot(
      'Each cell is a real case. ✓ was found, ✗ was missed. Tap the ones that lower recall.',
      '✓|✗|✓|✓|✗|✗|✓|✓|✗|✓',
      '1458',
      5,
      'Recall drops with every missed case.',
      'Six of ten were found, so recall is 60%. False alarms don’t show up here, because this grid contains only real cases.',
    ),
  ),
  79: primer(
    'A forecast of 70% is good if such forecasts come true about 70% of the time.',
    rank(
      'Each model said “70% sure” 100 times. Rank them, best calibrated first.',
      'Right 71 times|Right 64 times|Right 85 times|Right 40 times',
      ['Best calibrated', 'Worst calibrated'],
      'How far is each from 70?',
      'They miss by 1, 6, 15 and 30. The one that was right 85 times made the fewest mistakes, but it was still wrong about itself.',
    ),
  ),
  // Machine Learning in Practice
  81: primer(
    'A model learns from the world as it was. When the inputs change, it may be asked about things it has hardly seen.',
    sort(
      'A camera was trained in sunny Arizona and now works in Norway. What has changed?',
      'Changed|Same as before',
      'How often it sees snow>0|How dark the pictures are>0|What the word “car” means>1|The model’s weights>1',
      'Is it something about the pictures, or about the model?',
      'Only the mix of inputs has shifted. Nothing inside the model moved, which is exactly why it can start to struggle.',
    ),
  ),
  82: primer(
    'Sometimes the inputs look the same and the right answer has changed. That is concept drift.',
    match(
      'Match each story with what changed.',
      'Suddenly most emails arrive from phones=The inputs|“Free” used to mean spam, now shops use it too=What the inputs mean|A bug reads kilograms as pounds=The pipeline',
      'Would the old answer to an old email still be right?',
      'Each needs a different fix: broader data, fresh labels, or a bug report. Seeing only that “accuracy dropped” won’t tell you which.',
    ),
  ),
  83: primer(
    'An average over everyone can hide a group for whom the model works badly.',
    place(
      'Group A has 900 people and 95% accuracy. Group B has 100 people and 50%. What is the overall accuracy?',
      [50, 100, 90.5],
      '%',
      'Count the correct answers: 855 in A and 50 in B.',
      '905 of 1,000 are right, or 90.5%. It sounds fine, while for group B the model is no better than a coin.',
      0.5,
    ),
  ),
  86: primer(
    'Some answers arrive late. Until they do, “no bad news yet” does not mean good news.',
    spot(
      'Labels take 30 days. Today is day 60. Tap every batch of predictions you can grade fully.',
      'Made on day 5|Made on day 20|Made on day 30|Made on day 31|Made on day 45|Made on day 58',
      '012',
      3,
      'Add 30 days to each one.',
      'The first three have all their labels by day 60. Counting the open cases in the others as “fine” would make recent models look better than they are.',
    ),
  ),
  87: primer(
    'Shipping a model means meeting every requirement at once, not winning on one.',
    spot(
      'You need at least 90% accuracy and at most 50 ms. Tap every model that can ship.',
      'A: 96%, 80 ms|B: 91%, 45 ms|C: 89%, 20 ms|D: 90%, 50 ms',
      '13',
      2,
      'Check both limits for each model. The limits themselves are allowed.',
      'A is the most accurate and too slow. C is the fastest and not accurate enough. The two that ship win no prize for anything, except being usable.',
    ),
  ),
}
