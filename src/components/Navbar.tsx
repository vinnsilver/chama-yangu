import React, { useState } from 'react';
import { 
  Users, 
  DollarSign, 
  CreditCard, 
  FileText, 
  BarChart3, 
  Home, 
  Bell, 
  LogOut, 
  User, 
  Menu, 
  X,
  ShieldCheck,
  Building2,
  ChevronDown,
  Server,
  ArrowLeft,
  CheckCheck
} from 'lucide-react';
import { Member, NotificationItem } from '../types';
import { useModalBackHandler } from '../utils/backButtonManager';
import { maskPhoneNumber } from '../utils/privacy';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  currentUser: Member | null;
  onLogout: () => void;
  onOpenLogin: () => void;
  notifications: NotificationItem[];
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead?: () => void;
  onOpenContribute?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  currentUser,
  onLogout,
  onOpenLogin,
  notifications,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onOpenContribute
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  // Phone back button handlers to close open menus and modals
  useModalBackHandler(mobileMenuOpen, () => setMobileMenuOpen(false), 'mobile-menu');
  useModalBackHandler(notificationsOpen, () => setNotificationsOpen(false), 'notifications-popup');
  useModalBackHandler(userDropdownOpen, () => setUserDropdownOpen(false), 'user-dropdown');

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleToggleNotifications = () => {
    if (!notificationsOpen) {
      setNotificationsOpen(true);
      // When opened, clear/mark all notifications as read so badge doesn't continue showing
      if (onMarkAllNotificationsRead) {
        onMarkAllNotificationsRead();
      }
    } else {
      setNotificationsOpen(false);
    }
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    ...(currentUser ? [{ id: 'dashboard', label: 'My Profile', icon: User }] : []),
    { id: 'members', label: 'Members', icon: Users },
    { id: 'contributions', label: 'Contributions', icon: DollarSign },
    { id: 'loans', label: 'Loans', icon: CreditCard },
    { id: 'transactions', label: 'Transactions', icon: FileText },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'admin-backend', label: 'Admin Backend', icon: Server },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-emerald-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo & Brand & Mobile Back Button */}
          <div className="flex items-center space-x-1 sm:space-x-3 min-w-0">
            {currentTab !== 'home' && (
              <button
                type="button"
                onClick={() => window.history.back()}
                className="md:hidden p-2 -ml-1 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded-xl transition-colors flex items-center justify-center active:scale-95"
                title="Back to previous page"
                aria-label="Back to previous page"
              >
                <ArrowLeft className="w-5 h-5 text-slate-700" />
              </button>
            )}

            <div className="flex items-center space-x-2 sm:space-x-3 cursor-pointer min-w-0" onClick={() => setCurrentTab('home')}>
              <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-lg sm:rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white shadow-md shadow-emerald-600/20">
                <Building2 className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0 leading-none">
                <span className="font-black text-[15px] sm:text-lg lg:text-xl text-slate-900 tracking-tight whitespace-nowrap block leading-tight">Chama Yangu</span>
                <span className="block text-[9px] sm:text-[11px] font-semibold text-emerald-600 tracking-wide whitespace-nowrap mt-0.5">Investment &amp; Savings</span>
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 font-semibold'
                      : 'text-slate-600 hover:text-emerald-700 hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Action Area: Notifications & User */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* Quick Contribute Button */}
            {onOpenContribute && (
              <button
                onClick={onOpenContribute}
                className="hidden sm:flex bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-bold shadow-xs shadow-emerald-700/20 transition-all items-center space-x-1.5"
                title="Contribute Money to Chama"
              >
                <DollarSign className="w-3.5 h-3.5 text-emerald-200" />
                <span>Contribute</span>
              </button>
            )}

            {/* Notifications Modal / Centered Popup */}
            {currentUser && (
            <div className="relative">
              <button
                onClick={handleToggleNotifications}
                className="relative p-2 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded-full transition-colors"
                title="Notifications"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {!notificationsOpen && unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-amber-500 text-white font-bold text-[10px] rounded-full flex items-center justify-center ring-2 ring-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div 
                  className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-in fade-in"
                  onClick={() => setNotificationsOpen(false)}
                >
                  <div 
                    className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-md w-full p-6 space-y-4 max-h-[80vh] overflow-y-auto zoom-in-95"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                          <Bell className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900 text-base">Notifications & Alerts</h3>
                          <p className="text-xs text-slate-500">
                            {unreadCount > 0 ? `${unreadCount} unread updates` : 'All updates viewed'}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setNotificationsOpen(false)}
                        className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-3 divide-y divide-slate-50">
                      {notifications.length === 0 ? (
                        <div className="py-8 text-center text-sm text-slate-400">No notifications at this time.</div>
                      ) : (
                        notifications.map((n) => (
                          <div 
                            key={n.id} 
                            onClick={() => onMarkNotificationRead(n.id)}
                            className={`pt-3.5 first:pt-0 pb-3.5 last:pb-0 hover:bg-slate-50/80 p-3 rounded-xl cursor-pointer transition-colors ${!n.read ? 'bg-emerald-50/50 border-l-4 border-emerald-600 pl-3' : ''}`}
                          >
                            <div className="flex justify-between items-start mb-1">
                              <span className="font-bold text-xs text-slate-900">{n.title}</span>
                              <span className="text-[10px] text-slate-400">{n.date}</span>
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-400 flex items-center space-x-1.5">
                        <CheckCheck className="w-4 h-4 text-emerald-600" />
                        <span>All marked as read</span>
                      </span>
                      <button
                        onClick={() => setNotificationsOpen(false)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded-xl text-xs transition-colors"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            )}

            {/* User Profile / Login */}
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center space-x-2 pl-2 pr-3 py-1.5 rounded-full border border-slate-200 hover:border-emerald-300 bg-slate-50 hover:bg-white transition-all"
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-emerald-600/20"
                  />
                  <span className="text-xs font-semibold text-slate-700 hidden sm:inline">{currentUser.name}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900">{currentUser.name}</p>
                      <p className="text-[11px] text-emerald-600 font-medium">{currentUser.role}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{maskPhoneNumber(currentUser.phone)}</p>
                    </div>
                    <button
                      onClick={() => {
                        setCurrentTab('dashboard');
                        setUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 flex items-center space-x-2"
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>My Profile</span>
                    </button>
                    <button
                      onClick={() => {
                        onLogout();
                        setUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center space-x-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={onOpenLogin}
                className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold shadow-sm shadow-emerald-600/20 transition-all flex items-center sm:space-x-1.5"
                aria-label="Member Login"
              >
                <ShieldCheck className="w-4 h-4" />
                <span className="hidden sm:inline">Member Login</span>
              </button>
            )}

            {/* Mobile menu button */}
            <div className="flex md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded-lg"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-4 space-y-1">
          {onOpenContribute && (
            <div className="pb-2">
              <button
                onClick={() => {
                  onOpenContribute();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white py-2.5 px-4 rounded-xl text-sm font-bold shadow-sm"
              >
                <DollarSign className="w-4 h-4 text-emerald-200" />
                <span>Contribute Money</span>
              </button>
            </div>
          )}
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
