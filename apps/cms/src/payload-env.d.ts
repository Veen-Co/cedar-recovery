import type { Config } from 'types'

// packages/types has no dependency on payload, so this augmentation lives here
// rather than in the generated file (see `typescript.declare` in payload.config.ts).
declare module 'payload' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface GeneratedTypes extends Config {}
}
