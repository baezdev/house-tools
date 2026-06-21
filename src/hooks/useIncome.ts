import {
  addIncome,
  getIncomes,
  getTotalIncome,
} from "@/db/repository/income-repo";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import type { Income } from "../db/types";

export function useIncome() {
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const db = useSQLiteContext();

  const load = useCallback(async () => {
    const data = await getIncomes(db);
    setIncomes(data);
    const total = await getTotalIncome(db);
    setTotalIncome(total);
  }, [db]);

  const add = useCallback(
    async (income: Omit<Income, "id" | "date" | "created_at">) => {
      await addIncome(db, income);
      await load();
    },
    [db, load],
  );

  useEffect(() => {
    load();
  }, [db]);

  return { incomes, totalIncome, load, add };
}
