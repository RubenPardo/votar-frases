import React, { useEffect, useRef, useState } from 'react'
import { EMOJIS } from '../config/app'
import { db } from '../lib/supabase'

/** Reacciones en directo: se difunden por Realtime Broadcast, sin guardarse aquí. */
export function useLive(phrase?: number) {
  const [items, setItems] = useState<{ id: number; e: string; p: number; x: number }[]>([])
  const channel = useRef<ReturnType<typeof db.channel> | null>(null)
  useEffect(() => {
    const ch = db.channel('live', { config: { broadcast: { self: true } } })
      .on('broadcast', { event: 'r' }, ({ payload }) => {
        if (!EMOJIS.some(([e]) => e === payload.e)) return // ignora contenido no permitido
        setItems(list => [...list.slice(-39), { id: Math.random(), e: payload.e, p: payload.p, x: 5 + Math.random() * 80 }])
      })
      .subscribe()
    channel.current = ch
    return () => { db.removeChannel(ch) }
  }, [])
  const shout = (e: string, p: number) => { channel.current?.send({ type: 'broadcast', event: 'r', payload: { e, p } }) }
  const floating = <div className="floating" aria-hidden="true">
    {items.filter(i => i.p === phrase).map(i =>
      <span key={i.id} style={{ left: `${i.x}%` } as React.CSSProperties}
        onAnimationEnd={() => setItems(list => list.filter(o => o.id !== i.id))}>{i.e}</span>)}
  </div>
  return { floating, shout }
}
