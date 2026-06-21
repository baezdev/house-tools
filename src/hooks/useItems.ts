import {
  accountItem,
  addItem,
  deleteItem,
  getItems,
  getRecentMovements,
  getTodayExpenses,
  getTotalSpent,
  markAsBought,
} from "@/db/repository/items-repo";
import type { Item, RecentMovement } from "@/db/types";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";

export function useItems() {
  const db = useSQLiteContext();
  const [items, setItems] = useState<Item[]>([]);
  const [totalSpent, setTotalSpent] = useState(0);
  const [recentMovements, setRecentMovements] = useState<RecentMovement[]>([]);
  const [todaySpent, setTodaySpent] = useState(0);

  const loadTotalSpent = useCallback(async () => {
    const spent = await getTotalSpent(db);
    setTotalSpent(spent);
  }, [db]);

  const loadItems = useCallback(
    async (status?: Item["status"]) => {
      const data = await getItems(db, status);
      setItems(data);
    },
    [db],
  );

  const loadRecentMovements = useCallback(async () => {
    const movements = await getRecentMovements(db);
    setRecentMovements(movements);
  }, [db]);

  const loadTodayExpenses = useCallback(async () => {
    const today = await getTodayExpenses(db);
    setTodaySpent(today);
  }, [db]);

  const add = useCallback(
    async (name: string, categoryId?: number | null) => {
      await addItem(db, { name, category_id: categoryId });
      await loadItems("needed");
    },
    [db, loadItems],
  );

  const buy = useCallback(
    async (id: number) => {
      await markAsBought(db, id);
    },
    [db, loadItems],
  );

  const account = useCallback(
    async (id: number, price: number) => {
      await accountItem(db, id, price);
    },
    [db, loadItems],
  );

  const remove = useCallback(
    async (id: number) => {
      await deleteItem(db, id);
    },
    [db, loadItems],
  );

  useEffect(() => {
    loadItems("needed");
    loadTotalSpent();
    loadRecentMovements();
    loadTodayExpenses();
  }, [db]);

  return {
    items,
    totalSpent,
    add,
    buy,
    account,
    remove,
    recentMovements,
    todaySpent,
    loadItems,
    loadTotalSpent,
    loadRecentMovements,
    loadTodayExpenses,
  };
}
