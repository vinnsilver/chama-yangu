import React, { useRef } from 'react';
import { 
  X, 
  Printer, 
  CheckCircle2, 
  Building2, 
  Smartphone, 
  Users, 
  Wallet, 
  Calendar, 
  ArrowRight,
  ShieldCheck,
  Download,
  Share2
} from 'lucide-react';
import { Contribution, Member, ChamaInfo } from '../types';
import { useModalBackHandler } from '../utils/backButtonManager';
import { maskPhoneNumber } from '../utils/privacy';

interface ContributionReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  contribution: Contribution | null;
  members: Member[];
  contributions: Contribution[];
  chamaInfo: ChamaInfo;
}

export const ContributionReceiptModal: React.FC<ContributionReceiptModalProps> = ({
  isOpen,
  onClose,
  contribution,
  members,
  contributions,
  chamaInfo
}) => {
  useModalBackHandler(isOpen, onClose, 'contribution-receipt-modal');
  const receiptRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !contribution) return null;

  const contributor = members.find(m => m.id === contribution.memberId);

  // 1. Calculate how many members have contributed for this month
  const monthContributions = contributions.filter(c => c.month === contribution.month);
  const uniqueMemberIdsForMonth = new Set(monthContributions.map(c => c.memberId));
  // Ensure the current contributor is included if just added
  uniqueMemberIdsForMonth.add(contribution.memberId);
  const totalContributedMembersCount = uniqueMemberIdsForMonth.size;
  const totalChamaMembersCount = members.length;
  const participationPercentage = Math.round((totalContributedMembersCount / (totalChamaMembersCount || 1)) * 100);

  // List of members who contributed for this month
  const contributingMembers = members.filter(m => uniqueMemberIdsForMonth.has(m.id));

  // 2. Detect money contributed by calculating the amount of all members
  // Summing all members' totalContributed amounts dynamically
  const totalGroupContributions = members.reduce((sum, m) => sum + (m.totalContributed || 0), 0);

  // Contributor's share of total group contributions
  const contributorTotal = contributor?.totalContributed || contribution.amount;
  const contributorSharePercentage = totalGroupContributions > 0 
    ? ((contributorTotal / totalGroupContributions) * 100).toFixed(1)
    : '0';

  // Receipt Number format
  const receiptNumber = `RISITI-${contribution.date.replace(/-/g, '')}-${contribution.reference.slice(-5).toUpperCase()}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto print:p-0 print:bg-white animate-in fade-in">
      <div 
        ref={receiptRef}
        className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-xl w-full overflow-hidden my-6 print:m-0 print:border-none print:shadow-none animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Receipt Header Banner */}
        <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 text-white p-6 relative print:bg-emerald-900">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors print:hidden"
            title="Close Receipt"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-emerald-300">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">Chama Yangu • Risiti ya Mchango</h2>
              <p className="text-xs text-emerald-200">Chama Yangu • Official Contribution Receipt</p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/15 flex flex-wrap justify-between items-center text-xs text-emerald-100 gap-2">
            <div>
              <span className="text-emerald-300 font-semibold">Receipt No: </span>
              <span className="font-mono font-bold text-white">{receiptNumber}</span>
            </div>
            <div>
              <span className="text-emerald-300 font-semibold">Date & Time: </span>
              <span>{contribution.date}</span>
            </div>
          </div>
        </div>

        {/* Verification Badge */}
        <div className={`${contribution.status === 'Verified' ? 'bg-emerald-50 border-emerald-100' : 'bg-amber-50 border-amber-100'} px-6 py-2.5 border-b flex items-center justify-between`}>
          <div className={`flex items-center space-x-2 ${contribution.status === 'Verified' ? 'text-emerald-800' : 'text-amber-800'} font-semibold text-xs`}>
            <CheckCircle2 className={`w-4 h-4 ${contribution.status === 'Verified' ? 'text-emerald-600' : 'text-amber-600'}`} />
            <span>{contribution.status === 'Verified' ? 'MALIPO YAMETHIBITISHWA (PAYMENT VERIFIED & RECORDED)' : 'MALIPO YAMESUBIRI UKAGUZI (PENDING VERIFICATION)'}</span>
          </div>
          <span className={`${contribution.status === 'Verified' ? 'bg-emerald-600' : 'bg-amber-600'} text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider`}>
            {contribution.status}
          </span>
        </div>

        {/* Receipt Body */}
        <div className="p-6 space-y-6 text-slate-800">
          
          {/* Main Amount Contributed Card */}
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Kiasi Kilicholipwa (Amount Contributed)</span>
            <p className="text-3xl sm:text-4xl font-black text-emerald-700 mt-1">
              KES {contribution.amount.toLocaleString()}.00
            </p>
            <div className="inline-flex items-center space-x-1 text-xs font-semibold text-slate-600 mt-1 bg-white px-3 py-1 rounded-full border border-slate-200">
              <span>Contribution for Month:</span>
              <span className="text-emerald-700 font-bold">{contribution.month}</span>
            </div>
          </div>

          {/* Member & Transaction Details Grid */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <span className="text-slate-400 font-medium">Member Name:</span>
              <p className="font-bold text-slate-900 text-sm">{contribution.memberName}</p>
              {contributor && (
                <p className="text-slate-500">{maskPhoneNumber(contributor.phone)} • {contributor.role}</p>
              )}
            </div>

            <div className="space-y-1">
              <span className="text-slate-400 font-medium">Payment Method:</span>
              <div className="flex items-center space-x-1 font-semibold text-slate-800">
                {contribution.method === 'M-Pesa' ? (
                  <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Building2 className="w-3.5 h-3.5 text-blue-600" />
                )}
                <span>{contribution.method}</span>
              </div>
              <p className="text-slate-500 font-mono text-[11px]">Ref: {contribution.reference}</p>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section: How Many Have Contributed */}
          <div className="bg-emerald-50/60 rounded-2xl p-4 border border-emerald-100 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users className="w-4 h-4 text-emerald-700" />
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                  Idadi ya Waliochanga (Contributors Status)
                </span>
              </div>
              <span className="text-xs font-extrabold text-emerald-700">
                {totalContributedMembersCount} / {totalChamaMembersCount} Wajumbe ({participationPercentage}%)
              </span>
            </div>

            {/* Participation Progress Bar */}
            <div className="w-full bg-emerald-200/60 h-2.5 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(participationPercentage, 100)}%` }}
              />
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              <strong>{totalContributedMembersCount} of {totalChamaMembersCount} active members</strong> have successfully contributed for <strong>{contribution.month}</strong> cycle.
            </p>

            {/* Contributor Member Avatars */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {contributingMembers.map((m) => (
                <div 
                  key={m.id} 
                  className={`flex items-center space-x-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold border ${
                    m.id === contribution.memberId 
                      ? 'bg-emerald-600 text-white border-emerald-600' 
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                  title={`${m.name} contributed`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                  <span>{m.name.split(' ')[0]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Group Detected Money by Calculation */}
          <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Wallet className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Hesabu ya Michango ya Kundi (Calculated Group Pool)
                </span>
              </div>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-mono">
                Live Dynamic Calculation
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-1">
              <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                <span className="text-[11px] text-slate-400 block font-medium">Jumla ya Michango ya Wote:</span>
                <p className="text-base sm:text-lg font-extrabold text-emerald-400 mt-0.5">
                  KES {totalGroupContributions.toLocaleString()}
                </p>
                <span className="text-[10px] text-slate-400 mt-0.5 block">Sum of all members' savings</span>
              </div>

              <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                <span className="text-[11px] text-slate-400 block font-medium">Mchango wa Mjumbe Huyu:</span>
                <p className="text-base sm:text-lg font-extrabold text-white mt-0.5">
                  KES {contributorTotal.toLocaleString()}
                </p>
                <span className="text-[10px] text-emerald-300 mt-0.5 block">
                  {contributorSharePercentage}% share of group pool
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-xs">
              <span className="text-slate-400">Current Treasury Balance:</span>
              <span className="font-extrabold text-teal-300">
                KES {chamaInfo.totalBalance.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Official Seal / Signature Note */}
          <div className="pt-2 text-center text-[11px] text-slate-400 border-t border-dashed border-slate-200">
            <p className="font-medium text-slate-600">Generated automatically by Chama Yangu Accounting Engine</p>
            <p>Authorized Treasurer & Secretary • Chama Yangu Kenya</p>
          </div>

        </div>

        {/* Modal Actions Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <button
            onClick={handlePrint}
            className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-900 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-xs transition-colors"
          >
            <Printer className="w-4 h-4 text-emerald-400" />
            <span>Chapisha Risiti (Print Receipt)</span>
          </button>

          <button
            onClick={onClose}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs shadow-md transition-colors"
          >
            Imekamilika (Done)
          </button>
        </div>

      </div>
    </div>
  );
};
