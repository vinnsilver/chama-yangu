import React from 'react';
import { 
  DollarSign, 
  CreditCard, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight, 
  Bell, 
  ShieldCheck, 
  Award,
  Wallet,
  CheckCircle2,
  Clock,
  FileText,
  Users,
  Calculator
} from 'lucide-react';
import { Member, Contribution, Loan, ChamaInfo, NotificationItem } from '../types';
import { maskPhoneNumber, maskEmail } from '../utils/privacy';
import { formatCycle, getNextContributionDeadline, formatDisplayDate } from '../utils/date';

interface DashboardProps {
  currentUser: Member;
  chamaInfo: ChamaInfo;
  contributions: Contribution[];
  loans: Loan[];
  notifications: NotificationItem[];
  members: Member[];
  onNavigate: (tab: string) => void;
  onOpenRecordContribution: () => void;
  onOpenApplyLoan: () => void;
  onShowReceipt: (contribution: Contribution) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  currentUser,
  chamaInfo,
  contributions,
  loans,
  notifications,
  members,
  onNavigate,
  onOpenRecordContribution,
  onOpenApplyLoan,
  onShowReceipt
}) => {
  const myContributions = contributions.filter(c => c.memberId === currentUser.id);
  const myLoans = loans.filter(l => l.memberId === currentUser.id);
  const myActiveLoan = myLoans.find(l => l.status === 'Active');

  const totalMyContributions = myContributions.reduce((acc, curr) => acc + curr.amount, 0);

  // Group Money Detected by Calculating Amount of All Members
  const totalGroupCalculated = members.reduce((sum, m) => sum + (m.totalContributed || 0), 0);

  // How many have contributed for the current month
  const activeMonth = formatCycle();
  const monthContributions = contributions.filter(c => c.month === activeMonth);
  const uniqueContributorsThisMonth = new Set(monthContributions.map(c => c.memberId));
  const activeContributorsCount = uniqueContributorsThisMonth.size;
  const participationPercentage = Math.round((activeContributorsCount / (members.length || 1)) * 100);

  const nextContributionDeadline = formatDisplayDate(getNextContributionDeadline());

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-emerald-900 to-teal-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center space-x-5">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover ring-4 ring-emerald-500/30 shadow-md"
            />
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 text-white px-2.5 py-0.5 rounded-full">
                  My Profile
                </span>
                <div className="inline-flex items-center space-x-1.5 bg-emerald-500/20 text-emerald-300 px-3 py-0.5 rounded-full text-xs font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{currentUser.role}</span>
                </div>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Jambo, {currentUser.name}!</h1>
              <p className="text-xs sm:text-sm text-emerald-200 mt-0.5">{maskPhoneNumber(currentUser.phone)}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={onOpenRecordContribution}
              className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-5 py-2.5 rounded-xl shadow-md transition-all text-xs sm:text-sm flex items-center space-x-2 active:scale-95"
            >
              <DollarSign className="w-4 h-4" />
              <span>Make Contribution</span>
            </button>
            <button
              onClick={() => {
                onNavigate('loans');
                onOpenApplyLoan();
              }}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold px-5 py-2.5 rounded-xl transition-all text-xs sm:text-sm flex items-center space-x-2"
            >
              <CreditCard className="w-4 h-4" />
              <span>Apply for Loan</span>
            </button>
          </div>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">My Total Savings</span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Wallet className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-slate-900">KES {totalMyContributions.toLocaleString()}</p>
            <p className="text-xs text-emerald-600 mt-1 flex items-center space-x-1 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Fully Verified by Treasurer</span>
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Group Money (Calculated)</span>
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                <Calculator className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-teal-700">
              KES {totalGroupCalculated.toLocaleString()}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Detected from all {members.length} members
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Waliochanga ({activeMonth})</span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-slate-900">{activeContributorsCount} / {members.length} Members</p>
            <p className="text-xs text-emerald-600 mt-1 font-medium">{participationPercentage}% cycle completion</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Loan Balance</span>
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <CreditCard className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-slate-900">
              KES {myActiveLoan ? myActiveLoan.remainingBalance.toLocaleString() : '0'}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {myActiveLoan ? `Next due: ${myActiveLoan.nextDueDate}` : 'No active loans'}
            </p>
          </div>

        </div>

        {/* Two Column Layout: Contributions & Loan Status */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Recent Contributions */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-slate-900 text-lg">My Contribution History</h3>
              <button
                onClick={() => onNavigate('contributions')}
                className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
              >
                View All
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs text-slate-400 font-semibold uppercase">
                    <th className="pb-3">Month</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Method</th>
                    <th className="pb-3">Amount</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Risiti</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {myContributions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">No contributions recorded yet.</td>
                    </tr>
                  ) : (
                    myContributions.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50/50">
                        <td className="py-3.5 font-medium text-slate-900">{c.month}</td>
                        <td className="py-3.5 text-slate-500 text-xs">{c.date}</td>
                        <td className="py-3.5 text-slate-600 text-xs">
                          <span className="bg-slate-100 px-2 py-0.5 rounded-md font-medium">{c.method}</span>
                        </td>
                        <td className="py-3.5 font-bold text-emerald-600">KES {c.amount.toLocaleString()}</td>
                        <td className="py-3.5">
                          <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {c.status}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            onClick={() => onShowReceipt(c)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-xs font-semibold transition-colors"
                            title="Tazama Risiti ya Mchango"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Risiti</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: Active Loan & Notifications */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* Active Loan Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-900 text-lg">Loan Status</h3>
                <button
                  onClick={() => onNavigate('loans')}
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                >
                  Manage Loans
                </button>
              </div>

              {myActiveLoan ? (
                <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-emerald-800">{myActiveLoan.purpose}</span>
                    <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Active</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-400">Remaining Balance:</span>
                      <p className="font-bold text-slate-900 text-sm">KES {myActiveLoan.remainingBalance.toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Next Due Date:</span>
                      <p className="font-bold text-slate-900 text-sm">{myActiveLoan.nextDueDate}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <p className="text-xs text-slate-500 mb-3">You have no active loans at the moment.</p>
                  <button
                    onClick={() => {
                      onNavigate('loans');
                      onOpenApplyLoan();
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-sm"
                  >
                    Apply for Loan
                  </button>
                </div>
              )}
            </div>

            {/* Notifications Feed */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-900 text-lg flex items-center space-x-2">
                  <Bell className="w-5 h-5 text-emerald-600" />
                  <span>Automated Deadline Alerts</span>
                </h3>
                <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                  System Active
                </span>
              </div>
              
              <div className="bg-emerald-50/60 border border-emerald-100 rounded-2xl p-4 mb-4 text-xs text-emerald-900 space-y-1.5">
                <div className="font-bold flex items-center justify-between">
                  <span>Next Contribution Deadline:</span>
                  <span className="text-emerald-700 bg-white px-2 py-0.5 rounded shadow-xs font-extrabold">{nextContributionDeadline}</span>
                </div>
                <p className="text-slate-600">Automated date comparison runs daily to alert members 7 days prior to the 5th of each month.</p>
              </div>

              <div className="space-y-3">
                {notifications.slice(0, 3).map((n) => (
                  <div key={n.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Bell className="w-4 h-4" />
                    </div>
                    <div className="flex-grow">
                      <div className="flex justify-between items-center">
                        <h4 className="font-bold text-slate-900 text-xs">{n.title}</h4>
                        <span className="text-[10px] text-slate-400">{n.date}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{n.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
