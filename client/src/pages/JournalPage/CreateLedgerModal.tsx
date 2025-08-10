/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { toast } from 'sonner';

interface CreateLedgerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (ledgerData: any) => Promise<void>;
  isCreating: boolean;
}

const CreateLedgerModal: React.FC<CreateLedgerModalProps> = ({ 
  isOpen, 
  onClose, 
  onCreate,
  isCreating 
}) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'Current Assets',
    startingBalance: 0,
    startingDate: new Date(),
    description: ''
  });

  const accountTypes = [
    'Assets',
    'Expensees',
    'Revenue',
    'Captial',
    'Liabilities',

    'Operating Expenses',
    'Other Expenses',
    'Other Income'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Please enter ledger name');
      return;
    }

    try {
      await onCreate(formData);
      toast.success('Ledger created successfully!');
      setFormData({
        name: '',
        type: 'Current Assets',
        startingBalance: 0,
        startingDate: new Date(),
        description: ''
      });
      onClose();
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to create ledger');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Create New Ledger</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Ledger Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter ledger name"
              required
            />
          </div>

          {/* Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Account Type *</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {accountTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {/* Balance */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Starting Balance</label>
            <input
              type="number"
              step="0.01"
              value={formData.startingBalance}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                startingBalance: parseFloat(e.target.value) || 0
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="0.00"
            />
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Starting Date *</label>
            <DatePicker
              selected={formData.startingDate}
              onChange={(date) => setFormData(prev => ({ ...prev, startingDate: date || new Date() }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              dateFormat="dd/MM/yyyy"
              placeholderText="Select date"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description (Optional)</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              placeholder="Enter description..."
            />
          </div>

          {/* Buttons */}
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreating}
              className={`flex-1 px-4 py-2 text-white rounded-lg flex items-center justify-center transition duration-200
                ${isCreating ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
            >
              <Save className="w-4 h-4 mr-2" />
              {isCreating ? 'Saving...' : 'Create Ledger'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateLedgerModal;