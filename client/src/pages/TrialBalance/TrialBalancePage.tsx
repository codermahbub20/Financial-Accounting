// src/pages/TrialBalancePage.tsx
import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, Download, Filter, ChevronDown, X } from 'lucide-react';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import "react-datepicker/dist/react-datepicker.css";
import { useGetAllLedgersQuery } from '../../redux/features/ledger/ledger.api';

interface Ledger {
  id: string;
  name: string;
  type: string;
  balance: number;
  startingDate: Date;
  description?: string;
}

interface TrialBalanceEntry {
  id: string;
  accountName: string;
  accountType: string;
  debit: number;
  credit: number;
}

const TrialBalancePage: React.FC = () => {
  // Fetch ledgers
  const { 
    data: ledgersData, 
    isLoading, 
    error, 
    refetch 
  } = useGetAllLedgersQuery({});
  
  // Handle ledger data structure
  const ledgers: Ledger[] = Array.isArray(ledgersData?.data) 
    ? ledgersData.data 
    : Array.isArray(ledgersData) 
      ? ledgersData 
      : [];
  
  // State for trial balance entries
  const [trialBalance, setTrialBalance] = useState<TrialBalanceEntry[]>([]);
  const [filteredBalance, setFilteredBalance] = useState<TrialBalanceEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [asOfDate, setAsOfDate] = useState<Date | null>(new Date());
  const [showFilters, setShowFilters] = useState(false);
  
  // Calculate trial balance from ledgers
  useEffect(() => {
    if (ledgers.length === 0) return;
    
    const debitNormalTypes = [
      'Current Assets', 
      'Fixed Assets', 
      'Other Expenses', 
      'Operating Expenses'
    ];
    
    const creditNormalTypes = [
      'Current Liabilities', 
      'Long Term Liabilities', 
      "Owner's Equity", 
      'Revenue', 
      'Other Income'
    ];
    
    const entries: TrialBalanceEntry[] = ledgers.map(ledger => {
      const isDebitNormal = debitNormalTypes.includes(ledger.type);
      const isCreditNormal = creditNormalTypes.includes(ledger.type);
      
      let debit = 0;
      let credit = 0;
      
      if (isDebitNormal) {
        debit = ledger.balance >= 0 ? ledger.balance : 0;
        credit = ledger.balance < 0 ? Math.abs(ledger.balance) : 0;
      } else if (isCreditNormal) {
        debit = ledger.balance < 0 ? Math.abs(ledger.balance) : 0;
        credit = ledger.balance >= 0 ? ledger.balance : 0;
      }
      
      return {
        id: ledger.id,
        accountName: ledger.name,
        accountType: ledger.type,
        debit,
        credit
      };
    });
    
    setTrialBalance(entries);
    setFilteredBalance(entries);
  }, [ledgers]);

  // Apply filters
  useEffect(() => {
    let result = [...trialBalance];
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(entry => 
        entry.accountName.toLowerCase().includes(term) ||
        entry.accountType.toLowerCase().includes(term)
      );
    }
    
    setFilteredBalance(result);
  }, [searchTerm, trialBalance]);

  // Calculate totals
  const totalDebits = filteredBalance.reduce((sum, entry) => sum + entry.debit, 0);
  const totalCredits = filteredBalance.reduce((sum, entry) => sum + entry.credit, 0);
  const isBalanced = Math.abs(totalDebits - totalCredits) < 0.01;

  // Download as CSV
  const downloadCSV = () => {
    const headers = ['Account Name', 'Account Type', 'Debit (৳)', 'Credit (৳)'];
    const csvContent = [
      headers.join(','),
      ...filteredBalance.map(entry => 
        `"${entry.accountName}","${entry.accountType}",${entry.debit},${entry.credit}`
      ),
      `,,${totalDebits},${totalCredits}`
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `trial_balance_${moment().format('YYYYMMDD')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Trial Balance</h1>
              <p className="text-sm text-gray-500 mt-1">
                As of {asOfDate ? moment(asOfDate).format('MMMM D, YYYY') : 'Current Date'}
              </p>
            </div>
            
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 font-medium"
              >
                <Filter className="w-4 h-4 mr-2" />
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </button>
              
              <button
                onClick={downloadCSV}
                className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 font-medium"
              >
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </button>
              
              <button
                onClick={refetch}
                disabled={isLoading}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                {isLoading ? 'Refreshing...' : 'Refresh Data'}
              </button>
            </div>
          </div>
          
          {/* Filters Section */}
          {showFilters && (
            <div className="px-6 py-5 border-b border-gray-200 bg-gray-50">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Search */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Search Accounts
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search by account name or type..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
                
                {/* Date Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    As of Date
                  </label>
                  <DatePicker
                    selected={asOfDate}
                    onChange={setAsOfDate}
                    placeholderText="Select Date"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                {/* Account Type Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Account Type
                  </label>
                  <div className="relative">
                    <select className="block appearance-none w-full bg-white border border-gray-300 text-gray-700 py-2 px-4 pr-8 rounded-lg leading-tight focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                      <option>All Account Types</option>
                      <option>Assets</option>
                      <option>Liabilities</option>
                      <option>Equity</option>
                      <option>Revenue</option>
                      <option>Expenses</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                      <ChevronDown className="h-4 w-4" />
                    </div>
                  </div>
                </div>
                
                {/* Reset Button */}
                <div className="flex items-end">
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setAsOfDate(new Date());
                    }}
                    className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 font-medium inline-flex items-center justify-center"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Reset Filters
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Summary Stats */}
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <p className="text-sm text-gray-600">Total Accounts</p>
                <p className="text-2xl font-bold text-gray-900">{filteredBalance.length}</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <p className="text-sm text-gray-600">Total Debits</p>
                <p className="text-2xl font-bold text-green-600">
                  ৳{totalDebits.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <p className="text-sm text-gray-600">Total Credits</p>
                <p className="text-2xl font-bold text-red-600">
                  ৳{totalCredits.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <p className="text-sm text-gray-600">Balance Status</p>
                <div className="flex items-center mt-1">
                  {isBalanced ? (
                    <>
                      <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                      <p className="text-xl font-bold text-green-600">Balanced</p>
                    </>
                  ) : (
                    <>
                      <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                      <p className="text-xl font-bold text-red-600">Unbalanced</p>
                    </>
                  )}
                </div>
                {!isBalanced && (
                  <p className="text-xs text-gray-500 mt-1">
                    Difference: ৳{Math.abs(totalDebits - totalCredits).toFixed(2)}
                  </p>
                )}
              </div>
            </div>
          </div>
          
          {/* Trial Balance Table */}
          <div className="overflow-x-auto">
            {isLoading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <p className="text-red-500 text-lg">Error loading trial balance data</p>
                <button 
                  onClick={refetch}
                  className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  Retry
                </button>
              </div>
            ) : filteredBalance.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No accounts found</p>
                <button 
                  onClick={() => setSearchTerm('')}
                  className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Account Name
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Account Type
                    </th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Debit (৳)
                    </th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Credit (৳)
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredBalance.map((entry) => (
                    <tr key={entry.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{entry.accountName}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                          {entry.accountType}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-green-600">
                        {entry.debit > 0 ? `৳${entry.debit.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-red-600">
                        {entry.credit > 0 ? `৳${entry.credit.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '-'}
                      </td>
                    </tr>
                  ))}
                  
                  {/* Totals Row */}
                  <tr className="bg-gray-50 border-t-2 border-gray-200">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900" colSpan={2}>
                      Total
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-green-600">
                      ৳{totalDebits.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-red-600">
                      ৳{totalCredits.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                  
                  {/* Balance Status Row */}
                  <tr className={isBalanced ? 'bg-green-50' : 'bg-red-50'}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium" colSpan={2}>
                      {isBalanced ? 'Balanced' : 'Out of Balance'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium" colSpan={2}>
                      <div className="flex items-center justify-end">
                        {isBalanced ? (
                          <>
                            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                            <span className="text-green-700">Debits and Credits are Equal</span>
                          </>
                        ) : (
                          <>
                            <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                            <span className="text-red-700">
                              Difference: ৳{Math.abs(totalDebits - totalCredits).toFixed(2)}
                            </span>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            )}
          </div>
        </div>
        
        {/* Accounting Explanation */}
        <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">About the Trial Balance</h2>
          <div className="prose max-w-none">
            <p className="text-gray-700">
              The Trial Balance is a critical financial statement that lists all the ledger accounts and their balances at a specific point in time. It serves as a check on the mathematical accuracy of the bookkeeping system by ensuring that the total of all debit balances equals the total of all credit balances.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-medium text-blue-800">Debit Balances</h3>
                <ul className="mt-2 text-blue-700 list-disc pl-5 space-y-1">
                  <li>Assets: What the company owns (Cash, Equipment, Inventory)</li>
                  <li>Expenses: Costs incurred to generate revenue (Rent, Salaries, Utilities)</li>
                  <li>Losses: Decreases in equity from peripheral transactions</li>
                </ul>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="font-medium text-green-800">Credit Balances</h3>
                <ul className="mt-2 text-green-700 list-disc pl-5 space-y-1">
                  <li>Liabilities: What the company owes (Loans, Accounts Payable)</li>
                  <li>Equity: Owner's investment and retained earnings</li>
                  <li>Revenue: Income from primary business activities</li>
                  <li>Gains: Increases in equity from peripheral transactions</li>
                </ul>
              </div>
            </div>
            
            <div className="mt-6 bg-yellow-50 border-l-4 border-yellow-400 p-4">
              <div className="flex">
                <div className="ml-3">
                  <p className="text-sm text-yellow-700">
                    <strong>Note:</strong> A balanced trial balance doesn't guarantee the absence of accounting errors. 
                    Some errors like omitted transactions or incorrect amounts may still exist even when debits equal credits.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrialBalancePage;