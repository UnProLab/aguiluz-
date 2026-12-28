
import { getDatabase } from './database.js';

export async function exportBackup() {
  const db = getDatabase();

  const tables = ['clients', 'cars', 'jobs', 'docs'];

  const backup = {
    application: 'AguiLuz',
    version: 1,
    createdAt: new Date().toISOString(),
    data: {}
  };

  for (const table of tables) {
    const result = await db.query(`SELECT * FROM ${table}`);
    backup.data[table] = result.values || [];
  }

  return JSON.stringify(backup, null, 2);
}

export async function validateBackup(json) {
  const backup = JSON.parse(json);

  if (
    backup.application !== 'AguiLuz' ||
    !backup.data ||
    typeof backup.data !== 'object'
  ) {
    throw new Error('Cópia de segurança inválida.');
  }

  for (const table of ['clients', 'cars', 'jobs', 'docs']) {
    if (!Array.isArray(backup.data[table])) {
      throw new Error(`Dados inválidos: ${table}`);
    }
  }

  return backup;
}
