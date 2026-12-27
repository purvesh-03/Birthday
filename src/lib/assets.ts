declare const __ASSETS__: string[]
const present = new Set(__ASSETS__)

export const url = (path: string) => import.meta.env.BASE_URL + path
export const has = (path: string) => present.has(path.replace(/^assets\//, ''))
