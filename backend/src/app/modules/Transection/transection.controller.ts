import CatchAsync from '../../utils/CatchAsync';
import sendResponse from '../../utils/sendResponse';
import { HttpStatus } from 'http-status-ts';
import { TransactionService } from './transection.service';


const createTransaction = CatchAsync(async (req, res) => {
  const transactionData = {
    ...req.body,
    date: new Date(req.body.date),
  };
  const result = await TransactionService.createTransaction(transactionData);
  sendResponse(res, {
    statusCode: HttpStatus.CREATED,
    success: true,
    message: 'Transaction created successfully',
    data: result,
  });
});

const getRecentTransactions = CatchAsync(async (req, res) => {
  const type = (req.query.type as string) || 'payment';
  const limit = parseInt(req.query.limit as string) || 5;
  const result = await TransactionService.getRecentTransactions(type, limit);
  sendResponse(res, {
    statusCode: HttpStatus.OK,
    success: true,
    message: 'Recent transactions retrieved successfully',
    data: result,
  });
});

export const TransactionController = {
  createTransaction,
  getRecentTransactions,
};
