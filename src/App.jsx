import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Expenses from './pages/Expenses';
import Loans from './pages/Loans';
import Budgets from './pages/Budgets';
import Analytics from './pages/Analytics';
import Savings from './pages/Savings';
import Lending from './pages/Lending';
import AIAdvisor from './pages/AIAdvisor';
import Auth from './components/Auth';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // User Profile State
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Global State
  const [salary, setSalary] = useState(50000);
  
  const [expenses, setExpenses] = useState([
    { id: 1, date: '19/03/2026 13:19', category: 'Food', description: 'Food', amount: 4500, type: 'Necessary' },
    { id: 2, date: '19/03/2026 13:19', category: 'Rent', description: 'Rent', amount: 5000, type: 'Necessary' },
    { id: 3, date: '19/03/2026 13:19', category: 'Shopping', description: 'Shopping', amount: 1000, type: 'Luxury' }
  ]);

  const [loans, setLoans] = useState([
    { id: 1, name: 'Education Loan', principal: 200000, rate: 8.5, outstanding: 146196.6, emi: 4103.31, duration: '52 months' },
    { id: 2, name: 'Home Loan', principal: 500000, rate: 7.2, outstanding: 157249.56, emi: 8300.59, duration: '7 years' }
  ]);

  const [budgets, setBudgets] = useState({
    Food: 10000,
    Rent: 7000,
    Shopping: 2000,
    Transport: 1000,
    Utilities: 1500,
    Entertainment: 2500,
    Health: 1000,
    Others: 1000
  });

  const [savings, setSavings] = useState([
    { id: 1, name: 'New Car', target: 1000000, saved: 0, targetDate: '16/12/2027' }
  ]);

  const [lending, setLending] = useState([]);

  const [chatHistory, setChatHistory] = useState([
    { 
      sender: 'assistant', 
      text: 'Hello! I am your AI Financial Advisor powered by Gemini. How can I help you optimize your loans and spending today?' 
    }
  ]);

  // Auth session check on mount
  useEffect(() => {
    const verifySession = async () => {
      try {
        const response = await fetch('/api/auth/profile');
        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
        }
      } catch (err) {
        console.error('Session check failed', err);
      } finally {
        setCheckingAuth(false);
      }
    };
    verifySession();
  }, []);

  // Automatic logout setup on token expiry
  useEffect(() => {
    if (!user) return;
    
    // Auto-logout: Check cookie validity or set a timer. 
    // Since JWT expires in 1 hour, we set a client timer for 1 hour to log out.
    const autoLogoutTimer = setTimeout(() => {
      handleLogout();
      alert("Session expired. You have been logged out.");
    }, 60 * 60 * 1000); // 1 hour

    return () => clearTimeout(autoLogoutTimer);
  }, [user]);

  // Actions
  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setActiveTab('dashboard');
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.error('Logout error', err);
    }
    setUser(null);
    setActiveTab('dashboard');
  };

  const handleAddExpense = (newExpense) => {
    setExpenses(prev => [newExpense, ...prev]);
  };

  const handleDeleteExpense = (id) => {
    setExpenses(prev => prev.filter(item => item.id !== id));
  };

  const handleAddLoan = (newLoan) => {
    setLoans(prev => [...prev, newLoan]);
  };

  const handleDeleteLoan = (id) => {
    setLoans(prev => prev.filter(item => item.id !== id));
  };

  const handleUpdateBudget = (category, limit) => {
    setBudgets(prev => ({
      ...prev,
      [category]: limit
    }));
  };

  const handleAddGoal = (newGoal) => {
    setSavings(prev => [...prev, newGoal]);
  };

  const handleDeleteGoal = (id) => {
    setSavings(prev => prev.filter(item => item.id !== id));
  };

  const handleUpdateSavedAmount = (id, deposit) => {
    setSavings(prev => prev.map(goal => {
      if (goal.id === id) {
        return {
          ...goal,
          saved: goal.saved + deposit
        };
      }
      return goal;
    }));
  };

  const handleAddLending = (newLending) => {
    setLending(prev => [newLending, ...prev]);
  };

  const handleClearLending = (id) => {
    setLending(prev => prev.map(item => {
      if (item.id === id) {
        return {
          ...item,
          status: 'Cleared'
        };
      }
      return item;
    }));
  };

  const handleDeleteLending = (id) => {
    setLending(prev => prev.filter(item => item.id !== id));
  };

  const handleSendMessage = (userMsg, aiMsg) => {
    setChatHistory(prev => [...prev, userMsg, aiMsg]);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            salary={salary}
            expenses={expenses}
            loans={loans}
            budgets={budgets}
            savings={savings}
            lending={lending}
          />
        );
      case 'expenses':
        return (
          <Expenses 
            expenses={expenses}
            onAddExpense={handleAddExpense}
            onDeleteExpense={handleDeleteExpense}
          />
        );
      case 'loans':
        return (
          <Loans 
            loans={loans}
            onAddLoan={handleAddLoan}
            onDeleteLoan={handleDeleteLoan}
          />
        );
      case 'budgets':
        return (
          <Budgets 
            budgets={budgets}
            expenses={expenses}
            onUpdateBudget={handleUpdateBudget}
          />
        );
      case 'analytics':
        return (
          <Analytics 
            expenses={expenses}
            budgets={budgets}
          />
        );
      case 'savings':
        return (
          <Savings 
            savings={savings}
            onAddGoal={handleAddGoal}
            onDeleteGoal={handleDeleteGoal}
            onUpdateSavedAmount={handleUpdateSavedAmount}
          />
        );
      case 'lending':
        return (
          <Lending 
            lending={lending}
            onAddLending={handleAddLending}
            onClearLending={handleClearLending}
            onDeleteLending={handleDeleteLending}
          />
        );
      case 'advisor':
        return (
          <AIAdvisor 
            expenses={expenses}
            loans={loans}
            budgets={budgets}
            salary={salary}
            chatHistory={chatHistory}
            onSendMessage={handleSendMessage}
          />
        );
      default:
        return <div>Page Not Found</div>;
    }
  };

  const getPageTitle = () => {
    if (activeTab === 'advisor') return 'AI Advisor';
    return activeTab.charAt(0).toUpperCase() + activeTab.slice(1);
  };

  // Auth screen checks
  if (checkingAuth) {
    return (
      <div className="auth-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="spinner" style={{ width: 36, height: 36 }}></div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Verifying Secure Session...</p>
      </div>
    );
  }

  if (!user) {
    return <Auth onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="app-container">
      {/* Navigation Sidebar */}
      <Sidebar 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onLogout={handleLogout}
      />
      
      {/* Main content display area */}
      <main className="main-content">
        <header className="content-header">
          <div className="header-title">
            <h2>{getPageTitle()}</h2>
          </div>
          <div className="header-actions">
            <button className="btn btn-secondary" onClick={() => {
              const newSal = prompt("Enter new monthly salary amount (₹):", salary);
              if (newSal && !isNaN(newSal) && Number(newSal) > 0) {
                setSalary(Number(newSal));
              }
            }}>
              Update Salary
            </button>
          </div>
        </header>
        
        <div className="content-body">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
