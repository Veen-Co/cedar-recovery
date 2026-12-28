import * as migration_20261218_225405_baseline from './20261218_225405_baseline';
import * as migration_20261227_222941_post_resource from './20261227_222941_post_resource';
import * as migration_20261228_183216_card_cell from './20261228_183216_card_cell';

export const migrations = [
  {
    up: migration_20261218_225405_baseline.up,
    down: migration_20261218_225405_baseline.down,
    name: '20261218_225405_baseline',
  },
  {
    up: migration_20261227_222941_post_resource.up,
    down: migration_20261227_222941_post_resource.down,
    name: '20261227_222941_post_resource',
  },
  {
    up: migration_20261228_183216_card_cell.up,
    down: migration_20261228_183216_card_cell.down,
    name: '20261228_183216_card_cell'
  },
];
