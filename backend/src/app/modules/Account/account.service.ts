import { HttpStatus } from 'http-status-ts';
import AppError from '../../Errors/AppError';
import { IAccountRequest, ILedgerQuery } from './account.interface';
import accountModel from './account.model';


const createAccount = async (data: IAccountRequest) => {
  const existingAccount = await accountModel.findOne({ name: data.name });
  if (existingAccount) {
    throw new AppError(
      HttpStatus.CONFLICT,
      'Account with this name already exists'
    );
  }

  const account = await accountModel.create(data);
  return account;
};

const getAccounts = async (query: ILedgerQuery) => {
  let filter: any = {};

  if (query.type && query.type !== 'All') {
    filter.type = query.type;
  }

  if (query.search) {
    filter.name = { $regex: query.search, $options: 'i' };
  }

  const accounts = await accountModel.find(filter).sort({ type: 1, name: 1 });

  // Group accounts by type
  const groupedAccounts = accounts.reduce((groups: any, account) => {
    const type = account.type;
    if (!groups[type]) {
      groups[type] = [];
    }
    groups[type].push(account);
    return groups;
  }, {});

  return { groupedAccounts };
};

const getAccountByName = async (name: string) => {
  const account = await accountModel.findOne({ name });
  return account;
};

const updateAccountBalance = async (
  accountName: string,
  accountType: string,
  debitAmount: number,
  creditAmount: number
) => {
  let account = await accountModel.findOne({ name: accountName });

  if (!account) {
    account = await accountModel.create({
      name: accountName,
      type: accountType
    });
  }

  // Update balances
  account.debitBalance += debitAmount;
  account.creditBalance += creditAmount;

  // Calculate net balance based on account type
  const isDebitAccount = [
    'Current Assets',
    'Fixed Assets',
    'Operating Expenses',
    'Other Expenses'
  ].includes(account.type);

  account.balance = isDebitAccount
    ? account.debitBalance - account.creditBalance
    : account.creditBalance - account.debitBalance;

  await account.save();
  return account;
};

const getAllAccounts = async () => {
  const accounts = await accountModel.find().sort({ type: 1, name: 1 });
  return accounts;
};

export const AccountService = {
  createAccount,
  getAccounts,
  getAccountByName,
  updateAccountBalance,
  getAllAccounts
};