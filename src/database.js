
import { Capacitor } from '@capacitor/core';
import {
  CapacitorSQLite,
  SQLiteConnection
} from '@capacitor-community/sqlite';

const sqlite = new SQLiteConnection(CapacitorSQLite);

const DB_NAME = 'aguiluz';
const STORAGE_KEY = 'aguiluz';

const EMPTY_DB = {
  clients: [],
  cars: [],
  jobs: [],
  docs: []
};

let connection = null;
let initialized = false;

function validateData(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Dados inválidos.');
  }

  for (const key of Object.keys(EMPTY_DB)) {
    if (data[key] !== undefined && !Array.isArray(data[key])) {
      throw new Error('Lista inválida: ' + key);
    }
  }

  return {
    clients: data.clients || [],
    cars: data.cars || [],
    jobs: data.jobs || [],
    docs: data.docs || []
  };
}

export async function initDatabase() {
  if (initialized) return true;

  try {
    // Navegador: manter armazenamento compatível.
    if (!Capacitor.isNativePlatform()) {
      initialized = true;
      return true;
    }

    const consistency =
      await sqlite.checkConnectionsConsistency();

    const existing =
      await sqlite.isConnection(DB_NAME, false);

    if (consistency.result && existing.result) {
      connection =
        await sqlite.retrieveConnection(DB_NAME, false);
    } else {
      connection = await sqlite.createConnection(
        DB_NAME,
        false,
        'no-encryption',
        1,
        false
      );
    }

    await connection.open();

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS app_state (
        id INTEGER PRIMARY KEY,
        data TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);

    // Verificar se já existem dados SQLite.
    const result = await connection.query(
      'SELECT data FROM app_state WHERE id = 1'
    );

    // Migrar os dados antigos sem apagar localStorage.
    if (!result.values || result.values.length === 0) {
      const legacy = localStorage.getItem(STORAGE_KEY);

      if (legacy) {
        const oldData = validateData(JSON.parse(legacy));
        await saveData(oldData);
      } else {
        await saveData(EMPTY_DB);
      }
    }

    initialized = true;
    return true;

  } catch (error) {
    console.error('Erro ao iniciar SQLite:', error);
    throw error;
  }
}

export async function loadData() {
  if (!initialized) {
    throw new Error('Inicializa primeiro a base de dados.');
  }

  if (!Capacitor.isNativePlatform()) {
    const saved = localStorage.getItem(STORAGE_KEY);

    return saved
      ? validateData(JSON.parse(saved))
      : { ...EMPTY_DB };
  }

  const result = await connection.query(
    'SELECT data FROM app_state WHERE id = 1'
  );

  if (!result.values || !result.values.length) {
    return { ...EMPTY_DB };
  }

  return validateData(
    JSON.parse(result.values[0].data)
  );
}

export async function saveData(data) {
  const safeData = validateData(data);
  const json = JSON.stringify(safeData);

  if (!Capacitor.isNativePlatform()) {
    localStorage.setItem(STORAGE_KEY, json);
    return true;
  }

  if (!connection) {
    throw new Error('SQLite não está disponível.');
  }

  await connection.run(
    `INSERT INTO app_state (id, data, updated_at)
     VALUES (1, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       data = excluded.data,
       updated_at = excluded.updated_at`,
    [json, new Date().toISOString()]
  );

  return true;
}

export async function closeDatabase() {
  if (connection) {
    await connection.close();
    connection = null;
  }

  initialized = false;
}
