// filepath: backend/src/app/modules/Journal/journal.interface.ts

export interface ITransaction {
  accountName: string;
  accountType: string;
  type: 'debit' | 'credit';
  amount: number;
}

export interface IJournalEntry {
  date: Date;
  transactions: ITransaction[];
  description?: string;
}
