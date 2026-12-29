import type { Phrase } from '../config/app'
export const PhraseCard = ({ p, n, total }: { p: Phrase; n: number; total: number }) => (
  // key: al cambiar de frase se recrea la tarjeta y se detiene el audio o vídeo anterior
  <article className="card phrase" key={p.id}>
    <small>Frase {n} de {total}</small>
    {p.image && <img src={p.image} alt={p.alt ?? ''} onError={e => e.currentTarget.remove()} />}
    {p.video && <video src={p.video} controls playsInline preload="metadata" />}
    {p.audio && <audio src={p.audio} controls preload="metadata" />}
    <h2>{p.text}</h2>
  </article>
)
