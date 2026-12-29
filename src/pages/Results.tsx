import { useEffect, useState } from 'react'
import { phrases, EMOJIS } from '../config/app'
import { db } from '../lib/supabase'
import { rank, Row } from '../lib/ranking'

export default function Results() {
  const [rows, setRows] = useState<Row[]>()
  useEffect(() => {
    let timer: number
    const load = async () => {
      const { data, error } = await db.rpc('results')
      if (error) timer = window.setTimeout(load, 3000); else setRows(data)
    }
    load()
    return () => clearTimeout(timer)
  }, [])
  if (!rows) return <p>Calculando resultados…</p>
  return <>
    <h1>Ranking final</h1>
    <ol className="ranking">{rank(phrases, rows).map((x, i) =>
      <li key={x.id} className={'card ' + (i < 3 ? `podium p${i + 1}` : '')}>
        <b className="place">{['🥇', '🥈', '🥉'][x.place - 1] ?? x.place + 'º'}</b>
        {x.image && <img src={x.image} alt={x.alt ?? ''} />}
        <h3>{x.text}</h3>
        <strong>{x.score} puntos, {x.approval} % de aprobación</strong>
        <p>👍 {x.up} 😐 {x.neutral} 👎 {x.down}</p>
        <p>{EMOJIS.map(([e]) => `${e} ${x.reactions[e] ?? 0}`).join(' | ')}</p>
      </li>)}
    </ol>
  </>
}
