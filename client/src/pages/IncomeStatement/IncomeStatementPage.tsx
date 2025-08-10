import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Download } from 'lucide-react';
// import { reportService } from '../services/report.service';

interface FinancialItem {
  name: string;
  amount: number;
}

interface IncomeStatementData {
  revenues: FinancialItem[];
  expenses: FinancialItem[];
  totalRevenue: number;
  totalExpenses: number;
  netIncome: number;
  isProfit: boolean;
}

const IncomeStatementPage: React.FC = () => {
  const [data, setData] = useState<IncomeStatementData>({
    revenues: [],
    expenses: [],
    totalRevenue: 0,
    totalExpenses: 0,
    netIncome: 0,
    isProfit: false,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadIncomeStatement();
  }, []);

  const loadIncomeStatement = async () => {
    try {
      setLoading(true);
      const incomeData = await reportService.getIncomeStatement();
      setData(incomeData);
    } catch (error) {
      console.error('Error loading income statement:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = () => {
    // Placeholder: integrate PDF generation library like jsPDF or react-to-print
    console.log('Export to PDF triggered');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="px-8 py-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Income Statement</h1>
                <p className="text-gray-600">
                  For the period ending {new Date().toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={handleExportPDF}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium"
              >
                <Download className="w-4 h-4 mr-2" />
                Export PDF
              </button>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="px-8 py-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Revenue */}
              <div className="bg-green-50 rounded-lg p-6 text-center">
                <div className="flex items-center justify-center mb-2">
                  <TrendingUp className="w-6 h-6 text-green-600 mr-2" />
                  <h3 className="text-sm font-medium text-green-700">Total Revenue</h3>
                </div>
                <p className="text-3xl font-bold text-green-900">
                  {loading ? '...' : `$${data.totalRevenue.toLocaleString()}`}
                </p>
              </div>

              {/* Expenses */}
              <div className="bg-red-50 rounded-lg p-6 text-center">
                <div className="flex items-center justify-center mb-2">
                  <TrendingDown className="w-6 h-6 text-red-600 mr-2" />
                  <h3 className="text-sm font-medium text-red-700">Total Expenses</h3>
                </div>
                <p className="text-3xl font-bold text-red-900">
                  {loading ? '...' : `$${data.totalExpenses.toLocaleString()}`}
                </p>
              </div>

              {/* Net Income */}
              <div
                className={`rounded-lg p-6 text-center ${
                  data.isProfit ? 'bg-blue-50' : 'bg-orange-50'
                }`}
              >
                <h3
                  className={`text-sm font-medium mb-2 ${
                    data.isProfit ? 'text-blue-700' : 'text-orange-700'
                  }`}
                >
                  {data.isProfit ? 'Net Profit' : 'Net Loss'}
                </h3>
                <p
                  className={`text-3xl font-bold ${
                    data.isProfit ? 'text-blue-900' : 'text-orange-900'
                  }`}
                >
                  {loading ? '...' : `$${Math.abs(data.netIncome).toLocaleString()}`}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Income Statement Details */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading income statement...</p>
            </div>
          ) : (
            <>
              {/* Revenues */}
              <div className="px-8 py-6 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <TrendingUp className="w-5 h-5 text-green-600 mr-2" />
                  Revenue
                </h2>
                <div className="space-y-3">
                  {data.revenues.map((item, index) => (
                    <div key={index} className="flex justify-between items-center py-2">
                      <span className="text-gray-700">{item.name}</span>
                      <span className="font-mono text-lg">${item.amount.toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="border-t border-gray-200 pt-3 mt-4">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-900">Total Revenue</span>
                      <span className="font-mono text-xl font-bold text-green-600">
                        ${data.totalRevenue.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Expenses */}
              <div className="px-8 py-6 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <TrendingDown className="w-5 h-5 text-red-600 mr-2" />
                  Expenses
                </h2>
                <div className="space-y-3">
                  {data.expenses.map((item, index) => (
                    <div key={index} className="flex justify-between items-center py-2">
                      <span className="text-gray-700">{item.name}</span>
                      <span className="font-mono text-lg">${item.amount.toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="border-t border-gray-200 pt-3 mt-4">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-900">Total Expenses</span>
                      <span className="font-mono text-xl font-bold text-red-600">
                        ${data.totalExpenses.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Net Income Summary */}
              <div
                className={`px-8 py-6 ${
                  data.isProfit ? 'bg-green-50' : 'bg-red-50'
                }`}
              >
                <div className="flex justify-between items-center">
                  <h2
                    className={`text-2xl font-bold ${
                      data.isProfit ? 'text-green-800' : 'text-red-800'
                    }`}
                  >
                    {data.isProfit ? 'Net Profit' : 'Net Loss'}
                  </h2>
                  <span
                    className={`font-mono text-3xl font-bold ${
                      data.isProfit ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {data.isProfit ? '+' : '-'}${Math.abs(data.netIncome).toLocaleString()}
                  </span>
                </div>
                <p
                  className={`text-sm mt-2 ${
                    data.isProfit ? 'text-green-700' : 'text-red-700'
                  }`}
                >
                  {data.isProfit
                    ? 'Congratulations! Your business generated a profit this period.'
                    : 'Your expenses exceeded revenue this period. Consider reviewing your costs.'}
                </p>
              </div>
            </>
          )}
        </div>

        {/* Financial Ratios */}
        {!loading && (
          <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Key Financial Metrics
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-600 mb-1">Expense Ratio</h3>
                <p className="text-2xl font-bold text-gray-900">
                  {data.totalRevenue > 0
                    ? ((data.totalExpenses / data.totalRevenue) * 100).toFixed(1)
                    : '0.0'}
                  %
                </p>
                <p className="text-xs text-gray-500 mt-1">Expenses as % of Revenue</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-600 mb-1">Profit Margin</h3>
                <p
                  className={`text-2xl font-bold ${
                    data.isProfit ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {data.totalRevenue > 0
                    ? ((data.netIncome / data.totalRevenue) * 100).toFixed(1)
                    : '0.0'}
                  %
                </p>
                <p className="text-xs text-gray-500 mt-1">Net Income as % of Revenue</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default IncomeStatementPage;
