import React, { useState } from 'react';
import { ShieldCheck, Phone, Lock, X, ArrowRight, UserPlus, Mail, User, CheckCircle2 } from 'lucide-react';
import { Member } from '../types';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  members: Member[];
  onLogin: (member: Member) => void;
  onRegister: (member: Member) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  members,
  onLogin,
  onRegister
}) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  
  // Login state
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [error, setError] = useState('');

  // Register state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAvatar, setRegAvatar] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150');
  const [successMsg, setSuccessMsg] = useState('');

  const avatarsList = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150'
  ];

  if (!isOpen) return null;

  const handleCustomLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const found = members.find(
      m => m.phone.toLowerCase().includes(identifier.toLowerCase()) || 
           m.email.toLowerCase() === identifier.toLowerCase() || 
           m.name.toLowerCase().includes(identifier.toLowerCase())
    );
    if (!found) {
      setError('Member account not found. Please check your phone or email.');
      return;
    }
    if (found.password && found.password !== loginPassword) {
      setError('Invalid password! You cannot access other people\'s accounts without the correct password.');
      return;
    }
    onLogin(found);
    onClose();
  };



  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regPhone || !regEmail || !regPassword) {
      setError('Please fill in all registration fields.');
      return;
    }

    const hasLetter = /[A-Za-z]/.test(regPassword);
    const hasNumber = /[0-9]/.test(regPassword);
    if (!hasLetter || !hasNumber) {
      setError('Password must contain at least one letter and one number.');
      return;
    }

    // Check if phone or email already exists
    const existing = members.find(m => m.phone === regPhone || m.email.toLowerCase() === regEmail.toLowerCase());
    if (existing) {
      setError('An account with this phone or email already exists. Please log in.');
      return;
    }

    const newMember: Member = {
      id: `m-${Date.now()}`,
      name: regName,
      phone: regPhone,
      email: regEmail,
      role: 'Member',
      joinDate: new Date().toISOString().split('T')[0],
      avatar: regAvatar,
      status: 'Active',
      totalContributed: 0,
      totalBorrowed: 0,
      loanBalance: 0,
      password: regPassword
    };

    onRegister(newMember);
    setSuccessMsg('Account registered successfully! Logging you in...');
    setTimeout(() => {
      onLogin(newMember);
      onClose();
      setSuccessMsg('');
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="bg-gradient-to-br from-emerald-800 to-teal-900 text-white p-4 sm:p-5 relative">
          <button
            onClick={onClose}
            className="absolute top-3.5 right-3.5 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-full transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          
          <div className="flex items-center space-x-2.5 mb-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold">Chama Yangu</h3>
              <p className="text-[11px] text-emerald-200">Member Access & Registration</p>
            </div>
          </div>
          
          {/* Tabs */}
          <div className="flex bg-black/20 p-1 rounded-xl mt-3">
            <button
              onClick={() => { setActiveTab('login'); setError(''); }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${activeTab === 'login' ? 'bg-white text-emerald-900 shadow-sm' : 'text-white/80 hover:text-white'}`}
            >
              Member Login
            </button>
            <button
              onClick={() => { setActiveTab('register'); setError(''); }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${activeTab === 'register' ? 'bg-white text-emerald-900 shadow-sm' : 'text-white/80 hover:text-white'}`}
            >
              Register Account
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-3.5 max-h-[80vh] overflow-y-auto">

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-2.5 rounded-xl font-medium">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs p-2.5 rounded-xl font-medium flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {activeTab === 'login' ? (
            <form onSubmit={handleCustomLogin} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number or Email</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Phone className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="e.g. +254 712 345 678 or email"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center space-x-2 text-xs sm:text-sm mt-1"
              >
                <span>Login to Portal</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Full Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                      <User className="w-3.5 h-3.5" />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="e.g. David Otieno"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      className="w-full pl-8 pr-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Phone (M-Pesa)</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                      <Phone className="w-3.5 h-3.5" />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="+254 722..."
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      className="w-full pl-8 pr-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Email Address</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-3.5 h-3.5" />
                    </div>
                    <input
                      type="email"
                      required
                      placeholder="david@example.com"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full pl-8 pr-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-3.5 h-3.5" />
                    </div>
                    <input
                      type="password"
                      required
                      minLength={8}
                      pattern="^(?=.*[A-Za-z])(?=.*[0-9]).+$"
                      title="Password must contain letters and numbers"
                      placeholder="••••••••"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="w-full pl-8 pr-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    />
                  </div>
                  <p className="mt-1 text-[10px] text-slate-500">Use 8+ characters with at least one letter and one number.</p>
                </div>
              </div>

              {/* Minimal Avatar Selection */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Avatar / Photo</label>
                <div className="flex items-center justify-between bg-slate-50 p-2 rounded-xl border border-slate-100">
                  <div className="flex items-center space-x-2">
                    <img src={regAvatar} alt="Avatar" className="w-8 h-8 rounded-full object-cover border border-emerald-600 shrink-0" />
                    <div className="flex space-x-1">
                      {avatarsList.slice(0, 4).map((url, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setRegAvatar(url)}
                          className={`w-6 h-6 rounded-full overflow-hidden border transition-all ${regAvatar === url ? 'border-emerald-600 scale-110 ring-1 ring-emerald-500' : 'border-transparent opacity-60 hover:opacity-100'}`}
                        >
                          <img src={url} alt={`Avatar ${idx}`} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="inline-flex items-center px-2 py-1 bg-white hover:bg-emerald-50 text-emerald-700 rounded-lg text-[10px] font-semibold cursor-pointer border border-slate-200 shadow-2xs">
                    <span>Upload</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (uploadEvent) => {
                            if (uploadEvent.target?.result) {
                              setRegAvatar(uploadEvent.target.result as string);
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center space-x-1.5 text-xs sm:text-sm mt-1"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Register & Open Account</span>
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};
