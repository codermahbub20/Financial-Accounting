import { Ledger } from './ledger.model';
import { ILedger } from './ledger.interface';

const createLedger = async (data: ILedger) => {
  return await Ledger.create(data);
};

const getAllLedgers = async () => {
  return await Ledger.find();
};

const updateLedger = async (id: string, data: Partial<ILedger>) => {
  return await Ledger.findByIdAndUpdate(id, data, { new: true });
};

const deleteLedger = async (id: string) => {
  return await Ledger.findByIdAndDelete(id);
};

export const LedgerService = {
  createLedger,
  getAllLedgers,
  updateLedger,
  deleteLedger,
};
