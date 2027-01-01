import React, { useState, useEffect } from 'react';
import { 
  X, 
  DollarSign, 
  Smartphone, 
  Building2, 
  CreditCard, 
  CheckCircle2, 
  ArrowRight, 
  ShieldCheck, 
  Users, 
  Calculator,
  Loader2,
  Sparkles
} from 'lucide-react';
import { Member, Contribution, ChamaInfo } from '../types';
import { useModalBackHandler } from '../utils/backButtonManager';
import { maskPhoneNumber } from '../utils/privacy';
import { formatCycle, getRecentCycles } from '../utils/date';

interface ContributionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: Member | null;
  members: Member[];
  contributions: Contribution[];
  chamaInfo: ChamaInfo;
  onAddContribution: (contribution: Contribution) => void;
  onShowReceipt: (contribution: Contribution) => void;
}

export const ContributionModal: React.FC<ContributionModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  members,
  contributions,
  chamaInfo,
  onAddContribution,
  onShowReceipt
}) => {
  useModalBackHandler(isOpen, onClose, 'contribution-modal');

  // Form State
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [amount, setAmount] = useState<string>('5000');
  const [month, setMonth] = useState<string>(formatCycle());
  const [method, setMethod] = useState<'M-Pesa' | 'Bank Transfer' | 'Cash'>('M-Pesa');
  const [phone, setPhone] = useState<string>('');
  const [reference, setReference] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [recordForOther, setRecordForOther] = useState<boolean>(false);
  const [paymentError, setPaymentError] = useState<string>('');

  // Initialize defaults on modal open or user change
  useEffect(() => {
    if (isOpen) {
      const defaultId = currentUser ? currentUser.id : (members[0]?.id || '');
      setSelectedMemberId(defaultId);
      const member = members.find(m => m.id === defaultId);
      setPhone(member?.phone || '+254 700 000 000');
      setReference('');
      setAmount(String(chamaInfo.monthlyContributionAmount || 5000));
      setMonth(formatCycle());
      setIsProcessing(false);
      setRecordForOther(false);
    }
  }, [isOpen, currentUser, members, chamaInfo]);

  if (!isOpen) return null;

  const currentSelectedMember = members.find(m => m.id === selectedMemberId) || currentUser || members[0];
  const parsedAmount = parseFloat(amount) || 0;

  // Real-time group calculation
  const totalGroupBefore = members.reduce((sum, m) => sum + (m.totalContributed || 0), 0);
  const totalGroupAfter = totalGroupBefore + parsedAmount;

  // Real-time monthly participation detection
  const monthContribs = contributions.filter(c => c.month === month);
  const uniqueContributors = new Set(monthContribs.map(c => c.memberId));
  const alreadyContributedThisMonth = uniqueContributors.has(selectedMemberId);
  const futureContributorsCount = alreadyContributedThisMonth 
    ? uniqueContributors.size 
    : uniqueContributors.size + 1;

  const quickAmounts = [
    { label: 'Standard Dues', value: '5000' },
    { label: 'Minimum', value: '3000' },
    { label: 'Double (2 Mo)', value: '10000' },
    { label: 'Savings Boost', value: '15000' },
  ];

  const monthsList = getRecentCycles(12);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentSelectedMember || parsedAmount <= 0) return;

    setIsProcessing(true);
    setPaymentError('');

    let paidReference = reference.trim() || `MPX${Math.floor(1000000 + Math.random() * 9000000)}`;

    if (method !== 'M-Pesa' && !reference.trim()) {
      setPaymentError(method === 'Bank Transfer'
        ? 'Enter the actual bank transfer or slip reference.'
        : 'Enter the actual cash deposit receipt number.');
      setIsProcessing(false);
      return;
    }

    if (method === 'M-Pesa') {
      try {
        const response = await fetch('/api/mpesa/stkpush', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone, amount: parsedAmount, accountReference: 'CHAMA-YANGU' })
        });
        const payment = await response.json();
        if (!response.ok || !payment.success) {
          throw new Error(payment.error || 'Unable to start M-Pesa payment.');
        }

        for (let attempt = 0; attempt < 60; attempt += 1) {
          await new Promise(resolve => setTimeout(resolve, 3000));
          const statusResponse = await fetch(`/api/mpesa/status/${payment.checkoutRequestId}`);
          const status = await statusResponse.json();

          if (status.status === 'Success') {
            paidReference = status.receipt || paidReference;
            break;
          }
          if (status.status === 'Failed') {
            throw new Error(status.resultDesc || 'M-Pesa payment was cancelled or failed.');
          }
          if (attempt === 59) {
            throw new Error('Payment confirmation timed out. Check your M-Pesa messages and try again.');
          }
        }
      } catch (error: any) {
        setPaymentError(error.message || 'M-Pesa payment could not be completed.');
        setIsProcessing(false);
        return;
      }
    }

    const newContrib: Contribution = {
      id: `c-${Date.now()}`,
      memberId: currentSelectedMember.id,
      memberName: currentSelectedMember.name,
      amount: parsedAmount,
      month,
      date: new Date().toISOString().split('T')[0],
      method,
      status: method === 'M-Pesa' ? 'Verified' : 'Pending',
      reference: paidReference
    };

    onAddContribution(newContrib);
    setIsProcessing(false);
    onClose();
    onShowReceipt(newContrib);
  };

  const isAdmin = currentUser && currentUser.role !== 'Member';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-2 sm:p-4 animate-in fade-in">
      <div 
        className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-100 max-w-lg w-full max-h-[calc(100vh-1rem)] sm:max-h-[calc(100vh-2rem)] flex flex-col overflow-hidden animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 text-white p-3 sm:p-4 shrink-0 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">Contribute</h2>
              <p className="text-xs text-emerald-200 mt-0.5">
                Deposit monthly savings & generate official contribution receipt
              </p>
            </div>
          </div>

          {/* Dynamic Group Calculation Header Banner */}
          <div className="mt-4 pt-3 border-t border-white/15 grid grid-cols-2 gap-2 text-xs">
            <div className="bg-white/10 rounded-xl p-2.5">
              <span className="text-emerald-300 block text-[10px] font-semibold uppercase">Calculated Group Pool</span>
              <span className="font-extrabold text-sm text-white">
                KES {totalGroupBefore.toLocaleString()}
              </span>
            </div>
            <div className="bg-white/10 rounded-xl p-2.5">
              <span className="text-emerald-300 block text-[10px] font-semibold uppercase">Active Month Target</span>
              <span className="font-extrabold text-sm text-white">
                KES {(chamaInfo.monthlyContributionAmount || 5000).toLocaleString()} / Member
              </span>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-3 sm:p-4 space-y-3 overflow-y-auto overscroll-contain">
          
          {/* Member Selection / Identification */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                Contributing Member
              </label>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setRecordForOther(!recordForOther)}
                  className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold underline"
                >
                  {recordForOther ? 'Contribute for myself' : 'Record for another member'}
                </button>
              )}
            </div>

            {isAdmin && recordForOther ? (
              <select
                value={selectedMemberId}
                onChange={(e) => {
                  setSelectedMemberId(e.target.value);
                  const mem = members.find(m => m.id === e.target.value);
                  if (mem) setPhone(mem.phone);
                }}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                {members.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.role}) — Saved: KES {m.totalContributed.toLocaleString()}
                  </option>
                ))}
              </select>
            ) : (
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-200">
                <div className="flex items-center space-x-3">
                  <img
                    src={currentSelectedMember?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                    alt={currentSelectedMember?.name}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-600/30"
                  />
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{currentSelectedMember?.name}</h4>
                    <p className="text-xs text-slate-500">{maskPhoneNumber(currentSelectedMember?.phone)} • {currentSelectedMember?.role}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block font-medium">Lifetime Savings</span>
                  <span className="text-xs font-extrabold text-emerald-700">
                    KES {(currentSelectedMember?.totalContributed || 0).toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Amount Selection & Presets */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
              Contribution Amount (KES)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-emerald-600 font-bold text-sm">
                KES
              </div>
              <input
                type="number"
                min="100"
                step="100"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-14 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-lg font-black text-emerald-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="5000"
              />
            </div>

            {/* Quick Amount Chips */}
            <div className="flex flex-wrap gap-2 mt-2">
              {quickAmounts.map(chip => (
                <button
                  type="button"
                  key={chip.value}
                  onClick={() => setAmount(chip.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border ${
                    amount === chip.value
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border-slate-200'
                  }`}
                >
                  {chip.label} (KES {parseInt(chip.value).toLocaleString()})
                </button>
              ))}
            </div>
          </div>

          {/* Month & Method Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
                Contribution Cycle (Month)
              </label>
              <select
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                {getRecentCycles().map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
                Payment Channel
              </label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="M-Pesa">M-Pesa (STK Push)</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cash">Cash Deposit</option>
              </select>
            </div>
          </div>

          {/* Dynamic Method Details */}
          {method === 'M-Pesa' ? (
            <div className="p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-100 space-y-2">
              <div className="flex items-center space-x-2 text-emerald-800 font-bold text-xs">
                <Smartphone className="w-4 h-4 text-emerald-600" />
                <span>M-Pesa STK Push Confirmation</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">M-Pesa Phone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium"
                    placeholder="+254 7XX XXX XXX"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Receipt Reference</label>
                  <input
                    type="text"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                  />
                </div>
              </div>
              <p className="text-[11px] text-emerald-700">
                A prompt will appear on phone <strong>{maskPhoneNumber(phone)}</strong> to enter M-Pesa PIN.
              </p>
            </div>
          ) : method === 'Bank Transfer' ? (
            <div className="p-3.5 bg-blue-50/70 rounded-2xl border border-blue-100 space-y-1 text-xs text-blue-900">
              <div className="flex items-center space-x-1.5 font-bold">
                <Building2 className="w-4 h-4 text-blue-600" />
                <span>Equity Bank Chama Account</span>
              </div>
              <p className="text-slate-600">Account name: <strong>Chama Yangu</strong></p>
              <p className="text-slate-600">Account number: <strong>0110882910291</strong> • Branch: Nairobi Supreme</p>
              <p className="text-slate-600">Use your name or member number as the bank transfer narration.</p>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mt-1.5 mb-1">Bank Transfer / Slip Reference *</label>
                <input
                  type="text"
                  required
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                  placeholder="Enter actual bank reference"
                />
              </div>
            </div>
          ) : (
            <div className="p-3.5 bg-amber-50/70 rounded-2xl border border-amber-100 space-y-1 text-xs text-amber-900">
              <div className="flex items-center space-x-1.5 font-bold">
                <Building2 className="w-4 h-4 text-amber-600" />
                <span>Cash Deposit Submission</span>
              </div>
              <p className="text-slate-600">Deposit the contribution to the authorized treasurer and keep the signed receipt.</p>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mt-1.5 mb-1">Cash Receipt / Slip Number *</label>
                <input
                  type="text"
                  required
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono"
                  placeholder="Enter receipt number"
                />
              </div>
            </div>
          )}

          {/* Group Calculation Detection Card */}
          <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-2 text-xs">
            <div className="flex items-center justify-between text-emerald-400 font-bold uppercase tracking-wider text-[11px]">
              <div className="flex items-center space-x-1.5">
                <Calculator className="w-3.5 h-3.5" />
                <span>Group Money Detection & Calculation</span>
              </div>
              <span className="text-[10px] bg-emerald-500/20 px-2 py-0.5 rounded-full text-emerald-300">
                Real-time
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <span className="text-slate-400 block text-[11px]">Calculated New Group Pool:</span>
                <span className="font-extrabold text-sm text-emerald-300">
                  KES {totalGroupAfter.toLocaleString()}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  (+ KES {parsedAmount.toLocaleString()} added)
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Cycle Participation:</span>
                <span className="font-extrabold text-sm text-white">
                  {futureContributorsCount} / {members.length} Members
                </span>
                <span className="text-[10px] text-emerald-300 block mt-0.5">
                  {Math.round((futureContributorsCount / members.length) * 100)}% group completed
                </span>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isProcessing || parsedAmount <= 0}
            className="w-full bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] disabled:bg-slate-300 text-white font-bold py-3.5 px-6 rounded-2xl shadow-lg shadow-emerald-700/20 text-sm transition-all flex items-center justify-center space-x-2"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Inathibitisha Malipo & Inatengeneza Risiti...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                <span>Contribute KES {parsedAmount.toLocaleString()}</span>
              </>
            )}
          </button>

          {/* Payment Error Message */}
          {paymentError && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {paymentError}
            </div>
          )}
        </form>

      </div>
    </div>
  );
};
