import type {
  Category,
  Footer,
  Header,
  Home,
  Page,
  Post,
  PostsPage,
  Project,
  ProjectsPage,
  SiteSetting,
  UtilityPage,
} from 'types'

import { PAYLOAD_URL } from './cms'

export { resolveMediaUrl } from './cms'

interface PayloadListResponse<T> {
  docs: T[]
}

async function payloadFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${PAYLOAD_URL}/api${path}`)
  if (!res.ok) {
    throw new Error(`Payload request failed (${res.status}): ${path}`)
  }
  return res.json()
}

export interface ListOptions {
  /** How many. Default: all of them. */
  limit?: number
  /** Only these, in this order. Any that aren't published are left out. */
  ids?: number[]
}

async function getList<T extends { id: number }>(
  path: string,
  { limit = 0, ids }: ListOptions,
): Promise<T[]> {
  const only = ids ? `&where[id][in]=${ids.join(',')}` : ''
  const { docs } = await payloadFetch<PayloadListResponse<T>>(
    `${path}&depth=2&limit=${ids ? 0 : limit}${only}`,
  )
  return ids ? ids.flatMap((id) => docs.find((doc) => doc.id === id) ?? []) : docs
}

/** Newest first. */
export const getPosts = ({ categoryId, ...options }: ListOptions & { categoryId?: number } = {}) =>
  getList<Post>(
    `/posts?sort=-publishedDate${categoryId ? `&where[categories][in]=${categoryId}` : ''}`,
    options,
  )

/** Newest first. */
export const getProjects = (options: ListOptions = {}) =>
  getList<Project>('/projects?sort=-createdAt', options)

/** The populated documents in a relationship. Unpublished ones come back as bare IDs. */
export const published = <T extends { id: number }>(refs?: (number | T)[] | null): T[] =>
  (refs ?? []).filter((ref) => typeof ref === 'object')

export async function getCategories(): Promise<Category[]> {
  const { docs } = await payloadFetch<PayloadListResponse<Category>>(
    '/categories?depth=0&limit=100',
  )
  return docs
}

// Every published document, for getStaticPaths. limit=0 with pagination off
// returns all of them rather than Payload's default first 10.
async function getAll<T>(collection: string): Promise<T[]> {
  const { docs } = await payloadFetch<PayloadListResponse<T>>(
    `/${collection}?depth=2&limit=0&pagination=false`,
  )
  return docs
}

export const getPages = () => getAll<Page>('pages')
export const getUtilityPages = () => getAll<UtilityPage>('utility-pages')

// Pages there's one of. Empty until first published, so treat every field as
// optional.
export const getHome = () => payloadFetch<Partial<Home>>('/globals/home?depth=2')
export const getPostsPage = () => payloadFetch<Partial<PostsPage>>('/globals/posts-page?depth=2')
export const getProjectsPage = () =>
  payloadFetch<Partial<ProjectsPage>>('/globals/projects-page?depth=2')

// Site-wide data every page's layout needs. A build fetches it once, not once
// per page. `astro dev` is one long-running process, so there it's fetched
// fresh for each page, or edits in the CMS wouldn't show until a restart.
const once = <T>(load: () => Promise<T>) => {
  let promise: Promise<T> | undefined
  return () => (import.meta.env.DEV ? load() : (promise ??= load()))
}

export const getSiteSettings = once(() =>
  payloadFetch<SiteSetting>('/globals/site-settings?depth=1'),
)
export const getHeader = once(() => payloadFetch<Header>('/globals/header?depth=1'))
export const getFooter = once(() => payloadFetch<Footer>('/globals/footer?depth=1'))
