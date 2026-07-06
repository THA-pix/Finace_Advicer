import React, { useState } from 'react';
import { Plus, Edit2, AlertTriangle, AlertCircle, CheckCircle2 } from 'lucide-react';
import Modal from '../components/Modal';

export default function Budgets({ budgets, expenses, onUpdateBudget }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('Food');
  const [limit, setLimit] = useState('');

  const categories = Object.keys(budgets);

  // Group expenses by category
  const expenseSummary = categories.reduce((summary, cat) => {
    summary[cat] = expenses
      .filter(item => item.category === cat)
      .reduce((sum, item) => sum + Number(item.amount), 0);
    return summary;
  }, {});

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!limit || Number(limit) <= 0) return alert('Please enter a valid budget limit.');
    
    onUpdateBudget(selectedCategory, Number(limit));
    setLimit('');
    setIsModalOpen(false);
  };

  const getStatusColorClass = (used, limit) => {
    const ratio = used / limit;
    if (ratio >= 0.85) return 'bg-danger';
    if (ratio >= 0.6) return 'bg-warning';
    return 'bg-success';
  };

  const getStatusText = (used, limit) => {
    const ratio = used / limit;
    if (used > limit) return 'Over budget';
    if (ratio >= 0.85) return 'High';
    return 'Healthy';
  };

  const getStatusIcon = (used, limit) => {
    const ratio = used / limit;
    if (used > limit) return <AlertTriangle size={16} style={{ color: 'var(--color-danger)' }} />;
    if (ratio >= 0.85) return <AlertCircle size={16} style={{ color: 'var(--color-warning)' }} />;
    return <CheckCircle2 size={16} style={{ color: 'var(--color-success)' }} />;
  };

  return (
    <div>
      <div className="section-card">
        <div className="section-title">
          <span>Budget Monitor</span>
          <button className="btn btn-primary btn-sm" onClick={() => setIsModalOpen(true)}>
            <Plus size={16} /> Set Budget
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20 }}>
          {categories.map((cat) => {
            const used = expenseSummary[cat] || 0;
            const catLimit = budgets[cat] || 1;
            const percent = ((used / catLimit) * 100).toFixed(0);
            
            return (
              <div 
                key={cat}
                style={{ 
                  border: '1px solid var(--border-color)', 
                  borderRadius: 'var(--border-radius-lg)', 
                  padding: 20, 
                  background: 'rgba(255,255,255,0.01)',
                  position: 'relative'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 600 }}>{cat} Budget</h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      Used: ₹{used.toLocaleString()} of ₹{catLimit.toLocaleString()}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', fontWeight: 600 }}>
                      {getStatusIcon(used, catLimit)}
                      <span style={{ color: used > catLimit ? 'var(--color-danger)' : (used/catLimit >= 0.85 ? 'var(--color-warning)' : 'var(--color-success)') }}>
                        {getStatusText(used, catLimit)}
                      </span>
                    </div>
                    <button 
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setSelectedCategory(cat);
                        setLimit(catLimit);
                        setIsModalOpen(true);
                      }}
                      style={{ padding: '4px 8px' }}
                    >
                      <Edit2 size={12} />
                    </button>
                  </div>
                </div>

                <div className="progress-bar-container" style={{ height: 12 }}>
                  <div 
                    className={`progress-bar ${getStatusColorClass(used, catLimit)}`}
                    style={{ width: `${Math.min(100, Number(percent))}%` }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 8 }}>
                  <span>{percent}% spent</span>
                  <span>₹{Math.max(0, catLimit - used).toLocaleString()} remaining</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Set Budget Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Set Budget Limit">
        <form onSubmit={handleFormSubmit}>
          <div className="form-group">
            <label>Category</label>
            <select 
              className="form-control"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Monthly Limit (₹)</label>
            <input 
              type="number" 
              className="form-control"
              placeholder="e.g. 5000"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Update Budget
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
