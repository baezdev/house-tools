import type { SQLiteDatabase } from "expo-sqlite";
import { DB_VERSION } from "./config";

export async function migrateDb(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version",
  );
  const currentVersion = row?.user_version ?? 0;

  // Si el usuario ya tiene una versión >= DB_VERSION (ej: la versión
  // falopa 3 que se escribió antes), no hay nada que migrar.
  if (currentVersion >= DB_VERSION) return;

  for (let v = currentVersion + 1; v <= DB_VERSION; v++) {
    const migration = MIGRATIONS[v];
    if (!migration) continue; // hueco de versión (ej: v2, v3 nunca existieron)

    await migration(db);
    await db.execAsync(`PRAGMA user_version = ${v}`);
  }
}

type MigrationFn = (db: SQLiteDatabase) => Promise<void>;

const MIGRATIONS: Record<number, MigrationFn> = {
  1: async (db) => {
    // Ingresos
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS incomes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount REAL NOT NULL CHECK (amount > 0),
        description TEXT NOT NULL,
        date TEXT NOT NULL DEFAULT (datetime('now')),
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);

    //Categorias
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        color TEXT,
        icon TEXT
      );
    `);

    // Categorias por defecto
    await db.runAsync(
      `INSERT OR IGNORE INTO categories (name, color, icon) VALUES
        ('Supermercado', '#4CAF50', 'shopping_cart'),
        ('Servicios', '#2196F3', 'receipt'),
        ('Limpieza', '#FF9800', 'cleaning_services'),
        ('Personal', '#E91E63', 'person'),
        ('Comida', '#FF5722', 'restaurant'),
        ('Salud', '#9C27B0', 'local_hospital'),
        ('Transporte', '#607D8B', 'directions_car'),
        ('Otros', '#9E9E9E', 'category');
    `,
    );

    //Items de compra
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'needed' CHECK (status IN ('needed', 'bought', 'accounted')),
        price REAL CHECK (price >= 0),
        category_id INTEGER,
        purchase_date TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (category_id) REFERENCES categories(id)
      );
    `);

    //Deudas
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS debts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        description TEXT NOT NULL,
        total_amount REAL NOT NULL CHECK (total_amount > 0),
        due_date TEXT,
        installment_amount REAL,
        installments_total INTEGER,
        reminder_day INTEGER CHECK (reminder_day IS NULL OR (reminder_day >= 1 AND reminder_day <= 31)),
        status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paid')),
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS debt_payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        debt_id INTEGER NOT NULL,
        amount REAL NOT NULL CHECK (amount > 0),
        paid_date TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (debt_id) REFERENCES debts(id) ON DELETE CASCADE
      );
    `);

    //Historial de productos
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS product_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        last_price REAL CHECK (last_price >= 0),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);
  },

  // ── Próximas migraciones acá ──
  // 2: async (db) => { ... },
  // 3: async (db) => { ... },
};
