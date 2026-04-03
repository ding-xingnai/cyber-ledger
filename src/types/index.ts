export type TransactionType = 'income' | 'expense';

export type InputMethod = 'text' | 'voice' | 'camera' | 'manual';

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  method: InputMethod;
  date: string;
  /** Optional user note (e.g. manual entry). */
  note?: string;
}
