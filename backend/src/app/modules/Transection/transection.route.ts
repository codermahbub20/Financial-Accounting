import express from 'express';
import { TransactionController } from './transection.controller';


const router = express.Router();

router.post('/transactions', TransactionController.createTransaction);
router.get('/transactions/recent', TransactionController.getRecentTransactions);

export const TransactionRoutes = router;
