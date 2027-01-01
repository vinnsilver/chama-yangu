import React from 'react';
import { 
  Building2, 
  ShieldCheck, 
  TrendingUp, 
  Users, 
  ArrowRight, 
  CheckCircle2, 
  Calendar, 
  Lock, 
  Smartphone,
  Award,
  DollarSign
} from 'lucide-react';
import { ChamaInfo, Member } from '../types';
import { getNextMeetingDate, formatDisplayDate } from '../utils/date';

interface HomeProps {
  chamaInfo: ChamaInfo;
  members: Member[];
  onNavigate: (tab: string) => void;
  onOpenLogin: () => void;
  onOpenContribute?: () => void;
}

export const Home: React.FC<HomeProps> = ({
  chamaInfo,
  members,
  onNavigate,
  onOpenLogin,
  onOpenContribute
}) => {
  return (
    <div className="min-h-screen bg-slate-50">
      
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <div className="relative max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center space-x-2 bg-emerald-500/20 border border-emerald-500/30 px-3.5 py-1.5 rounded-full text-emerald-300 text-xs font-semibold backdrop-blur-md">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Trusted Investment & Savings Group</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">{chamaInfo.name}</span>
            </h1>
            
            <p className="text-lg text-slate-300 max-w-xl leading-relaxed">
              "{chamaInfo.motto}." Established in {chamaInfo.established}, our community empowers members through disciplined monthly savings, accessible low-interest loans, and high-yield joint investments.
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <button
                onClick={onOpenLogin}
                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-6 py-3.5 rounded-2xl shadow-lg shadow-emerald-500/20 transition-all flex items-center space-x-2 active:scale-98"
              >
                <span>Member Portal Login</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              {onOpenContribute && (
                <button
                  onClick={onOpenContribute}
                  className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-6 py-3.5 rounded-2xl shadow-lg shadow-teal-700/20 transition-all flex items-center space-x-2 active:scale-98"
                >
                  <DollarSign className="w-4 h-4 text-teal-200" />
                  <span>Contribute</span>
                </button>
              )}
              <button
                onClick={() => onNavigate('reports')}
                className="bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold px-6 py-3.5 rounded-2xl backdrop-blur-md transition-all"
              >
                View Financial Summary
              </button>
            </div>

            <div className="pt-6 grid grid-cols-3 gap-6 border-t border-white/10">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-emerald-400">KES {(chamaInfo.totalBalance).toLocaleString()}</p>
                <p className="text-xs text-slate-400 mt-0.5">Total Chama Fund</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-teal-300">{chamaInfo.totalMembers}</p>
                <p className="text-xs text-slate-400 mt-0.5">Active Members</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-emerald-300">KES 2.45M</p>
                <p className="text-xs text-slate-400 mt-0.5">Joint Investments</p>
              </div>
            </div>
          </div>

          {/* Hero Card / Quick Status */}
          <div className="lg:col-span-5">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl relative">
              <div className="absolute -top-3 -right-3 bg-emerald-500 text-slate-950 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow">
                Active Cycle
              </div>
              
              <h3 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
                <Building2 className="w-5 h-5 text-emerald-400" />
                <span>Chama Overview & Guidelines</span>
              </h3>

              <ul className="space-y-4 text-sm text-slate-200">
                <li className="flex items-start space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-white">Monthly Contribution:</span> KES {chamaInfo.monthlyContributionAmount.toLocaleString()} due by the 5th of every month.
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-white">Low-Interest Loans:</span> Members can borrow up to 3x their savings at 10% reducing balance.
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-white">Next Meeting:</span> {formatDisplayDate(getNextMeetingDate())}, 2:00 PM (Online / Nairobi)
                  </div>
                </li>
              </ul>

              <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Smartphone className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs text-slate-300">M-Pesa Till: <strong>7437129</strong></span>
                </div>
                <button
                  onClick={() => {
                    if (onOpenContribute) {
                      onOpenContribute();
                    } else {
                      onNavigate('contributions');
                    }
                  }}
                  className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center space-x-1"
                >
                  <span>Pay Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-2">Our Pillars</h2>
          <h3 className="text-3xl font-extrabold text-slate-900">Empowering Members for Financial Freedom</h3>
          <p className="text-sm text-slate-600 mt-2">Everything you need to manage your group savings, loans, and transparent bookkeeping in one place.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div 
            onClick={() => onNavigate('contributions')}
            className="bg-white p-8 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:border-emerald-200 transition-all cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold mb-6 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 mb-2">Automated Contributions</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Track monthly deposits instantly via M-Pesa or bank transfer. Real-time receipts and running balances for every member.
            </p>
          </div>

          <div 
            onClick={() => onNavigate('loans')}
            className="bg-white p-8 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:border-emerald-200 transition-all cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold mb-6 group-hover:scale-110 transition-transform">
              <Lock className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 mb-2">Easy Loan Tracking</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Apply for development or emergency loans online. Transparent repayment schedules, interest calculations, and automated reminders.
            </p>
          </div>

          <div 
            onClick={() => onNavigate('reports')}
            className="bg-white p-8 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:border-emerald-200 transition-all cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold mb-6 group-hover:scale-110 transition-transform">
              <Award className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 mb-2">Transparent Reports</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Instant monthly and yearly financial statements. Full visibility into cash coming in, dividends, and group investments.
            </p>
          </div>
        </div>
      </div>

      {/* Leadership Section */}
      <div className="bg-emerald-900/5 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-1">Chama Leadership</h2>
              <h3 className="text-2xl font-bold text-slate-900">Meet Our Executive Committee</h3>
            </div>
            <button
              onClick={() => onNavigate('members')}
              className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 flex items-center space-x-1"
            >
              <span>View All Members ({members.length})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {members.slice(0, 4).map((member) => (
              <div key={member.id} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-md">
                <div className="flex items-center space-x-4 mb-4">
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-14 h-14 rounded-full object-cover ring-4 ring-emerald-50"
                  />
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{member.name}</h4>
                    <span className="inline-block mt-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                      {member.role}
                    </span>
                  </div>
                </div>
                <div className="text-xs text-slate-500 space-y-1">
                  <p>Joined: {member.joinDate}</p>
                  <p>Total Savings: <strong className="text-slate-900">KES {member.totalContributed.toLocaleString()}</strong></p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
};
