import type { SQLiteDatabase } from "expo-sqlite";
import { Category, Item, RecentMovement } from "../types";

export async function getItems(
  db: SQLiteDatabase,
  status?: Item["status"],
): Promise<Item[]> {
  if (status) {
    return await db.getAllAsync<Item>(
      `SELECT items.*, categories.name as category_name
      FROM items
      LEFT JOIN categories ON items.category_id = categories.id
      WHERE items.status = ?
      ORDER BY items.created_at DESC`,
      [status],
    );
  }
  return await db.getAllAsync<Item>(
    "SELECT * FROM items ORDER BY created_at DESC",
  );
}

export async function addItem(
  db: SQLiteDatabase,
  item: { name: string; category_id?: number | null },
): Promise<void> {
  await db.runAsync(
    "INSERT INTO items (name, category_id) VALUES (?, ?)",
    item.name,
    item.category_id ?? null,
  );
}
export async function markAsBought(
  db: SQLiteDatabase,
  id: number,
): Promise<void> {
  await db.runAsync(
    "UPDATE items SET status = 'bought', purchase_date = datetime('now', 'localtime') WHERE id = ?",
    [id],
  );
}

export async function accountItem(
  db: SQLiteDatabase,
  id: number,
  price: number,
): Promise<void> {
  await db.runAsync(
    "UPDATE items SET status = 'accounted', price = ? WHERE id = ? AND status = 'bought'",
    [price, id],
  );
}

export async function deleteItem(
  db: SQLiteDatabase,
  id: number,
): Promise<void> {
  await db.runAsync("DELETE FROM items WHERE id = ?", [id]);
}

export async function getTotalSpent(db: SQLiteDatabase): Promise<number> {
  const result = await db.getFirstAsync<{ total: number }>(
    "SELECT COALESCE(SUM(price), 0) AS total FROM items WHERE status = 'accounted'",
  );
  return result!.total;
}

export async function getRecentMovements(
  db: SQLiteDatabase,
): Promise<RecentMovement[]> {
  return await db.getAllAsync<RecentMovement>(`SELECT id, description, amount, date, type FROM (
        SELECT
          'inc-' || id AS id,
          description,
          amount,
          date,
          'income' AS type
        FROM incomes
        UNION ALL
        SELECT
          'itm-' || id AS id,
          name AS description,
          price AS amount,
          purchase_date AS date,
          'expense' AS type
        FROM items
        WHERE status = 'accounted' AND price IS NOT NULL
      ) ORDER BY date DESC LIMIT 3`);
}

export async function getAllCategories(
  db: SQLiteDatabase,
): Promise<Category[]> {
  return await db.getAllAsync<Category>(`SELECT * FROM categories`);
}

export async function getTodayExpenses(db: SQLiteDatabase): Promise<number> {
  const result = await db.getFirstAsync<{ total: number }>(`
    SELECT COALESCE(SUM(price), 0) AS total
    FROM items
    WHERE status = 'accounted'
    AND date(purchase_date) = date('now', 'localtime')
    `);

  return result!.total;
}
