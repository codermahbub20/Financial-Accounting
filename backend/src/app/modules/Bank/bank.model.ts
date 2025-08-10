import  {  model, Schema } from 'mongoose';
import { IBank } from './bank.interface';


const BankSchema = new Schema<IBank>(
  {
    bankName: { type: String, required: true, index: true },
    accountNumber: { type: String, required: true, unique: true },
    accountType: { type: String, required: true },
    branchName: String,
  },
  { timestamps: true }
);

export const BankModel = model<IBank>('Bank',  BankSchema);