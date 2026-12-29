import { useEffect, useState } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { ChevronLeft, ChevronRight, Play } from 'lucide-react'
import { ACTIVITY, phrases } from '../config/app'
import { db } from '../lib/supabase'
import { useEvent } from '../lib/useEvent'
import { PhraseCard } from '../components/PhraseCard'
import { useLive } from '../components/Live'
import Results from './Results'

export default function Admin() {
  const [ok, setOk] = useState(false)
  const [err, setErr] = useState('')
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const check = async () => {
    const { data } = await db.rpc('is_admin')
    setOk(!!data); return !!data
  }
  useEffect(() => { check() }, [])
  const login = async () => {
    const { error } = await db.auth.signInWithPassword({ email, password: pass })
    setErr(error ? error.message : (await check()) ? '' : 'Este usuario no es administrador.')
  }
  if (ok) return <Panel />
  return <div className="card">
    <h1>Administración</h1>
    <input type="email" placeholder="Correo" aria-label="Correo" value={email} onChange={e => setEmail(e.target.value)} />
    <input type="password" placeholder="Contraseña" aria-label="Contraseña" value={pass} onChange={e => setPass(e.target.value)} />
    <button onClick={login}>Entrar</button><p role="alert">{err}</p>
  </div>
}

function Panel() {
  const { ev, online, load } = useEvent()
  const [connected, setConnected] = useState(0)
  const [votes, setVotes] = useState(0)
  const [err, setErr] = useState('')
  const i = ev?.current_phrase_index ?? 0
  const live = useLive(phrases[i]?.id)
  const url = import.meta.env.VITE_PUBLIC_URL || location.origin

  useEffect(() => {
    const ch = db.channel('room')
    ch.on('presence', { event: 'sync' }, () => setConnected(Object.keys(ch.presenceState()).length)).subscribe()
    return () => { db.removeChannel(ch) }
  }, [])
  useEffect(() => {
    setVotes(0)
    let alive = true
    const count = async () => {
      const r = await db.from('answers').select('*', { count: 'exact', head: true }).eq('phrase_id', phrases[i].id).not('vote', 'is', null)
      if (alive) setVotes(r.count ?? 0)
    }
    const ch = db.channel('counts-' + Date.now()).on('postgres_changes', { event: '*', schema: 'public', table: 'answers' }, count).subscribe()
    count()
    const t = setInterval(count, 5000)
    return () => { alive = false; clearInterval(t); db.removeChannel(ch) }
  }, [i, ev?.status])

  async function set(status: string, index: number) {
    const { error } = await db.from('events').update({ status, current_phrase_index: index, current_phrase_id: phrases[index].id }).eq('id', 1).select().single()
    setErr(error?.message ?? ''); load()
  }
  async function reset() {
    if (!confirm('¿Borrar todos los votos y empezar de nuevo?')) return
    const { error } = await db.rpc('reset_event'); setErr(error?.message ?? ''); load()
  }
  function download() {
    const a = document.createElement('a')
    a.href = (document.getElementById('qr') as HTMLCanvasElement).toDataURL(); a.download = 'qr.png'; a.click()
  }
  if (!ev) return <p>Cargando…</p>
  return <>
    <h1>{ACTIVITY}</h1>
    <p className="status">{online ? '🟢' : '🔴'} {connected} conectados, {phrases.length} frases, estado: {{ waiting: 'en espera', active: 'votación abierta', finished: 'finalizada' }[ev.status]}</p>
    <p role="alert">{err}</p>
    {ev.status !== 'waiting' && <button onClick={reset}>🔄 Empezar de nuevo (borra votos)</button>}
    {ev.status === 'active' && phrases[i] && <>
      <div className="stage"><PhraseCard p={phrases[i]} n={i + 1} total={phrases.length} />{live.floating}</div>
      <h2>{votes} votos en esta frase</h2>
      <div className="row">
        <button disabled={i === 0} onClick={() => set('active', i - 1)}><ChevronLeft /> Frase anterior</button>
        <button disabled={i >= phrases.length - 1} onClick={() => set('active', i + 1)}>Siguiente frase <ChevronRight /></button>
      </div>
      <button onClick={() => confirm('¿Finalizar la actividad y mostrar el ranking?') && set('finished', i)}>Finalizar actividad</button>
    </>}
    {ev.status === 'waiting' && <button onClick={() => set('active', 0)}><Play /> Iniciar actividad</button>}
    {ev.status === 'finished' && <Results />}
    <details className="card" open={ev.status === 'waiting'}><summary>Código QR de acceso</summary>
      <QRCodeCanvas id="qr" value={url} size={800} marginSize={4} style={{ width: '100%', maxWidth: 320, height: 'auto' }} />
      <p><a href={url}>{url}</a></p><button onClick={download}>Descargar QR</button>
    </details>
  </>
}
