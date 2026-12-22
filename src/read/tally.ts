// The passage behind the counting model. Page text quotes numbers from it, so tests check them.
export const passage =
  'the rain fell all day . the rain stopped at noon . the cat slept all day . the cat sat by the door . the dog sat by the fire . the rain fell again . the dog slept at noon'
export function follow(word: string, text = passage) {
  const words = text.split(' ')
  const counts = new Map<string, number>()
  words.forEach((w, i) => {
    if (w === word && i + 1 < words.length) counts.set(words[i + 1], (counts.get(words[i + 1]) ?? 0) + 1)
  })
  return [...counts].sort((a, b) => b[1] - a[1])
}
