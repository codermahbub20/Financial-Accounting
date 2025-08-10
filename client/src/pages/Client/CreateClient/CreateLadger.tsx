/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Search, Filter, X, ChevronDown, ChevronUp } from 'lucide-react';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import "react-datepicker/dist/react-datepicker.css";
import { useGetAllJournalEntriesQuery } from '../../../redux/features/Journal/journal.api';

interface Transaction {
  accountName: string;
  accountType: string;
  type: 'debit' | 'credit';
  amount: number;
}

interface JournalEntry {
  id: string;
  date: string;
  description: string;
  referenceNumber?: string;
  transactions: Transaction[];
}

interface LedgerSummaryItem {
  accountName: string;
  accountType: string;
  totalDebits: number;
  totalCredits: number;
  balance: number;
  normalBalance: 'debit' | 'credit';
}

const LedgerPage: React.FC = () => {
  const {
    data: entriesData,
    isLoading: isLoadingEntries,
    error: entriesError,
    refetch: refetchEntries
  } = useGetAllJournalEntriesQuery({});

  const initialEntries: JournalEntry[] = useMemo(() => {
    if (Array.isArray(entriesData?.data)) return entriesData.data;
    if (Array.isArray(entriesData)) return entriesData;
    return [];
  }, [entriesData]);

  const [filteredEntries, setFilteredEntries] = useState<JournalEntry[]>(initialEntries);
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [monthFilter, setMonthFilter] = useState<Date | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [expandedAccount, setExpandedAccount] = useState<string | null>(null);
  const [sortConfig, setSortConfig] = useState<{ key: keyof LedgerSummaryItem; direction: 'asc' | 'desc' } | null>(null);

  useEffect(() => {
    setFilteredEntries(initialEntries);
  }, [initialEntries]);

  const applyFilters = useCallback(() => {
    let result = [...initialEntries];

    if (startDate && endDate) {
      result = result.filter(entry => {
        const entryDate = new Date(entry.date);
        return entryDate >= startDate && entryDate <= endDate;
      });
    }

    if (monthFilter) {
      const monthStart = moment(monthFilter).startOf('month').toDate();
      const monthEnd = moment(monthFilter).endOf('month').toDate();
      result = result.filter(entry => {
        const entryDate = new Date(entry.date);
        return entryDate >= monthStart && entryDate <= monthEnd;
      });
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(entry =>
        (entry.description?.toLowerCase() || '').includes(term) ||
        (entry.referenceNumber?.toLowerCase() || '').includes(term) ||
        entry.transactions.some(t =>
          (t.accountName?.toLowerCase() || '').includes(term) ||
          (t.accountType?.toLowerCase() || '').includes(term)
      ));
    }

    setFilteredEntries(result);
  }, [initialEntries, searchTerm, startDate, endDate, monthFilter]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const resetFilters = () => {
    setSearchTerm('');
    setStartDate(null);
    setEndDate(null);
    setMonthFilter(null);
    setFilteredEntries(initialEntries);
  };

  const toggleAccountDetails = (accountName: string) => {
    setExpandedAccount(expandedAccount === accountName ? null : accountName);
  };

  const requestSort = (key: keyof LedgerSummaryItem) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Get ledger summary using the accountType from transactions
  const getLedgerSummary = (): LedgerSummaryItem[] => {
    const summaryMap: Record<string, LedgerSummaryItem> = {};

    filteredEntries.forEach(entry => {
      entry.transactions.forEach(tx => {
        if (!summaryMap[tx.accountName]) {
          summaryMap[tx.accountName] = {
            accountName: tx.accountName,
            accountType: tx.accountType || 'Unknown',
            totalDebits: 0,
            totalCredits: 0,
            balance: 0,
            normalBalance: tx.accountType?.toLowerCase().includes('expense') || 
                         tx.accountType?.toLowerCase().includes('asset') ? 'debit' : 'credit'
          };
        }
        
        if (tx.type === 'debit') {
          summaryMap[tx.accountName].totalDebits += tx.amount;
        } else {
          summaryMap[tx.accountName].totalCredits += tx.amount;
        }
      });
    });

    // Calculate balance based on normal balance type
    return Object.values(summaryMap).map(item => {
      const balance = item.normalBalance === 'debit' 
        ? item.totalDebits - item.totalCredits 
        : item.totalCredits - item.totalDebits;
      
      return {
        ...item,
        balance
      };
    });
  };

  // Sort ledger summary
  const sortedLedgerSummary = useMemo(() => {
    const summary = getLedgerSummary();
    if (!sortConfig) return summary;

    return [...summary].sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [filteredEntries, sortConfig]);

  // Get account transactions for detail view
  const getAccountTransactions = (accountName: string) => {
    return filteredEntries.flatMap(entry => 
      entry.transactions
        .filter(tx => tx.accountName === accountName)
        .map(tx => ({
          ...tx,
          entryDate: entry.date,
          description: entry.description,
          referenceNumber: entry.referenceNumber
        }))
    );
  };

  // Get balance display with DR/CR indication (all text black)
  const getBalanceDisplay = (account: LedgerSummaryItem) => {
    const absBalance = Math.abs(account.balance);
    const formatted = account.balance !== 0
      ? `${absBalance.toFixed(2)} ${account.balance >= 0 ? 'DR' : 'CR'}`
      : '0.00';
    
    return {
      formatted,
      colorClass: 'text-black' // All text in black
    };
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8 overflow-hidden">
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-black">General Ledger</h1>
              <p className="text-sm text-gray-500 mt-1">
                Comprehensive view of all accounts with transaction details
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="inline-flex items-center px-4 py-2 bg-gray-100 text-black rounded-lg hover:bg-gray-200 transition-colors duration-200 font-medium"
              >
                <Filter className="w-4 h-4 mr-2" />
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </button>
              <button
                onClick={resetFilters}
                className="inline-flex items-center px-4 py-2 bg-gray-100 text-black rounded-lg hover:bg-gray-200 transition-colors duration-200 font-medium"
              >
                <X className="w-4 h-4 mr-2" />
                Reset Filters
              </button>
            </div>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="px-6 py-5 border-b border-gray-200 bg-gray-50">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Search */}
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Search Accounts/Descriptions
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search by account, description, or reference..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-black"
                    />
                  </div>
                </div>

                {/* Date Range */}
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Date Range
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <DatePicker
                      selected={startDate}
                      onChange={setStartDate}
                      selectsStart
                      startDate={startDate}
                      endDate={endDate}
                      placeholderText="Start Date"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-black"
                      maxDate={endDate || new Date()}
                    />
                    <DatePicker
                      selected={endDate}
                      onChange={setEndDate}
                      selectsEnd
                      startDate={startDate}
                      endDate={endDate}
                      minDate={startDate}
                      placeholderText="End Date"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-black"
                      maxDate={new Date()}
                    />
                  </div>
                </div>

                {/* Month Filter */}
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Filter by Month
                  </label>
                  <DatePicker
                    selected={monthFilter}
                    onChange={setMonthFilter}
                    dateFormat="MMMM yyyy"
                    showMonthYearPicker
                    placeholderText="Select Month"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-black"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Ledger Summary Table */}
          <div className="overflow-x-auto">
            {isLoadingEntries ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : entriesError ? (
              <div className="text-center py-12">
                <p className="text-red-500 text-lg">Error loading ledger data</p>
                <button
                  onClick={refetchEntries}
                  className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Retry
                </button>
              </div>
            ) : sortedLedgerSummary.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No ledger accounts found</p>
                <button
                  onClick={resetFilters}
                  className="mt-4 px-4 py-2 bg-gray-200 text-black rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider cursor-pointer" onClick={() => requestSort('accountName')}>
                      <div className="flex items-center">
                        Account
                        {sortConfig?.key === 'accountName' && (
                          sortConfig.direction === 'asc' ? 
                            <ChevronUp className="ml-1 h-4 w-4" /> : 
                            <ChevronDown className="ml-1 h-4 w-4" />
                        )}
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider cursor-pointer" onClick={() => requestSort('accountType')}>
                      <div className="flex items-center">
                        Type
                        {sortConfig?.key === 'accountType' && (
                          sortConfig.direction === 'asc' ? 
                            <ChevronUp className="ml-1 h-4 w-4" /> : 
                            <ChevronDown className="ml-1 h-4 w-4" />
                        )}
                      </div>
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-black uppercase tracking-wider cursor-pointer" onClick={() => requestSort('totalDebits')}>
                      <div className="flex items-center justify-end">
                        Total Debits
                        {sortConfig?.key === 'totalDebits' && (
                          sortConfig.direction === 'asc' ? 
                            <ChevronUp className="ml-1 h-4 w-4" /> : 
                            <ChevronDown className="ml-1 h-4 w-4" />
                        )}
                      </div>
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-black uppercase tracking-wider cursor-pointer" onClick={() => requestSort('totalCredits')}>
                      <div className="flex items-center justify-end">
                        Total Credits
                        {sortConfig?.key === 'totalCredits' && (
                          sortConfig.direction === 'asc' ? 
                            <ChevronUp className="ml-1 h-4 w-4" /> : 
                            <ChevronDown className="ml-1 h-4 w-4" />
                        )}
                      </div>
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-black uppercase tracking-wider cursor-pointer" onClick={() => requestSort('balance')}>
                      <div className="flex items-center justify-end">
                        Balance
                        {sortConfig?.key === 'balance' && (
                          sortConfig.direction === 'asc' ? 
                            <ChevronUp className="ml-1 h-4 w-4" /> : 
                            <ChevronDown className="ml-1 h-4 w-4" />
                        )}
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {sortedLedgerSummary.map((item) => {
                    const transactions = getAccountTransactions(item.accountName);
                    const isExpanded = expandedAccount === item.accountName;
                    const balanceDisplay = getBalanceDisplay(item);
                    
                    return (
                      <React.Fragment key={item.accountName}>
                        <tr 
                          className="hover:bg-gray-50 cursor-pointer" 
                          onClick={() => toggleAccountDetails(item.accountName)}
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center">
                              <span className="text-sm font-medium text-black">
                                {item.accountName}
                              </span>
                              {isExpanded ? (
                                <ChevronUp className="ml-2 h-4 w-4 text-gray-500" />
                              ) : (
                                <ChevronDown className="ml-2 h-4 w-4 text-gray-500" />
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-black capitalize">
                              {item.accountType.toLowerCase()}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right text-sm text-black">
                            {item.totalDebits.toFixed(2)}
                          </td>
                          <td className="px-6 py-4 text-right text-sm text-black">
                            {item.totalCredits.toFixed(2)}
                          </td>
                          <td className={`px-6 py-4 text-right text-sm font-semibold ${balanceDisplay.colorClass}`}>
                            {balanceDisplay.formatted}
                          </td>
                        </tr>
                        
                        {isExpanded && (
                          <tr className="bg-gray-50">
                            <td colSpan={5} className="px-6 py-4">
                              <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                  <thead>
                                    <tr>
                                      <th className="px-4 py-2 text-left text-xs font-medium text-black uppercase">Date</th>
                                      <th className="px-4 py-2 text-left text-xs font-medium text-black uppercase">Reference</th>
                                      <th className="px-4 py-2 text-left text-xs font-medium text-black uppercase">Description</th>
                                      <th className="px-4 py-2 text-left text-xs font-medium text-black uppercase">Type</th>
                                      <th className="px-4 py-2 text-right text-xs font-medium text-black uppercase">Amount</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-200">
                                    {transactions.map((tx, idx) => (
                                      <tr key={idx} className="hover:bg-gray-100">
                                        <td className="px-4 py-2 text-sm text-black">
                                          {moment(tx.entryDate).format('MMM D, YYYY')}
                                        </td>
                                        <td className="px-4 py-2 text-sm text-black">
                                          {tx.referenceNumber || 'N/A'}
                                        </td>
                                        <td className="px-4 py-2 text-sm text-black">
                                          {tx.description}
                                        </td>
                                        <td className="px-4 py-2 text-sm text-black">
                                          {tx.type.toUpperCase()}
                                        </td>
                                        <td className="px-4 py-2 text-right text-sm font-medium text-black">
                                          {tx.amount.toFixed(2)}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Summary Footer */}
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <div className="text-sm text-black">
                Showing <span className="font-medium">{sortedLedgerSummary.length}</span> accounts
              </div>
              <div className="text-sm font-medium text-black">
                Total Balance: {sortedLedgerSummary.reduce((sum, item) => sum + item.balance, 0).toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LedgerPage;