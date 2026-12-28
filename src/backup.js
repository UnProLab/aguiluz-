
import { loadData, saveData } from './database.js';

const TABLES = ['clients', 'cars', 'jobs', 'docs'];

export async function exportBackup() {
  const data = await loadData();

  const backup = {
    application: 'AguiLuz',
    version: 3,
    createdAt: new Date().toISOString(),
    data: {
      clients: data.clients,
      cars: data.cars,
      jobs: data.jobs,
      docs: data.docs
    }
  };

  return JSON.stringify(backup, null, 2);
}

export async function validateBackup(json) {
  let backup;

  try {
    backup = typeof json === 'string'
      ? JSON.parse(json)
      : json;
  } catch {
    throw new Error('O ficheiro JSON não é válido.');
  }

  if (
    !backup ||
    backup.application !== 'AguiLuz' ||
    !backup.data ||
    typeof backup.data !== 'object'
  ) {
    throw new Error('Cópia de segurança inválida.');
  }

  for (const table of TABLES) {
    if (!Array.isArray(backup.data[table])) {
      throw new Error('Dados inválidos: ' + table);
    }

    if (!backup.data[table].every(item =>
      item &&
      typeof item === 'object' &&
      !Array.isArray(item)
    )) {
      throw new Error('Registos inválidos: ' + table);
    }
  }

  return {
    clients: backup.data.clients,
    cars: backup.data.cars,
    jobs: backup.data.jobs,
    docs: backup.data.docs
  };
}

export async function restoreBackup(json) {
  const restored = await validateBackup(json);

  // Guardar os dados restaurados.
  await saveData(restored);

  return true;
}
