import React, { useState, useEffect } from 'react';
import { 
  initialChamaInfo, 
  initialMembers, 
  initialContributions, 
  initialLoans, 
  initialTransactions, 
  initialNotifications 
} from './data/mockData';
import { Member, Contribution, Loan, Transaction, NotificationItem, ChamaInfo } from './types';
import { Navbar } from './components/Navbar';
import { Home } from './components/Home';
import { Dashboard } from './components/Dashboard';
import { Members } from './components/Members';
import { Contributions } from './components/Contributions';
import { Loans } from './components/Loans';
import { Transactions } from './components/Transactions';
import { Reports } from './components/Reports';
import { LoginModal } from './components/LoginModal';
import { ContributionModal } from './components/ContributionModal';
import { ContributionReceiptModal } from './components/ContributionReceiptModal';
import { checkAndGenerateDeadlineNotifications } from './utils/notifications';
import { 
  initBackButtonListener, 
  registerPageBackHandler, 
  useModalBackHandler 
} from './utils/backButtonManager';
import { ShieldCheck } from 'lucide-react';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [currentUser, setCurrentUser] = useState<Member | null>(() => {
    try {
      const savedUser = window.localStorage.getItem('chamaYangu.currentUser');
      return savedUser ? JSON.parse(savedUser) as Member : null;
    } catch {
      return null;
    }
  }); // Restored until the member explicitly logs out
  
  const [chamaInfo, setChamaInfo] = useState<ChamaInfo>(initialChamaInfo);
  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [contributions, setContributions] = useState<Contribution[]>(initialContributions);
  const [loans, setLoans] = useState<Loan[]>(initialLoans);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);

  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [isLoanModalOpen, setIsLoanModalOpen] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [selectedReceiptContribution, setSelectedReceiptContribution] = useState<Contribution | null>(null);

  const handleShowReceipt = (contrib: Contribution) => {
    setSelectedReceiptContribution(contrib);
    setIsReceiptModalOpen(true);
  };

  // Bind phone hardware/gesture back button to close open modals
  useModalBackHandler(isLoginModalOpen, () => setIsLoginModalOpen(false), 'login-modal');
  useModalBackHandler(isRecordModalOpen, () => setIsRecordModalOpen(false), 'record-contribution-modal');
  useModalBackHandler(isLoanModalOpen, () => setIsLoanModalOpen(false), 'apply-loan-modal');
  useModalBackHandler(isReceiptModalOpen, () => setIsReceiptModalOpen(false), 'contribution-receipt-modal');

  // Initialize phone back button listener for tab/page navigation
  useEffect(() => {
    initBackButtonListener();
    registerPageBackHandler((targetTab) => {
      handleTabChange(targetTab || 'home', true);
    });
  }, [currentUser, currentTab]);

  // Load data from backend on mount
  useEffect(() => {
    fetch('/api/data')
      .then(res => res.json())
      .then(data => {
        if (data && data.chamaInfo) {
          setChamaInfo(data.chamaInfo);
          let savedAccounts: Member[] = [];
          try {
            savedAccounts = JSON.parse(window.localStorage.getItem('chamaYangu.accounts') || '[]') as Member[];
          } catch {
            savedAccounts = [];
          }
          const backendMembers = data.members || [];
          const mergedMembers = [...backendMembers];
          savedAccounts.forEach((account) => {
            if (!mergedMembers.some((member: Member) => member.id === account.id)) mergedMembers.push(account);
          });
          setMembers(mergedMembers);
          setContributions(data.contributions || []);
          setLoans(data.loans || []);
          setTransactions(data.transactions || []);
          setNotifications(data.notifications || []);
        }
      })
      .catch(err => console.log('Using local state', err));
  }, []);

  // Automated notification check on mount against current date
  useEffect(() => {
    const today = new Date();
    const updatedNotifications = checkAndGenerateDeadlineNotifications(
      today,
      members,
      contributions,
      notifications
    );
    setNotifications(updatedNotifications);
  }, [members, contributions]);

  // Sync currentUser state with localStorage
  useEffect(() => {
    if (currentUser) {
      window.localStorage.setItem('chamaYangu.currentUser', JSON.stringify(currentUser));
    } else {
      window.localStorage.removeItem('chamaYangu.currentUser');
    }
  }, [currentUser]);

  // Handlers
  const handleLogin = (member: Member) => {
    setCurrentUser(member);
    handleTabChange('dashboard');
  };

  const handleRegister = async (newMember: Member) => {
    const savedAccounts = JSON.parse(window.localStorage.getItem('chamaYangu.accounts') || '[]') as Member[];
    if (!savedAccounts.some(account => account.id === newMember.id)) {
      window.localStorage.setItem('chamaYangu.accounts', JSON.stringify([...savedAccounts, newMember]));
    }
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMember)
      });
      const data = await res.json();
      if (data.success) {
        setMembers(prev => [...prev, newMember]);
        setChamaInfo(prev => ({ ...prev, totalMembers: prev.totalMembers + 1 }));
        setCurrentUser(newMember);
      }
    } catch (e) {
      setMembers(prev => [...prev, newMember]);
      setChamaInfo(prev => ({ ...prev, totalMembers: prev.totalMembers + 1 }));
      setCurrentUser(newMember);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    handleTabChange('home');
  };

  const handleTabChange = (tab: string, fromHistory = false) => {
    if (tab !== 'home' && !currentUser) {
      setIsLoginModalOpen(true);
      return;
    }
    if (tab === currentTab) return;

    if (!fromHistory) {
      window.history.pushState({ type: 'tab', tab }, '');
    }
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleAddContribution = async (newContrib: Contribution) => {
    setContributions(prev => [newContrib, ...prev]);

    const isVerified = newContrib.status === 'Verified';

    // Pending bank/cash payments must be verified before balances change.
    if (isVerified) {
      setChamaInfo(prev => ({
        ...prev,
        totalBalance: prev.totalBalance + newContrib.amount,
        mpesaBalance: newContrib.method === 'M-Pesa' ? prev.mpesaBalance + newContrib.amount : prev.mpesaBalance,
        bankBalance: newContrib.method === 'Bank Transfer' ? prev.bankBalance + newContrib.amount : prev.bankBalance,
      }));

      setMembers(prev => prev.map(m => {
        if (m.id === newContrib.memberId) {
          return { ...m, totalContributed: (m.totalContributed || 0) + newContrib.amount };
        }
        return m;
      }));

      if (currentUser && currentUser.id === newContrib.memberId) {
        setCurrentUser(prev => prev ? { ...prev, totalContributed: (prev.totalContributed || 0) + newContrib.amount } : null);
      }
    }

    // Add transaction record only after verification.
    const newTx: Transaction = {
      id: `t-${Date.now()}`,
      type: 'Contribution',
      amount: newContrib.amount,
      date: newContrib.date,
      description: `Monthly contribution for ${newContrib.month} by ${newContrib.memberName}`,
      memberName: newContrib.memberName,
      reference: newContrib.reference,
      category: 'Inflow'
    };
    if (isVerified) {
      setTransactions(prev => [newTx, ...prev]);
    }

    // Add notification
    const newNotification: NotificationItem = {
      id: `n-${Date.now()}`,
      title: isVerified ? 'Contribution Verified & Receipt Issued' : 'Payment Submitted for Verification',
      message: isVerified
        ? `KES ${newContrib.amount.toLocaleString()} for ${newContrib.month} contributed by ${newContrib.memberName}.`
        : `KES ${newContrib.amount.toLocaleString()} bank/cash contribution for ${newContrib.month} submitted by ${newContrib.memberName}. Reference: ${newContrib.reference}.`,
      date: newContrib.date,
      read: false,
      type: isVerified ? 'success' : 'warning'
    };
    setNotifications(prev => [newNotification, ...prev]);

    // Open receipt automatically
    handleShowReceipt(newContrib);

    try {
      await fetch('/api/contributions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newContrib)
      });
    } catch (err) {
      console.error('Failed to sync contribution to backend', err);
    }
  };

  const handleApplyLoan = async (newLoan: Loan) => {
    setLoans(prev => [newLoan, ...prev]);
    
    // Reduce Chama balance (disbursement)
    setChamaInfo(prev => ({
      ...prev,
      totalBalance: prev.totalBalance - newLoan.amountApproved,
      activeLoansCount: prev.activeLoansCount + 1
    }));

    setMembers(prev => prev.map(m => {
      if (m.id === newLoan.memberId) {
        return { 
          ...m, 
          totalBorrowed: m.totalBorrowed + newLoan.amountApproved,
          loanBalance: m.loanBalance + newLoan.remainingBalance 
        };
      }
      return m;
    }));

    // Add transaction record
    const newTx: Transaction = {
      id: `t-${Date.now()}`,
      type: 'Loan Disbursement',
      amount: newLoan.amountApproved,
      date: newLoan.applicationDate,
      description: `Loan disbursement (${newLoan.purpose}) to ${newLoan.memberName}`,
      memberName: newLoan.memberName,
      reference: `DISB-${Date.now().toString().slice(-6)}`,
      category: 'Outflow'
    };
    setTransactions(prev => [newTx, ...prev]);

    try {
      await fetch('/api/loans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLoan)
      });
    } catch (err) {
      console.error('Failed to sync loan to backend', err);
    }
  };

  const handleAddMember = async (newMember: Member) => {
    setMembers(prev => [...prev, newMember]);
    setChamaInfo(prev => ({ ...prev, totalMembers: prev.totalMembers + 1 }));
    try {
      await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMember)
      });
    } catch (err) {
      console.error('Failed to sync member to backend', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-emerald-500 selection:text-white">
      
      {/* Top Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={handleTabChange}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        notifications={notifications}
        onMarkNotificationRead={handleMarkNotificationRead}
        onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
        onOpenContribute={() => {
          if (!currentUser) {
            setIsLoginModalOpen(true);
          } else {
            setIsRecordModalOpen(true);
          }
        }}
      />

      {/* Main Content Router */}
      <main>
        {currentTab === 'home' && (
          <Home
            chamaInfo={chamaInfo}
            members={members}
            onNavigate={handleTabChange}
            onOpenLogin={() => setIsLoginModalOpen(true)}
            onOpenContribute={() => {
              if (!currentUser) {
                setIsLoginModalOpen(true);
              } else {
                setIsRecordModalOpen(true);
              }
            }}
          />
        )}

        {currentTab !== 'home' && !currentUser ? (
          <div className="max-w-md mx-auto my-20 p-8 bg-white rounded-3xl border border-slate-100 shadow-xl text-center space-y-4">
            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Authentication Required</h2>
            <p className="text-sm text-slate-600">
              You must register an account or log in to view members and access the Chama Yangu portal.
            </p>
            <div className="pt-2 flex gap-3">
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl shadow-md transition-all text-sm"
              >
                Login / Register
              </button>
              <button
                onClick={() => setCurrentTab('home')}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 rounded-xl transition-all text-sm"
              >
                Back to Home
              </button>
            </div>
          </div>
        ) : (
          <>
            {currentTab === 'dashboard' && currentUser && (
              <Dashboard
                currentUser={currentUser}
                chamaInfo={chamaInfo}
                contributions={contributions}
                loans={loans}
                notifications={notifications}
                members={members}
                onNavigate={handleTabChange}
                onOpenRecordContribution={() => setIsRecordModalOpen(true)}
                onOpenApplyLoan={() => setIsLoanModalOpen(true)}
                onShowReceipt={handleShowReceipt}
              />
            )}

            {currentTab === 'members' && (
              <Members
                members={members}
                contributions={contributions}
                loans={loans}
                onAddMember={handleAddMember}
                isAdmin={Boolean(currentUser && currentUser.role !== 'Member')}
              />
            )}

            {currentTab === 'contributions' && (
              <Contributions
                contributions={contributions}
                members={members}
                onAddContribution={handleAddContribution}
                isRecordModalOpen={isRecordModalOpen}
                setIsRecordModalOpen={setIsRecordModalOpen}
                currentUser={currentUser}
                onShowReceipt={handleShowReceipt}
              />
            )}

            {currentTab === 'loans' && (
              <Loans
                loans={loans}
                members={members}
                onApplyLoan={handleApplyLoan}
                isLoanModalOpen={isLoanModalOpen}
                setIsLoanModalOpen={setIsLoanModalOpen}
                currentUser={currentUser}
              />
            )}

            {currentTab === 'transactions' && (
              <Transactions transactions={transactions} />
            )}

            {currentTab === 'reports' && (
              <Reports
                chamaInfo={chamaInfo}
                contributions={contributions}
                loans={loans}
                transactions={transactions}
              />
            )}
          </>
        )}
      </main>

      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        members={members}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />

      {/* Contribution Modal (Changa) */}
      <ContributionModal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
        currentUser={currentUser}
        members={members}
        contributions={contributions}
        chamaInfo={chamaInfo}
        onAddContribution={handleAddContribution}
        onShowReceipt={handleShowReceipt}
      />

      {/* Contribution Receipt Modal (Risiti ya Mchango) */}
      <ContributionReceiptModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        contribution={selectedReceiptContribution}
        members={members}
        contributions={contributions}
        chamaInfo={chamaInfo}
      />

    </div>
  );
}
