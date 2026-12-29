import { createClient } from '@supabase/supabase-js'
export const isAdmin = location.search.includes('admin')
// Sesiones separadas: probar como admin y participante en el mismo navegador no las mezcla.
export const db = createClient(
  import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY,
  { auth: { storageKey: isAdmin ? 'vf-admin' : 'vf-player' } })
