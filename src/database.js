
import {
  CapacitorSQLite,
  SQLiteConnection
} from '@capacitor-community/sqlite';

const sqlite = new SQLiteConnection(CapacitorSQLite);

const DB_NAME = 'aguiluz';
const DB_VERSION = 1;

let db = null;

export async function initDatabase() {
  try {
    const consistency = await sqlite.checkConnectionsConsistency();

    const connections = await sqlite.isConnection(DB_NAME, false);

    if (consistency.result && connections.result) {
      db = await sqlite.retrieveConnection(DB_NAME, false);
    } else {
      db = await sqlite.createConnection(
        DB_NAME,
        false,
        'no-encryption',
        DB_VERSION,
        false
      );
    }

    await db.open();

    await db.execute(`
      CREATE TABLE IF NOT EXISTS clients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT DEFAULT '',
        email TEXT DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS cars (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        plate TEXT NOT NULL,
        model TEXT DEFAULT '',
        owner TEXT DEFAULT '',
        km REAL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS jobs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        number INTEGER,
        date TEXT,
        client TEXT,
        car TEXT,
        description TEXT,
        km REAL DEFAULT 0,
        status TEXT
      );

      CREATE TABLE IF NOT EXISTS docs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        number INTEGER,
        date TEXT,
        client TEXT,
        car TEXT,
        data TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS app_metadata (
        key TEXT PRIMARY KEY,
        value TEXT
      );
    `);

    await db.run(
      `INSERT OR REPLACE INTO app_metadata (key, value)
       VALUES ('version', ?)`,
      [String(DB_VERSION)]
    );

    return true;

  } catch (error) {
    console.error('Erro SQLite AguiLuz:', error);
    throw error;
  }
}

export function getDatabase() {
  if (!db) {
    throw new Error('A base de dados ainda não foi inicializada.');
  }

  return db;
}

export async function closeDatabase() {
  if (db) {
    await db.close();
    db = null;
  }
}
