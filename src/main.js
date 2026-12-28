import {
  initDatabase,
  loadData,
  saveData
} from './database.js';

import {
  exportBackup,
  restoreBackup
} from './backup.js';

const empty = {
  clients: [],
  cars: [],
  jobs: [],
  docs: []
};

let db = { ...empty };

let saveQueue = Promise.resolve();
