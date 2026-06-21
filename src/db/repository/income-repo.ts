import type { SQLiteDatabase } from "expo-sqlite";
import type { Income } from "../types";

export async function getIncomes(db: SQLiteDatabase): Promise<Income[]> {
  return await db.getAllAsync<Income>(
    "SELECT * FROM incomes ORDER BY date DESC",
  );
}

export async function getTotalIncome(db: SQLiteDatabase): Promise<number> {
  const result = await db.getFirstAsync<{ total: number }>(
    "SELECT COALESCE(SUM(amount), 0) AS total FROM incomes WHERE date >= date('now', '-30 days')",
  );
  return result!.total;
}

export async function addIncome(
  db: SQLiteDatabase,
  income: Omit<Income, "id" | "date" | "created_at">,
): Promise<void> {
  await db.runAsync("INSERT INTO incomes (amount, description) VALUES (?, ?)", [
    income.amount,
    income.description,
  ]);
}
