// filepath: backend/src/app/modules/Journal/journal.model.ts
import { Schema, model } from 'mongoose';
import { IJournalEntry } from './journal.interface';


const journalEntrySchema = new Schema<IJournalEntry>({
  date: {
    type: Date,
    required: true,
  },
  transactions: [
    {
      accountName: {
        type: String,
        required: true,
      },
      accountType: {
        type: String,
        required: true,
      },
      type: {
        type: String,
        enum: ['debit', 'credit'],
        required: true,
      },
      amount: {
        type: Number,
        required: true,
      },
    },
  ],
  description: {
    type: String,
  },
});

export const JournalEntry = model<IJournalEntry>('JournalEntry', journalEntrySchema);