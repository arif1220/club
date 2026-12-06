import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { HomeView } from './views/HomeView';
import { TaskView } from './views/TaskView';
import { RechargeView } from './views/RechargeView';
import { WithdrawView } from './views/WithdrawView';
import { RecordsView } from './views/RecordsView';
import { ProfileView } from './views/ProfileView';
import { AuthView } from './views/AuthView';
import { AdminLayout } from './views/admin/AdminLayout';
import { CustomerSupportModal } from './components/CustomerSupportModal';
import { CheckCircle, Sparkles } from 'lucide-react';

const AppContent: React.FC = () => {
  const {
    currentUser,
    activeTab,
    setActiveTab,
    isAdminMode,
    setIsAdminMode,
    viewingAsMobile,
    notification,
  } = useApp();

  const [showAuth, setShowAuth] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<'login' | 'register'>('login');
  const [authInviteCode, setAuthInviteCode] = useState('');
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [showSupport, setShowSupport] = useState(false);
  const [supportTopic, setSupportTopic] = useState<'deposit' | 'withdraw' | 'general'>('general');

  const openAuthModal = (tab: 'login' | 'register' = 'login') => {
    setAuthInitialTab(tab);
    setShowAuth(true);
  };

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const refCode = params.get('ref')?.trim();
      if (refCode && !currentUser) {
        setAuthInviteCode(refCode.toUpperCase());
        setAuthInitialTab('register');
        setShowAuth(true);
      }
    } catch {
      // Ignore invalid URL query
    }
  }, [currentUser]);

  const handleOpenDepositSupport = () => {
    setSupportTopic('deposit');
    setShowSupport(true);
  };

  const handleOpenWithdrawSupport = () => {
    setSupportTopic('withdraw');
    setShowSupport(true);
  };

  // URL-based Admin Route Detection: /admin or ?admin=true or #admin
  useEffect(() => {
    const detectAdminRoute = () => {
      const path = window.location.pathname.toLowerCase();
      const search = window.location.search.toLowerCase();
      const hash = window.location.hash.toLowerCase();

      if (
        path.includes('/admin') ||
        search.includes('admin=true') ||
        search.includes('admin=1') ||
        hash.includes('admin')
      ) {
        setIsAdminMode(true);
      }
    };

    detectAdminRoute();
    window.addEventListener('popstate', detectAdminRoute);
    window.addEventListener('hashchange', detectAdminRoute);

    return () => {
      window.removeEventListener('popstate', detectAdminRoute);
      window.removeEventListener('hashchange', detectAdminRoute);
    };
  }, [setIsAdminMode]);

  // If in Admin Mode (accessed via dedicated /admin URL or secret admin login)
  if (isAdminMode) {
    return (
      <div className="min-h-screen bg-slate-950 font-sans">
        <AdminLayout />
        {notification && (
          <div className="fixed top-5 right-5 z-50 bg-slate-800 border border-slate-700 text-white px-4 py-3 rounded-xl shadow-2xl text-xs flex items-center gap-2 animate-bounce">
            <Sparkles className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <span>{notification}</span>
          </div>
        )}
      </div>
    );
  }

  // Active view router mapped 1-to-1 with the 5 screenshots
  const renderCurrentView = () => {
    if (showAuth) {
      return (
        <AuthView
          onBack={() => setShowAuth(false)}
          initialTab={authInitialTab}
          initialInviteCode={authInviteCode}
        />
      );
    }

    if (showWithdraw) {
      return <WithdrawView onBack={() => setShowWithdraw(false)} />;
    }

    switch (activeTab) {
      case 'home':
        // Screenshot 1: Home page (Deposit & Withdraw trigger Customer Support directly)
        return (
          <HomeView
            onOpenRecharge={handleOpenDepositSupport}
            onOpenWithdraw={handleOpenWithdrawSupport}
            onOpenRecords={() => setActiveTab('team')}
            onOpenAuth={openAuthModal}
          />
        );
      case 'vip':
        // Screenshot 2: Recharge page
        return <RechargeView onBack={() => setActiveTab('home')} />;
      case 'task':
        // Screenshot 3: Start (Order Grabbing) page
        return <TaskView />;
      case 'team':
        // Screenshot 4: Order (Records) page
        return <RecordsView />;
      case 'mine':
        // Screenshot 5: My (Profile) page (Deposit & Withdraw trigger Customer Support directly)
        return (
          <ProfileView
            onOpenRecharge={handleOpenDepositSupport}
            onOpenWithdraw={handleOpenWithdrawSupport}
            onOpenRecords={() => setActiveTab('team')}
            onOpenAuth={openAuthModal}
          />
        );
      default:
        return (
          <HomeView
            onOpenRecharge={handleOpenDepositSupport}
            onOpenWithdraw={handleOpenWithdrawSupport}
            onOpenRecords={() => setActiveTab('team')}
            onOpenAuth={openAuthModal}
          />
        );
    }
  };

  const isSubPage = showAuth || showWithdraw;

  return (
    <div className="min-h-screen bg-slate-900 flex justify-center selection:bg-teal-500 selection:text-white">
      {/* Pure Client Mobile Shell without ANY Admin controls */}
      <div
        className={`w-full min-h-screen bg-white relative shadow-2xl flex flex-col transition-all ${
          viewingAsMobile ? 'max-w-[500px] border-x border-slate-700/30' : 'max-w-[768px]'
        }`}
      >
        {/* Main Application Header with Golden Bag + Club Elite 21 + Sign Up + 🎧 + [EN] */}
        {!isSubPage && (
          <Header
            onOpenSignUp={() => openAuthModal('register')}
            onOpenSupport={() => {
              setSupportTopic('general');
              setShowSupport(true);
            }}
          />
        )}

        {/* Dynamic View Body */}
        <main className="flex-1 overflow-x-hidden">{renderCurrentView()}</main>

        {/* Bottom Nav Bar: Clicking Recharge ($ tab) directly opens Customer Support for Deposit as requested */}
        {!isSubPage && (
          <BottomNav
            onOpenRecharge={handleOpenDepositSupport}
            onOpenRecords={() => setActiveTab('team')}
          />
        )}

        {/* Global Floating Toast Alert */}
        {notification && (
          <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 max-w-[90%] bg-slate-900/95 backdrop-blur-md text-white px-4 py-2.5 rounded-xl shadow-2xl text-xs font-medium border border-teal-500/40 flex items-center gap-2 animate-fadeIn">
            <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span className="truncate">{notification}</span>
          </div>
        )}

        {/* Customer Care Modal for Deposit, Withdrawal, and General Help */}
        <CustomerSupportModal
          isOpen={showSupport}
          onClose={() => setShowSupport(false)}
          initialTopic={supportTopic}
        />
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
