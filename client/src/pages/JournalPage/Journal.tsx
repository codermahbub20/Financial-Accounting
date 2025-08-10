/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Plus, Trash2, Save, Download, BookOpen } from 'lucide-react';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import CreateLedgerModal from './CreateLedgerModal';
import "react-datepicker/dist/react-datepicker.css";
import {
  useGetAllJournalEntriesQuery,
  useCreateJournalEntryMutation
} from '../../redux/features/Journal/journal.api';
import { useGetAllLedgersQuery, useCreateLedgerMutation } from '../../redux/features/ledger/ledger.api';

interface Ledger {
  id: string;
  name: string;
  type: string;
  balance: number;
  startingDate: Date;
  description?: string;
}

interface TransactionWithId {
  id: string;
  accountName: string;
  accountType: string;
  type: 'debit' | 'credit';
  amount: number;
}

const Journal: React.FC = () => {
  // Ledgers from backend via RTK Query
  const { data: ledgersData, isLoading: isLoadingLedgers, refetch: refetchLedgers } = useGetAllLedgersQuery({});
  
  // Handle ledger data structure
  const ledgers: Ledger[] = Array.isArray(ledgersData?.data) 
    ? ledgersData.data 
    : Array.isArray(ledgersData) 
      ? ledgersData 
      : [];
  
  // State for modal visibility
  const [showCreateLedger, setShowCreateLedger] = useState(false);
  
  // Journal entry state
  const [journalEntry, setJournalEntry] = useState<{
    date: Date;
    transactions: TransactionWithId[];
    explanation: string;
  }>({
    date: new Date(),
    transactions: [
      { id: '1', accountName: '', accountType: 'Current Assets', type: 'debit', amount: 0 },
      { id: '2', accountName: '', accountType: 'Other Expenses', type: 'credit', amount: 0 }
    ],
    explanation: ''
  });

  // Track focused transaction for dropdown
  const [focusedTransactionId, setFocusedTransactionId] = useState<string | null>(null);
  // Ref for click outside detection
  const dropdownRef = useRef<HTMLDivElement>(null);

  const accountTypes = [
    'Current Assets',
    'Fixed Assets',
    'Current Liabilities',
    'Long Term Liabilities',
    'Owner\'s Equity',
    'Revenue',
    'Operating Expenses',
    'Other Expenses',
    'Other Income'
  ];

  // Journal entries query
  const {
    data: recentEntriesData,
    isLoading: isLoadingRecentEntries,
    error: recentEntriesError,
    refetch: refetchJournalEntries
  } = useGetAllJournalEntriesQuery({});

  // Handle both possible response structures
  const recentEntries = Array.isArray(recentEntriesData?.data) 
    ? recentEntriesData.data 
    : Array.isArray(recentEntriesData)
      ? recentEntriesData
      : [];

  // Mutation hook to create new entry
  const [
    createJournalEntry,
    { isLoading: isCreatingEntry, isSuccess: createSuccess, isError: createError, error: creationError }
  ] = useCreateJournalEntryMutation();

  // Ledger creation mutation
  const [
    createLedger,
    { isLoading: isCreatingLedger, isSuccess: ledgerCreateSuccess, isError: ledgerCreateError }
  ] = useCreateLedgerMutation();

  // Reset form on successful creation
  useEffect(() => {
    if (createSuccess) {
      setJournalEntry({
        date: new Date(),
        transactions: [
          { id: '1', accountName: '', accountType: 'Current Assets', type: 'debit', amount: 0 },
          { id: '2', accountName: '', accountType: 'Other Expenses', type: 'credit', amount: 0 }
        ],
        explanation: ''
      });
      refetchJournalEntries();
      alert('Journal entry saved successfully!');
    }
    if (createError) {
      alert('Error saving journal entry: ' + (creationError as any)?.message);
    }
  }, [createSuccess, createError, creationError, refetchJournalEntries]);

  // Effect for ledger creation success
  useEffect(() => {
    if (ledgerCreateSuccess) {
      setShowCreateLedger(false);
      alert('Ledger created successfully!');
      refetchLedgers(); // Refresh ledgers list
    }
    if (ledgerCreateError) {
      alert('Error creating ledger: ' + (ledgerCreateError as any)?.message);
    }
  }, [ledgerCreateSuccess, ledgerCreateError, refetchLedgers]);

  // Create ledger handler
  const handleCreateLedger = async (ledgerData: Omit<Ledger, 'id' | 'balance'> & { balance?: number }) => {
    try {
      await createLedger({
        ...ledgerData,
        startingDate: ledgerData.startingDate.toISOString(),
        balance: ledgerData.balance || 0
      }).unwrap();
    } catch (error: any) {
      alert('Error creating ledger: ' + error.message);
    }
  };

  // Suggestions for account names
  const getAccountSuggestions = useCallback((input: string) => {
    if (!input.trim()) return [];
    
    return ledgers
      .filter(ledger => ledger.name.toLowerCase().includes(input.toLowerCase()))
      .map(ledger => ledger.name)
      .slice(0, 5);
  }, [ledgers]);

  const handleAccountNameChange = (id: string, value: string) => {
    setJournalEntry(prev => ({
      ...prev,
      transactions: prev.transactions.map(t =>
        t.id === id ? { ...t, accountName: value } : t
      )
    }));
  };

  // Click outside detection for dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setFocusedTransactionId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const addTransaction = () => {
    const newTransaction: TransactionWithId = {
      id: Date.now().toString(),
      accountName: '',
      accountType: 'Current Assets',
      type: 'debit',
      amount: 0
    };
    setJournalEntry(prev => ({
      ...prev,
      transactions: [...prev.transactions, newTransaction]
    }));
  };

  const removeTransaction = (id: string) => {
    if (journalEntry.transactions.length > 2) {
      setJournalEntry(prev => ({
        ...prev,
        transactions: prev.transactions.filter(t => t.id !== id)
      }));
    }
  };

  const updateTransaction = (id: string, field: keyof TransactionWithId, value: string | number) => {
    setJournalEntry(prev => ({
      ...prev,
      transactions: prev.transactions.map(t =>
        t.id === id ? { ...t, [field]: value } : t
      )
    }));
  };

  const totalDebits = journalEntry.transactions
    .filter(t => t.type === 'debit')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const totalCredits = journalEntry.transactions
    .filter(t => t.type === 'credit')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const isBalanced = Math.abs(totalDebits - totalCredits) < 0.01;

  const handleSave = async () => {
    if (!isBalanced) {
      alert('Journal entry must be balanced before saving!');
      return;
    }
    if (journalEntry.transactions.some(t => !t.accountName.trim())) {
      alert('Please enter account names for all transactions!');
      return;
    }
    try {
      const entryData = {
        date: journalEntry.date.toISOString(),
        description: journalEntry.explanation,
        transactions: journalEntry.transactions.map(({ id, ...rest }) => rest),
      };
      await createJournalEntry(entryData).unwrap();
    } catch (error: any) {
      alert('Error saving journal entry: ' + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {/* Header */}
          <div className="px-8 py-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-bold text-gray-900">Add Journal Entry</h1>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowCreateLedger(true)}
                  disabled={isCreatingLedger}
                  className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 font-medium disabled:opacity-50"
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  {isCreatingLedger ? 'Creating...' : 'Create Ledger'}
                </button>
                <button className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 font-medium">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </button>
              </div>
            </div>
          </div>
          {/* Form Content */}
          <div className="px-8 py-6">
            {/* Date */}
            <div className="mb-8">
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
                Date
              </label>
              <DatePicker
                selected={journalEntry.date}
                onChange={(date: Date | null) => setJournalEntry(prev => ({ ...prev, date: date || new Date() }))}
                className="w-full max-w-xs px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                dateFormat="dd/MM/yyyy"
                placeholderText="Select date"
              />
            </div>
            {/* Transactions Section */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Transactions</h2>
                <button
                  onClick={addTransaction}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Transaction
                </button>
              </div>
              {/* Transactions Table */}
              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 rounded-lg overflow-hidden">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 w-1/4">Account Name</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 w-1/5">Account Type</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 w-1/6">Type</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 w-1/6">Amount (৳)</th>
                      <th className="px-4 py-3 text-center text-sm font-medium text-gray-700 w-16">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {journalEntry.transactions.map((transaction) => {
                      const currentSuggestions = getAccountSuggestions(transaction.accountName);
                      return (
                        <tr key={transaction.id} className="hover:bg-gray-50 transition-colors duration-150">
                          <td className="px-4 py-4 relative">
                            <input
                              type="text"
                              placeholder="Enter account name"
                              value={transaction.accountName}
                              onChange={(e) => handleAccountNameChange(transaction.id, e.target.value)}
                              onFocus={() => setFocusedTransactionId(transaction.id)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                              autoComplete="off"
                            />
                            {focusedTransactionId === transaction.id && currentSuggestions.length > 0 && (
                              <div 
                                ref={dropdownRef}
                                className="absolute z-20 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-40 overflow-y-auto"
                              >
                                {currentSuggestions.map((suggestion, idx) => {
                                  const selectedLedger = ledgers.find(l => l.name === suggestion);
                                  return (
                                    <button
                                      key={idx}
                                      type="button"
                                      onMouseDown={(e) => e.preventDefault()}
                                      onClick={() => {
                                        if (selectedLedger) {
                                          updateTransaction(transaction.id, 'accountName', suggestion);
                                          updateTransaction(transaction.id, 'accountType', selectedLedger.type);
                                        }
                                        setFocusedTransactionId(null);
                                      }}
                                      className="w-full px-3 py-2 text-left hover:bg-gray-100 transition-colors duration-150 flex items-center"
                                    >
                                      <span className="truncate">{suggestion}</span>
                                      {selectedLedger && (
                                        <span className="ml-2 text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                          {selectedLedger.type}
                                        </span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-4">
                            <select
                              value={transaction.accountType}
                              onChange={(e) => updateTransaction(transaction.id, 'accountType', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                            >
                              {accountTypes.map(type => (
                                <option key={type} value={type}>{type}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-4">
                            <select
                              value={transaction.type}
                              onChange={(e) => updateTransaction(transaction.id, 'type', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                            >
                              <option value="debit">Debit</option>
                              <option value="credit">Credit</option>
                            </select>
                          </td>
                          <td className="px-4 py-4">
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={transaction.amount}
                              onChange={(e) => updateTransaction(transaction.id, 'amount', parseFloat(e.target.value) || 0)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                            />
                          </td>
                          <td className="px-4 py-4 text-center">
                            <button
                              onClick={() => removeTransaction(transaction.id)}
                              disabled={journalEntry.transactions.length <= 2}
                              className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            {/* Explanation */}
            <div className="mb-6">
              <label htmlFor="explanation" className="block text-sm font-medium text-gray-700 mb-2">
                Explanation (Optional)
              </label>
              <textarea
                id="explanation"
                value={journalEntry.explanation}
                onChange={(e) => setJournalEntry(prev => ({ ...prev, explanation: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                rows={3}
                placeholder="Enter explanation or description for this journal entry..."
              />
            </div>
            {/* Totals */}
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-600 mb-1">Total Debits:</p>
                  <p className="text-2xl font-bold text-gray-900">৳{totalDebits.toFixed(2)}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-600 mb-1">Total Credits:</p>
                  <p className="text-2xl font-bold text-gray-900">৳{totalCredits.toFixed(2)}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-600 mb-1">Balance:</p>
                  <div className="flex items-center justify-center space-x-2">
                    {isBalanced ? (
                      <>
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <p className="text-2xl font-bold text-green-600">Balanced</p>
                      </>
                    ) : (
                      <>
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        <p className="text-2xl font-bold text-red-600">Unbalanced</p>
                      </>
                    )}
                  </div>
                </div>
              </div>
              {!isBalanced && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-700 text-center">
                    ⚠️ Total debits must equal total credits for a valid journal entry.
                    Difference: ৳{Math.abs(totalDebits - totalCredits).toFixed(2)}
                  </p>
                </div>
              )}
            </div>
            {/* Save Button */}
            <div className="flex justify-center">
              <button
                onClick={handleSave}
                disabled={!isBalanced || isCreatingEntry}
                className="inline-flex items-center px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed text-lg"
              >
                {isCreatingEntry ? (
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8H4z"
                    ></path>
                  </svg>
                ) : (
                  <Save className="w-5 h-5 mr-2" />
                )}
                {isCreatingEntry ? 'Saving...' : 'Save Journal Entry'}
              </button>
            </div>
          </div>
        </div>
        {/* Recent Entries */}
        <div className="mt-10 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Recent Journal Entries</h2>
          {isLoadingRecentEntries ? (
            <p>Loading entries...</p>
          ) : recentEntriesError ? (
            <p className="text-red-500">Error loading entries.</p>
          ) : recentEntries.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border border-gray-200 rounded-lg overflow-hidden">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Date</th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Description</th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Transactions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {recentEntries.map((entry: any) => (
                    <tr key={entry._id || entry.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {moment(entry.date).format('DD/MM/YYYY')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{entry.description}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        <ul className="list-disc list-inside">
                          {entry.transactions.map((t: any, idx: number) => (
                            <li key={idx}>
                              {t.accountName} ({t.type}) - ৳{t.amount.toFixed(2)}
                            </li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500">No recent entries found.</p>
          )}
        </div>
      </div>
      {/* Create Ledger Modal */}
      {showCreateLedger && (
        <CreateLedgerModal
          isOpen={showCreateLedger}
          onClose={() => setShowCreateLedger(false)}
          onCreate={handleCreateLedger}
          isCreating={isCreatingLedger}
        />
      )}
    </div>
  );
};

export default Journal;