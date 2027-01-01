import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Plus, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  X,
  Calculator,
  ArrowRight
} from 'lucide-react';
import { Loan, Member } from '../types';
import { maskPhoneNumber } from '../utils/privacy';

interface LoansProps {
  loans: Loan[];
  members: Member[];
  onApplyLoan: (loan: Loan) => void;
  isLoanModalOpen: boolean;
  setIsLoanModalOpen: (open: boolean) => void;
  currentUser: Member | null;
}

export const Loans: React.FC<LoansProps> = ({
  loans,
  members,
  onApplyLoan,
  isLoanModalOpen,
  setIsLoanModalOpen,
  currentUser
}) => {
  const [amount, setAmount] = useState('10000');
  const [termMonths, setTermMonths] = useState('6');
  const [purpose, setPurpose] = useState('Business Working Capital');
  const [error, setError] = useState('');

  // Always bind applicant strictly to currentUser
  const applicantMember = currentUser ? (members.find(m => m.id === currentUser.id) || currentUser) : members[0];

  // Calculator preview
  const numericAmount = parseFloat(amount) || 0;
  const numericMonths = parseInt(termMonths) || 1;
  const interestRate = 10; // 10% flat or reducing
  const estimatedInterest = Math.round(numericAmount * (interestRate / 100) * (numericMonths / 12));
  const totalRepayment = numericAmount + estimatedInterest;
  const monthlyInstallment = Math.round(totalRepayment / numericMonths);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!currentUser) {
      setError('You must be logged in as a registered member to apply for a loan.');
      return;
    }

    const targetMember = members.find(m => m.id === currentUser.id) || currentUser;
    if (!targetMember) return;

    // Check loan amount range 50 bob to 100k
    if (numericAmount < 50 || numericAmount > 100000) {
      setError('Loan amount must be between KES 50 and KES 100,000.');
      return;
    }

    // Check membership duration >= 2 weeks (14 days)
    const joinTime = new Date(targetMember.joinDate).getTime();
    const nowTime = new Date().getTime();
    const diffDays = (nowTime - joinTime) / (1000 * 60 * 60 * 24);
    if (diffDays < 14) {
      setError(`You (${targetMember.name}) have been a member for ${Math.floor(diffDays)} days. Members must be registered for at least 2 weeks (14 days) to apply for a loan.`);
      return;
    }

    const newLoan: Loan = {
      id: `l-${Date.now()}`,
      memberId: targetMember.id,
      memberName: targetMember.name,
      amountRequested: numericAmount,
      amountApproved: numericAmount,
      interestRate,
      termMonths: numericMonths,
      purpose,
      status: 'Active',
      remainingBalance: totalRepayment,
      nextDueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      applicationDate: new Date().toISOString().split('T')[0],
      repayments: []
    };

    onApplyLoan(newLoan);
    setIsLoanModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8 flex flex-col items-center">
      <div className="max-w-7xl w-full mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Loans & Repayments</h1>
            <p className="text-xs text-slate-500 mt-1">Manage active loans, apply for emergency or development credit, and view repayment schedules</p>
          </div>

          <button
            onClick={() => setIsLoanModalOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-sm flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Apply for Loan</span>
          </button>
        </div>

        {/* Loans List Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {loans.map((loan) => (
            <div key={loan.id} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{loan.memberName}</h3>
                    <span className="text-xs text-emerald-600 font-medium">{loan.purpose}</span>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                    loan.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {loan.status}
                  </span>
                </div>

                <div className="space-y-3 my-4 bg-slate-50 p-4 rounded-2xl text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Principal Approved:</span>
                    <span className="font-bold text-slate-900">KES {loan.amountApproved.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Remaining Balance:</span>
                    <span className="font-bold text-emerald-600">KES {loan.remainingBalance.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Interest Rate:</span>
                    <span className="font-semibold text-slate-700">{loan.interestRate}% p.a.</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Next Due Date:</span>
                    <span className="font-bold text-rose-600">{loan.nextDueDate}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-xs">
                <span className="text-slate-400">Term: {loan.termMonths} Months</span>
                <span className="font-semibold text-slate-700">{loan.repayments.length} Payments Made</span>
              </div>
            </div>
          ))}
        </div>

        {/* Apply Loan Modal */}
        {isLoanModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4">
            <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95">
              {/* Header */}
              <div className="bg-gradient-to-br from-emerald-800 to-teal-900 text-white p-4 sm:p-5 relative">
                <button
                  onClick={() => setIsLoanModalOpen(false)}
                  className="absolute top-3.5 right-3.5 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-full transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold">Apply for Chama Loan</h3>
                    <p className="text-[11px] text-emerald-200">10% annual reducing interest rate</p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-3 max-h-[80vh] overflow-y-auto">
                {error && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-2.5 rounded-xl font-medium">
                    {error}
                  </div>
                )}

                {/* Applicant Info - Locked to Current User */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Applicant (Your Account)</label>
                  {applicantMember ? (
                    <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <img 
                          src={applicantMember.avatar} 
                          alt={applicantMember.name} 
                          className="w-8 h-8 rounded-full object-cover border border-emerald-500 shrink-0" 
                        />
                        <div className="truncate">
                          <p className="text-xs font-bold text-slate-900 truncate">{applicantMember.name}</p>
                          <p className="text-[10px] text-slate-500">{maskPhoneNumber(applicantMember.phone)}</p>
                        </div>
                      </div>
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded-full shrink-0">
                        {applicantMember.role}
                      </span>
                    </div>
                  ) : (
                    <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                      Please log in to apply for a loan.
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">Amount (KES 50 - 100k)</label>
                    <input
                      type="number"
                      required
                      min="50"
                      max="100000"
                      step="50"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">Repayment Term</label>
                    <select
                      value={termMonths}
                      onChange={(e) => setTermMonths(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    >
                      <option value="1">1 Month</option>
                      <option value="3">3 Months</option>
                      <option value="6">6 Months</option>
                      <option value="9">9 Months</option>
                      <option value="12">12 Months</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Loan Purpose</label>
                  <input
                    type="text"
                    required
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    placeholder="e.g. Business Stock, School Fees"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                  />
                </div>

                {/* Compact Calculator Breakdown */}
                <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between font-bold text-emerald-900 border-b border-emerald-200/60 pb-1.5">
                    <span className="flex items-center space-x-1 text-[11px]">
                      <Calculator className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Estimated Repayment</span>
                    </span>
                    <span className="text-emerald-700 font-extrabold text-xs">
                      KES {monthlyInstallment.toLocaleString()} / mo
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 pt-0.5">
                    <div>
                      <span>Interest (10%): </span>
                      <span className="font-semibold text-slate-900">KES {estimatedInterest.toLocaleString()}</span>
                    </div>
                    <div className="text-right">
                      <span>Total Repayable: </span>
                      <span className="font-semibold text-slate-900">KES {totalRepayment.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 flex items-center justify-between px-1">
                  <span>Policy: Min 2 weeks membership</span>
                  <span>Range: KES 50 - 100,000</span>
                </div>

                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl shadow-md shadow-emerald-600/20 text-xs sm:text-sm transition-all mt-1"
                >
                  Submit Loan Application
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
