

export interface Transaction {
  accountName: string;
  accountType: string;
  debit: number;
  credit: number;
}

export interface JournalEntry {
  id?: string;
  date: string;
  description: string;
  transactions: Transaction[];
  totalDebits?: number;
  totalCredits?: number;
  isBalanced?: boolean;
  createdAt?: string;
  updatedAt?: string;
}
