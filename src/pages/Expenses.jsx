import React, { useState } from 'react';
import { Plus, Search, Trash2, Calendar, Tag, ShieldCheck, ShoppingCart } from 'lucide-react';
import Modal from '../components/Modal';

export default function Expenses({ expenses, onAddExpense, onDeleteExpense }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  // Form states
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));
  const [time, setTime] = useState(new Date().toTimeString().substring(0, 5));
  const [expenseType, setExpenseType] = useState('Necessary');

  const categories = [
    'Food', 'Rent', 'Shopping', 'Transport', 'Utilities', 'Entertainment', 'Health', 'Others'
  ];

  const totalExpenses = expenses.reduce((sum, item) => sum + Number(item.amount), 0);
  const necessaryExpenses = expenses
    .filter(item => item.type === 'Necessary')
    .reduce((sum, item) => sum + Number(item.amount), 0);
  const luxuryExpenses = expenses
    .filter(item => item.type === 'Luxury')
    .reduce((sum, item) => sum + Number(item.amount), 0);

  // Submitting Form
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return alert('Please enter a valid amount.');
    
    const formattedDate = date.split('-').reverse().join('/'); // DD/MM/YYYY
    const newExpense = {
      id: Date.now(),
      date: `${formattedDate} ${time}`,
      category,
      description: description || category,
      amount: Number(amount),
      type: expenseType
    };

    onAddExpense(newExpense);
    
    // Reset Form
    setAmount('');
    setDescription('');
    setDate(new Date().toISOString().substring(0, 10));
    setTime(new Date().toTimeString().substring(0, 5));
    setExpenseType('Necessary');
    setIsModalOpen(false);
  };

  // Filter Logic
  const filteredExpenses = expenses.filter(item => {
    const matchesSearch = item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
    const matchesType = typeFilter === 'All' || item.type === typeFilter;
    return matchesSearch && matchesCategory && matchesType;
  });

  return (
    <div>
      {/* Top Metrics */}
      <div className="card-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 24 }}>
        <div className="card card-glowing">
          <div className="card-header">
            <span>TOTAL BUDGET USED</span>
          </div>
          <div className="card-value">₹{totalExpenses.toLocaleString()}</div>
          <div className="card-footer">
            <span>Current Month Total</span>
          </div>
        </div>

        <div className="card card-glowing-green">
          <div className="card-header">
            <span>NECESSARY EXPENSES</span>
          </div>
          <div className="card-value">₹{necessaryExpenses.toLocaleString()}</div>
          <div className="card-footer">
            <span>{totalExpenses ? ((necessaryExpenses / totalExpenses) * 100).toFixed(0) : 0}% of expenses</span>
          </div>
        </div>

        <div className="card card-glowing-warning">
          <div className="card-header">
            <span>LUXURY EXPENSES</span>
          </div>
          <div className="card-value">₹{luxuryExpenses.toLocaleString()}</div>
          <div className="card-footer">
            <span>{totalExpenses ? ((luxuryExpenses / totalExpenses) * 100).toFixed(0) : 0}% of expenses</span>
          </div>
        </div>
      </div>

      {/* Main section */}
      <div className="section-card">
        <div className="section-title" style={{ marginBottom: 20 }}>
          <span>Expense Tracker</span>
          <button className="btn btn-primary btn-sm" onClick={() => setIsModalOpen(true)}>
            <Plus size={16} /> Add Expense
          </button>
        </div>

        {/* Filters and Search Bar */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search size={18} style={{ position: 'absolute', left: 12, top: 11, color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search expenses..." 
              className="form-control"
              style={{ paddingLeft: 38 }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="tab-filter-container" style={{ marginBottom: 0 }}>
            <button 
              className={`tab-filter-btn ${categoryFilter === 'All' ? 'active' : ''}`}
              onClick={() => setCategoryFilter('All')}
            >
              All Categories
            </button>
            {categories.map(cat => (
              <button 
                key={cat}
                className={`tab-filter-btn ${categoryFilter === cat ? 'active' : ''}`}
                onClick={() => setCategoryFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="tab-filter-container" style={{ marginBottom: 0 }}>
            <button 
              className={`tab-filter-btn ${typeFilter === 'All' ? 'active' : ''}`}
              onClick={() => setTypeFilter('All')}
            >
              All Types
            </button>
            <button 
              className={`tab-filter-btn ${typeFilter === 'Necessary' ? 'active' : ''}`}
              onClick={() => setTypeFilter('Necessary')}
            >
              Necessary
            </button>
            <button 
              className={`tab-filter-btn ${typeFilter === 'Luxury' ? 'active' : ''}`}
              onClick={() => setTypeFilter('Luxury')}
            >
              Luxury
            </button>
          </div>
        </div>

        {/* Expenses Table */}
        <div className="table-container">
          {filteredExpenses.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
              No expenses match the selected filters.
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>DATE</th>
                  <th>CATEGORY</th>
                  <th>DESCRIPTION</th>
                  <th>AMOUNT</th>
                  <th>TYPE</th>
                  <th style={{ textAlign: 'right' }}>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.map((item) => (
                  <tr key={item.id}>
                    <td style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Calendar size={14} style={{ color: 'var(--text-muted)' }} />
                      {item.date}
                    </td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Tag size={14} style={{ color: 'var(--color-primary)' }} />
                        {item.category}
                      </span>
                    </td>
                    <td>{item.description}</td>
                    <td style={{ fontWeight: 600 }}>₹{Number(item.amount).toLocaleString()}</td>
                    <td>
                      <span className={`badge badge-${item.type.toLowerCase()}`}>
                        {item.type}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button 
                        onClick={() => onDeleteExpense(item.id)}
                        style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add Expense Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Expense">
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Amount (₹)</label>
              <input 
                type="number" 
                className="form-control" 
                placeholder="500"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Category</label>
              <select 
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="What was this for?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Date</label>
              <input 
                type="date" 
                className="form-control"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Time</label>
              <input 
                type="time" 
                className="form-control"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Expense Type</label>
            <div style={{ display: 'flex', gap: 16, marginTop: 6 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: 'var(--text-primary)' }}>
                <input 
                  type="radio" 
                  name="expenseType" 
                  checked={expenseType === 'Necessary'}
                  onChange={() => setExpenseType('Necessary')}
                />
                <ShieldCheck size={16} style={{ color: 'var(--color-success)' }} />
                Necessary (Bills, Food, Rent)
              </label>
              
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: 'var(--text-primary)' }}>
                <input 
                  type="radio" 
                  name="expenseType" 
                  checked={expenseType === 'Luxury'}
                  onChange={() => setExpenseType('Luxury')}
                />
                <ShoppingCart size={16} style={{ color: 'var(--color-purple)' }} />
                Luxury (Outing, Subscriptions)
              </label>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Expense
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
