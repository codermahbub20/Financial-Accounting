// filepath: backend/src/app/modules/Journal/journal.service.ts
import { IJournalEntry } from './journal.interface';
import { JournalEntry } from './journal.model';

const createJournalEntry = async (journalEntryData: IJournalEntry) => {
  const result = await JournalEntry.create(journalEntryData);
  return result;
};

const getAllJournalEntries = async () => {
  const result = await JournalEntry.find();
  return result;
};

export const JournalService = {
  createJournalEntry,
  getAllJournalEntries,
};