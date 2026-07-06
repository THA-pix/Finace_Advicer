import React, { useState } from 'react';
import { Plus, Calculator, Calendar, Percent, Sparkles, AlertCircle, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';

export default function Loans({ loans, onAddLoan, onDeleteLoan }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSimulateOpen, setIsSimulateOpen] = useState(false);
  const [selectedLoanIdx, setSelectedLoanIdx] = useState(0);
  const [extraPayment, setExtraPayment] = useState('1000');
  
  // Form states
  const [name, setName] = useState('');
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('');
  const [outstanding, setOutstanding] = useState('');
  const [emi, setEmi] = useState('');
  const [duration, setDuration] = useState('');

  const totalOutstanding = loans.reduce((sum, item) => sum + Number(item.outstanding), 0);
  const totalEMI = loans.reduce((sum, item) => sum + Number(item.emi), 0);

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!name || !principal || !rate || !outstanding || !emi || !duration) return;
    
    const newLoan = {
      id: Date.now(),
      name,
      principal: Number(principal),
      rate: Number(rate),
      outstanding: Number(outstanding),
      emi: Number(emi),
      duration: `${duration} months`
    };

    onAddLoan(newLoan);
    setName('');
    setPrincipal('');
    setRate('');
    setOutstanding('');
    setEmi('');
    setDuration('');
    setIsModalOpen(false);
  };

  const getSimulatedResult = () => {
    if (loans.length === 0 || !loans[selectedLoanIdx]) return null;
    const loan = loans[selectedLoanIdx];
    const extraVal = Number(extraPayment);
    if (!extraVal || extraVal <= 0) return null;

    const originalMonths = parseFloat(loan.duration) || 12;
    const ratePerMonth = (loan.rate / 100) / 12;
    
    // Simple mock calculation for simulation to display realistic numbers
    const newMonths = Math.max(1, Math.round(originalMonths * (loan.emi / (loan.emi + extraVal))));
    const monthsSaved = Math.max(0, Math.round(originalMonths - newMonths));
    const interestSaved = Math.round(monthsSaved * loan.emi * 0.7); // Mock factor representing interest proportion saved

    return {
      monthsSaved,
      interestSaved,
      newMonths
    };
  };

  const simulation = getSimulatedResult();

  return (
    <div>
      {/* Top Metrics */}
      <div className="card-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 24 }}>
        <div className="card card-glowing-warning">
          <div className="card-header">
            <span>ACTIVE LOANS</span>
          </div>
          <div className="card-value">{loans.length} Loans</div>
          <div className="card-footer">
            <span>Home + Education Loan</span>
          </div>
        </div>

        <div className="card card-glowing">
          <div className="card-header">
            <span>TOTAL OUTSTANDING</span>
          </div>
          <div className="card-value">₹{totalOutstanding.toLocaleString()}</div>
          <div className="card-footer">
            <span>Principal remaining</span>
          </div>
        </div>

        <div className="card card-glowing-warning">
          <div className="card-header">
            <span>MONTHLY EMI</span>
          </div>
          <div className="card-value">₹{totalEMI.toLocaleString('en-IN', { maximumFractionDigits: 1 })}</div>
          <div className="card-footer">
            <span>Due on 1st of every month</span>
          </div>
        </div>
      </div>

      <div className="sections-grid">
        {/* Loan list */}
        <div className="section-card">
          <div className="section-title">
            <span>Loan Management</span>
            <button className="btn btn-primary btn-sm" onClick={() => setIsModalOpen(true)}>
              <Plus size={16} /> Add Loan
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {loans.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                No active loans.
              </div>
            ) : (
              loans.map((loan, idx) => {
                const paidPercent = (((loan.principal - loan.outstanding) / loan.principal) * 100).toFixed(1);
                return (
                  <div key={loan.id || idx} style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-lg)', padding: 18, background: 'rgba(255,255,255,0.01)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                      <div>
                        <h4 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>{loan.name}</h4>
                        <div style={{ display: 'flex', gap: 12, marginTop: 4, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Percent size={12} /> Rate: {loan.rate}%
                          </span>
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Calendar size={12} /> Duration: {loan.duration}
                          </span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        <button 
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setSelectedLoanIdx(idx);
                            setIsSimulateOpen(true);
                          }}
                        >
                          <Calculator size={14} /> Simulate
                        </button>
                        <button 
                          className="btn btn-secondary btn-sm"
                          onClick={() => alert(`Scheduled payment reminder for ${loan.name}`)}
                        >
                          Schedule
                        </button>
                        <button 
                          onClick={() => onDeleteLoan(loan.id)}
                          style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer', marginLeft: 4 }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.85rem' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Outstanding: ₹{loan.outstanding.toLocaleString()}</span>
                      <span style={{ fontWeight: 600 }}>Principal: ₹{loan.principal.toLocaleString()}</span>
                    </div>

                    <div className="progress-bar-container" style={{ height: 10 }}>
                      <div 
                        className={`progress-bar ${idx === 0 ? 'bg-primary' : 'bg-info'}`} 
                        style={{ width: `${paidPercent}%` }} 
                      />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      <span>{paidPercent}% paid</span>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Monthly EMI: ₹{loan.emi.toLocaleString()}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* AI Repayment suggestions */}
        <div className="section-card">
          <div className="section-title">
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={18} style={{ color: 'var(--color-warning)' }} />
              AI Repayment Suggestions
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Avalanche Strategy */}
            <div style={{ padding: 16, border: '1px solid rgba(99, 102, 241, 0.2)', borderRadius: 'var(--border-radius-md)', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.05), transparent)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-primary)' }}>Avalanche Strategy</h4>
                <span className="badge badge-necessary" style={{ textTransform: 'uppercase' }}>Recommended</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                Pay <strong>₹7,500 extra/month</strong> on your Education Loan (highest interest rate of 8.5%).
              </p>
              <div style={{ marginTop: 12, display: 'flex', gap: 16, fontSize: '0.75rem' }}>
                <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>Save ₹1,19,150.37</span>
                <span style={{ color: 'var(--color-info)' }}>Closes 6 months early</span>
              </div>
            </div>

            {/* Snowball Strategy */}
            <div style={{ padding: 16, border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: 'var(--border-radius-md)', background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.05), transparent)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-success)' }}>Snowball Strategy</h4>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                Pay <strong>₹520 extra</strong> on your Education Loan to close it first in 44 months.
              </p>
              <div style={{ marginTop: 12, display: 'flex', gap: 16, fontSize: '0.75rem' }}>
                <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>Frees up ₹4,103.31/month</span>
                <span style={{ color: 'var(--color-info)' }}>Snowballs into Home Loan</span>
              </div>
            </div>

            {/* Want advisor details */}
            <div style={{ display: 'flex', gap: 10, background: 'rgba(6, 182, 212, 0.08)', border: '1px solid rgba(6, 182, 212, 0.15)', padding: 12, borderRadius: 'var(--border-radius-md)' }}>
              <AlertCircle size={16} style={{ color: 'var(--color-info)', flexShrink: 0, marginTop: 2 }} />
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                <strong>Want deeper advice?</strong> Ask our conversational AI Advisor tab for personalized pay-off schedules.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Add Loan Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Loan">
        <form onSubmit={handleAddSubmit}>
          <div className="form-group">
            <label>Loan Name</label>
            <input 
              type="text" 
              className="form-control"
              placeholder="e.g. Car Loan"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Principal Amount (₹)</label>
              <input 
                type="number" 
                className="form-control"
                placeholder="300000"
                value={principal}
                onChange={(e) => setPrincipal(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Interest Rate (%)</label>
              <input 
                type="number" 
                step="0.01"
                className="form-control"
                placeholder="7.5"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Outstanding Amount (₹)</label>
              <input 
                type="number" 
                className="form-control"
                placeholder="250000"
                value={outstanding}
                onChange={(e) => setOutstanding(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Monthly EMI (₹)</label>
              <input 
                type="number" 
                className="form-control"
                placeholder="5500"
                value={emi}
                onChange={(e) => setEmi(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Duration remaining (Months)</label>
            <input 
              type="number" 
              className="form-control"
              placeholder="48"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Loan
            </button>
          </div>
        </form>
      </Modal>

      {/* Simulate Modal */}
      <Modal isOpen={isSimulateOpen} onClose={() => setIsSimulateOpen(false)} title="Simulate Extra Repayment">
        {loans[selectedLoanIdx] && (
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
              Simulating extra monthly payments for <strong>{loans[selectedLoanIdx].name}</strong> (Outstanding: ₹{loans[selectedLoanIdx].outstanding.toLocaleString()}, EMI: ₹{loans[selectedLoanIdx].emi.toLocaleString()}).
            </p>

            <div className="form-group">
              <label>Extra Payment per Month (₹)</label>
              <input 
                type="number" 
                className="form-control"
                value={extraPayment}
                onChange={(e) => setExtraPayment(e.target.value)}
              />
            </div>

            {simulation && (
              <div style={{ marginTop: 20, padding: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-md)' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-info)', marginBottom: 12 }}>Simulation Summary:</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.8rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Months Saved:</span>
                    <span style={{ fontWeight: 600, color: 'var(--color-success)' }}>{simulation.monthsSaved} Months</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Estimated Interest Saved:</span>
                    <span style={{ fontWeight: 600, color: 'var(--color-success)' }}>₹{simulation.interestSaved.toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>New Repayment Duration:</span>
                    <span style={{ fontWeight: 600 }}>{simulation.newMonths} Months</span>
                  </div>
                </div>
              </div>
            )}

            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setIsSimulateOpen(false)}>
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
