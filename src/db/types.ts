export type ItemStatus = "needed" | "bought" | "accounted";
export type DebtStatus = "active" | "paid";

export interface Income {
  id: number;
  amount: number;
  description: string;
  date: string; // ISO 8601 (YYYY-MM-DD)
  created_at: string; // ISO 8601
}

export interface Item {
  id: number;
  name: string;
  status: ItemStatus;
  price: number | null; // null hasta que lo contabilices
  category_id: number | null; // opcional
  purchase_date: string | null; // se llena al pasar a "bought"
  created_at: string;
  category_name: string;
}

export interface Category {
  id: number;
  name: string;
  color: string | null;
  icon: string | null;
}

export interface Debt {
  id: number;
  description: string;
  total_amount: number;
  due_date: string | null;
  status: DebtStatus;
  installment_amount: number | null;
  installments_total: number | null;
  reminder_day: number | null;
  created_at: string;
  paid_total?: number; // from JOIN with debt_payments
}

export interface DebtPayment {
  id: number;
  debt_id: number;
  amount: number;
  paid_date: string;
  notes: string | null;
  created_at: string;
}

export interface ProductHistory {
  id: number;
  name: string; // único
  last_price: number | null;
  updated_at: string;
}

export type RecentMovement = {
  id: string;
  description: string;
  amount: number;
  date: string;
  type: "income" | "expense";
};
