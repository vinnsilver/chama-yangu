import { Member, Contribution, Loan, Transaction, NotificationItem, ChamaInfo } from '../types';

export const initialChamaInfo: ChamaInfo = {
  name: "Chama Yangu",
  motto: "Pamoja Tujenge Utajiri na Maendeleo",
  established: "January 2022",
  totalBalance: 1480500,
  bankBalance: 1100000,
  mpesaBalance: 380500,
  investmentsValue: 2450000,
  totalMembers: 8,
  activeLoansCount: 3,
  nextMeetingDate: "15th September 2026, 2:00 PM (Online / Nairobi)",
  monthlyContributionAmount: 5000
};

export const initialMembers: Member[] = [
  {
    id: "m-1",
    name: "Amina Mwangi",
    phone: "+254 712 345 678",
    email: "amina.mwangi@gmail.com",
    role: "Chairperson",
    joinDate: "2022-01-10",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    status: "Active",
    totalContributed: 245000,
    totalBorrowed: 150000,
    loanBalance: 0,
    password: "password123"
  },
  {
    id: "m-2",
    name: "John Omondi",
    phone: "+254 722 987 654",
    email: "john.omondi@yahoo.com",
    role: "Treasurer",
    joinDate: "2022-01-10",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    status: "Active",
    totalContributed: 245000,
    totalBorrowed: 200000,
    loanBalance: 85000,
    password: "password123"
  },
  {
    id: "m-3",
    name: "Grace Wanjiku",
    phone: "+254 733 456 789",
    email: "grace.wanjiku@outlook.com",
    role: "Secretary",
    joinDate: "2022-03-15",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    status: "Active",
    totalContributed: 220000,
    totalBorrowed: 100000,
    loanBalance: 32000,
    password: "password123"
  },
  {
    id: "m-4",
    name: "David Kiprop",
    phone: "+254 701 112 233",
    email: "david.kiprop@gmail.com",
    role: "Member",
    joinDate: "2022-06-01",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    status: "Active",
    totalContributed: 210000,
    totalBorrowed: 250000,
    loanBalance: 145000,
    password: "password123"
  },
  {
    id: "m-5",
    name: "Fatma Hassan",
    phone: "+254 720 555 888",
    email: "fatma.hassan@gmail.com",
    role: "Member",
    joinDate: "2023-01-10",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
    status: "Active",
    totalContributed: 190000,
    totalBorrowed: 0,
    loanBalance: 0,
    password: "password123"
  },
  {
    id: "m-6",
    name: "Kevin Otieno",
    phone: "+254 718 222 333",
    email: "kevin.otieno@gmail.com",
    role: "Member",
    joinDate: "2023-04-12",
    avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80",
    status: "Active",
    totalContributed: 180000,
    totalBorrowed: 120000,
    loanBalance: 0,
    password: "password123"
  },
  {
    id: "m-7",
    name: "Esther Mutua",
    phone: "+254 731 999 000",
    email: "esther.mutua@gmail.com",
    role: "Member",
    joinDate: "2024-01-05",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    status: "Active",
    totalContributed: 140000,
    totalBorrowed: 80000,
    loanBalance: 45000,
    password: "password123"
  },
  {
    id: "m-8",
    name: "Brian Njuguna",
    phone: "+254 705 444 333",
    email: "brian.njuguna@gmail.com",
    role: "Member",
    joinDate: "2024-02-15",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    status: "Active",
    totalContributed: 130000,
    totalBorrowed: 50000,
    loanBalance: 12000,
    password: "password123"
  }
];

export const initialContributions: Contribution[] = [
  {
    id: "c-1",
    memberId: "m-1",
    memberName: "Amina Mwangi",
    amount: 5000,
    month: "August 2026",
    date: "2026-08-03",
    method: "M-Pesa",
    status: "Verified",
    reference: "RGH7892341"
  },
  {
    id: "c-2",
    memberId: "m-2",
    memberName: "John Omondi",
    amount: 5000,
    month: "August 2026",
    date: "2026-08-03",
    method: "M-Pesa",
    status: "Verified",
    reference: "RGH7892342"
  },
  {
    id: "c-3",
    memberId: "m-3",
    memberName: "Grace Wanjiku",
    amount: 5000,
    month: "August 2026",
    date: "2026-08-04",
    method: "Bank Transfer",
    status: "Verified",
    reference: "FT26084ABC"
  },
  {
    id: "c-4",
    memberId: "m-4",
    memberName: "David Kiprop",
    amount: 5000,
    month: "August 2026",
    date: "2026-08-05",
    method: "M-Pesa",
    status: "Verified",
    reference: "RGH7901124"
  },
  {
    id: "c-5",
    memberId: "m-5",
    memberName: "Fatma Hassan",
    amount: 5000,
    month: "August 2026",
    date: "2026-08-06",
    method: "M-Pesa",
    status: "Verified",
    reference: "RGH7912445"
  },
  {
    id: "c-6",
    memberId: "m-6",
    memberName: "Kevin Otieno",
    amount: 5000,
    month: "August 2026",
    date: "2026-08-07",
    method: "M-Pesa",
    status: "Verified",
    reference: "RGH7923889"
  },
  {
    id: "c-7",
    memberId: "m-7",
    memberName: "Esther Mutua",
    amount: 5000,
    month: "August 2026",
    date: "2026-08-10",
    method: "Bank Transfer",
    status: "Verified",
    reference: "FT26090XYZ"
  },
  {
    id: "c-8",
    memberId: "m-8",
    memberName: "Brian Njuguna",
    amount: 5000,
    month: "August 2026",
    date: "2026-08-12",
    method: "M-Pesa",
    status: "Verified",
    reference: "RGH7955432"
  },
  // July 2026 samples
  {
    id: "c-9",
    memberId: "m-1",
    memberName: "Amina Mwangi",
    amount: 5000,
    month: "July 2026",
    date: "2026-07-02",
    method: "M-Pesa",
    status: "Verified",
    reference: "RGF4512990"
  },
  {
    id: "c-10",
    memberId: "m-2",
    memberName: "John Omondi",
    amount: 5000,
    month: "July 2026",
    date: "2026-07-03",
    method: "M-Pesa",
    status: "Verified",
    reference: "RGF4513112"
  }
];

export const initialLoans: Loan[] = [
  {
    id: "l-1",
    memberId: "m-2",
    memberName: "John Omondi",
    amountRequested: 100000,
    amountApproved: 100000,
    interestRate: 10,
    termMonths: 6,
    purpose: "Business Stock Expansion",
    status: "Active",
    remainingBalance: 85000,
    nextDueDate: "2026-09-05",
    applicationDate: "2026-04-01",
    repayments: [
      { id: "r-1", date: "2026-05-05", amount: 20000, principal: 15000, interest: 5000 },
      { id: "r-2", date: "2026-06-05", amount: 20000, principal: 16000, interest: 4000 },
      { id: "r-3", date: "2026-07-05", amount: 20000, principal: 17000, interest: 3000 }
    ]
  },
  {
    id: "l-2",
    memberId: "m-4",
    memberName: "David Kiprop",
    amountRequested: 200000,
    amountApproved: 200000,
    interestRate: 10,
    termMonths: 12,
    purpose: "Land Plot Downpayment",
    status: "Active",
    remainingBalance: 145000,
    nextDueDate: "2026-09-10",
    applicationDate: "2026-02-15",
    repayments: [
      { id: "r-4", date: "2026-03-10", amount: 18000, principal: 12000, interest: 6000 },
      { id: "r-5", date: "2026-04-10", amount: 18000, principal: 13000, interest: 5500 },
      { id: "r-6", date: "2026-05-10", amount: 18000, principal: 13500, interest: 4500 },
      { id: "r-7", date: "2026-06-10", amount: 18000, principal: 14000, interest: 4000 },
      { id: "r-8", date: "2026-07-10", amount: 18000, principal: 14500, interest: 3500 }
    ]
  },
  {
    id: "l-3",
    memberId: "m-7",
    memberName: "Esther Mutua",
    amountRequested: 60000,
    amountApproved: 60000,
    interestRate: 10,
    termMonths: 4,
    purpose: "School Fees",
    status: "Active",
    remainingBalance: 45000,
    nextDueDate: "2026-09-01",
    applicationDate: "2026-06-10",
    repayments: [
      { id: "r-9", date: "2026-07-01", amount: 17500, principal: 15000, interest: 2500 }
    ]
  }
];

export const initialTransactions: Transaction[] = [
  {
    id: "t-1",
    type: "Contribution",
    amount: 40000,
    date: "2026-08-03",
    description: "August 2026 Member Monthly Contributions (8 members)",
    reference: "BATCH-AUG-2026",
    category: "Inflow"
  },
  {
    id: "t-2",
    type: "Loan Repayment",
    amount: 20000,
    date: "2026-08-05",
    description: "Loan repayment by John Omondi",
    memberName: "John Omondi",
    reference: "LR-OMONDI-08",
    category: "Inflow"
  },
  {
    id: "t-3",
    type: "Investment Dividend",
    amount: 45000,
    date: "2026-08-01",
    description: "Quarterly return from Ruiru Land Project",
    reference: "DIV-RUIRU-Q2",
    category: "Inflow"
  },
  {
    id: "t-4",
    type: "Loan Disbursement",
    amount: 60000,
    date: "2026-06-11",
    description: "Loan disbursement to Esther Mutua",
    memberName: "Esther Mutua",
    reference: "DISB-ESTHER-06",
    category: "Outflow"
  },
  {
    id: "t-5",
    type: "Merry-Go-Round Payout",
    amount: 80000,
    date: "2026-07-28",
    description: "July Merry-Go-Round table payout to Grace Wanjiku",
    memberName: "Grace Wanjiku",
    reference: "MGR-JULY-GW",
    category: "Outflow"
  },
  {
    id: "t-6",
    type: "Expense",
    amount: 3500,
    date: "2026-07-15",
    description: "Annual Chama Legal and Audit filing fee",
    reference: "EXP-AUDIT-2026",
    category: "Outflow"
  }
];

export const initialNotifications: NotificationItem[] = [
  {
    id: "n-1",
    title: "Upcoming Monthly Meeting",
    message: "Our next physical and virtual meeting is scheduled for 15th September 2026 at 2:00 PM.",
    date: "2026-08-27",
    read: false,
    type: "info"
  },
  {
    id: "n-2",
    title: "Loan Repayment Reminder",
    message: "Dear John Omondi, your loan installment of KES 20,000 is due on 5th September 2026.",
    date: "2026-08-26",
    read: false,
    type: "warning"
  },
  {
    id: "n-3",
    title: "Contribution Confirmed",
    message: "Your August 2026 contribution of KES 5,000 has been verified by the Treasurer.",
    date: "2026-08-03",
    read: true,
    type: "success"
  }
];
