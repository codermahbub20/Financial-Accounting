import { Request, Response } from 'express';
import { HttpStatus } from 'http-status-ts';
import { LedgerService } from './ledger.service';
import CatchAsync from '../../../utils/CatchAsync';
import sendResponse from '../../../utils/sendResponse';

const createLedger = CatchAsync(async (req: Request, res: Response) => {
  const result = await LedgerService.createLedger(req.body);
  sendResponse(res, {
    statusCode: HttpStatus.CREATED,
    success: true,
    message: 'Ledger created successfully',
    data: result,
  });
});

const getAllLedgers = CatchAsync(async (_req: Request, res: Response) => {
  const result = await LedgerService.getAllLedgers();
  sendResponse(res, {
    statusCode: HttpStatus.OK,
    success: true,
    message: 'Ledgers retrieved successfully',
    data: result,
  });
});

const updateLedger = CatchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await LedgerService.updateLedger(id, req.body);
  sendResponse(res, {
    statusCode: HttpStatus.OK,
    success: true,
    message: 'Ledger updated successfully',
    data: result,
  });
});

const deleteLedger = CatchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await LedgerService.deleteLedger(id);
  sendResponse(res, {
    statusCode: HttpStatus.OK,
    success: true,
    message: 'Ledger deleted successfully',
    data: result,
  });
});

export const LedgerController = {
  createLedger,
  getAllLedgers,
  updateLedger,
  deleteLedger,
};