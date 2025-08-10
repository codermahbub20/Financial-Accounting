export interface ILedger {
  name: string;
  type: string;
  startingBalance: number;
  startingDate: Date;
  description?: string;
}