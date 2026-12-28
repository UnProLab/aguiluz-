import {
  initDatabase,
  loadData,
  saveData
} from './database.js';

import {
  exportBackup,
  validateBackup
} from './backup.js';

async function validateAndRestore(json) {
  const restored = await validateBackup(json);
  await saveData(restored);
  return restored;
}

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

async function backup() {
  try {
    const json = await exportBackup();

    const blob = new Blob(
      [json],
      { type: 'application/json' }
    );

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download =
      'AguiLuz-backup-' +
      new Date().toISOString().slice(0, 10) +
      '.json';

    document.body.appendChild(a);
    a.click();
    a.remove();

    setTimeout(() => URL.revokeObjectURL(url), 10000);

  } catch (error) {
    console.error(error);
    alert('Erro ao exportar a cópia de segurança.');
  }
}

async function restore() {
  const input = document.getElementById('restoreFile');
  const file = input.files?.[0];

  if (!file) {
    alert('Seleciona um ficheiro JSON.');
    return;
  }

  if (!confirm('Substituir os dados atuais pela cópia?')) {
    return;
  }

  try {
    const json = await file.text();

    const restored = await validateAndRestore(json);

    db = restored;
    render();

    input.value = '';

    alert('Cópia restaurada com sucesso.');

  } catch (error) {
    console.error(error);
    alert('Não foi possível restaurar a cópia.');
  }
}
