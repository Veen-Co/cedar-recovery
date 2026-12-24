import { createPageGlobal } from './createPageGlobal'

// The home page. No title or slug: its URL is always /, and its heading falls
// back to the site name.
export const Home = createPageGlobal({ slug: 'home' })
