import { Schema, model } from 'mongoose';
import { ILedger } from './ledger.interface';

const ledgerSchema = new Schema<ILedger>({
  name: { type: String, required: true },
  type: { type: String, required: true },
  startingBalance: { type: Number, required: true },
  startingDate: { type: Date, required: true },
  description: { type: String },
});

export const Ledger = model<ILedger>('Ledger', ledgerSchema);