export interface IBank {
  _id: string;
  bankName: string;
  accountNumber: string;
  accountType: string;
  branchName?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateBankRequest {
  bankName: string;
  accountNumber: string;
  accountType: string;
  branchName?: string;
}