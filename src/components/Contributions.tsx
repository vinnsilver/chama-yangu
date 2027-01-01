import React, { useState } from 'react';
import { 
  DollarSign, 
  Search, 
  Plus, 
  CheckCircle2, 
  Smartphone, 
  Building2, 
  Filter, 
  FileText,
  Users,
  Calculator,
  ArrowUpRight
} from 'lucide-react';
import { Contribution, Member } from '../types';
import { formatCycle, getRecentCycles } from '../utils/date';

interface ContributionsProps {
  contributions: Contribution[];
  members: Member[];
  onAddContribution: (contribution: Contribution) => void;
  isRecordModalOpen: boolean;
  setIsRecordModalOpen: (open: boolean) => void;
  currentUser: Member | null;
  onShowReceipt: (contribution: Contribution) => void;
}

export const Contributions: React.FC<ContributionsProps> = ({
  contributions,
  members,
  onAddContribution,
  isRecordModalOpen,
  setIsRecordModalOpen,
  currentUser,
  onShowReceipt
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('All');

  const months = ['All', ...getRecentCycles(12)];

  const filteredContributions = contributions.filter(c => {
    const matchesSearch = c.memberName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.reference.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMonth = selectedMonth === 'All' || c.month === selectedMonth;
    return matchesSearch && matchesMonth;
  });

  const totalFiltered = filteredContributions.reduce((acc, curr) => acc + curr.amount, 0);

  // Group Money Detected by Calculating Amount of All Members
  const totalGroupCalculated = members.reduce((sum, m) => sum + (m.totalContributed || 0), 0);

  // How many have contributed for the active month (or selected month)
  const targetMonthForStats = selectedMonth === 'All' ? formatCycle() : selectedMonth;
  const monthContributions = contributions.filter(c => c.month === targetMonthForStats);
  const uniqueContributorsThisMonth = new Set(monthContributions.map(c => c.memberId));
  const contributorsCount = uniqueContributorsThisMonth.size;
  const totalMembersCount = members.length;
  const cycleParticipationPercentage = Math.round((contributorsCount / (totalMembersCount || 1)) * 100);

  return (
    <div className="min-h-screen bg-slate-50/80 py-5 sm:py-7 px-3 sm:px-4">
      {/* Centered Small-Sized Container */}
      <div className="max-w-2xl sm:max-w-3xl mx-auto space-y-4 sm:space-y-5">
        
        {/* Header & Main Contribute Button with prominent Chama Yangu Branding */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
          {/* Chama Yangu Top Indicator */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-2xs">
                <Building2 className="w-3.5 h-3.5" />
              </div>
              <span className="text-sm sm:text-base font-black tracking-tight text-slate-900 uppercase">
                CHAMA YANGU
              </span>
            </div>
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-full border border-emerald-200/60">
              Savings & Mchango Portal
            </span>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                Contributions & Treasury
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Automated group savings tracking and instant verified digital receipts.
              </p>
            </div>

            <div className="w-full sm:w-auto shrink-0">
              <button
                onClick={() => setIsRecordModalOpen(true)}
                className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-emerald-700/20 flex items-center justify-center space-x-2 transition-all"
              >
                <DollarSign className="w-4 h-4 text-emerald-200" />
                <span>Contribute</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Calculation & Detection Cards - Compact Small Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
          
          {/* Card 1: Group Money Detected by Calculating Amount of All Members */}
          <div className="bg-slate-900 text-white p-3.5 sm:p-4 rounded-xl shadow-xs space-y-1 relative overflow-hidden">
            <div className="flex items-center justify-between text-emerald-400">
              <div className="flex items-center space-x-1.5">
                <Calculator className="w-3 h-3" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Group Money</span>
              </div>
              <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-mono px-1.5 py-0.5 rounded-full">
                Calculated
              </span>
            </div>
            <p className="text-xl sm:text-2xl font-black text-white pt-0.5 tracking-tight">
              KES {totalGroupCalculated.toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-400 leading-tight">
              Sum of all {members.length} members' verified contributions.
            </p>
          </div>

          {/* Card 2: How Many Have Contributed */}
          <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <div className="flex items-center space-x-1.5">
                <Users className="w-3 h-3 text-teal-600" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate max-w-[110px]">
                  Waliochanga ({targetMonthForStats.split(' ')[0]})
                </span>
              </div>
              <span className="text-[11px] font-bold text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded">
                {cycleParticipationPercentage}%
              </span>
            </div>
            <p className="text-xl sm:text-2xl font-black text-slate-900 pt-0.5 tracking-tight">
              {contributorsCount} <span className="text-xs font-semibold text-slate-400">/ {totalMembersCount} Members</span>
            </p>
            <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden mt-1">
              <div 
                className="bg-teal-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${cycleParticipationPercentage}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">
              {contributorsCount} of {totalMembersCount} members contributed this cycle.
            </p>
          </div>

          {/* Card 3: Filtered View Total */}
          <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Filtered Total</span>
              <span className="text-[9px] bg-slate-100 text-slate-600 font-medium px-1.5 py-0.5 rounded">
                {filteredContributions.length} records
              </span>
            </div>
            <p className="text-xl sm:text-2xl font-black text-emerald-600 pt-0.5 tracking-tight">
              KES {totalFiltered.toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-400 leading-tight">
              Receipts matching selected month or search query.
            </p>
          </div>

        </div>

        {/* Search and Filters Bar - Compact Small Height */}
        <div className="bg-white p-3 rounded-xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <div className="relative w-full sm:w-60 md:w-64">
            <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-3.5 h-3.5" />
            </div>
            <input
              type="text"
              placeholder="Search member or M-Pesa..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center justify-between sm:justify-end space-x-2 w-full sm:w-auto">
            <div className="flex items-center space-x-1 text-[11px] text-slate-500 font-medium">
              <Filter className="w-3 h-3 text-slate-400" />
              <span>Cycle:</span>
            </div>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
            >
              {months.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Contributions Records Container */}
        <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          
          {/* Desktop & Tablet Table View */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="py-2.5 px-3">Member</th>
                  <th className="py-2.5 px-3">Cycle</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Method</th>
                  <th className="py-2.5 px-3">Reference</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Risiti</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredContributions.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400 text-xs">
                      No contributions found matching your search or filter.
                    </td>
                  </tr>
                ) : (
                  filteredContributions.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-2.5 px-3 font-bold text-slate-900">{c.memberName}</td>
                      <td className="py-2.5 px-3 text-slate-600 text-[11px]">{c.month}</td>
                      <td className="py-2.5 px-3 text-slate-500 text-[11px]">{c.date}</td>
                      <td className="py-2.5 px-3">
                        <span className={`inline-flex items-center space-x-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                          c.method === 'M-Pesa' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'
                        }`}>
                          {c.method === 'M-Pesa' ? <Smartphone className="w-2.5 h-2.5" /> : <Building2 className="w-2.5 h-2.5" />}
                          <span>{c.method}</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[10px] text-slate-600">{c.reference}</td>
                      <td className="py-2.5 px-3 font-extrabold text-emerald-600">KES {c.amount.toLocaleString()}</td>
                      <td className="py-2.5 px-3">
                        <span className="inline-flex items-center space-x-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                          <span>{c.status}</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          onClick={() => onShowReceipt(c)}
                          className="inline-flex items-center space-x-1 px-2 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 rounded-md text-[11px] font-semibold border border-slate-200/80 hover:border-emerald-200 transition-colors"
                          title="Tazama Risiti ya Mchango"
                        >
                          <FileText className="w-3 h-3 text-emerald-600" />
                          <span>Risiti</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List View (Optimized for Small Screens) */}
          <div className="sm:hidden divide-y divide-slate-100">
            {filteredContributions.length === 0 ? (
              <div className="py-6 text-center text-slate-400 text-xs px-3">
                No contributions found matching your search or filter.
              </div>
            ) : (
              filteredContributions.map((c) => (
                <div key={c.id} className="p-3 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 text-xs">{c.memberName}</h3>
                      <p className="text-[10px] text-slate-400">{c.date} • {c.month}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-extrabold text-emerald-600 text-sm">KES {c.amount.toLocaleString()}</p>
                      <span className="inline-flex items-center text-[9px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded-full">
                        <CheckCircle2 className="w-2 h-2 mr-0.5 text-emerald-600" />
                        {c.status}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-50 text-xs">
                    <div className="flex items-center space-x-2">
                      <span className="inline-flex items-center space-x-1 text-[10px] font-medium text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                        {c.method === 'M-Pesa' ? <Smartphone className="w-2.5 h-2.5 text-emerald-600" /> : <Building2 className="w-2.5 h-2.5 text-blue-600" />}
                        <span>{c.method}</span>
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">{c.reference}</span>
                    </div>

                    <button
                      onClick={() => onShowReceipt(c)}
                      className="inline-flex items-center space-x-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 font-bold rounded text-[11px] active:scale-95 transition-all"
                    >
                      <FileText className="w-3 h-3" />
                      <span>Risiti</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
