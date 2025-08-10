// filepath: backend/src/app/modules/Journal/journal.route.ts
import express from 'express';
import { JournalController } from './journal.controller';

const router = express.Router();

router.post('/journal-entries', JournalController.createJournalEntry);
router.get('/journal-entries', JournalController.getAllJournalEntries);

export const JournalRoutes = router;