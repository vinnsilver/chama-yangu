import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  ArrowUpRight, 
  ArrowDownRight, 
  Filter, 
  Download 
} from 'lucide-react';
import { Transaction } from '../types';

interface TransactionsProps {
  transactions: Transaction[];
}

export const Transactions: React.FC<TransactionsProps> = ({ transactions }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'Inflow' | 'Outflow'>('All');

  const filtered = transactions.filter(t => {
    const matchesSearch = t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          t.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (t.memberName && t.memberName.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = categoryFilter === 'All' || t.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const totalInflows = transactions.filter(t => t.category === 'Inflow').reduce((a, b) => a + b.amount, 0);
  const totalOutflows = transactions.filter(t => t.category === 'Outflow').reduce((a, b) => a + b.amount, 0);

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Transaction Ledger</h1>
            <p className="text-xs text-slate-500 mt-1">Complete transparent record of all money coming in and out of Chama Yangu</p>
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-xl border border-emerald-100">
              Inflows: KES {totalInflows.toLocaleString()}
            </span>
            <span className="text-xs font-semibold bg-rose-50 text-rose-700 px-3 py-1.5 rounded-xl border border-rose-100">
              Outflows: KES {totalOutflows.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Search description, reference..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as any)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">All Transactions</option>
              <option value="Inflow">Inflows (Money In)</option>
              <option value="Outflow">Outflows (Money Out)</option>
            </select>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-xs text-slate-400 font-semibold uppercase">
                  <th className="py-4 px-6">Type</th>
                  <th className="py-4 px-6">Description / Member</th>
                  <th className="py-4 px-6">Date</th>
                  <th className="py-4 px-6">Reference</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400 text-sm">No transactions found.</td>
                  </tr>
                ) : (
                  filtered.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-6 font-bold text-slate-900 flex items-center space-x-2">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                          t.category === 'Inflow' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                        }`}>
                          {t.category === 'Inflow' ? <ArrowDownRight className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                        </div>
                        <span>{t.type}</span>
                      </td>
                      <td className="py-4 px-6 text-slate-700">
                        <p className="font-medium">{t.description}</p>
                        {t.memberName && <p className="text-xs text-slate-400">{t.memberName}</p>}
                      </td>
                      <td className="py-4 px-6 text-slate-500 text-xs">{t.date}</td>
                      <td className="py-4 px-6 font-mono text-xs text-slate-600">{t.reference}</td>
                      <td className="py-4 px-6">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          t.category === 'Inflow' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {t.category}
                        </span>
                      </td>
                      <td className={`py-4 px-6 font-extrabold ${
                        t.category === 'Inflow' ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        {t.category === 'Inflow' ? '+' : '-'} KES {t.amount.toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};
