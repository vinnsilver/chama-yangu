export type Role = 'Chairperson' | 'Treasurer' | 'Secretary' | 'Member';

export interface Member {
  id: string;
  name: string;
  phone: string;
  email: string;
  location?: string;
  role: Role;
  joinDate: string;
  avatar: string;
  status: 'Active' | 'Inactive';
  totalContributed: number;
  totalBorrowed: number;
  loanBalance: number;
  password?: string;
}

export interface Contribution {
  id: string;
  memberId: string;
  memberName: string;
  amount: number;
  month: string; // e.g., "August 2026"
  date: string;
  method: 'M-Pesa' | 'Bank Transfer' | 'Cash';
  status: 'Verified' | 'Pending';
  reference: string;
}

export interface LoanRepayment {
  id: string;
  date: string;
  amount: number;
  principal: number;
  interest: number;
}

export interface Loan {
  id: string;
  memberId: string;
  memberName: string;
  amountRequested: number;
  amountApproved: number;
  interestRate: number; // percentage e.g. 10
  termMonths: number;
  purpose: string;
  status: 'Pending' | 'Active' | 'Completed' | 'Rejected';
  remainingBalance: number;
  nextDueDate: string;
  applicationDate: string;
  repayments: LoanRepayment[];
}

export interface Transaction {
  id: string;
  type: 'Contribution' | 'Loan Disbursement' | 'Loan Repayment' | 'Merry-Go-Round Payout' | 'Expense' | 'Investment Dividend';
  amount: number;
  date: string;
  description: string;
  memberName?: string;
  reference: string;
  category: 'Inflow' | 'Outflow';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  type: 'info' | 'success' | 'warning';
}

export interface ChamaInfo {
  name: string;
  motto: string;
  established: string;
  totalBalance: number;
  bankBalance: number;
  mpesaBalance: number;
  investmentsValue: number;
  totalMembers: number;
  activeLoansCount: number;
  nextMeetingDate: string;
  monthlyContributionAmount: number;
}
