import React, { useState } from 'react';
import { 
  BarChart3, 
  Download, 
  Calendar, 
  TrendingUp, 
  Wallet, 
  CreditCard, 
  Award,
  FileCheck
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { ChamaInfo, Contribution, Loan, Transaction } from '../types';

interface ReportsProps {
  chamaInfo: ChamaInfo;
  contributions: Contribution[];
  loans: Loan[];
  transactions: Transaction[];
}

export const Reports: React.FC<ReportsProps> = ({
  chamaInfo,
  contributions,
  loans,
  transactions
}) => {
  const currentYear = String(new Date().getFullYear());
  const [reportYear, setReportYear] = useState(currentYear);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const monthlyData = [
    { month: 'Jan', savings: 180000, loans: 100000 },
    { month: 'Feb', savings: 195000, loans: 150000 },
    { month: 'Mar', savings: 210000, loans: 180000 },
    { month: 'Apr', savings: 200000, loans: 220000 },
    { month: 'May', savings: 225000, loans: 190000 },
    { month: 'Jun', savings: 240000, loans: 250000 },
    { month: 'Jul', savings: 235000, loans: 210000 },
    { month: 'Aug', savings: 250000, loans: 160000 },
  ];

  const assetDistribution = [
    { name: 'Bank Reserves', value: chamaInfo.bankBalance, color: '#10b981' },
    { name: 'M-Pesa Pool', value: chamaInfo.mpesaBalance, color: '#3b82f6' },
    { name: 'Joint Land Investments', value: chamaInfo.investmentsValue, color: '#f59e0b' },
  ];

  const handleDownload = () => {
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 4000);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header & Export */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Financial Reports & Statements</h1>
            <p className="text-xs text-slate-500 mt-1">Monthly and yearly financial performance summaries for Chama Yangu</p>
          </div>

          <div className="flex items-center space-x-3 w-full md:w-auto">
            <select
              value={reportYear}
              onChange={(e) => setReportYear(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-700 focus:outline-none"
            >
              <option value={currentYear}>Year {currentYear}</option>
              <option value={String(Number(currentYear) - 1)}>Year {Number(currentYear) - 1}</option>
            </select>

            <button
              onClick={handleDownload}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-sm flex items-center space-x-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Export PDF Report</span>
            </button>
          </div>
        </div>

        {downloadSuccess && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl text-xs sm:text-sm font-medium flex items-center space-x-2 animate-in fade-in">
            <FileCheck className="w-5 h-5 text-emerald-600" />
            <span>Official Chama Financial Statement for {reportYear} generated and downloaded successfully!</span>
          </div>
        )}

        {/* Summary Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Fund Assets</span>
            <p className="text-2xl font-extrabold text-slate-900 mt-2">KES {(chamaInfo.totalBalance + chamaInfo.investmentsValue).toLocaleString()}</p>
            <p className="text-xs text-emerald-600 mt-1 font-medium">+14.2% YoY Growth</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Member Savings</span>
            <p className="text-2xl font-extrabold text-slate-900 mt-2">KES 1,730,000</p>
            <p className="text-xs text-slate-500 mt-1">Across 8 active members</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Active Loans</span>
            <p className="text-2xl font-extrabold text-slate-900 mt-2">KES 272,000</p>
            <p className="text-xs text-amber-600 mt-1 font-medium">3 Active Borrowers</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Interest Earned (YTD)</span>
            <p className="text-2xl font-extrabold text-emerald-600 mt-2">KES 118,400</p>
            <p className="text-xs text-slate-500 mt-1">Distributed in annual dividends</p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Bar Chart: Monthly Contributions */}
          <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-slate-900 text-lg">Monthly Savings vs Loan Disbursals ({reportYear})</h3>
              <span className="text-xs text-slate-400 font-medium">In KES</span>
            </div>
            
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', border: 'none' }} 
                  />
                  <Bar dataKey="savings" name="Savings" fill="#10b981" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="loans" name="Loans Disbursed" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Pie Chart: Asset Distribution */}
          <div className="lg:col-span-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-lg mb-2">Asset Distribution</h3>
              <p className="text-xs text-slate-500 mb-4">Where chama funds are held</p>
            </div>

            <div className="h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={assetDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={6}
                    dataKey="value"
                  >
                    {assetDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', border: 'none' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2 mt-4">
              {assetDistribution.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></span>
                    <span className="text-slate-600 font-medium">{item.name}</span>
                  </div>
                  <span className="font-bold text-slate-900">KES {item.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
