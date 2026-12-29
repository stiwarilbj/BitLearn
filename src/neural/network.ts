import { dice } from '../sims/goal.ts'
export type Edge = { weight: number; enabled: boolean }
export type Node = { inputs: Edge[]; bias: number }
export type Network = Node[][]
export type Pattern = 'XOR' | 'AND' | 'OR'
export const points = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
]
export function truth([x, y]: number[], pattern: Pattern) {
  return Number(pattern === 'XOR' ? x !== y : pattern === 'AND' ? x + y === 2 : x + y >= 0)
}
export function build(depth: number, width: number, seed = 17): Network {
  const random = dice(seed)
  return Array.from({ length: depth + 1 }, (_, l) =>
    Array.from({ length: l === depth ? 1 : width }, () => ({
      bias: random() - 0.5,
      inputs: Array.from({ length: l ? width : 2 }, () => ({
        weight: (random() - 0.5) * 2,
        enabled: true,
      })),
    })),
  )
}
export const edgeValue = (edge: Edge) => (edge.enabled ? edge.weight : 0)
export function forward(net: Network, input: number[]) {
  const layers = [input]
  let score = 0
  net.forEach((layer, l) =>
    layers.push(
      layer.map((node) => {
        score = node.inputs.reduce((total, e, h) => total + edgeValue(e) * layers[l][h], node.bias)
        return l === net.length - 1 ? 1 / (1 + Math.exp(-score)) : Math.tanh(score)
      }),
    ),
  )
  return { layers, prob: layers.at(-1)![0], score }
}
// Mean binary cross entropy. Differentiate all four examples before changing any parameter.
export function batch(net: Network, pattern: Pattern) {
  const gradients = net.map((layer) =>
    layer.map((node) => ({ bias: 0, weights: node.inputs.map(() => 0) })),
  )
  let loss = 0,
    correct = 0
  for (const input of points) {
    const { layers, prob, score } = forward(net, input),
      label = truth(input, pattern)
    loss += (Math.max(0, score) - label * score + Math.log1p(Math.exp(-Math.abs(score)))) / points.length
    if (Number(prob >= 0.5) === label) correct++
    let delta = [(prob - label) / points.length]
    for (let l = net.length - 1; l >= 0; l--) {
      const back = layers[l].map(() => 0)
      net[l].forEach((node, k) => {
        const derivative = gradients[l][k]
        derivative.bias += delta[k]
        node.inputs.forEach((e, h) => {
          if (!e.enabled) return
          derivative.weights[h] += delta[k] * layers[l][h]
          back[h] += e.weight * delta[k]
        })
      })
      delta = back.map((v, h) => v * (1 - layers[l][h] ** 2))
    }
  }
  return { gradients, loss, correct }
}
export function update(net: Network, pattern: Pattern, rate: number) {
  const { gradients } = batch(net, pattern)
  return net.map((layer, l) =>
    layer.map((node, k) => ({
      bias: node.bias - rate * gradients[l][k].bias,
      inputs: node.inputs.map((e, h) => ({
        ...e,
        weight: e.weight - rate * gradients[l][k].weights[h],
      })),
    })),
  )
}
