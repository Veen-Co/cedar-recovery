import * as migration_20261218_225405_baseline from './20261218_225405_baseline';

export const migrations = [
  {
    up: migration_20261218_225405_baseline.up,
    down: migration_20261218_225405_baseline.down,
    name: '20261218_225405_baseline'
  },
];
