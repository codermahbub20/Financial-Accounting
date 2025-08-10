/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';
import { Plus, Save, Calendar, CreditCard, Building, Banknote } from 'lucide-react';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import CreateBankModal from './CreateBankModal';
import "react-datepicker/dist/react-datepicker.css";
import { 
  useGetAllBankAccountsQuery,
  useCreateBankAccountMutation
} from '../../redux/features/Bank/bank.api';
import {
  useGetAllTransactionsQuery,
  useCreateTransactionMutation
} from '../../redux/features/Transection/transection.api';

interface Bank {
  id: string;
  bankName: string;
  accountNumber: string;
  accountType: string;
  branchName?: string;
}

interface Transaction {
  id: string;
  date: string;
  type: 'cash' | 'bank';
  amount: number;
  description: string;
  bank?: Bank;
  accountName: string;
  accountType: string;
}

const PaymentPage: React.FC = () => {
  const [formData, setFormData] = useState({
    date: new Date(),
    type: 'cash' as 'cash' | 'bank',
    amount: 0,
    description: '',
    bankId: '',
    accountName: '',
    accountType: 'Operating Expenses'
  });

  // Fetch banks and transactions using RTK Query
  const { 
    data: banksResponse, 
    refetch: refetchBanks 
} = useGetAllBankAccountsQuery({});
  const { 
    data: transactionsResponse, 
    refetch: refetchTransactions 
  } = useGetAllTransactionsQuery({});
  
  // Mutations
  const [createBankAccount] = useCreateBankAccountMutation();
  const [createTransaction] = useCreateTransactionMutation();

  // Extract data arrays from API responses
  const banks = banksResponse?.data || [];
  const recentTransactions = transactionsResponse?.data || [];

  const [bankNames, setBankNames] = useState<string[]>([]);
  const [selectedBankAccounts, setSelectedBankAccounts] = useState<Bank[]>([]);
  const [showCreateBank, setShowCreateBank] = useState(false);
  const [selectedBankName, setSelectedBankName] = useState('');
  const [saving, setSaving] = useState(false);

  const accountTypes = [
    'Operating Expenses',
    'Other Expenses',
    'Current Assets',
    'Fixed Assets',
    'Current Liabilities',
    'Long Term Liabilities'
  ];

  // Process bank data when fetched
  useEffect(() => {
    const uniqueBankNames = Array.from(
      new Set(banks.map((bank: Bank) => bank.bankName))
    );
    setBankNames(uniqueBankNames);
  }, [banks]);

  const handleBankNameChange = (bankName: string) => {
    setSelectedBankName(bankName);
    setFormData(prev => ({ ...prev, bankId: '' }));
    
    if (bankName === 'add-new') {
      setShowCreateBank(true);
      return;
    }

    if (bankName) {
      const accounts = banks.filter(
        (bank: Bank) => bank.bankName === bankName
      );
      setSelectedBankAccounts(accounts);
    } else {
      setSelectedBankAccounts([]);
    }
  };

  const handleCreateBank = async (bankData: any) => {
    try {
      const response = await createBankAccount(bankData).unwrap();
      const newBank = response.data; // Access the data property
      
      // Refresh banks list
      await refetchBanks();
      
      setSelectedBankName(newBank.bankName);
      
      // Find the new account (it might not be in the banks array yet)
      const accounts = banks.filter(
        (bank: Bank) => bank.bankName === newBank.bankName
      );
      
      // If new account not found, add it to the accounts array
      const updatedAccounts = accounts.some((b: { id: any; }) => b.id === newBank.id) 
        ? accounts 
        : [...accounts, newBank];
      
      setSelectedBankAccounts(updatedAccounts);
      
      // Select the new account
      setFormData(prev => ({ ...prev, bankId: newBank.id }));
      
      setShowCreateBank(false);
    } catch (error: any) {
      alert('Error creating bank: ' + (error.data?.message || error.message));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.accountName.trim()) {
      alert('Please enter account name');
      return;
    }

    if (formData.type === 'bank' && !formData.bankId) {
      alert('Please select a bank account');
      return;
    }

    if (formData.amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    try {
      setSaving(true);
      
      const transactionData = {
        date: moment(formData.date).format('YYYY-MM-DD'),
        type: formData.type,
        amount: formData.amount,
        description: formData.description,
        bankId: formData.type === 'bank' ? formData.bankId : undefined,
        accountName: formData.accountName,
        accountType: formData.accountType
      };

      await createTransaction(transactionData).unwrap();
      
      // Refresh recent transactions
      await refetchTransactions();

      // Reset form
      setFormData({
        date: new Date(),
        type: 'cash',
        amount: 0,
        description: '',
        bankId: '',
        accountName: '',
        accountType: 'Operating Expenses'
      });
      setSelectedBankName('');
      setSelectedBankAccounts([]);
      
      alert('Payment entry saved successfully!');
    } catch (error: any) {
      alert('Error saving transaction: ' + (error.data?.message || error.message));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Form Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-8 py-6 border-b border-gray-200 flex items-center space-x-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Payment</h1>
              <p className="text-gray-600">Record payment transactions</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="px-8 py-6 space-y-6">
            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-2" />
                Date *
              </label>
              <DatePicker
                selected={formData.date}
                onChange={(date) => setFormData(prev => ({ ...prev, date: date || new Date() }))}
                className="w-full max-w-xs px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                dateFormat="dd/MM/yyyy"
                placeholderText="Select date"
              />
            </div>

            {/* Payment Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Payment Type *</label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="cash"
                    checked={formData.type === 'cash'}
                    onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as 'cash' | 'bank' }))}
                    className="mr-2"
                  />
                  <Banknote className="w-4 h-4 mr-1" /> Cash
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="bank"
                    checked={formData.type === 'bank'}
                    onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as 'cash' | 'bank' }))}
                    className="mr-2"
                  />
                  <Building className="w-4 h-4 mr-1" /> Bank
                </label>
              </div>
            </div>

            {/* Bank Selection */}
            {formData.type === 'bank' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Bank Name *</label>
                  <select
                    value={selectedBankName}
                    onChange={(e) => handleBankNameChange(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    required
                  >
                    <option value="">Select Bank</option>
                    {bankNames.map(name => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                    <option value="add-new">+ Add New Bank</option>
                  </select>
                </div>

                {selectedBankAccounts.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Account Number *</label>
                    <div className="flex space-x-2">
                      <select
                        value={formData.bankId}
                        onChange={(e) => setFormData(prev => ({ ...prev, bankId: e.target.value }))}
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                        required
                      >
                        <option value="">Select Account</option>
                        {selectedBankAccounts.map(account => (
                          <option key={account.id} value={account.id}>
                            {account.accountNumber} ({account.accountType})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => setShowCreateBank(true)}
                        className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Amount (৳) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="0.00"
                required
              />
            </div>

            {/* Account Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Account Name *</label>
              <input
                type="text"
                value={formData.accountName}
                onChange={(e) => setFormData(prev => ({ ...prev, accountName: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="Enter account name"
                required
              />
            </div>

            {/* Account Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Account Type *</label>
              <select
                value={formData.accountType}
                onChange={(e) => setFormData(prev => ({ ...prev, accountType: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              >
                {accountTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                rows={3}
                placeholder="Enter description (optional)"
              />
            </div>

            {/* Save Button */}
            <div className="flex justify-center pt-4">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed text-lg"
              >
                <Save className="w-5 h-5 mr-2" />
                {saving ? 'Saving...' : 'Save Payment Entry'}
              </button>
            </div>
          </form>
        </div>

        {/* Recent Transactions */}
        {recentTransactions.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 mt-8">
            <div className="px-8 py-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Recent Payment Transactions</h2>
            </div>
            <div className="px-8 py-6 space-y-4">
              {recentTransactions.map((transaction: Transaction) => (
                <div key={transaction.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors duration-150">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-900">{transaction.description}</h3>
                    <span className="text-sm text-gray-500">
                      {moment(transaction.date).format('DD/MM/YYYY')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-4">
                      <span className="text-gray-600">
                        {transaction.type === 'cash' ? 'Cash' : `Bank: ${transaction.bank?.bankName}`}
                      </span>
                      <span className="text-gray-600">Account: {transaction.accountName}</span>
                    </div>
                    <span className="font-mono text-lg font-semibold text-red-600">
                      -৳{transaction.amount.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <CreateBankModal
        isOpen={showCreateBank}
        onClose={() => setShowCreateBank(false)}
        onSave={handleCreateBank}
        existingBankName={selectedBankName !== 'add-new' ? selectedBankName : undefined}
      />
    </div>
  );
};

export default PaymentPage;