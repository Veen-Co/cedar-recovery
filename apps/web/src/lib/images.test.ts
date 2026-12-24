import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { coverClasses, imageAttributes, shareImageUrl } from './images'

const url = (path?: string | null) => (path ? `https://cms.test${path}` : undefined)
const size = (name: string, width: number, height: number) => ({
  url: `/${name}.webp`,
  width,
  height,
})
const none = { url: null, width: null, height: null }

const photo = {
  url: '/photo.jpg',
  alt: 'A photo',
  width: 2560,
  height: 1707,
  sizes: {
    large: size('large', 1440, 960),
    small: size('small', 480, 320),
    og: size('og', 1200, 630),
  },
}

describe('imageAttributes', () => {
  it('lists every uncropped size, smallest first, and leaves the original out', () => {
    assert.deepEqual(imageAttributes(photo, '50vw', url), {
      src: 'https://cms.test/large.webp',
      srcset: 'https://cms.test/small.webp 480w, https://cms.test/large.webp 1440w',
      sizes: '50vw',
      alt: 'A photo',
      width: 2560,
      height: 1707,
    })
  })

  it('adds the original when it was too narrow for every size', () => {
    const image = { ...photo, width: 900, height: 600, sizes: { ...photo.sizes, large: none } }
    const { src, srcset } = imageAttributes(image, undefined, url) ?? {}
    assert.equal(src, 'https://cms.test/photo.jpg')
    assert.equal(srcset, 'https://cms.test/small.webp 480w, https://cms.test/photo.jpg 900w')
  })

  it('uses the original alone for an image without sizes', () => {
    for (const sizes of [undefined, { small: none }]) {
      const image = imageAttributes({ ...photo, sizes }, undefined, url)
      assert.equal(image?.src, 'https://cms.test/photo.jpg')
      assert.equal(image?.srcset, undefined)
    }
  })

  it('gives nothing for an image that is gone', () => {
    for (const media of [7, null, undefined, {}]) assert.equal(imageAttributes(media), null)
  })
})

describe('coverClasses', () => {
  it('rounds the focal point to a class that exists', () => {
    assert.equal(coverClasses({ focalX: 84, focalY: 0 }), 'object-focal focal-x-80 focal-y-0')
  })

  it('centers an image without one', () => {
    assert.equal(coverClasses({ focalX: null }), 'object-focal focal-x-50 focal-y-50')
    assert.equal(coverClasses(7), 'object-focal focal-x-50 focal-y-50')
  })
})

describe('shareImageUrl', () => {
  it('prefers the size cropped for social cards', () => {
    assert.match(shareImageUrl(photo) ?? '', /\/og\.webp$/)
    assert.match(shareImageUrl({ ...photo, sizes: { og: none } }) ?? '', /\/photo\.jpg$/)
    assert.equal(shareImageUrl(null), undefined)
  })
})
