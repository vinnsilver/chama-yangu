import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Phone, 
  Mail, 
  Calendar, 
  ShieldCheck, 
  Wallet, 
  CreditCard,
  Plus,
  X
} from 'lucide-react';
import { Member, Contribution, Loan } from '../types';
import { useModalBackHandler } from '../utils/backButtonManager';
import { maskPhoneNumber, maskEmail } from '../utils/privacy';

interface MembersProps {
  members: Member[];
  contributions: Contribution[];
  loans: Loan[];
  onAddMember: (newMember: Member) => void;
  isAdmin: boolean;
}

export const Members: React.FC<MembersProps> = ({
  members,
  contributions,
  loans,
  onAddMember,
  isAdmin
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Phone back button handlers to close open modals
  useModalBackHandler(Boolean(selectedMember), () => setSelectedMember(null), 'member-details-modal');
  useModalBackHandler(isAddModalOpen, () => setIsAddModalOpen(false), 'add-member-modal');

  // Form state for adding member
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('Nairobi');
  const [role, setRole] = useState<'Chairperson' | 'Treasurer' | 'Secretary' | 'Member'>('Member');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  const filteredMembers = members.filter(m => 
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.phone.includes(searchQuery) ||
    m.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (m.location && m.location.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    const newMember: Member = {
      id: `m-${Date.now()}`,
      name,
      phone,
      email,
      location,
      role,
      joinDate: new Date().toISOString().split('T')[0],
      avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 999999)}?w=150&auto=format&fit=crop&q=80`,
      status: 'Active',
      totalContributed: 0,
      totalBorrowed: 0,
      loanBalance: 0,
      password: 'password123'
    };
    onAddMember(newMember);
    setIsAddModalOpen(false);
    setName('');
    setPhone('');
    setEmail('');
    setLocation('Nairobi');
    setRole('Member');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header & Search */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Chama Members & Contributions ({members.length})</h1>
            <p className="text-xs text-slate-500 mt-1">Backend directory showing member details, locations, contacts, and total contributions</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* View Mode Toggle */}
            <div className="flex bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => setViewMode('table')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${viewMode === 'table' ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Table View
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Card Grid
              </button>
            </div>

            <div className="relative flex-grow md:w-60">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                placeholder="Search name, phone, location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
            </div>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-sm flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Member</span>
            </button>
          </div>
        </div>

        {/* View mode: Table or Grid */}
        {viewMode === 'table' ? (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100">
                    <th className="py-4 px-6">Member Name</th>
                    <th className="py-4 px-6">Phone Number</th>
                    <th className="py-4 px-6">Location</th>
                    <th className="py-4 px-6">Role</th>
                    <th className="py-4 px-6 text-right">Total Contributed</th>
                    <th className="py-4 px-6 text-right">Loan Balance</th>
                    <th className="py-4 px-6 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredMembers.map((member) => {
                    const memberContributions = contributions.filter(c => c.memberId === member.id);
                    const totalSavings = memberContributions.reduce((acc, curr) => acc + curr.amount, 0) + member.totalContributed;

                    return (
                      <tr 
                        key={member.id} 
                        onClick={() => setSelectedMember(member)}
                        className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center space-x-3">
                            <img src={member.avatar} alt={member.name} className="w-10 h-10 rounded-xl object-cover border border-slate-200" />
                            <div>
                              <p className="font-bold text-slate-900">{member.name}</p>
                              <p className="text-xs text-slate-400">{maskEmail(member.email)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-slate-600 font-mono text-xs">{maskPhoneNumber(member.phone)}</td>
                        <td className="py-4 px-6 text-slate-600 font-medium">
                          <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg text-xs">
                            {member.location || 'Nairobi'}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="bg-emerald-50 text-emerald-800 text-xs font-semibold px-2.5 py-1 rounded-full">
                            {member.role}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right font-bold text-emerald-600">
                          KES {totalSavings.toLocaleString()}
                        </td>
                        <td className="py-4 px-6 text-right font-semibold text-slate-700">
                          KES {member.loanBalance.toLocaleString()}
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                            {member.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredMembers.map((member) => {
              const memberContributions = contributions.filter(c => c.memberId === member.id);
              const totalSavings = memberContributions.reduce((acc, curr) => acc + curr.amount, 0) + member.totalContributed;

              return (
                <div 
                  key={member.id}
                  onClick={() => setSelectedMember(member)}
                  className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:border-emerald-200 transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="w-16 h-16 rounded-2xl object-cover ring-4 ring-emerald-50 group-hover:scale-105 transition-transform"
                      />
                      <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2.5 py-1 rounded-full">
                        {member.role}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-base mb-1">{member.name}</h3>
                    <div className="space-y-1 text-xs text-slate-500 mb-6">
                      <p className="flex items-center space-x-2">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>{maskPhoneNumber(member.phone)}</span>
                      </p>
                      <p className="text-slate-400 font-medium">📍 {member.location || 'Nairobi'}</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-400">Contributions</span>
                      <p className="font-bold text-emerald-600">KES {totalSavings.toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Loan Balance</span>
                      <p className="font-bold text-slate-900">KES {member.loanBalance.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Member Details Modal */}
        {selectedMember && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
              
              <div className="bg-gradient-to-br from-emerald-800 to-teal-900 text-white p-6 relative">
                <button
                  onClick={() => setSelectedMember(null)}
                  className="absolute top-4 right-4 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>
                
                <div className="flex items-center space-x-4">
                  <img src={selectedMember.avatar} alt={selectedMember.name} className="w-16 h-16 rounded-2xl object-cover ring-4 ring-white/20" />
                  <div>
                    <span className="bg-emerald-500/20 text-emerald-300 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                      {selectedMember.role}
                    </span>
                    <h3 className="text-xl font-bold mt-1">{selectedMember.name}</h3>
                    <p className="text-xs text-emerald-200">Joined {selectedMember.joinDate}</p>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <span className="text-xs text-slate-400 font-medium">Total Contributions</span>
                    <p className="text-xl font-extrabold text-emerald-600 mt-1">KES {(selectedMember.totalContributed + contributions.filter(c => c.memberId === selectedMember.id).reduce((a,b)=>a+b.amount,0)).toLocaleString()}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <span className="text-xs text-slate-400 font-medium">Active Loan Balance</span>
                    <p className="text-xl font-extrabold text-slate-900 mt-1">KES {selectedMember.loanBalance.toLocaleString()}</p>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Contact Information</h4>
                  <div className="space-y-2 text-sm text-slate-600">
                    <p><strong>Phone:</strong> {maskPhoneNumber(selectedMember.phone)}</p>
                    <p><strong>Email:</strong> {maskEmail(selectedMember.email)}</p>
                    <p><strong>Status:</strong> <span className="text-emerald-600 font-semibold">{selectedMember.status}</span></p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Add Member Modal */}
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-md w-full overflow-hidden">
              <div className="bg-emerald-800 text-white p-6 relative">
                <button onClick={() => setIsAddModalOpen(false)} className="absolute top-4 right-4 text-white/70 hover:text-white bg-white/10 p-2 rounded-full">
                  <X className="w-4 h-4" />
                </button>
                <h3 className="text-lg font-bold">Register New Chama Member</h3>
              </div>
              <form onSubmit={handleCreateMember} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input type="text" required placeholder="e.g. Jane Doe" value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                  <input type="text" required placeholder="e.g. +254 712 000 000" value={phone} onChange={e => setPhone(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                  <input type="email" required placeholder="jane@gmail.com" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Location / Town</label>
                  <input type="text" required placeholder="e.g. Nairobi, Mombasa, Nakuru" value={location} onChange={e => setLocation(e.target.value)} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
                  <select value={role} onChange={e => setRole(e.target.value as any)} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm">
                    <option value="Member">Member</option>
                    <option value="Treasurer">Treasurer</option>
                    <option value="Secretary">Secretary</option>
                    <option value="Chairperson">Chairperson</option>
                  </select>
                </div>
                <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl text-sm shadow-md">
                  Add Member to Chama
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
