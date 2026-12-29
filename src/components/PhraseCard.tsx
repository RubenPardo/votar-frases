import type { Phrase } from '../config/app'
export const PhraseCard = ({ p, n, total }: { p: Phrase; n: number; total: number }) => (
  <article className="card phrase" key={p.id}>
    <small>Frase {n} de {total}</small>
    {p.image && <img src={p.image} alt={p.alt ?? ''} onError={e => e.currentTarget.remove()} />}
    <h2>{p.text}</h2>
  </article>
)
