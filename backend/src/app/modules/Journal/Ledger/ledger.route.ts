import express from 'express';
import { LedgerController } from './ledger.controller';

const router = express.Router();

router.post('/ledgers', LedgerController.createLedger);
router.get('/ledgers', LedgerController.getAllLedgers);
router.patch('/:id', LedgerController.updateLedger);
router.delete('/:id', LedgerController.deleteLedger);

export const LedgerRoutes = router;