import { useEffect, useState } from 'react'
import { ACTIVITY, phrases, VOTES, EMOJIS } from '../config/app'
import { db } from '../lib/supabase'
import { useEvent } from '../lib/useEvent'
import { PhraseCard } from '../components/PhraseCard'
import Results from './Results'

export default function Player() {
  const [uid, setUid] = useState('')
  const [err, setErr] = useState('')
  useEffect(() => {
    (async () => {
      let { data: { session } } = await db.auth.getSession()
      if (!session) session = (await db.auth.signInAnonymously()).data.session
      if (!session || (await db.rpc('join_event')).error) return setErr('No se pudo entrar. Recarga la página.')
      setUid(session.user.id)
    })()
  }, [])
  if (err) return <p role="alert">{err}</p>
  return uid ? <Room uid={uid} /> : <p>Conectando…</p>
}

function Room({ uid }: { uid: string }) {
  const { ev, online, load } = useEvent()
  const [mine, setMine] = useState<{ phrase: number; vote: number | null; emoji: string | null }>()
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const p = ev && phrases[ev.current_phrase_index]

  useEffect(() => { // presencia: cuenta de conectados
    const ch = db.channel('room', { config: { presence: { key: uid } } })
    ch.subscribe(s => { if (s === 'SUBSCRIBED') ch.track({}) })
    return () => { db.removeChannel(ch) }
  }, [uid])

  useEffect(() => { // recupera la respuesta al cambiar de frase o recargar
    setMsg('')
    if (!p) return
    let alive = true
    db.from('answers').select('vote,emoji').eq('user_id', uid).eq('phrase_id', p.id).maybeSingle()
      .then(({ data }) => alive && setMine({ phrase: p.id, vote: data?.vote ?? null, emoji: data?.emoji ?? null }))
    return () => { alive = false }
  }, [p?.id, uid, ev?.status])

  const current = mine && mine.phrase === p?.id ? mine : undefined
  async function send(vote: number | null, emoji: string | null) {
    if (!p) return
    setBusy(true)
    const { error } = await db.rpc('respond', { p_phrase: p.id, p_vote: vote, p_emoji: emoji })
    if (error) { setMsg('No se ha guardado. La frase pudo cambiar o falló la conexión.'); load() }
    else {
      setMine({ phrase: p.id, vote: vote ?? current?.vote ?? null, emoji: emoji ?? current?.emoji ?? null })
      setMsg('✓ Guardado. Puedes cambiarlo mientras la frase siga en pantalla.')
    }
    setBusy(false)
  }
  return <>
    <span className="status">{online ? '🟢 Conectado' : '🔴 Reconectando…'}</span>
    {ev?.status === 'finished' ? <Results /> : ev?.status === 'active' && p ? <>
      <PhraseCard p={p} n={ev.current_phrase_index + 1} total={phrases.length} />
      <div className="votes">{VOTES.map(([v, icon, label]) =>
        <button key={v} disabled={busy} aria-pressed={current?.vote === v} className={'v' + (v + 1)} onClick={() => send(v, null)}>
          <span>{icon}</span>{label}</button>)}</div>
      <div className="emojis">{EMOJIS.map(([e, label]) =>
        <button key={e} disabled={busy} title={label} aria-label={label} aria-pressed={current?.emoji === e} onClick={() => send(null, e)}>{e}</button>)}</div>
      <p role="status">{msg}</p>
    </> : <div className="card">
      <h1>{ACTIVITY}</h1><h2>¡Bienvenido! La actividad está a punto de comenzar</h2>
      <p>Espera a que el administrador inicie la votación.</p>
    </div>}
  </>
}
