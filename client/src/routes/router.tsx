import { createBrowserRouter } from "react-router-dom";
import MainLayout from "../components/layout/MainLayout";

import Dashboard from "../pages/Dashboard/Dashboard";
import LogIn from "../pages/Login/LogIn";
import Signup from "../pages/Signup/Signup";
import ProtectedRoute from "../components/layout/ProtectedRoute";
import NotFoundPage from "../pages/NotFoundPage";
import JournalPage from "../pages/JournalPage/Journal";
import LedgerPage from "../pages/Client/CreateClient/CreateLadger";
import TrialBalancePage from "../pages/TrialBalance/TrialBalancePage";
import IncomeStatementPage from "../pages/IncomeStatement/IncomeStatementPage";
import BalanceSheetPage from "../pages/BalanceSheet/BalanceSheetPage";
import CashflowPage from "../pages/CashFlow/CashFlowPage";
import PaymentPage from "../pages/PaymentPage/PaymentPage";
// Updated import to match the new file name


// import CheckoutPage from '../pages/ChekoutPage/CheckoutPage'

const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    errorElement: <NotFoundPage />,
    children: [
      {
        path: "/",
        element: (
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: "/payment",
        element: (
          <ProtectedRoute>
            <PaymentPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/journal",
        element: (
          <ProtectedRoute>
            <JournalPage/>
          </ProtectedRoute>
        ),
      },
      {
        path: "/ledger",
        element: (
          <ProtectedRoute>
            <LedgerPage/>
          </ProtectedRoute>
        ),
      },
      {
        path: "/trial-balance",
        element: (
          <ProtectedRoute>
            <TrialBalancePage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/income-statement",
        element: (
          <ProtectedRoute>
            <IncomeStatementPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/balance-sheet",
        element: (
          <ProtectedRoute>
            <BalanceSheetPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/cashflow-statement",
        element: (
          <ProtectedRoute>
            <CashflowPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/login",
        element: <LogIn />,
      },
      {
        path: "/signup",
        element: <Signup />,
      },
    ],
  },
]);

export default router;
