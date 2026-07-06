import React from 'react';
import { 
  LayoutDashboard, 
  ReceiptText, 
  Coins, 
  PiggyBank, 
  LineChart, 
  Flag, 
  HandCoins, 
  Bot,
  LogOut
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, user, onLogout }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'expenses', label: 'Expenses', icon: ReceiptText },
    { id: 'loans', label: 'Loans', icon: Coins },
    { id: 'budgets', label: 'Budgets', icon: PiggyBank },
    { id: 'analytics', label: 'Analytics', icon: LineChart },
    { id: 'savings', label: 'Savings', icon: Flag },
    { id: 'lending', label: 'Lending', icon: HandCoins },
    { id: 'advisor', label: 'AI Advisor', icon: Bot }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="avatar" style={{ width: 32, height: 32, fontSize: '0.9rem' }}>F</div>
        <h1>FinAi</h1>
      </div>
      
      <div className="sidebar-user">
        <div className="avatar">
          {user.name.charAt(0)}
        </div>
        <div className="user-info">
          <span className="user-name">{user.name}</span>
          <span className="user-email">{user.email}</span>
        </div>
      </div>
      
      <ul className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.id}>
              <button
                className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
                style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left' }}
              >
                <Icon className="menu-item-icon" />
                {item.label}
              </button>
            </li>
          );
        })}
      </ul>
      
      <div className="sidebar-footer">
        <button 
          className="menu-item"
          style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left' }}
          onClick={onLogout}
        >
          <LogOut className="menu-item-icon" />
          Logout
        </button>
      </div>
    </aside>
  );
}
