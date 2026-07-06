import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Receipt, 
  Coins, 
  CheckCircle,
  AlertCircle
} from 'lucide-react';

export default function Dashboard({ 
  salary, 
  expenses, 
  loans, 
  budgets, 
  savings, 
  lending 
}) {
  // Calculations
  const totalExpenses = expenses.reduce((sum, item) => sum + Number(item.amount), 0);
  const totalEMIs = loans.reduce((sum, item) => sum + Number(item.emi), 0);
  const netSavings = salary - totalExpenses - totalEMIs;
  const savingsRate = ((netSavings / salary) * 100).toFixed(0);
  const expenseRate = ((totalExpenses / salary) * 100).toFixed(0);
  const emiRate = ((totalEMIs / salary) * 100).toFixed(0);
  
  // Salary Utilization Bar
  const utilizedRate = (( (totalExpenses + totalEMIs) / salary) * 100).toFixed(0);

  // SVG Doughnut Chart Calculation
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  
  const segments = [
    { value: totalExpenses, color: '#10b981', label: 'Expenses' },
    { value: totalEMIs, color: '#8b5cf6', label: 'EMIs' },
    { value: Math.max(0, netSavings), color: '#6366f1', label: 'Savings' }
  ];
  
  const totalSegmentsValue = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  let accumulatedOffset = 0;

  // SVG Line Chart Data
  const monthlyTrends = [
    { month: 'Oct', amount: 10000 },
    { month: 'Nov', amount: 12000 },
    { month: 'Dec', amount: 15000 },
    { month: 'Jan', amount: 8500 },
    { month: 'Feb', amount: 11200 },
    { month: 'Mar', amount: totalExpenses }
  ];

  // Map monthly data to line coordinates
  const chartWidth = 500;
  const chartHeight = 150;
  const paddingX = 40;
  const paddingY = 20;
  
  const maxAmount = Math.max(...monthlyTrends.map(d => d.amount), 16000) * 1.1;
  const points = monthlyTrends.map((d, index) => {
    const x = paddingX + (index * (chartWidth - 2 * paddingX) / (monthlyTrends.length - 1));
    const y = chartHeight - paddingY - (d.amount * (chartHeight - 2 * paddingY) / maxAmount);
    return { x, y, month: d.month, amount: d.amount };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = points.length ? `${linePath} L ${points[points.length - 1].x} ${chartHeight - paddingY} L ${points[0].x} ${chartHeight - paddingY} Z` : '';

  return (
    <div>
      {/* Metrics Cards */}
      <div className="card-grid">
        <div className="card card-glowing">
          <div className="card-header">
            <span>MONTHLY SALARY</span>
            <div className="card-header-icon icon-info">
              <Wallet size={18} />
            </div>
          </div>
          <div className="card-value">₹{salary.toLocaleString()}</div>
          <div className="card-footer">
            <span className="trend-up">★ Healthy</span>
            <span>19 Mar 2026</span>
          </div>
        </div>

        <div className="card card-glowing-green">
          <div className="card-header">
            <span>TOTAL EXPENSES</span>
            <div className="card-header-icon icon-success">
              <Receipt size={18} />
            </div>
          </div>
          <div className="card-value">₹{totalExpenses.toLocaleString()}</div>
          <div className="card-footer">
            <span className={expenseRate < 30 ? "trend-up" : "trend-down"}>
              {expenseRate}% of salary
            </span>
            <span>Current Month</span>
          </div>
        </div>

        <div className="card card-glowing-warning">
          <div className="card-header">
            <span>TOTAL EMIs</span>
            <div className="card-header-icon icon-purple">
              <Coins size={18} />
            </div>
          </div>
          <div className="card-value">₹{totalEMIs.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</div>
          <div className="card-footer">
            <span className="trend-down">-{emiRate}% monthly</span>
            <span>2 Active Loans</span>
          </div>
        </div>

        <div className="card card-glowing">
          <div className="card-header">
            <span>NET SAVINGS</span>
            <div className="card-header-icon icon-primary">
              <CheckCircle size={18} />
            </div>
          </div>
          <div className="card-value">₹{netSavings.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</div>
          <div className="card-footer">
            <span className="trend-up">+{savingsRate}% rate</span>
            <span>54% savings rate</span>
          </div>
        </div>
      </div>

      {/* Salary Utilization Bar */}
      <div className="section-card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.9rem', fontWeight: 600 }}>
          <span>Salary Utilization</span>
          <span style={{ color: utilizedRate > 50 ? 'var(--color-warning)' : 'var(--color-success)' }}>
            {utilizedRate}% used
          </span>
        </div>
        
        {/* Visual Stacked Progress Bar */}
        <div className="progress-bar-container" style={{ height: 16 }}>
          <div style={{ display: 'flex', width: '100%', height: '100%' }}>
            <div style={{ 
              width: `${(totalExpenses / salary) * 100}%`, 
              background: 'var(--color-success)', 
              height: '100%',
              transition: 'width 0.4s' 
            }} title="Expenses" />
            <div style={{ 
              width: `${(totalEMIs / salary) * 100}%`, 
              background: 'var(--color-purple)', 
              height: '100%',
              transition: 'width 0.4s' 
            }} title="EMIs" />
            <div style={{ 
              width: `${(netSavings / salary) * 100}%`, 
              background: 'var(--color-primary)', 
              height: '100%',
              transition: 'width 0.4s' 
            }} title="Savings" />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 16, marginTop: 12, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: 'var(--color-success)' }}></span>
            Expenses: ₹{totalExpenses.toLocaleString()} ({expenseRate}%)
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: 'var(--color-purple)' }}></span>
            EMIs: ₹{totalEMIs.toLocaleString('en-IN', { maximumFractionDigits: 1 })} ({emiRate}%)
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: 'var(--color-primary)' }}></span>
            Savings: ₹{netSavings.toLocaleString('en-IN', { maximumFractionDigits: 1 })} ({savingsRate}%)
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="sections-grid">
        {/* Spending Trends Line Chart */}
        <div className="section-card">
          <h3 className="section-title">Spending Trends (Last 6 Months)</h3>
          <div className="chart-container">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="chart-svg">
              {/* Y Axis Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
                const y = paddingY + r * (chartHeight - 2 * paddingY);
                const value = Math.round(maxAmount * (1 - r));
                return (
                  <g key={i}>
                    <line x1={paddingX} y1={y} x2={chartWidth - paddingX} y2={y} className="chart-grid-line" />
                    <text x={paddingX - 8} y={y + 4} className="chart-axis-text" textAnchor="end">
                      ₹{value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}
                    </text>
                  </g>
                );
              })}
              
              {/* X Axis Labels */}
              {points.map((p, i) => (
                <text key={i} x={p.x} y={chartHeight - 4} className="chart-axis-text" textAnchor="middle">
                  {p.month}
                </text>
              ))}

              {/* Gradient Area under line */}
              <defs>
                <linearGradient id="areaGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path d={areaPath} fill="url(#areaGlow)" />

              {/* Main Line */}
              <path d={linePath} className="chart-line" />

              {/* Data Dots */}
              {points.map((p, i) => (
                <g key={i}>
                  <circle cx={p.x} cy={p.y} r={5} className="chart-dot" />
                  <title>{p.month}: ₹{p.amount.toLocaleString()}</title>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Salary Allocation Doughnut Chart */}
        <div className="section-card">
          <h3 className="section-title">Salary Allocation</h3>
          <div className="chart-container" style={{ height: 260, flexDirection: 'column' }}>
            <svg width="150" height="150" viewBox="0 0 150 150" style={{ transform: 'rotate(-90deg)', overflow: 'visible' }}>
              {segments.map((seg, i) => {
                const percentage = seg.value / totalSegmentsValue;
                const dashArray = circumference;
                const dashOffset = circumference - (percentage * circumference);
                const rotation = (accumulatedOffset / totalSegmentsValue) * 360;
                accumulatedOffset += seg.value;
                
                return (
                  <circle
                    key={i}
                    cx="75"
                    cy="75"
                    r={radius}
                    fill="transparent"
                    stroke={seg.color}
                    strokeWidth="18"
                    strokeDasharray={dashArray}
                    strokeDashoffset={dashOffset}
                    style={{
                      transformOrigin: '75px 75px',
                      transform: `rotate(${rotation}deg)`,
                      transition: 'stroke-dashoffset 0.5s ease-in-out'
                    }}
                  />
                );
              })}
              {/* Inner Circle for Doughnut center */}
              <circle cx="75" cy="75" r={radius - 9} fill="var(--bg-secondary)" />
            </svg>
            
            {/* Legend */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%', marginTop: 12 }}>
              {segments.map((seg, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: seg.color }}></span>
                    <span>{seg.label}</span>
                  </div>
                  <span style={{ fontWeight: 600 }}>
                    {((seg.value / totalSegmentsValue) * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="sections-grid">
        {/* Active Loans */}
        <div className="section-card">
          <h3 className="section-title">Active Loans</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {loans.map((loan, idx) => {
              const paidPercent = (((loan.principal - loan.outstanding) / loan.principal) * 100).toFixed(1);
              return (
                <div key={idx} style={{ paddingBottom: idx === loans.length - 1 ? 0 : 16, borderBottom: idx === loans.length - 1 ? 'none' : '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <div>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>{loan.name}</h4>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Interest: {loan.rate}% | Monthly EMI: ₹{loan.emi.toLocaleString()}</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>₹{loan.outstanding.toLocaleString()}</span>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{paidPercent}% paid</div>
                    </div>
                  </div>
                  <div className="progress-bar-container">
                    <div 
                      className={`progress-bar ${idx === 0 ? 'bg-primary' : 'bg-info'}`} 
                      style={{ width: `${paidPercent}%` }} 
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Smart Insights & Collections */}
        <div className="section-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <h3 className="section-title">Smart Insights</h3>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.15)', padding: 12, borderRadius: 'var(--border-radius-md)' }}>
              <AlertCircle size={20} style={{ color: 'var(--color-warning)', flexShrink: 0, marginTop: 2 }} />
              <div>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-warning)' }}>Higher spending category</h4>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>Entertainment is your highest spending category this month. Consider reducing this to grow savings.</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="section-title" style={{ fontSize: '1rem', marginBottom: 12 }}>Pending Collections</h3>
            <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px dashed var(--border-color)', borderRadius: 'var(--border-radius-md)', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              All collections done!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
