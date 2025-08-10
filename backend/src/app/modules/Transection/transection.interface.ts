import { IBank } from "../Bank/bank.interface";

export interface ITransaction {
  _id: string;
  date: Date;
  type: 'cash' | 'bank';
  amount: number;
  description: string;
  bank?: string | IBank; // Reference to Bank
  accountName: string;
  accountType: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTransactionRequest {
  date: Date;
  type: 'cash' | 'bank';
  amount: number;
  description: string;
  bank?: string;
  accountName: string;
  accountType: string;
}