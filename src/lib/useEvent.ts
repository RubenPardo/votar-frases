import { useCallback, useEffect, useState } from 'react'
import { db } from './supabase'
export type Ev = { status: 'waiting' | 'active' | 'finished'; current_phrase_index: number }

/** Estado global: Realtime + relectura al reconectar y cada 5 s como respaldo. */
export function useEvent() {
  const [ev, setEv] = useState<Ev>()
  const [online, setOnline] = useState(false)
  const load = useCallback(async () => {
    const { data, error } = await db.from('events').select('status,current_phrase_index').eq('id', 1).single()
    setOnline(!error)
    if (data) setEv(data as Ev)
  }, [])
  useEffect(() => {
    const ch = db.channel('event-state')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'events' }, load)
      .subscribe(s => { if (s === 'SUBSCRIBED') load() })
    load()
    const t = setInterval(load, 5000)
    addEventListener('online', load); document.addEventListener('visibilitychange', load)
    return () => { clearInterval(t); db.removeChannel(ch); removeEventListener('online', load); document.removeEventListener('visibilitychange', load) }
  }, [load])
  return { ev, online, load }
}
