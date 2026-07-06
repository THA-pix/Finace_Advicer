import React, { useState } from 'react';
import { Plus, Goal, Calendar, Trash2, ShieldAlert } from 'lucide-react';
import Modal from '../components/Modal';

export default function Savings({ savings, onAddGoal, onDeleteGoal, onUpdateSavedAmount }) {
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [selectedGoalIdx, setSelectedGoalIdx] = useState(0);

  // Form Goal States
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [targetDate, setTargetDate] = useState('');

  // Form Deposit States
  const [depositAmount, setDepositAmount] = useState('');

  const handleGoalSubmit = (e) => {
    e.preventDefault();
    if (!name || !target || !targetDate) return;

    const formattedDate = targetDate.split('-').reverse().join('/'); // DD/MM/YYYY
    const newGoal = {
      id: Date.now(),
      name,
      target: Number(target),
      saved: 0,
      targetDate: formattedDate
    };

    onAddGoal(newGoal);
    setName('');
    setTarget('');
    setTargetDate('');
    setIsGoalModalOpen(false);
  };

  const handleDepositSubmit = (e) => {
    e.preventDefault();
    if (!depositAmount || Number(depositAmount) <= 0) return;

    onUpdateSavedAmount(savings[selectedGoalIdx].id, Number(depositAmount));
    setDepositAmount('');
    setIsDepositModalOpen(false);
  };

  const calculateMonthsLeft = (dateStr) => {
    // Basic date parsing DD/MM/YYYY
    const parts = dateStr.split('/');
    if (parts.length !== 3) return 12;
    const targetDateObj = new Date(parts[2], parts[1] - 1, parts[0]);
    const currentDate = new Date();
    
    const diffTime = Math.abs(targetDateObj - currentDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const months = Math.ceil(diffDays / 30.4);
    return Math.max(1, months);
  };

  return (
    <div>
      <div className="section-card">
        <div className="section-title">
          <span>Savings Goals</span>
          <button className="btn btn-primary btn-sm" onClick={() => setIsGoalModalOpen(true)}>
            <Plus size={16} /> New Goal
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20 }}>
          {savings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
              No savings goals created. Add one to start tracking your targets!
            </div>
          ) : (
            savings.map((goal, idx) => {
              const remaining = goal.target - goal.saved;
              const percent = ((goal.saved / goal.target) * 100).toFixed(0);
              const monthsLeft = calculateMonthsLeft(goal.targetDate);
              const monthlyNeeded = remaining > 0 ? (remaining / monthsLeft).toFixed(0) : 0;

              return (
                <div 
                  key={goal.id || idx}
                  style={{ 
                    border: '1px solid var(--border-color)', 
                    borderRadius: 'var(--border-radius-lg)', 
                    padding: 22, 
                    background: 'rgba(255,255,255,0.01)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Goal size={18} style={{ color: 'var(--color-primary)' }} />
                        {goal.name}
                      </h4>
                      <div style={{ display: 'flex', gap: 12, marginTop: 4, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Calendar size={12} /> Target Date: {goal.targetDate}
                        </span>
                        <span>({monthsLeft} months left)</span>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', gap: 12 }}>
                      <button 
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          setSelectedGoalIdx(idx);
                          setIsDepositModalOpen(true);
                        }}
                      >
                        Add Savings
                      </button>
                      <button 
                        onClick={() => onDeleteGoal(goal.id)}
                        style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 6 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Saved: ₹{goal.saved.toLocaleString()} of ₹{goal.target.toLocaleString()}</span>
                    <span style={{ fontWeight: 600 }}>₹{remaining.toLocaleString()} remaining</span>
                  </div>

                  <div className="progress-bar-container" style={{ height: 12 }}>
                    <div 
                      className="progress-bar bg-success"
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginTop: 8, color: 'var(--text-secondary)' }}>
                    <span>{percent}% completed</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <ShieldAlert size={12} style={{ color: 'var(--color-info)' }} />
                      Monthly needed: <strong style={{ color: 'var(--text-primary)' }}>₹{Number(monthlyNeeded).toLocaleString()}</strong>
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Add Goal Modal */}
      <Modal isOpen={isGoalModalOpen} onClose={() => setIsGoalModalOpen(false)} title="Create New Savings Goal">
        <form onSubmit={handleGoalSubmit}>
          <div className="form-group">
            <label>Goal Name</label>
            <input 
              type="text" 
              className="form-control"
              placeholder="e.g. New Car"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Target Amount (₹)</label>
            <input 
              type="number" 
              className="form-control"
              placeholder="1000000"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Target Date</label>
            <input 
              type="date" 
              className="form-control"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setIsGoalModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Goal
            </button>
          </div>
        </form>
      </Modal>

      {/* Deposit Savings Modal */}
      <Modal isOpen={isDepositModalOpen} onClose={() => setIsDepositModalOpen(false)} title="Deposit to Savings Goal">
        {savings[selectedGoalIdx] && (
          <form onSubmit={handleDepositSubmit}>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
              Adding funds to <strong>{savings[selectedGoalIdx].name}</strong> goal (Current savings: ₹{savings[selectedGoalIdx].saved.toLocaleString()}).
            </p>

            <div className="form-group">
              <label>Amount to Add (₹)</label>
              <input 
                type="number" 
                className="form-control"
                placeholder="e.g. 5000"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                required
              />
            </div>

            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setIsDepositModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Add Deposit
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
