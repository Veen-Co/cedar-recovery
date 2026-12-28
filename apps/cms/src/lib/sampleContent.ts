import type { Payload } from 'payload'
import sharp from 'sharp'

// Sample content for a new site, so there's something to look at and edit
// before the real thing exists. /sample shows every shared block, and each
// section says what it's for. scripts/sample-content.ts runs it, and
// tests/int/sample.int.spec.ts fails when a shared block isn't in it.

// --- Rich text -----------------------------------------------------------

type Node = { type: string; version: number; [key: string]: unknown }

const node = (type: string, fields: Record<string, unknown> = {}): Node => ({
  type,
  version: 1,
  ...fields,
})
const block = (type: string, children: Node[], fields: Record<string, unknown> = {}) =>
  node(type, { children, direction: 'ltr', format: '', indent: 0, ...fields })

/** Format 1 is bold, 2 is italic. */
const text = (value: string, format = 0) =>
  node('text', { text: value, format, detail: 0, mode: 'normal', style: '' })
// What the editors' Accent button stores (fields/accent/state.ts).
const accent = (value: string) => ({ ...text(value), $: { accent: 'on' } })

const paragraph = (...children: Node[]) => block('paragraph', children, { textFormat: 0 })
const heading = (tag: 'h2' | 'h3', ...children: Node[]) => block('heading', children, { tag })
const list = (listType: 'bullet' | 'number', items: string[]) =>
  block(
    'list',
    items.map((item, index) => block('listitem', [text(item)], { value: index + 1 })),
    { listType, start: 1, tag: listType === 'number' ? 'ol' : 'ul' },
  )

const richText = (...children: Node[]) => ({
  root: {
    type: 'root',
    version: 1,
    children,
    direction: 'ltr' as const,
    format: '' as const,
    indent: 0,
  },
})
const prose = (...paragraphs: string[]) =>
  richText(...paragraphs.map((value) => paragraph(text(value))))
/** One line of a heading. `accented` words follow in the accent color. */
const headline = (value: string, accented?: string) =>
  richText(paragraph(text(value), ...(accented ? [accent(accented)] : [])))

// --- Images --------------------------------------------------------------

/** A gradient with a circle standing in for the photo's subject, to show cropping. */
async function picture(width: number, height: number, hue: number, x: number, y: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs><linearGradient id="g" x2="1" y2="1">
      <stop stop-color="hsl(${hue},45%,30%)"/><stop offset="1" stop-color="hsl(${hue + 40},50%,55%)"/>
    </linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <circle cx="${x}%" cy="${y}%" r="${Math.min(width, height) / 6}" fill="#fff" fill-opacity=".35"/>
  </svg>`
  return sharp(Buffer.from(svg)).jpeg({ quality: 85 }).toBuffer()
}

// --- Links ---------------------------------------------------------------

const published = { _status: 'published' as const }
/** Noon, as the admin saves dates, so it's the same day in most time zones. */
const day = (date: string) => `${date}T12:00:00.000Z`

const toPage = (id: number, label: string, hash?: string) => ({
  type: 'reference' as const,
  reference: { relationTo: 'pages' as const, value: id },
  label,
  hash,
})
const toList = (fixedPage: 'home' | 'posts' | 'projects', label: string) => ({
  type: 'fixed' as const,
  fixedPage,
  label,
})

// --- Content -------------------------------------------------------------

export async function createSampleContent(payload: Payload): Promise<void> {
  const image = async (
    name: string,
    alt: string,
    [width, height]: [number, number],
    hue: number,
    [focalX, focalY]: [number, number] = [50, 50],
  ) => {
    const data = await picture(width, height, hue, focalX, focalY)
    const { id } = await payload.create({
      collection: 'media',
      data: { alt, focalX, focalY },
      file: { data, mimetype: 'image/jpeg', name: `sample-${name}.jpg`, size: data.length },
    })
    return id
  }
  const wide = await image('wide', 'Placeholder: a wide photo', [1920, 1280], 215, [75, 40])
  const tall = await image('tall', 'Placeholder: a tall photo', [1200, 1500], 265, [50, 25])
  const square = await image('square', 'Placeholder: a square photo', [1200, 1200], 165)

  // Shared content

  const author = await payload.create({
    collection: 'authors',
    data: {
      ...published,
      name: 'Alex Sample',
      role: 'Editor',
      photo: square,
      bio: 'Authors are separate from CMS users, so a guest author needs no login.',
    },
  })

  const quotes: number[] = []
  for (const [name, title, quote] of [
    ['Jordan Example', 'Director, Example Co', 'Quotes are written once and picked on any page.'],
    ['Sam Placeholder', 'Owner, Placeholder Ltd', 'Change one here and it changes everywhere.'],
    ['Riley Sample', 'Manager, Sample Group', 'A photo is optional, as the other quotes show.'],
    ['Casey Demo', 'Founder, Demo Studio', 'Show them as a grid, or one at a time in a carousel.'],
  ]) {
    const { id } = await payload.create({
      collection: 'testimonials',
      data: { ...published, name, title, quote, photo: quotes.length === 0 ? square : undefined },
    })
    quotes.push(id)
  }

  const questions: number[] = []
  for (const [question, answer] of [
    ['Where do these questions come from?', 'The FAQs collection, under Shared content.'],
    ['Can one answer appear on several pages?', 'Yes. Edit it once and every page follows.'],
    ['Do drafts show?', 'No. The site leaves out anything that isn’t published.'],
  ]) {
    const { id } = await payload.create({
      collection: 'faqs',
      data: { ...published, question, answer: prose(answer) },
    })
    questions.push(id)
  }

  // No recipients: submissions are stored, and nobody is emailed.
  const form = await payload.create({
    collection: 'forms',
    data: {
      ...published,
      title: 'Contact (sample)',
      submitLabel: 'Send message',
      confirmation: 'Thanks! This sample form stores your message under Submissions.',
      fields: [
        { label: 'Name', type: 'text', required: true, halfWidth: true },
        { label: 'Email', type: 'email', required: true, halfWidth: true },
        { label: 'Phone', type: 'phone', help: 'Only if you’d like a call.' },
        {
          label: 'What’s this about?',
          type: 'select',
          options: [{ label: 'A new project' }, { label: 'Something else' }],
        },
        { label: 'Message', type: 'textarea', required: true },
        { label: 'I agree to be contacted about this.', type: 'checkbox', required: true },
      ],
    },
  })

  // Posts and projects

  const category = await payload.create({
    collection: 'categories',
    data: { name: 'Guides', slug: 'sample-guides' },
  })

  const post = (
    title: string,
    slug: string,
    publishedDate: string,
    data: Partial<Parameters<typeof payload.create<'posts', never>>[0]['data']>,
  ) =>
    payload.create({
      collection: 'posts',
      data: {
        ...published,
        title,
        slug,
        publishedDate,
        summary: 'The summary shows on cards.',
        categories: [category.id],
        ...data,
      },
    })

  await post('A post that links somewhere else', 'sample-link-post', day('2026-01-05'), {
    summary: 'A post that opens an external link, for press coverage or a PDF hosted elsewhere.',
    resource: { type: 'external', url: 'https://example.com' },
  })
  await post('A short post', 'sample-short-post', day('2026-01-12'), {
    body: prose('This one has no image, so its card shows text only.'),
    authors: [author.id],
  })
  await post('Everything a post can hold', 'sample-post', day('2026-01-19'), {
    summary: 'Headings, lists, quotes, images and dividers, with a callout beside them.',
    hero: { variant: 'split', image: wide },
    authors: [author.id],
    body: richText(
      paragraph(
        text('Body text can be '),
        text('bold', 1),
        text(' or '),
        text('italic', 2),
        text(', and can link to '),
        block('link', [text('another page')], {
          fields: { linkType: 'custom', url: '/sample', newTab: false },
          id: 'sample-link',
          version: 3,
        }),
        text('.'),
      ),
      heading('h2', text('Headings can have an '), accent('accent')),
      list('bullet', ['Bulleted lists', 'for things in any order']),
      heading('h3', text('A smaller heading')),
      list('number', ['Numbered lists', 'for things in sequence']),
      block('quote', [text('A quote stands apart from the text around it.')]),
      node('upload', {
        relationTo: 'media',
        value: tall,
        fields: { caption: 'Images can have a caption.' },
        format: '',
        id: 'sample-upload',
        version: 3,
      }),
      node('horizontalrule'),
      paragraph(text('A divider, like the one above, separates parts of a long post.')),
    ),
    sidebar: [
      {
        blockType: 'callout',
        heading: 'A callout',
        text: 'Callouts sit beside a post. Add them on its Sidebar tab.',
      },
    ],
  })

  const projects: number[] = []
  for (const [title, slug, photo] of [
    ['First sample project', 'sample-first', wide],
    ['Second sample project', 'sample-second', tall],
    ['Third sample project', 'sample-third', square],
  ] as const) {
    const { id } = await payload.create({
      collection: 'projects',
      data: {
        ...published,
        title,
        slug,
        summary: 'Projects can be case studies, a portfolio or anything else with its own page.',
        hero: { variant: 'split', image: photo },
        layout: [
          {
            blockType: 'contentLayout',
            cells: [
              {
                blockType: 'richText',
                content: prose('Projects are built from the same sections as pages.'),
              },
            ],
          },
        ],
      },
    })
    projects.push(id)
  }

  // Pages

  const sample = await payload.create({
    collection: 'pages',
    data: {
      ...published,
      title: 'Every section',
      slug: 'sample',
      // Not something to be found if a site goes live with it still here.
      meta: { noIndex: true },
      hero: {
        variant: 'split',
        eyebrow: 'Sample page',
        heading: headline('Every section, ', 'on one page'),
        subheading: 'This hero is Text beside an image. The home page has Text over a photo.',
        image: wide,
        cta: { ...toList('posts', 'See the posts'), appearance: 'primary' },
      },
      layout: [
        {
          blockType: 'contentLayout',
          header: {
            eyebrow: 'Content Layout',
            heading: headline('Text and images ', 'in columns'),
            intro: 'One to four columns in a row. Each can have a set width or share the space.',
          },
          cells: [
            {
              blockType: 'richText',
              width: '2/3',
              content: richText(
                paragraph(text('This column is two thirds wide.')),
                list('bullet', ['Columns stack on phones.', 'Each can hold text or an image.']),
              ),
              links: [{ link: { ...toList('projects', 'A button'), appearance: 'secondary' } }],
            },
            { blockType: 'image', width: '1/3', image: tall, caption: 'A caption is optional.' },
          ],
        },
        {
          blockType: 'contentLayout',
          header: {
            eyebrow: 'Card columns',
            heading: headline('Cards in a row'),
            intro: 'A Content Layout column can be a card. At 1/4 each, four share one row.',
          },
          cells: [
            {
              blockType: 'card',
              width: '1/4',
              title: 'Opens a list',
              text: 'Links work as on any card.',
              link: toList('posts', ''),
            },
            {
              blockType: 'card',
              width: '1/4',
              title: 'Opens another site',
              text: 'In a new tab, for an outside form or PDF.',
              link: { type: 'custom', url: 'https://example.com', newTab: true },
            },
            {
              blockType: 'card',
              width: '1/4',
              title: 'With an image',
              image: square,
            },
            { blockType: 'card', width: '1/4', title: 'Just a title' },
          ],
        },
        {
          blockType: 'cardGrid',
          section: { surface: 'muted' },
          header: {
            eyebrow: 'Card Grid',
            heading: headline('Cards typed in by hand'),
            intro: 'For features, services or team members. This header is centered.',
            layout: 'center',
          },
          cards: [
            {
              title: 'With an image and a link',
              text: 'The whole card is clickable.',
              image: wide,
              link: toList('posts', ''),
            },
            { title: 'With an image', text: 'Leave the link empty for a plain card.', image: tall },
            { title: 'With another', text: 'Cards line up, whatever their length.', image: square },
          ],
        },
        {
          blockType: 'steps',
          header: {
            eyebrow: 'Steps',
            heading: headline('A numbered process'),
            intro: 'Two to six steps. This header is split, with the intro beside the heading.',
            layout: 'split',
          },
          steps: [
            { title: 'Add a step', description: 'The numbers come from the order.' },
            { title: 'Drag to reorder', description: 'They renumber themselves.' },
            { title: 'Publish', description: 'The site rebuilds on its own.' },
          ],
        },
        {
          blockType: 'collectionList',
          section: { surface: 'tint' },
          header: {
            eyebrow: 'Collection List',
            heading: headline('The newest posts'),
            intro: 'Updates itself when something new is published.',
            links: [{ link: { ...toList('posts', 'All posts'), appearance: 'secondary' } }],
          },
          source: 'posts',
          limit: 3,
        },
        {
          blockType: 'collectionList',
          header: {
            eyebrow: 'Collection List',
            heading: headline('Projects picked by hand'),
            intro: 'Or choose which ones show, and in what order.',
          },
          source: 'projects',
          picked: projects.map((value) => ({ relationTo: 'projects' as const, value })).reverse(),
        },
        {
          blockType: 'testimonials',
          section: { surface: 'dark' },
          header: { eyebrow: 'Testimonials', heading: headline('Quotes in a ', 'carousel') },
          layout: 'carousel',
          testimonials: quotes,
        },
        {
          blockType: 'testimonials',
          header: { eyebrow: 'Testimonials', heading: headline('Or in a grid') },
          layout: 'grid',
          testimonials: quotes,
        },
        {
          blockType: 'faq',
          section: { surface: 'muted' },
          header: {
            eyebrow: 'FAQ',
            heading: headline('Questions that open'),
            intro: 'This header is on the right.',
            layout: 'right',
          },
          faqs: questions,
        },
        {
          blockType: 'form',
          section: { anchorId: 'contact' },
          header: {
            eyebrow: 'Form',
            heading: headline('A form from the Forms collection'),
            intro: 'This section has the ID “contact”, so the button in the header links here.',
          },
          form: form.id,
        },
        {
          blockType: 'callToAction',
          section: { surface: 'dark' },
          header: {
            heading: headline('A Call to Action ', 'ends the page'),
            intro: 'It’s a section header on its own, larger and with more space.',
            layout: 'center',
            links: [
              { link: { ...toList('home', 'Back to the home page'), appearance: 'primary' } },
              { link: { ...toList('projects', 'See projects'), appearance: 'secondary' } },
            ],
          },
        },
      ],
    },
  })

  const nested = await payload.create({
    collection: 'pages',
    data: {
      ...published,
      title: 'A page under another',
      slug: 'nested',
      parent: sample.id,
      meta: { noIndex: true },
      hero: {
        variant: 'textOnly',
        surface: 'dark',
        subheading: 'Its address, /sample/nested, comes from its parent. This hero is Text only.',
      },
      layout: [
        {
          blockType: 'contentLayout',
          header: { heading: headline('Three equal columns') },
          cells: ['First', 'Second', 'Third'].map((name) => ({
            blockType: 'richText' as const,
            content: prose(`${name} column.`),
          })),
        },
      ],
    },
  })

  const privacy = await payload.create({
    collection: 'utility-pages',
    data: {
      ...published,
      title: 'Privacy policy (sample)',
      slug: 'sample-privacy-policy',
      lastUpdated: day('2026-01-01'),
      meta: { noIndex: true },
      body: richText(
        paragraph(
          text('This is placeholder text, not a privacy policy. Replace it before launch.'),
        ),
        heading('h2', text('Utility pages')),
        paragraph(text('They’re plain text, for legal pages and the like.')),
      ),
    },
  })

  // Pages there's only one of, and the site's frame

  const { siteName } = await payload.findGlobal({ slug: 'site-settings' })
  if (!siteName) {
    await payload.updateGlobal({ slug: 'site-settings', data: { siteName: 'Sample site' } })
  }

  await payload.updateGlobal({
    slug: 'home',
    data: {
      ...published,
      hero: {
        variant: 'photo',
        eyebrow: 'Sample content',
        heading: headline('A new site ', 'starts here'),
        subheading: 'Everything on it can be edited in the CMS.',
        image: wide,
        cta: { ...toPage(sample.id, 'See every section'), appearance: 'primary' },
      },
      layout: [
        {
          blockType: 'collectionList',
          header: {
            heading: headline('From the blog'),
            links: [{ link: { ...toList('posts', 'All posts'), appearance: 'secondary' } }],
          },
          source: 'posts',
          limit: 3,
        },
        {
          blockType: 'callToAction',
          section: { surface: 'tint' },
          header: {
            heading: headline('See what’s included'),
            layout: 'center',
            links: [{ link: { ...toPage(sample.id, 'Every section'), appearance: 'primary' } }],
          },
        },
      ],
    },
  })
  await payload.updateGlobal({ slug: 'posts-page', data: { ...published, title: 'Posts' } })
  await payload.updateGlobal({ slug: 'projects-page', data: { ...published, title: 'Projects' } })

  await payload.updateGlobal({
    slug: 'header',
    data: {
      navItems: [
        { link: toPage(sample.id, 'Every section') },
        { link: toList('posts', 'Posts') },
        { link: toList('projects', 'Projects') },
      ],
      cta: { ...toPage(sample.id, 'Contact', 'contact'), appearance: 'primary' },
    },
  })
  await payload.updateGlobal({
    slug: 'footer',
    data: {
      columns: [
        {
          heading: 'Sample',
          links: [
            { link: toPage(sample.id, 'Every section') },
            { link: toPage(nested.id, 'A nested page') },
          ],
        },
        {
          heading: 'Lists',
          links: [{ link: toList('posts', 'Posts') }, { link: toList('projects', 'Projects') }],
        },
      ],
      legalLinks: [
        {
          link: {
            type: 'reference',
            reference: { relationTo: 'utility-pages', value: privacy.id },
            label: 'Privacy policy',
          },
        },
      ],
      copyright: '© {year} Sample site',
    },
  })
}
