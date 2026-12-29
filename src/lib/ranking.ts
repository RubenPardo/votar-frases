export type Row = { phrase_id: number; up: number; neutral: number; down: number; reactions: Record<string, number> }
export function rank<P extends { id: number }>(phrases: P[], rows: Row[]) {
  const list = phrases.map(p => {
    const r = rows.find(x => x.phrase_id === p.id) ?? { up: 0, neutral: 0, down: 0, reactions: {} }
    const total = r.up + r.neutral + r.down
    return { ...p, up: r.up, neutral: r.neutral, down: r.down, reactions: r.reactions as Record<string, number>,
      score: r.up - r.down, approval: total ? Math.round(r.up / total * 100) : 0, place: 0 }
  }).sort((a, b) => b.score - a.score || b.up - a.up || a.down - b.down)
  list.forEach((x, i) => {
    const y = list[i - 1]
    x.place = y && y.score === x.score && y.up === x.up && y.down === x.down ? y.place : i + 1
  })
  return list
}
