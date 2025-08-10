// backend/src/app/modules/Bank/bank.route.ts

import express from 'express';
import { BankController } from './bank.controller';

const router = express.Router();

router.post('/banks', BankController.createBank);
router.get('/banks', BankController.getBanks);
router.get('/names', BankController.getBankNames);
router.get('/name/:name', BankController.getBanksByName);

export const BankRoutes = router;
