import { useEffect, useState } from 'react'
import { phrases, EMOJIS } from '../config/app'
import { db } from '../lib/supabase'
import { rank, Row } from '../lib/ranking'

type Item = ReturnType<typeof rank<(typeof phrases)[number]>>[number]
const MEDALS = ['🥇', '🥈', '🥉']

/** Solo lo que se ha recibido; el número aparece a partir de 2. */
function Stats({ x }: { x: Item }) {
  const chips = ([['👍', x.up], ['😐', x.neutral], ['👎', x.down], ...EMOJIS.map(([e]) => [e, x.reactions[e] ?? 0])] as [string, number][])
    .filter(([, n]) => n > 0)
  return <div className="chips">{chips.map(([e, n]) => <span key={e} aria-label={`${e} ${n}`}>{e}{n > 1 && <small>{n}</small>}</span>)}</div>
}
const Score = ({ x }: { x: Item }) => <p className="score">
  <strong>{x.score} {Math.abs(x.score) === 1 ? 'punto' : 'puntos'}</strong><small>{x.approval} % aprobación</small></p>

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
  const list = rank(phrases, rows)
  return <section className="results">
    <h1>Ranking final</h1>
    <div className="podio">{list.slice(0, 3).map((x, i) =>
      <div key={x.id} className={`puesto col${i + 1} rank${Math.min(x.place, 3)}`}>
        <div className="card">
          {x.image && <img src={x.image} alt={x.alt ?? ''} />}
          <h3>{x.text}</h3><Score x={x} /><Stats x={x} />
        </div>
        <div className="peana"><span>{MEDALS[x.place - 1] ?? ''}</span>{x.place}º</div>
      </div>)}
    </div>
    <ol className="resto">{list.slice(3).map(x =>
      <li key={x.id} className="card">
        <b>{x.place}º</b>
        {x.image && <img src={x.image} alt={x.alt ?? ''} />}
        <div><h3>{x.text}</h3><Score x={x} /><Stats x={x} /></div>
      </li>)}
    </ol>
  </section>
}
