export interface IAccountRequest {
  name: string;
  type: 'Current Assets' | 'Fixed Assets' | 'Current Liabilities' | 'Long Term Liabilities' | 'Owner\'s Equity' | 'Revenue' | 'Operating Expenses' | 'Other Expenses' | 'Other Income';
}

export interface IAccountResponse {
  id: string;
  name: string;
  type: string;
  balance: number;
  debitBalance: number;
  creditBalance: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ILedgerQuery {
  type?: string;
  search?: string;
}

export interface IGroupedAccounts {
  [key: string]: IAccountResponse[];
}