import {
  addDebt,
  addPayment,
  deleteDebt,
  deletePayment,
  getDebt,
  getDebtPayments,
  getDebts,
  getPaidTotal,
  getTotalPending,
  markAsPaid,
} from "@/db/repository/debts-repo";
import type { Debt, DebtPayment } from "@/db/types";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";

export function useDebts() {
  const db = useSQLiteContext();
  const [debts, setDebts] = useState<Debt[]>([]);
  const [totalPending, setTotalPending] = useState(0);
  const [payments, setPayments] = useState<DebtPayment[]>([]);
  const [paidTotal, setPaidTotal] = useState(0);

  const loadDebts = useCallback(
    async (status?: Debt["status"]) => {
      const data = await getDebts(db, status);
      setDebts(data);
    },
    [db],
  );

  const loadTotalPending = useCallback(async () => {
    const total = await getTotalPending(db);
    setTotalPending(total);
  }, [db]);

  const loadPayments = useCallback(
    async (debtId: number) => {
      const data = await getDebtPayments(db, debtId);
      setPayments(data);
      const total = await getPaidTotal(db, debtId);
      setPaidTotal(total);
    },
    [db],
  );

  const add = useCallback(
    async (debt: {
      description: string;
      total_amount: number;
      due_date?: string | null;
      installment_amount?: number | null;
      installments_total?: number | null;
      reminder_day?: number | null;
    }) => {
      await addDebt(db, debt);
      await loadDebts("active");
    },
    [db, loadDebts],
  );

  const pay = useCallback(
    async (id: number) => {
      await markAsPaid(db, id);
      await loadDebts();
      await loadTotalPending();
    },
    [db, loadDebts, loadTotalPending],
  );

  const remove = useCallback(
    async (id: number) => {
      await deleteDebt(db, id);
      await loadDebts();
      await loadTotalPending();
    },
    [db, loadDebts, loadTotalPending],
  );

  const makePayment = useCallback(
    async (debtId: number, amount: number, notes?: string | null) => {
      await addPayment(db, { debt_id: debtId, amount, notes });

      // Auto-cerrar la deuda si ya se cubrió el total
      const paidTotal = await getPaidTotal(db, debtId);
      const debt = await getDebt(db, debtId);
      if (debt && paidTotal >= debt.total_amount) {
        await markAsPaid(db, debtId);
      }

      await loadPayments(debtId);
      await loadTotalPending();
      await loadDebts();
    },
    [db, loadPayments, loadTotalPending, loadDebts],
  );

  const removePayment = useCallback(
    async (paymentId: number, debtId: number) => {
      await deletePayment(db, paymentId);
      await loadPayments(debtId);
      await loadTotalPending();
    },
    [db, loadPayments, loadTotalPending],
  );

  useEffect(() => {
    loadDebts();
    loadTotalPending();
  }, [db]);

  return {
    debts,
    totalPending,
    payments,
    paidTotal,
    add,
    pay,
    remove,
    makePayment,
    removePayment,
    loadDebts,
    loadTotalPending,
    loadPayments,
  };
}
