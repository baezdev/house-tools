import type { SQLiteDatabase } from "expo-sqlite";
import type { Debt, DebtPayment } from "../types";

export async function getDebts(
  db: SQLiteDatabase,
  status?: Debt["status"],
): Promise<Debt[]> {
  const query = `
    SELECT debts.*, COALESCE(SUM(payments.amount), 0) AS paid_total
    FROM debts
    LEFT JOIN debt_payments payments ON payments.debt_id = debts.id
    ${status ? "WHERE debts.status = ?" : ""}
    GROUP BY debts.id
    ORDER BY debts.due_date ASC
  `;
  if (status) {
    return await db.getAllAsync<Debt>(query, [status]);
  }
  return await db.getAllAsync<Debt>(query);
}

export async function getTotalPending(db: SQLiteDatabase): Promise<number> {
  const result = await db.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(total_amount - IFNULL(payments.paid, 0)), 0) AS total
     FROM debts
     LEFT JOIN (
       SELECT debt_id, SUM(amount) AS paid FROM debt_payments GROUP BY debt_id
     ) payments ON payments.debt_id = debts.id
     WHERE debts.status = 'active'`,
  );
  return result!.total;
}

export async function addDebt(
  db: SQLiteDatabase,
  debt: {
    description: string;
    total_amount: number;
    due_date?: string | null;
    installment_amount?: number | null;
    installments_total?: number | null;
    reminder_day?: number | null;
  },
): Promise<void> {
  await db.runAsync(
    `INSERT INTO debts (description, total_amount, due_date, installment_amount, installments_total, reminder_day)
     VALUES (?, ?, ?, ?, ?, ?)`,
    debt.description,
    debt.total_amount,
    debt.due_date ?? null,
    debt.installment_amount ?? null,
    debt.installments_total ?? null,
    debt.reminder_day ?? null,
  );
}

export async function getDebt(
  db: SQLiteDatabase,
  id: number,
): Promise<Debt | null> {
  return (await db.getFirstAsync<Debt>(
    "SELECT * FROM debts WHERE id = ?",
    [id],
  )) ?? null;
}

export async function markAsPaid(
  db: SQLiteDatabase,
  id: number,
): Promise<void> {
  await db.runAsync("UPDATE debts SET status = 'paid' WHERE id = ?", [id]);
}

export async function deleteDebt(
  db: SQLiteDatabase,
  id: number,
): Promise<void> {
  await db.runAsync("DELETE FROM debts WHERE id = ?", [id]);
}

// -- Pagos --

export async function getDebtPayments(
  db: SQLiteDatabase,
  debtId: number,
): Promise<DebtPayment[]> {
  return await db.getAllAsync<DebtPayment>(
    "SELECT * FROM debt_payments WHERE debt_id = ? ORDER BY paid_date DESC",
    [debtId],
  );
}

export async function getPaidTotal(
  db: SQLiteDatabase,
  debtId: number,
): Promise<number> {
  const result = await db.getFirstAsync<{ total: number }>(
    "SELECT COALESCE(SUM(amount), 0) AS total FROM debt_payments WHERE debt_id = ?",
    [debtId],
  );
  return result!.total;
}

export async function addPayment(
  db: SQLiteDatabase,
  payment: { debt_id: number; amount: number; notes?: string | null },
): Promise<void> {
  await db.runAsync(
    "INSERT INTO debt_payments (debt_id, amount, notes) VALUES (?, ?, ?)",
    payment.debt_id,
    payment.amount,
    payment.notes ?? null,
  );
}

export async function deletePayment(
  db: SQLiteDatabase,
  id: number,
): Promise<void> {
  await db.runAsync("DELETE FROM debt_payments WHERE id = ?", [id]);
}

export async function getDebtsByReminderDay(
  db: SQLiteDatabase,
  day: number,
): Promise<Debt[]> {
  return await db.getAllAsync<Debt>(
    `SELECT * FROM debts
     WHERE reminder_day = ?
       AND status = 'active'
       AND total_amount > IFNULL((
         SELECT SUM(amount) FROM debt_payments WHERE debt_id = debts.id
       ), 0)`,
    [day],
  );
}
