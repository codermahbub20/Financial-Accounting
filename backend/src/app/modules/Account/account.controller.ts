import { HttpStatus } from 'http-status-ts';
import sendResponse from '../../utils/sendResponse';
import { AccountService } from './account.service';
import { Request, Response } from 'express';
import CatchAsync from '../../utils/CatchAsync';

const createAccount = CatchAsync(async (req: Request, res: Response) => {
  const result = await AccountService.createAccount(req.body);
  sendResponse(res, {
    statusCode: HttpStatus.CREATED,
    success: true,
    message: 'Account created successfully',
    data: result,
  });
});

const getAccounts = CatchAsync(async (req: Request, res: Response) => {
  const result = await AccountService.getAccounts(req.query);
  sendResponse(res, {
    statusCode: HttpStatus.OK,
    success: true,
    message: 'Accounts retrieved successfully',
    data: result,
  });
});

const getAccountByName = CatchAsync(async (req: Request, res: Response) => {
  const { name } = req.params;
  const result = await AccountService.getAccountByName(name);
  
  if (!result) {
    sendResponse(res, {
      statusCode: HttpStatus.NOT_FOUND,
      success: false,
      message: 'Account not found',
      data: null,
    });
    return;
  }

  sendResponse(res, {
    statusCode: HttpStatus.OK,
    success: true,
    message: 'Account retrieved successfully',
    data: result,
  });
});

const updateAccountBalance = CatchAsync(async (req: Request, res: Response) => {
  const { accountName, accountType } = req.body;
  const { debitAmount, creditAmount } = req.body;
  
  const result = await AccountService.updateAccountBalance(
    accountName,
    accountType,
    debitAmount,
    creditAmount
  );
  
  sendResponse(res, {
    statusCode: HttpStatus.OK,
    success: true,
    message: 'Account balance updated successfully',
    data: result,
  });
});

const getAllAccounts = CatchAsync(async (req: Request, res: Response) => {
  const result = await AccountService.getAllAccounts();
  sendResponse(res, {
    statusCode: HttpStatus.OK,
    success: true,
    message: 'All accounts retrieved successfully',
    data: result,
  });
});

export const AccountController = {
  createAccount,
  getAccounts,
  getAccountByName,
  updateAccountBalance,
  getAllAccounts
};