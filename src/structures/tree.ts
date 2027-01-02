import type { Part, Tone, TreeNode } from './scene.ts'

// Search trees for the simulators. Nothing is changed in place, so a state can be kept and compared.
export type Node = {
  key: number
  left: Node | null
  right: Node | null
  note?: number
  color?: 'red' | 'black'
}
export type Tree = Node | null
export const leaf = (key: number): Node => ({ key, left: null, right: null })
export const plant = (t: Tree, key: number): Node =>
  !t
    ? leaf(key)
    : key === t.key
      ? t
      : key < t.key
        ? { ...t, left: plant(t.left, key) }
        : { ...t, right: plant(t.right, key) }
export const grow = (keys: readonly number[]) => keys.reduce<Tree>(plant, null)
export const height = (t: Tree): number => (t ? 1 + Math.max(height(t.left), height(t.right)) : 0)
export const size = (t: Tree): number => (t ? 1 + size(t.left) + size(t.right) : 0)
export const inOrder = (t: Tree): number[] => (t ? [...inOrder(t.left), t.key, ...inOrder(t.right)] : [])
export const smallest = (t: Node): Node => (t.left ? smallest(t.left) : t)
export const find = (t: Tree, key: number): Node | null =>
  !t || t.key === key ? t : find(key < t.key ? t.left : t.right, key)
// Everybody who is asked on the way to a number
export const way = (t: Tree, key: number): number[] =>
  !t ? [] : t.key === key ? [key] : [t.key, ...way(key < t.key ? t.left : t.right, key)]
export const cut = (t: Tree, key: number): Tree => {
  if (!t) return null
  if (key < t.key) return { ...t, left: cut(t.left, key) }
  if (key > t.key) return { ...t, right: cut(t.right, key) }
  if (!t.left) return t.right
  if (!t.right) return t.left
  const next = smallest(t.right)
  return { ...t, key: next.key, right: cut(t.right, next.key) }
}
export const turnLeft = (t: Node): Node =>
  t.right ? { ...t.right, left: { ...t, right: t.right.left } } : t
export const turnRight = (t: Node): Node =>
  t.left ? { ...t.left, right: { ...t, left: t.left.right } } : t
// Change one node somewhere in the tree
export const at = (t: Tree, key: number, change: (n: Node) => Tree): Tree =>
  !t
    ? null
    : t.key === key
      ? change(t)
      : key < t.key
        ? { ...t, left: at(t.left, key, change) }
        : { ...t, right: at(t.right, key, change) }

export function draw(
  t: Tree,
  {
    tone = () => undefined,
    marks = [],
    sub,
    name,
  }: {
    tone?: (key: number, n: Node) => Tone | undefined
    marks?: [key: number, text: string][]
    sub?: (n: Node) => string | undefined
    name?: string
  } = {},
): Part {
  const nodes: TreeNode[] = []
  const visit = (n: Node) => {
    nodes.push({
      id: 'k' + n.key,
      text: String(n.key),
      tone: tone(n.key, n) ?? n.color,
      sub: sub?.(n),
      kids:
        n.left || n.right ? [n.left && ['k' + n.left.key, ''], n.right && ['k' + n.right.key, '']] : [],
    })
    if (n.left) visit(n.left)
    if (n.right) visit(n.right)
  }
  if (t) visit(t)
  return {
    kind: 'tree',
    name,
    roots: t ? ['k' + t.key] : [],
    nodes,
    marks: marks.map(([k, text]) => ['k' + k, text]),
  }
}
