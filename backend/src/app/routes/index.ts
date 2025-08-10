import { Router } from 'express';

import { userRoutes } from '../modules/User/user.route';
import { AuthRoutes } from '../modules/Auth/auth.route';
import { JournalRoutes } from '../modules/Journal/journel.route';
import { LedgerRoutes } from '../modules/Journal/Ledger/ledger.route';
import { BankRoutes } from '../modules/Bank/bank.route';
import { TransactionRoutes } from '../modules/Transection/transection.route';

const router = Router();

const moduleRoutes = [
  {
    path: '/auth',
    route: AuthRoutes,
  },
  {
    path: '/admin',
    route: userRoutes,
  },
  {
    path: '/',
    route: JournalRoutes,
  },
  {
    path: '/',
    route: LedgerRoutes,
  },
  {
    path: '/',
    route: BankRoutes,
  },
  {
    path: '/',
    route: TransactionRoutes,
  },
  
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
