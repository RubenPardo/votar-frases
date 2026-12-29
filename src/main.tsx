import { createRoot } from 'react-dom/client'
import { isAdmin } from './lib/supabase'
import Admin from './pages/Admin'
import Player from './pages/Player'
import './styles.css'
createRoot(document.getElementById('root')!).render(<main>{isAdmin ? <Admin /> : <Player />}</main>)
