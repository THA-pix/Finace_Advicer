import React from 'react';
import { Sparkles, LineChart, PieChart, BarChart3, AlertCircle } from 'lucide-react';

export default function Analytics({ expenses, budgets }) {
  const categories = Object.keys(budgets);

  // Group expenses by category
  const expenseSummary = categories.reduce((summary, cat) => {
    summary[cat] = expenses
      .filter(item => item.category === cat)
      .reduce((sum, item) => sum + Number(item.amount), 0);
    return summary;
  }, {});

  const totalExpenses = expenses.reduce((sum, item) => sum + Number(item.amount), 0);

  // Line Chart coordinates (identical mock historical data for March)
  const monthlyTrends = [
    { month: 'Oct', amount: 10000 },
    { month: 'Nov', amount: 12000 },
    { month: 'Dec', amount: 15000 },
    { month: 'Jan', amount: 8500 },
    { month: 'Feb', amount: 11200 },
    { month: 'Mar', amount: totalExpenses }
  ];

  const lineW = 500;
  const lineH = 160;
  const padX = 40;
  const padY = 20;
  const maxVal = Math.max(...monthlyTrends.map(d => d.amount), 16000) * 1.1;

  const points = monthlyTrends.map((d, index) => {
    const x = padX + (index * (lineW - 2 * padX) / (monthlyTrends.length - 1));
    const y = lineH - padY - (d.amount * (lineH - 2 * padY) / maxVal);
    return { x, y, month: d.month, amount: d.amount };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = points.length ? `${linePath} L ${points[points.length - 1].x} ${lineH - padY} L ${points[0].x} ${lineH - padY} Z` : '';

  // Doughnut segments calculations
  const colorPalette = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6', '#ec4899', '#3b82f6'];
  const doughnutSegments = categories.map((cat, i) => ({
    label: cat,
    value: expenseSummary[cat] || 0,
    color: colorPalette[i % colorPalette.length]
  })).filter(s => s.value > 0);

  const totalDoughnutValue = doughnutSegments.reduce((sum, s) => sum + s.value, 0) || 1;
  const radius = 55;
  const circumference = 2 * Math.PI * radius;
  let accumulatedOffset = 0;

  // Bar Chart calculations
  const barW = 500;
  const barH = 180;
  const barPadX = 30;
  const barPadY = 25;
  const maxBarVal = Math.max(...categories.map(cat => expenseSummary[cat] || 0), 1000) * 1.1;

  // AI insights logic
  const highestExpenseCat = categories.reduce((a, b) => (expenseSummary[a] || 0) > (expenseSummary[b] || 0) ? a : b);
  const highestAmt = expenseSummary[highestExpenseCat] || 0;

  return (
    <div>
      {/* Visual Analytics grid */}
      <div className="sections-grid">
        
        {/* Monthly Expenditure Trend */}
        <div className="section-card">
          <h3 className="section-title">
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <LineChart size={18} style={{ color: 'var(--color-primary)' }} />
              Monthly Expenditure Trend
            </span>
          </h3>
          <div className="chart-container">
            <svg viewBox={`0 0 ${lineW} ${lineH}`} className="chart-svg">
              {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
                const y = padY + r * (lineH - 2 * padY);
                const val = Math.round(maxVal * (1 - r));
                return (
                  <g key={i}>
                    <line x1={padX} y1={y} x2={lineW - padX} y2={y} className="chart-grid-line" />
                    <text x={padX - 8} y={y + 4} className="chart-axis-text" textAnchor="end">
                      ₹{val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                    </text>
                  </g>
                );
              })}
              {points.map((p, i) => (
                <text key={i} x={p.x} y={lineH - 4} className="chart-axis-text" textAnchor="middle">
                  {p.month}
                </text>
              ))}
              <defs>
                <linearGradient id="analArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path d={areaPath} fill="url(#analArea)" />
              <path d={linePath} className="chart-line" />
              {points.map((p, i) => (
                <g key={i}>
                  <circle cx={p.x} cy={p.y} r={5} className="chart-dot" />
                  <title>{p.month}: ₹{p.amount.toLocaleString()}</title>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Category Distribution (Pie chart) */}
        <div className="section-card">
          <h3 className="section-title">
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <PieChart size={18} style={{ color: 'var(--color-success)' }} />
              Category Distribution
            </span>
          </h3>
          <div className="chart-container" style={{ flexDirection: 'column', height: 260 }}>
            {doughnutSegments.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No expenses recorded yet.</div>
            ) : (
              <>
                <svg width="120" height="120" viewBox="0 0 150 150" style={{ transform: 'rotate(-90deg)', overflow: 'visible' }}>
                  {doughnutSegments.map((seg, i) => {
                    const percentage = seg.value / totalDoughnutValue;
                    const dashArray = circumference;
                    const dashOffset = circumference - (percentage * circumference);
                    const rotation = (accumulatedOffset / totalDoughnutValue) * 360;
                    accumulatedOffset += seg.value;
                    
                    return (
                      <circle
                        key={i}
                        cx="75"
                        cy="75"
                        r={radius}
                        fill="transparent"
                        stroke={seg.color}
                        strokeWidth="16"
                        strokeDasharray={dashArray}
                        strokeDashoffset={dashOffset}
                        style={{
                          transformOrigin: '75px 75px',
                          transform: `rotate(${rotation}deg)`
                        }}
                      />
                    );
                  })}
                  <circle cx="75" cy="75" r={radius - 8} fill="var(--bg-secondary)" />
                </svg>
                
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', marginTop: 16, justifyContent: 'center' }}>
                  {doughnutSegments.map((seg, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem' }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: seg.color }}></span>
                      <span>{seg.label} ({((seg.value / totalDoughnutValue) * 100).toFixed(0)}%)</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="sections-grid">
        {/* Category Comparison (Bar chart) */}
        <div className="section-card">
          <h3 className="section-title">
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BarChart3 size={18} style={{ color: 'var(--color-warning)' }} />
              Category Comparison
            </span>
          </h3>
          <div className="chart-container">
            <svg viewBox={`0 0 ${barW} ${barH}`} className="chart-svg">
              {/* Y Axis line helper */}
              {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
                const y = barPadY + r * (barH - 2 * barPadY);
                return (
                  <line key={i} x1={barPadX} y1={y} x2={barW - barPadX} y2={y} className="chart-grid-line" />
                );
              })}
              
              {/* X Axis Columns */}
              {categories.map((cat, i) => {
                const val = expenseSummary[cat] || 0;
                const percentHeight = val / maxBarVal;
                
                const colW = (barW - 2 * barPadX) / categories.length;
                const x = barPadX + i * colW + colW * 0.15;
                const w = colW * 0.7;
                
                const h = percentHeight * (barH - 2 * barPadY);
                const y = barH - barPadY - h;
                
                const color = colorPalette[i % colorPalette.length];
                
                return (
                  <g key={cat}>
                    {/* Visual Bar */}
                    <rect 
                      x={x} 
                      y={y} 
                      width={w} 
                      height={h} 
                      fill={color} 
                      rx={3}
                      style={{ transition: 'all 0.3s' }}
                    />
                    
                    {/* Amount label on hover/top */}
                    <text 
                      x={x + w/2} 
                      y={y - 6} 
                      className="chart-axis-text" 
                      textAnchor="middle"
                      style={{ fontSize: '0.65rem', fill: 'var(--text-primary)', fontWeight: 600 }}
                    >
                      {val > 0 ? `₹${val}` : ''}
                    </text>
                    
                    {/* X Axis Label */}
                    <text 
                      x={x + w/2} 
                      y={barH - 6} 
                      className="chart-axis-text" 
                      textAnchor="middle"
                      style={{ fontSize: '0.65rem' }}
                    >
                      {cat.substring(0, 5)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* AI Financial Insights */}
        <div className="section-card">
          <h3 className="section-title">
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={18} style={{ color: 'var(--color-info)' }} />
              AI Financial Insights
            </span>
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ padding: 14, background: 'rgba(255, 255, 255, 0.02)', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                <AlertCircle size={16} style={{ color: 'var(--color-warning)' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Highest Spending Category</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                You spent <strong>₹{highestAmt.toLocaleString()}</strong> on <strong>{highestExpenseCat}</strong> this month. This accounts for <strong>{totalExpenses ? ((highestAmt / totalExpenses) * 100).toFixed(0) : 0}%</strong> of your total expenditures.
              </p>
            </div>

            <div style={{ padding: 14, background: 'rgba(255, 255, 255, 0.02)', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                <Sparkles size={16} style={{ color: 'var(--color-primary)' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Budget Warning</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                {Object.keys(budgets).some(cat => (expenseSummary[cat] || 0) > budgets[cat]) ? (
                  <span>You have exceeded your budget limits in some categories! Please adjust spending.</span>
                ) : (
                  <span>All your spending budgets are currently under control. Keep up the good savings discipline!</span>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
