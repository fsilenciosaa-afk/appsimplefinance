import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Welcome } from './components/Welcome';
import { Dashboard } from './components/Dashboard';
import { Transactions } from './components/Transactions';
import { TransactionForm } from './components/TransactionForm';
import { Budgets } from './components/Budgets';
import { Reports } from './components/Reports';
import { Settings } from './components/Settings';
import { Modal } from './components/ui';
import { parseMonthYear } from './utils/format';
import { Transaction } from './types';
import { cn } from './utils/cn';

type Tab = 'dashboard' | 'transactions' | 'budgets' | 'reports' | 'settings';

function AppContent() {
  const { currentMonthYear, setCurrentMonthYear, isLoading, userName } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [hasSeenWelcome, setHasSeenWelcome] = useState(() => {
    return localStorage.getItem('simple_finance_welcomed') === 'true';
  });

  const { year, monthName } = parseMonthYear(currentMonthYear);

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setShowTransactionForm(true);
  };

  const handleCloseForm = () => {
    setShowTransactionForm(false);
    setEditingTransaction(null);
  };

  const handleWelcomeComplete = () => {
    localStorage.setItem('simple_finance_welcomed', 'true');
    setHasSeenWelcome(true);
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const [currentYear, currentMonth] = currentMonthYear.split('-').map(Number);
    let newYear = currentYear;
    let newMonth = direction === 'next' ? currentMonth + 1 : currentMonth - 1;
    
    if (newMonth > 12) {
      newMonth = 1;
      newYear++;
    } else if (newMonth < 1) {
      newMonth = 12;
      newYear--;
    }
    
    setCurrentMonthYear(`${newYear}-${String(newMonth).padStart(2, '0')}`);
  };

  // Mostrar tela de boas-vindas se nunca viu
  if (!hasSeenWelcome) {
    return <Welcome onComplete={handleWelcomeComplete} />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-purple-500/30 animate-pulse">
              <span className="text-4xl">💰</span>
            </div>
            <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg">
              <span className="text-sm">✨</span>
            </div>
          </div>
          <p className="text-white/60 mt-6 font-medium">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header Moderno */}
      <header className="bg-gradient-to-r from-slate-900 via-purple-900 to-slate-900 text-white pt-safe">
        {/* Top bar com nome do usuário */}
        <div className="px-4 pt-4 pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-xl">💰</span>
              </div>
              <div>
                <p className="text-xs text-white/60">Olá, seja bem-vindo</p>
                <p className="font-bold text-white">{userName} 👋</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center hover:bg-white/20 transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Navegação de Mês */}
        <div className="px-4 pb-4">
          <div className="flex items-center justify-between bg-white/10 backdrop-blur-xl rounded-2xl p-2">
            <button
              onClick={() => navigateMonth('prev')}
              className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-xl transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="flex-1 text-center">
              <span className="text-sm font-semibold">{monthName}</span>
              <span className="text-white/60 mx-1">de</span>
              <span className="text-sm font-bold">{year}</span>
            </div>
            <button
              onClick={() => navigateMonth('next')}
              className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-xl transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="px-4 -mt-4 relative z-10">
        <div className="bg-slate-50 rounded-t-3xl min-h-screen">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'transactions' && <Transactions onEdit={handleEditTransaction} />}
          {activeTab === 'budgets' && <Budgets />}
          {activeTab === 'reports' && <Reports />}
          {activeTab === 'settings' && <Settings />}
        </div>
      </main>

      {/* Botão Flutuante */}
      {(activeTab === 'dashboard' || activeTab === 'transactions') && (
        <button
          onClick={() => setShowTransactionForm(true)}
          className="fixed bottom-24 right-6 z-40 w-14 h-14 bg-gradient-to-br from-purple-600 to-pink-600 text-white rounded-2xl shadow-2xl shadow-purple-500/30 flex items-center justify-center hover:scale-105 active:scale-95 transition-all"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      )}

      {/* Navigation Bar Moderna */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-slate-200/50 pb-safe z-50">
        <div className="flex justify-around items-end max-w-lg mx-auto px-2 py-2">
          {[
            { id: 'dashboard', label: 'Início', icon: (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            )},
            { id: 'transactions', label: 'Movimentos', icon: (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
            )},
            { id: 'budgets', label: 'Orçamento', icon: (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
              </svg>
            )},
            { id: 'reports', label: 'Relatórios', icon: (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            )},
            { id: 'settings', label: 'Ajustes', icon: (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            )},
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={cn(
                'flex flex-col items-center py-2 px-3 rounded-2xl transition-all duration-200 flex-1 mx-1',
                activeTab === tab.id
                  ? 'bg-gradient-to-br from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/25 -translate-y-2'
                  : 'text-slate-400 hover:text-slate-600'
              )}
            >
              <span className={cn(
                'transition-transform duration-200',
                activeTab === tab.id ? 'scale-110' : ''
              )}>
                {tab.icon}
              </span>
              <span className={cn(
                'text-xs font-medium mt-1',
                activeTab === tab.id ? 'text-white' : ''
              )}>
                {tab.label}
              </span>
            </button>
          ))}
        </div>
      </nav>

      {/* Modal de Formulário */}
      <Modal
        isOpen={showTransactionForm}
        onClose={handleCloseForm}
        title={editingTransaction ? 'Editar Lançamento' : 'Novo Lançamento'}
        size="md"
      >
        <TransactionForm
          transaction={editingTransaction}
          onClose={handleCloseForm}
        />
      </Modal>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
