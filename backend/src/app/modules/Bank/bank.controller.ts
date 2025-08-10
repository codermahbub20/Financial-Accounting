// backend/src/app/modules/Bank/bank.controller.ts
import { Request, Response } from 'express';
import CatchAsync from '../../utils/CatchAsync';
import sendResponse from '../../utils/sendResponse';
import { HttpStatus } from 'http-status-ts';
import { BankService } from './bank.service';

const createBank = CatchAsync(async (req: Request, res: Response) => {
  const bankData = req.body;
  const result = await BankService.createBank(bankData);
  sendResponse(res, {
    statusCode: HttpStatus.CREATED,
    success: true,
    message: 'Bank account created successfully',
    data: result,
  });
});

const getBanks = CatchAsync(async (req: Request, res: Response) => {
  const result = await BankService.getBanks();
  sendResponse(res, {
    statusCode: HttpStatus.OK,
    success: true,
    message: 'Banks retrieved successfully',
    data: result,
  });
});

const getBankNames = CatchAsync(async (req: Request, res: Response) => {
  const result = await BankService.getBankNames();
  sendResponse(res, {
    statusCode: HttpStatus.OK,
    success: true,
    message: 'Bank names retrieved successfully',
    data: result,
  });
});

const getBanksByName = CatchAsync(async (req: Request, res: Response) => {
  const bankName = req.params.name;
  const result = await BankService.getBanksByName(bankName);
  sendResponse(res, {
    statusCode: HttpStatus.OK,
    success: true,
    message: `Banks for name "${bankName}" retrieved successfully`,
    data: result,
  });
});

export const BankController = {
  createBank,
  getBanks,
  getBankNames,
  getBanksByName,
};
