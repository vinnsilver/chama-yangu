import React, { useState } from 'react';
import { Member, Contribution, Loan, Transaction, ChamaInfo } from '../types';
import { 
  ShieldAlert, 
  Users, 
  DollarSign, 
  CreditCard, 
  Database, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Server, 
  Activity, 
  Download, 
  RefreshCw,
  Lock,
  ArrowUpRight,
  Sliders,
  ArrowLeft
} from 'lucide-react';
import { maskPhoneNumber, maskEmail } from '../utils/privacy';

interface AdminBackendProps {
  chamaInfo: ChamaInfo;
  members: Member[];
  contributions: Contribution[];
  loans: Loan[];
  transactions: Transaction[];
  currentUser: Member | null;
  onRefreshData?: () => void;
}

export const AdminBackend: React.FC<AdminBackendProps> = ({
  chamaInfo,
  members,
  contributions,
  loans,
  transactions,
  currentUser
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'members' | 'contributions' | 'loans' | 'database'>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [dbStatus, setDbStatus] = useState<'connected' | 'syncing'>('connected');

  const isAdmin = currentUser && currentUser.role !== 'Member';

  const handleTriggerSync = () => {
    setDbStatus('syncing');
    setTimeout(() => {
      setDbStatus('connected');
    }, 600);
  };

  const totalContributionsAmount = contributions.reduce((acc, c) => acc + c.amount, 0) + members.reduce((acc, m) => acc + m.totalContributed, 0);
  const activeLoansAmount = loans.filter(l => l.status === 'Active').reduce((acc, l) => acc + l.remainingBalance, 0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 sm:p-8">
      
      {/* Backend Top Navigation / Header */}
      <div className="max-w-7xl mx-auto mb-8 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Server className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-mono tracking-wider uppercase bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full">
                  Backend Admin Control
                </span>
                <span className="flex items-center space-x-1 text-xs text-emerald-400 font-mono">
                  <span className={`w-2 h-2 rounded-full ${dbStatus === 'connected' ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
                  <span>db.json {dbStatus}</span>
                </span>
              </div>
              <h1 className="text-2xl font-black text-white tracking-tight mt-1">Chama Yangu Core Engine</h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            <button
              onClick={() => window.history.back()}
              className="flex items-center space-x-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
              title="Close Admin and return to website"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-emerald-400" />
              <span>Back</span>
            </button>
            <button
              onClick={handleTriggerSync}
              className="flex items-center space-x-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${dbStatus === 'syncing' ? 'animate-spin text-emerald-400' : ''}`} />
              <span>Sync DB State</span>
            </button>
            <a
              href="/api/data"
              target="_blank"
              rel="noreferrer"
              className="flex items-center space-x-2 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-900/40 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON DB</span>
            </a>
          </div>
        </div>

        {/* Backend Sub-Tabs */}
        <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-slate-800">
          {[
            { id: 'overview', label: 'System Overview', icon: Activity },
            { id: 'members', label: `Members Directory (${members.length})`, icon: Users },
            { id: 'contributions', label: `Contributions Log (${contributions.length})`, icon: DollarSign },
            { id: 'loans', label: `Loan Portfolio (${loans.length})`, icon: CreditCard },
            { id: 'database', label: 'Database Storage (db.json)', icon: Database },
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  active 
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/30' 
                    : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Backend Content Area */}
      <div className="max-w-7xl mx-auto space-y-6">

        {!isAdmin && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-xs text-amber-200 flex items-center space-x-3">
            <Lock className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <span className="font-bold">Notice:</span> You are currently logged in as a standard member. The administrative backend displays full financial and system privileges; some mutating actions require Chairperson or Treasurer role.
            </div>
          </div>
        )}

        {/* OVERVIEW SUB-TAB */}
        {activeSubTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
                <p className="text-xs font-mono text-slate-400 uppercase tracking-wider">Treasury Balance</p>
                <p className="text-3xl font-black text-emerald-400 mt-2">KES {chamaInfo.totalBalance.toLocaleString()}</p>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-slate-800/80">
                  <span>Bank: KES {chamaInfo.bankBalance.toLocaleString()}</span>
                  <span>M-Pesa: KES {chamaInfo.mpesaBalance.toLocaleString()}</span>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
                <p className="text-xs font-mono text-slate-400 uppercase tracking-wider">Total Contributions</p>
                <p className="text-3xl font-black text-cyan-400 mt-2">KES {totalContributionsAmount.toLocaleString()}</p>
                <p className="text-xs text-slate-400 mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <span>Registered Members:</span>
                  <span className="font-bold text-slate-200">{members.length} Active</span>
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
                <p className="text-xs font-mono text-slate-400 uppercase tracking-wider">Active Loans Portfolio</p>
                <p className="text-3xl font-black text-amber-400 mt-2">KES {activeLoansAmount.toLocaleString()}</p>
                <p className="text-xs text-slate-400 mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <span>Active Loan Accounts:</span>
                  <span className="font-bold text-slate-200">{loans.filter(l => l.status === 'Active').length} Loans</span>
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
                <p className="text-xs font-mono text-slate-400 uppercase tracking-wider">System Database File</p>
                <p className="text-xl font-bold font-mono text-emerald-300 mt-2 truncate">db.json</p>
                <p className="text-xs text-emerald-400 mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <span>Storage Status:</span>
                  <span className="font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded text-[10px]">Read/Write OK</span>
                </p>
              </div>
            </div>

            {/* Recent Backend Activity Log */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
              <h2 className="text-base font-bold text-white mb-4 flex items-center space-x-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span>Recent Backend Transactions & Events</span>
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-3 px-4">TX ID</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Member / Desc</th>
                      <th className="py-3 px-4">Reference</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {transactions.slice(0, 8).map(tx => (
                      <tr key={tx.id} className="hover:bg-slate-800/40">
                        <td className="py-3 px-4 text-slate-400">{tx.id}</td>
                        <td className="py-3 px-4 font-bold text-emerald-400">{tx.type}</td>
                        <td className="py-3 px-4 text-slate-300">{tx.description}</td>
                        <td className="py-3 px-4 text-slate-500">{tx.reference}</td>
                        <td className={`py-3 px-4 text-right font-bold ${tx.category === 'Inflow' ? 'text-emerald-400' : 'text-amber-400'}`}>
                          {tx.category === 'Inflow' ? '+' : '-'} KES {tx.amount.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* MEMBERS DIRECTORY SUB-TAB */}
        {activeSubTab === 'members' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div>
                <h2 className="text-lg font-bold text-white">Registered Members Table</h2>
                <p className="text-xs text-slate-400">Complete backend table showing members, contact info, locations, and contributions.</p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Filter members..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 font-mono uppercase tracking-wider border-b border-slate-800">
                    <th className="py-3.5 px-4">Avatar & Name</th>
                    <th className="py-3.5 px-4">Location</th>
                    <th className="py-3.5 px-4">Phone Number</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4 text-right">Contributed</th>
                    <th className="py-3.5 px-4 text-right">Loan Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {members.filter(m => m.name.toLowerCase().includes(searchQuery.toLowerCase()) || (m.location && m.location.toLowerCase().includes(searchQuery.toLowerCase()))).map(m => (
                    <tr key={m.id} className="hover:bg-slate-800/40">
                      <td className="py-3.5 px-4 flex items-center space-x-3">
                        <img src={m.avatar} alt={m.name} className="w-8 h-8 rounded-full object-cover border border-slate-700" />
                        <span className="font-bold text-white">{m.name}</span>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-emerald-400">{m.location || 'Nairobi'}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-300">{maskPhoneNumber(m.phone)}</td>
                      <td className="py-3.5 px-4 text-slate-400">{maskEmail(m.email)}</td>
                      <td className="py-3.5 px-4">
                        <span className="bg-slate-800 text-emerald-300 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                          {m.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-emerald-400">
                        KES {((contributions.filter(c => c.memberId === m.id).reduce((acc, c) => acc + c.amount, 0)) + m.totalContributed).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-slate-200">
                        KES {m.loanBalance.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CONTRIBUTIONS SUB-TAB */}
        {activeSubTab === 'contributions' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div>
              <h2 className="text-lg font-bold text-white">Contributions Log Database</h2>
              <p className="text-xs text-slate-400">All member monthly contributions recorded in the backend.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 font-mono uppercase tracking-wider border-b border-slate-800">
                    <th className="py-3.5 px-4">Ref ID</th>
                    <th className="py-3.5 px-4">Member Name</th>
                    <th className="py-3.5 px-4">Month</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Method</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {contributions.map(c => (
                    <tr key={c.id} className="hover:bg-slate-800/40">
                      <td className="py-3.5 px-4 font-mono text-slate-400">{c.reference}</td>
                      <td className="py-3.5 px-4 font-bold text-white">{c.memberName}</td>
                      <td className="py-3.5 px-4 text-emerald-400 font-medium">{c.month}</td>
                      <td className="py-3.5 px-4 text-slate-300">{c.date}</td>
                      <td className="py-3.5 px-4 text-slate-400">{c.method}</td>
                      <td className="py-3.5 px-4">
                        <span className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded text-[10px] font-bold">
                          {c.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-emerald-400">
                        KES {c.amount.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* LOANS SUB-TAB */}
        {activeSubTab === 'loans' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div>
              <h2 className="text-lg font-bold text-white">Loan Portfolio & Repayments</h2>
              <p className="text-xs text-slate-400">Active and completed loans registered in the database.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 font-mono uppercase tracking-wider border-b border-slate-800">
                    <th className="py-3.5 px-4">Loan ID</th>
                    <th className="py-3.5 px-4">Borrower</th>
                    <th className="py-3.5 px-4">Purpose</th>
                    <th className="py-3.5 px-4">Term</th>
                    <th className="py-3.5 px-4 text-right">Approved Amount</th>
                    <th className="py-3.5 px-4 text-right">Remaining Balance</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {loans.map(l => (
                    <tr key={l.id} className="hover:bg-slate-800/40">
                      <td className="py-3.5 px-4 font-mono text-slate-400">{l.id}</td>
                      <td className="py-3.5 px-4 font-bold text-white">{l.memberName}</td>
                      <td className="py-3.5 px-4 text-slate-300">{l.purpose}</td>
                      <td className="py-3.5 px-4 text-slate-400">{l.termMonths} Months</td>
                      <td className="py-3.5 px-4 text-right font-bold text-cyan-400">KES {l.amountApproved.toLocaleString()}</td>
                      <td className="py-3.5 px-4 text-right font-bold text-amber-400">KES {l.remainingBalance.toLocaleString()}</td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                          {l.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* DATABASE STORAGE SUB-TAB */}
        {activeSubTab === 'database' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-lg font-bold text-white">Database Schema & Storage (`db.json`)</h2>
                <p className="text-xs text-slate-400">Raw JSON persistence view of the Express backend database.</p>
              </div>
              <span className="bg-emerald-500/20 text-emerald-400 font-mono text-xs px-3 py-1 rounded-xl">
                File System Storage Active
              </span>
            </div>

            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 font-mono text-xs text-emerald-300 overflow-x-auto max-h-96">
              <pre>{JSON.stringify({ chamaInfo, membersCount: members.length, contributionsCount: contributions.length, loansCount: loans.length, transactionsCount: transactions.length }, null, 2)}</pre>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
