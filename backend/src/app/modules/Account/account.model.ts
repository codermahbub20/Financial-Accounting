import mongoose, { Document, Schema } from 'mongoose';

export interface IAccount extends Document {
  name: string;
  type: 'Current Assets' | 'Fixed Assets' | 'Current Liabilities' | 'Long Term Liabilities' | 'Owner\'s Equity' | 'Revenue' | 'Operating Expenses' | 'Other Expenses' | 'Other Income';
  balance: number;
  debitBalance: number;
  creditBalance: number;
  createdAt: Date;
  updatedAt: Date;
}

const accountSchema = new Schema<IAccount>({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  type: {
    type: String,
    required: true,
    enum: [
      'Current Assets',
      'Fixed Assets',
      'Current Liabilities', 
      'Long Term Liabilities',
      'Owner\'s Equity',
      'Revenue',
      'Operating Expenses',
      'Other Expenses',
      'Other Income'
    ]
  },
  balance: {
    type: Number,
    default: 0
  },
  debitBalance: {
    type: Number,
    default: 0
  },
  creditBalance: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

export default mongoose.model<IAccount>('Account', accountSchema);