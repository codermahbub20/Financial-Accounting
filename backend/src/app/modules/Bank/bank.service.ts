// backend/src/app/modules/Bank/bank.service.ts

import { CreateBankRequest, IBank } from "./bank.interface";
import { BankModel } from "./bank.model";


const createBank = async (bankData: CreateBankRequest): Promise<IBank> => {
  const newBank = await BankModel.create(bankData);
  return newBank;
};

const getBanks = async (): Promise<IBank[]> => {
  return await BankModel.find().sort({ bankName: 1 }).exec();
};

const getBankNames = async (): Promise<string[]> => {
  return await BankModel.distinct('bankName').exec();
};

const getBanksByName = async (bankName: string): Promise<IBank[]> => {
  return await BankModel.find({ bankName }).exec();
};

const getBankById = async (id: string): Promise<IBank | null> => {
  return await BankModel.findById(id).exec();
};

export const BankService = {
  createBank,
  getBanks,
  getBankNames,
  getBanksByName,
  getBankById,
};
