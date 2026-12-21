export function scenario(code: string) {
  const [mode, ...params] = code.split(':')
  const [a, b, c] = params.map(Number)
  const votes = a === 1 ? [1, 0, 1, 0, 0, 1, 0] : [0, 1, 1, 0, 1, 1, 0]
  const cases = [
    [2, 0],
    [5, 0],
    [6, 1],
    [7, 0],
    [8, 1],
    [9, 1],
  ]
  const series = [a, b, c]
  const isError = ['mean', 'median', 'bowl', 'capacity', 'rate'].includes(mode)
  const end = mode === 'votes' ? 7 : mode === 'line' ? 6 : 10
  const start = mode === 'votes' || mode === 'capacity' ? 1 : 0
  const step = mode === 'votes' ? 2 : 1
  const seed = mode === 'bowl' ? 7 : mode === 'capacity' ? 9 : mode === 'rate' ? 3 : start
  const loss = (x: number) => {
    if (mode === 'bowl') return (x - a) ** 2
    if (mode === 'capacity') return (x - a) ** 2 + 6
    if (mode === 'rate') return (a - (x / 10) * c * (a - b) - b) ** 2
    return series.reduce((sum, y) => sum + Math.abs(y - x) ** (mode === 'mean' ? 2 : 1), 0) / 3
  }
  const pretty = (n: number) => Number(n.toFixed(2))
  const inspect = (v: number) => {
    const count = votes.slice(0, v).filter(Boolean).length
    const tp = cases.filter(([s, y]) => s >= v && y).length,
      fp = cases.filter(([s, y]) => s >= v && !y).length
    switch (mode) {
      case 'boundary':
        return 'Errors · ' + boundaryPoints(a || 5).filter(([x, , y]) => +(x >= v) !== y).length
      case 'line':
        return 'ŷ = ' + v + 'x + ' + b + '   ·   At x = 4, ŷ = ' + (4 * v + b)
      case 'votes':
        return 'Blue ' + count + '   ·   Coral ' + (v - count)
      case 'margin':
        return v < a || v > b ? 'Outside the gap' : 'Smaller gap · ' + Math.min(v - a, b - v)
      case 'rate':
        return 'From ' + a + ' to ' + pretty(a - (v / 10) * c * (a - b)) + '   ·   Goal ' + b
      case 'cut':
        return 'True positives ' + tp + '/3   ·   False alarms ' + fp + '   ·   Misses ' + (3 - tp)
      case 'bowl':
        return 'Loss ' + loss(v) + '   ·   Gradient ' + 2 * (v - a)
      case 'capacity':
        return 'Training ' + pretty(24 / v) + '   ·   Validation ' + loss(v)
      default:
        return (
          'Values ' +
          series.join(', ') +
          '   ·   Mean ' +
          (mode === 'mean' ? 'squared' : 'absolute') +
          ' error ' +
          pretty(loss(v))
        )
    }
  }
  const label = (
    {
      boundary: 'Cutoff',
      line: 'Slope',
      mean: 'Prediction',
      median: 'Prediction',
      bowl: 'Weight',
      rate: 'Learning rate',
      capacity: 'Complexity',
      cut: 'Cutoff',
      votes: 'Neighbors',
      margin: 'Boundary',
    } as Record<string, string>
  )[mode]
  return { mode, a, b, c, label, step, seed, start, end, votes, cases, isError, loss, inspect }
}
export function boundaryPoints(t = 5) {
  return [
    [t - 2.8, 2, 0],
    [t - 2.8, 5, 0],
    [t - 2.8, 8, 0],
    [t - 0.7, 3.5, 0],
    [t - 0.7, 6.5, 0],
    [t + 0.3, 4, 1],
    [t + 0.9, 7, 1],
    [t + 1.9, 5, 1],
    [t + 2.4, 8, 1],
    [t + 2.4, 2, 1],
  ]
}

export function coaching(code: string, value: number) {
  const { mode, a, b, c } = scenario(code)
  switch (mode) {
    case 'boundary':
      return (
        'The dashed rings mark errors. ' +
        (value < (a || 5)
          ? 'A circle is on the triangle side. Slide the cutoff to the right.'
          : 'A triangle is on the circle side. Slide the cutoff to the left.')
      )
    case 'line':
      return (
        'The line starts at ' +
        b +
        '. At x = 4, the model is ' +
        (value < a ? 'below' : 'above') +
        ' the observation. What change in slope closes the gap?'
      )
    case 'bowl':
      return (
        'The gradient is ' +
        (value < a ? 'negative. Increase the weight.' : 'positive. Decrease the weight.') +
        ' Stop where the curve flattens.'
      )
    case 'rate':
      return (
        'The starting gradient is ' +
        c * (a - b) +
        '. Multiply it by the learning rate and subtract that step from ' +
        a +
        '.'
      )
    case 'capacity':
      return 'Watch the blue validation curve. The orange training curve keeps falling even when the predictions on new data get worse.'
    case 'cut':
      return (
        'A score equal to the cutoff is included. ' +
        (a
          ? 'Find the largest negative score. The cutoff needs to be strictly above it.'
          : 'Find the smallest positive score. Would the next higher cutoff miss it?')
      )
    case 'votes':
      return (
        'Count the first ' +
        value +
        ' neighbors from the left. Compare the two counts, then change the neighborhood size by two and compare again.'
      )
    case 'margin':
      return (
        'Compare the distances to ' +
        a +
        ' and ' +
        b +
        '. Move away from the nearer point until the distances match.'
      )
    case 'median':
      return 'Sort the three observations. Moving toward the middle value reduces at least two distances at the expense of at most one.'
    default:
      return 'Squared error is minimized when the signed residuals add up to zero. Try the mean of the three values.'
  }
}
