// filepath: backend/src/app/modules/Journal/journal.controller.ts
import { Request, Response } from 'express';
import CatchAsync from '../../utils/CatchAsync';
import sendResponse from '../../utils/sendResponse';
import { HttpStatus } from 'http-status-ts';
import { JournalService } from './journal.service';

const createJournalEntry = CatchAsync(async (req: Request, res: Response) => {
  console.log('Creating journal entry with data:', req.body);
  const result = await JournalService.createJournalEntry(req.body);
  sendResponse(res, {
    statusCode: HttpStatus.CREATED,
    success: true,
    message: 'Journal entry created successfully',
    data: result,
  });
});

const getAllJournalEntries = CatchAsync(async (req: Request, res: Response) => {
  const result = await JournalService.getAllJournalEntries();
  sendResponse(res, {
    statusCode: HttpStatus.OK,
    success: true,
    message: 'Journal entries retrieved successfully',
    data: result,
  });
});

export const JournalController = {
  createJournalEntry,
  getAllJournalEntries,
};