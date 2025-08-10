import React, { useState, useEffect } from 'react';
import { Building, Banknote, Users, Download, CheckCircle } from 'lucide-react';
// import { reportService } from '../services/report.service';

interface Item {
  name: string;
  amount: number;
}

interface BalanceSheetData {
  assets: {
    currentAssets: Item[];
    fixedAssets: Item[];
  };
  liabilities: {
    currentLiabilities: Item[];
    longTermLiabilities: Item[];
  };
  equity: Item[];
  totals: {
    totalCurrentAssets: number;
    totalFixedAssets: number;
    totalAssets: number;
    totalCurrentLiabilities: number;
    totalLongTermLiabilities: number;
    totalLiabilities: number;
    totalEquity: number;
    totalLiabilitiesAndEquity: number;
    isBalanced: boolean;
  };
}

const BalanceSheetPage: React.FC = () => {
  const [data, setData] = useState<BalanceSheetData>({
    assets: { currentAssets: [], fixedAssets: [] },
    liabilities: { currentLiabilities: [], longTermLiabilities: [] },
    equity: [],
    totals: {
      totalCurrentAssets: 0,
      totalFixedAssets: 0,
      totalAssets: 0,
      totalCurrentLiabilities: 0,
      totalLongTermLiabilities: 0,
      totalLiabilities: 0,
      totalEquity: 0,
      totalLiabilitiesAndEquity: 0,
      isBalanced: false,
    },
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBalanceSheet = async () => {
      try {
        setLoading(true);
        const balanceSheetData = await reportService.getBalanceSheet();
        setData(balanceSheetData);
      } catch (error) {
        console.error('Error loading balance sheet:', error);
      } finally {
        setLoading(false);
      }
    };

    loadBalanceSheet();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="px-8 py-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Balance Sheet</h1>
                <p className="text-gray-600">As of {new Date().toLocaleDateString()}</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <CheckCircle className={`w-6 h-6 ${data.totals.isBalanced ? 'text-green-500' : 'text-red-500'}`} />
                  <span className={`font-semibold ${data.totals.isBalanced ? 'text-green-600' : 'text-red-600'}`}>
                    {data.totals.isBalanced ? 'Balanced' : 'Unbalanced'}
                  </span>
                </div>
                <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium">
                  <Download className="w-4 h-4 mr-2" />
                  Export PDF
                </button>
              </div>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="px-8 py-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <SummaryCard icon={Building} color="blue" label="Total Assets" value={data.totals.totalAssets} loading={loading} />
              <SummaryCard icon={Banknote} color="red" label="Total Liabilities" value={data.totals.totalLiabilities} loading={loading} />
              <SummaryCard icon={Users} color="green" label="Total Equity" value={data.totals.totalEquity} loading={loading} />
            </div>
          </div>
        </div>

        {/* Balance Sheet Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {loading ? (
            <LoadingSpinner />
          ) : (
            <>
              <AssetsSection data={data} />
              <LiabilitiesEquitySection data={data} />
            </>
          )}
        </div>

        {/* Balance Verification */}
        {!loading && (
          <div
            className={`mt-6 rounded-lg p-6 ${
              data.totals.isBalanced ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
            }`}
          >
            <div className="flex items-center space-x-3">
              <CheckCircle className={`w-6 h-6 ${data.totals.isBalanced ? 'text-green-500' : 'text-red-500'}`} />
              <div>
                <h3 className={`text-lg font-semibold ${data.totals.isBalanced ? 'text-green-800' : 'text-red-800'}`}>
                  Balance Sheet {data.totals.isBalanced ? 'is Balanced' : 'is Unbalanced'}
                </h3>
                <p className={`${data.totals.isBalanced ? 'text-green-700' : 'text-red-700'} mt-1`}>
                  {data.totals.isBalanced
                    ? 'Assets equal Liabilities + Equity. The accounting equation is satisfied.'
                    : `There is a discrepancy of $${Math.abs(
                        data.totals.totalAssets - data.totals.totalLiabilitiesAndEquity
                      ).toLocaleString()}. Please review your entries.`}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BalanceSheetPage;

// Helper components

const SummaryCard = ({
  icon: Icon,
  color,
  label,
  value,
  loading,
}: {
  icon: React.ElementType;
  color: string;
  label: string;
  value: number;
  loading: boolean;
}) => (
  <div className={`bg-${color}-50 rounded-lg p-6 text-center`}>
    <div className="flex items-center justify-center mb-2">
      <Icon className={`w-6 h-6 text-${color}-600 mr-2`} />
      <h3 className={`text-sm font-medium text-${color}-700`}>{label}</h3>
    </div>
    <p className={`text-3xl font-bold text-${color}-900`}>
      {loading ? '...' : `$${value.toLocaleString()}`}
    </p>
  </div>
);

const LoadingSpinner = () => (
  <div className="col-span-2 text-center py-12">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
    <p className="text-gray-600">Loading balance sheet...</p>
  </div>
);

const SectionBlock = ({
  title,
  items,
  total,
}: {
  title: string;
  items: Item[];
  total: number;
}) => (
  <div className="px-8 py-6 border-b border-gray-100">
    <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>
    <div className="space-y-3">
      {items.map((item, index) => (
        <div key={index} className="flex justify-between items-center">
          <span className="text-gray-700">{item.name}</span>
          <span className="font-mono">${item.amount.toLocaleString()}</span>
        </div>
      ))}
      <div className="border-t border-gray-200 pt-3 mt-4">
        <div className="flex justify-between items-center font-semibold">
          <span>Total {title}</span>
          <span className="font-mono">${total.toLocaleString()}</span>
        </div>
      </div>
    </div>
  </div>
);

const AssetsSection = ({ data }: { data: BalanceSheetData }) => (
  <div className="bg-white rounded-lg shadow-sm border border-gray-200">
    <div className="px-8 py-6 border-b border-gray-200">
      <h2 className="text-2xl font-bold text-gray-900 flex items-center">
        <Building className="w-6 h-6 text-blue-600 mr-3" />
        Assets
      </h2>
    </div>
    <SectionBlock
      title="Current Assets"
      items={data.assets.currentAssets}
      total={data.totals.totalCurrentAssets}
    />
    <SectionBlock
      title="Fixed Assets"
      items={data.assets.fixedAssets}
      total={data.totals.totalFixedAssets}
    />
    <div className="px-8 py-6 bg-blue-50">
      <div className="flex justify-between items-center">
        <span className="text-xl font-bold text-blue-800">TOTAL ASSETS</span>
        <span className="text-xl font-bold font-mono text-blue-800">${data.totals.totalAssets.toLocaleString()}</span>
      </div>
    </div>
  </div>
);

const LiabilitiesEquitySection = ({ data }: { data: BalanceSheetData }) => (
  <div className="bg-white rounded-lg shadow-sm border border-gray-200">
    <div className="px-8 py-6 border-b border-gray-200">
      <h2 className="text-2xl font-bold text-gray-900">Liabilities & Equity</h2>
    </div>
    <SectionBlock
      title="Current Liabilities"
      items={data.liabilities.currentLiabilities}
      total={data.totals.totalCurrentLiabilities}
    />
    <SectionBlock
      title="Long Term Liabilities"
      items={data.liabilities.longTermLiabilities}
      total={data.totals.totalLongTermLiabilities}
    />
    <SectionBlock
      title="Owner's Equity"
      items={data.equity}
      total={data.totals.totalEquity}
    />
    <div className="px-8 py-6 bg-green-50">
      <div className="flex justify-between items-center">
        <span className="text-xl font-bold text-green-800">TOTAL LIABILITIES & EQUITY</span>
        <span className="text-xl font-bold font-mono text-green-800">
          ${data.totals.totalLiabilitiesAndEquity.toLocaleString()}
        </span>
      </div>
    </div>
  </div>
);
