import React, { useState } from 'react';
import { Plus, HandCoins, Calendar, CheckCircle2, AlertTriangle, User, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';

export default function Lending({ lending, onAddLending, onClearLending, onDeleteLending }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filter, setFilter] = useState('All');

  // Form states
  const [person, setPerson] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));
  const [dueDate, setDueDate] = useState('');
  const [description, setDescription] = useState('');

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!person || !amount || !dueDate) return;

    const formattedDate = date.split('-').reverse().join('/');
    const formattedDueDate = dueDate.split('-').reverse().join('/');

    const newLending = {
      id: Date.now(),
      person,
      amount: Number(amount),
      date: formattedDate,
      dueDate: formattedDueDate,
      description: description || 'Lending money',
      status: 'Pending'
    };

    onAddLending(newLending);
    setPerson('');
    setAmount('');
    setDate(new Date().toISOString().substring(0, 10));
    setDueDate('');
    setDescription('');
    setIsModalOpen(false);
  };

  const totalLent = lending.reduce((sum, item) => sum + Number(item.amount), 0);
  const pendingRecovery = lending
    .filter(item => item.status !== 'Cleared')
    .reduce((sum, item) => sum + Number(item.amount), 0);
  const overdueCount = lending.filter(item => item.status === 'Overdue').length;

  const filteredLending = lending.filter(item => {
    if (filter === 'All') return true;
    return item.status === filter;
  });

  return (
    <div>
      {/* Top Metrics */}
      <div className="card-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 24 }}>
        <div className="card card-glowing-green">
          <div className="card-header">
            <span>PENDING RECOVERY</span>
          </div>
          <div className="card-value">₹{pendingRecovery.toLocaleString()}</div>
          <div className="card-footer">
            <span>Outstanding receivables</span>
          </div>
        </div>

        <div className="card card-glowing">
          <div className="card-header">
            <span>TOTAL LENT</span>
          </div>
          <div className="card-value">₹{totalLent.toLocaleString()}</div>
          <div className="card-footer">
            <span>All-time lent summary</span>
          </div>
        </div>

        <div className="card card-glowing-warning">
          <div className="card-header">
            <span>OVERDUE DEBTS</span>
          </div>
          <div className="card-value">{overdueCount} Items</div>
          <div className="card-footer">
            <span>Past original due date</span>
          </div>
        </div>
      </div>

      <div className="section-card">
        <div className="section-title">
          <span>Lending Tracker</span>
          <button className="btn btn-primary btn-sm" onClick={() => setIsModalOpen(true)}>
            <Plus size={16} /> Log Lending
          </button>
        </div>

        {/* Filters */}
        <div className="tab-filter-container">
          <button className={`tab-filter-btn ${filter === 'All' ? 'active' : ''}`} onClick={() => setFilter('All')}>
            All Logs
          </button>
          <button className={`tab-filter-btn ${filter === 'Pending' ? 'active' : ''}`} onClick={() => setFilter('Pending')}>
            Pending
          </button>
          <button className={`tab-filter-btn ${filter === 'Overdue' ? 'active' : ''}`} onClick={() => setFilter('Overdue')}>
            Overdue
          </button>
          <button className={`tab-filter-btn ${filter === 'Cleared' ? 'active' : ''}`} onClick={() => setFilter('Cleared')}>
            Cleared
          </button>
        </div>

        {/* Table */}
        <div className="table-container">
          {filteredLending.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
              No lending records found.
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>PERSON</th>
                  <th>AMOUNT</th>
                  <th>DATE LENT</th>
                  <th>DUE DATE</th>
                  <th>DESCRIPTION</th>
                  <th>STATUS</th>
                  <th style={{ textAlign: 'right' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredLending.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500 }}>
                        <User size={14} style={{ color: 'var(--color-primary)' }} />
                        {item.person}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>₹{item.amount.toLocaleString()}</td>
                    <td>{item.date}</td>
                    <td style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Calendar size={12} style={{ color: 'var(--text-secondary)' }} />
                      {item.dueDate}
                    </td>
                    <td>{item.description}</td>
                    <td>
                      <span className={`badge ${
                        item.status === 'Cleared' ? 'badge-necessary' : 
                        (item.status === 'Overdue' ? 'badge-luxury' : 'badge-necessary')
                      }`} style={{ 
                        backgroundColor: item.status === 'Cleared' ? 'rgba(16, 185, 129, 0.12)' : (item.status === 'Overdue' ? 'rgba(239, 68, 68, 0.12)' : 'rgba(245, 158, 11, 0.12)'),
                        color: item.status === 'Cleared' ? 'var(--color-success)' : (item.status === 'Overdue' ? 'var(--color-danger)' : 'var(--color-warning)'),
                        border: 'none'
                      }}>
                        {item.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 8 }}>
                        {item.status !== 'Cleared' && (
                          <button 
                            className="btn btn-secondary btn-sm"
                            onClick={() => onClearLending(item.id)}
                            style={{ padding: '3px 8px', fontSize: '0.7rem' }}
                          >
                            Mark Cleared
                          </button>
                        )}
                        <button 
                          onClick={() => onDeleteLending(item.id)}
                          style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer' }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Log Lending Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Log Lending Record">
        <form onSubmit={handleFormSubmit}>
          <div className="form-group">
            <label>Person's Name</label>
            <input 
              type="text" 
              className="form-control"
              placeholder="e.g. Friend Name"
              value={person}
              onChange={(e) => setPerson(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Amount (₹)</label>
            <input 
              type="number" 
              className="form-control"
              placeholder="2000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Date Lent</label>
              <input 
                type="date" 
                className="form-control"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Due Date</label>
              <input 
                type="date" 
                className="form-control"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description / Note</label>
            <input 
              type="text" 
              className="form-control"
              placeholder="Travel expense share / Lunch bill share..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Log Record
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
