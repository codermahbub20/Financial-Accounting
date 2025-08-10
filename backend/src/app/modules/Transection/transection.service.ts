import { CreateTransactionRequest, ITransaction } from "./transection.interface";
import { TransactionModel } from "./transection.model";


const createTransaction = async (transactionData: CreateTransactionRequest): Promise<ITransaction> => {
  const newTransaction = new TransactionModel(transactionData);
  return await newTransaction.save();
};

const getRecentTransactions = async (type: string, limit: number = 5): Promise<ITransaction[]> => {
  return await TransactionModel.find({ type })
    .sort({ date: -1 })
    .limit(limit)
    .populate('bank')
    .exec();
};

export const TransactionService = {
  createTransaction,
  getRecentTransactions,
};
