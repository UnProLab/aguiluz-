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



async function persist() {
  const snapshot = JSON.parse(JSON.stringify(db));

  saveQueue = saveQueue
    .catch(() => {})
    .then(() => saveData(snapshot));

  try {
    await saveQueue;
    render();
    return true;
  } catch (error) {
    console.error('Erro ao guardar AguiLuz:', error);

    alert(
      'Não foi possível guardar os dados. ' +
      'Verifica o armazenamento.'
    );

    return false;
  }
}


async function initializeApp() {
  try {
    await initDatabase();

    db = await loadData();

    if (!Array.isArray(db.clients)) db.clients = [];
    if (!Array.isArray(db.cars)) db.cars = [];
    if (!Array.isArray(db.jobs)) db.jobs = [];
    if (!Array.isArray(db.docs)) db.docs = [];

    render();

    if (typeof calc === 'function') {
      calc();
    }

    console.log('AguiLuz inicializado com sucesso.');
  } catch (error) {
    console.error('Erro ao iniciar AguiLuz:', error);

    alert(
      'Não foi possível iniciar a aplicação. ' +
      'Verifica a base de dados.'
    );
  }
}
