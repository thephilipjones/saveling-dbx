export type UserType = "ADULT" | "CHILD";
export type TransactionType = "DEPOSIT" | "WITHDRAWAL";

export interface Profile {
  id: string;
  name: string;
  type: UserType;
  created_at: string;
}

export interface Bucket {
  id: string;
  name: string;
  icon_id: string;
  balance: number;
  created_at: string;
}

export interface Transaction {
  id: string;
  bucket_id: string;
  type: TransactionType;
  amount: number;
  date: string;
  note: string | null;
  created_at: string;
  bucket_name?: string;
  child_name?: string;
  child_id?: string;
}

export interface ChildSummary {
  id: string;
  name: string;
  buckets: Bucket[];
  total_balance: number;
}

export interface DashboardData {
  children: ChildSummary[];
  recent_transactions: Transaction[];
  family_total: number;
}

export interface ChildDashboardData {
  name: string;
  buckets: Bucket[];
  total_balance: number;
  recent_transactions: Transaction[];
}

export interface AuthResponse {
  token: string;
  family_id: string;
  family_display_name: string;
}
