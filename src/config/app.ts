import list from './phrases.json'
export type Phrase = { id: number; text: string; image: string | null; alt: string | null; audio?: string | null; video?: string | null }
export const phrases: Phrase[] = list
export const ACTIVITY = 'Vota la frase'
export const VOTES = [[1, '👍', 'Me gusta'], [0, '😐', 'Neutro'], [-1, '👎', 'No me gusta']] as const
export const EMOJIS = [['❤️', 'Me encanta'], ['😂', 'Me hace gracia'], ['🔥', 'Muy buena'], ['🤔', 'Interesante'], ['😮', 'Sorprendente'], ['💀', 'Me ha matado']] as const
