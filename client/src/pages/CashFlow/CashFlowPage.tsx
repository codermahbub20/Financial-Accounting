/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Activity, Download } from 'lucide-react';
// import { reportService } from '../services/report.service';

const colorClasses = {
  blue: {
    bg: 'bg-blue-50',
    text: 'text-blue-800',
    icon: 'text-blue-600',
  },
  purple: {
    bg: 'bg-purple-50',
    text: 'text-purple-800',
    icon: 'text-purple-600',
  },
  orange: {
    bg: 'bg-orange-50',
    text: 'text-orange-800',
    icon: 'text-orange-600',
  }
};

const CashflowPage: React.FC = () => {
  const [data, setData] = useState({
    operatingActivities: [],
    investingActivities: [],
    financingActivities: [],
    netOperatingCash: 0,
    netInvestingCash: 0,
    netFinancingCash: 0,
    netCashFlow: 0,
    beginningCash: 0,
    endingCash: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCashFlowStatement();
  }, []);

  const loadCashFlowStatement = async () => {
    try {
      setLoading(true);
      const cashFlowData = await reportService.getCashFlowStatement();
      setData(cashFlowData);
    } catch (error) {
      console.error('Error loading cash flow statement:', error);
    } finally {
      setLoading(false);
    }
  };

  const ActivitySection = ({
    title,
    activities,
    netAmount,
    icon: Icon,
    color
  }: {
    title: string;
    activities: typeof data.operatingActivities;
    netAmount: number;
    icon: React.ComponentType<any>;
    color: keyof typeof colorClasses;
  }) => {
    const colors = colorClasses[color];
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className={`px-8 py-6 border-b border-gray-200 ${colors.bg}`}>
          <h2 className={`text-xl font-bold ${colors.text} flex items-center`}>
            <Icon className={`w-6 h-6 ${colors.icon} mr-3`} />
            {title}
          </h2>
        </div>
        <div className="px-8 py-6">
          {activities.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No activities recorded</p>
          ) : (
            <div className="space-y-3">
              {activities.map((item: any, index) => (
                <div key={index} className="flex justify-between items-center py-2">
                  <span className="text-gray-700">{item.name}</span>
                  <span className={`font-mono text-lg ${
                    item.amount >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {item.amount >= 0 ? '+' : ''}${item.amount.toLocaleString()}
                  </span>
                </div>
              ))}
              <div className="border-t border-gray-200 pt-4 mt-4">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-gray-900">Net Cash from {title}</span>
                  <span className={`font-mono text-xl font-bold ${
                    netAmount >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {netAmount >= 0 ? '+' : ''}${netAmount.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="px-8 py-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Cash Flow Statement</h1>
                <p className="text-gray-600">For the period ending {new Date().toLocaleDateString()}</p>
              </div>
              <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium">
                <Download className="w-4 h-4 mr-2" />
                Export PDF
              </button>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="px-8 py-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                { label: 'Operating', value: data.netOperatingCash, color: 'text-green-600' },
                { label: 'Investing', value: data.netInvestingCash, color: 'text-green-600' },
                { label: 'Financing', value: data.netFinancingCash, color: 'text-green-600' },
                { label: 'Net Cash Flow', value: data.netCashFlow, color: 'text-green-600' }
              ].map(({ label, value, }, idx) => (
                <div key={idx} className={`bg-${label.toLowerCase()}-50 rounded-lg p-4 text-center`}>
                  <h3 className={`text-sm font-medium text-${label.toLowerCase()}-700 mb-1`}>{label}</h3>
                  <p className={`text-xl font-bold ${
                    Number(value) >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {loading ? '...' : `${value >= 0 ? '+' : ''}$${value.toLocaleString()}`}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Loader */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading cash flow statement...</p>
          </div>
        ) : (
          <>
            {/* Activities */}
            <ActivitySection
              title="Operating Activities"
              activities={data.operatingActivities}
              netAmount={data.netOperatingCash}
              icon={Activity}
              color="blue"
            />
            <ActivitySection
              title="Investing Activities"
              activities={data.investingActivities}
              netAmount={data.netInvestingCash}
              icon={TrendingDown}
              color="purple"
            />
            <ActivitySection
              title="Financing Activities"
              activities={data.financingActivities}
              netAmount={data.netFinancingCash}
              icon={TrendingUp}
              color="orange"
            />

            {/* Summary */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="px-8 py-6 border-b border-gray-200 bg-gray-50">
                <h2 className="text-xl font-bold text-gray-800">Cash Flow Summary</h2>
              </div>
              <div className="px-8 py-6 space-y-4">
                {[
                  ['Beginning Cash Balance', data.beginningCash],
                  ['Net Cash from Operating Activities', data.netOperatingCash],
                  ['Net Cash from Investing Activities', data.netInvestingCash],
                  ['Net Cash from Financing Activities', data.netFinancingCash],
                ].map(([label, value], idx) => (
                  <div key={idx} className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-700">{label}</span>
                    <span className={`font-mono text-lg ${
                      Number(value) >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {Number(value) >= 0 ? '+' : ''}${Number(value).toLocaleString()}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between items-center py-3 bg-gray-50 rounded-lg px-4 mt-4">
                  <span className="text-xl font-bold text-gray-900">Ending Cash Balance</span>
                  <span className={`font-mono text-2xl font-bold ${
                    data.endingCash >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    ${data.endingCash.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Analysis */}
            <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Cash Flow Analysis</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-blue-50 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-blue-700 mb-2">Operating Cash Ratio</h3>
                  <p className="text-2xl font-bold text-blue-900">
                    {data.netOperatingCash > 0 ? 'Positive' : 'Negative'}
                  </p>
                  <p className="text-xs text-blue-600 mt-1">
                    {data.netOperatingCash > 0
                      ? 'Good operational cash generation'
                      : 'Review operational efficiency'}
                  </p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-green-700 mb-2">Overall Cash Health</h3>
                  <p className={`text-2xl font-bold ${
                    data.endingCash > 50000 ? 'text-green-900' : 'text-orange-900'
                  }`}>
                    {data.endingCash > 50000 ? 'Healthy' : 'Monitor'}
                  </p>
                  <p className="text-xs text-green-600 mt-1">
                    {data.endingCash > 50000
                      ? 'Strong cash position'
                      : 'Consider improving cash flow'}
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CashflowPage;
