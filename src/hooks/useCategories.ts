import { useCallback, useEffect, useState } from "react";
import { Category } from "@/db/types";
import { getAllCategories } from "@/db/repository/items-repo";
import { useSQLiteContext } from "expo-sqlite";

export function useCategories() {
  const db = useSQLiteContext();
  const [categories, setCategories] = useState<Category[]>([]);

  const load = useCallback(async () => {
    const categories = await getAllCategories(db);
    setCategories(categories);
  }, [db]);

  useEffect(() => {
    load();
  }, [db]);

  return { categories };
}
