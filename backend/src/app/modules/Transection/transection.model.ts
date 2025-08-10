import mongoose, { Document, model, Schema } from 'mongoose';
import { ITransaction } from './transection.interface';


const TransactionSchema = new Schema<ITransaction>(
  {
    date: { type: Date, required: true },
    type: { type: String, enum: ['cash', 'bank'], required: true },
    amount: { type: Number, required: true },
    description: String,
    bank: { type: Schema.Types.ObjectId, ref: 'Bank' },
    accountName: { type: String, required: true },
    accountType: { type: String, required: true },
  },
  { timestamps: true }
);

TransactionSchema.index({ date: -1 });
TransactionSchema.index({ accountName: 1 });

export const TransactionModel = model<ITransaction>('Transaction', TransactionSchema);