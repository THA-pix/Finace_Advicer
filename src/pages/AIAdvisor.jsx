import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';

export default function AIAdvisor({ 
  expenses, 
  loans, 
  budgets, 
  salary, 
  chatHistory, 
  onSendMessage 
}) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const totalExpenses = expenses.reduce((sum, item) => sum + Number(item.amount), 0);
  const totalEMIs = loans.reduce((sum, item) => sum + Number(item.emi), 0);
  const netSavings = salary - totalExpenses - totalEMIs;

  const quickQuestions = [
    "Which loan should I pay first?",
    "How to reduce my interest?",
    "What expenses can I cut?",
    "Give me a monthly plan"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  const generateAIResponse = (text) => {
    const query = text.toLowerCase();
    
    if (query.includes('expense') || query.includes('cut')) {
      const luxury = expenses.filter(e => e.type === 'Luxury');
      const luxuryTotal = luxury.reduce((sum, e) => sum + e.amount, 0);
      const foodTotal = expenses.filter(e => e.category === 'Food').reduce((sum, e) => sum + e.amount, 0);
      const rentTotal = expenses.filter(e => e.category === 'Rent').reduce((sum, e) => sum + e.amount, 0);
      const shoppingTotal = expenses.filter(e => e.category === 'Shopping').reduce((sum, e) => sum + e.amount, 0);
      
      let responseText = `<p>Since your current spending is very low, any cuts will be small but can still contribute to your aggressive repayment:</p>
      <ul>
        <li><strong>Food:</strong> You're spending ₹${foodTotal.toLocaleString()} on food. Consider reducing this by ₹1,000 per month by packing lunch more often or grocery prepping.</li>
        <li><strong>Rent:</strong> Rent is fixed at ₹${rentTotal.toLocaleString()}/month. No immediate cuts here.</li>
        <li><strong>Shopping:</strong> You've spent ₹${shoppingTotal.toLocaleString()} on shopping. This category is fully discretionary. Try delaying shopping purchases by 30 days to filter out impulses.</li>
      </ul>
      <p><strong>Total Potential Monthly Savings:</strong> ₹${(1000 + (shoppingTotal > 500 ? 500 : 0)).toLocaleString()}</p>
      <p><strong>Action Plan for Expense Cuts:</strong></p>
      <ol>
        <li>Reduce food expenses by ₹1,000/month.</li>
        <li>Limit shopping expenditures to ₹500/month.</li>
      </ol>
      <p>By allocating an extra ₹1,500/month to your education loan, you will save approximately ₹12,000 in interest payments overall.</p>
      <p>This is the most impactful step you can take right now to reduce your overall interest burden.</p>`;
      return responseText;
    } 
    
    if (query.includes('loan') || query.includes('pay first') || query.includes('repay')) {
      if (loans.length === 0) {
        return `<p>You do not have any active loans listed in the system! Good job keeping yourself debt-free. Let me know if you plan to take one or need help with general budgeting.</p>`;
      }
      
      // Sort loans by rate desc (Avalanche)
      const sortedByRate = [...loans].sort((a, b) => b.rate - a.rate);
      const topLoan = sortedByRate[0];

      return `<p>For your active loans, I recommend the <strong>Debt Avalanche Method</strong> (targeting the highest interest rate first):</p>
      <ol>
        <li><strong>Prioritize "${topLoan.name}":</strong> This loan has your highest interest rate of <strong>${topLoan.rate}%</strong>. Focus all extra payments here.</li>
        <li><strong>Maintain Minimums:</strong> Keep paying the regular EMIs for other loans (such as Home Loan) while routing every extra rupee to the ${topLoan.name}.</li>
        <li><strong>Simulate extra payments:</strong> By adding just ₹1,000 extra per month to your ${topLoan.name}, you could shorten the tenure and save considerable interest.</li>
      </ol>
      <p>Alternatively, the <strong>Debt Snowball Method</strong> suggests paying off the smallest outstanding balance first to build emotional momentum. Let me know if you want to see a payoff schedule for that instead!</p>`;
    }

    if (query.includes('interest')) {
      return `<p>Here are three proven strategies to reduce your interest burden:</p>
      <ul>
        <li><strong>Make Refinancing / Balance Transfers:</strong> If market rates are lower now, check if you can refinance your Home Loan (currently at 7.2%) to a cheaper provider.</li>
        <li><strong>Increase Repayment Frequency:</strong> Switch to bi-weekly EMI payments instead of monthly. This makes one extra full month's payment each year.</li>
        <li><strong>Prepay Principals:</strong> Any windfall or savings (like your remaining ₹${Math.max(0, netSavings).toLocaleString()} monthly net savings) should be routed directly to prepaying the principal of your highest-interest loan.</li>
      </ul>`;
    }

    if (query.includes('plan') || query.includes('monthly')) {
      return `<p>Based on your current salary of <strong>₹${salary.toLocaleString()}</strong>, expenses of <strong>₹${totalExpenses.toLocaleString()}</strong>, and EMIs of <strong>₹${totalEMIs.toLocaleString()}</strong>, here is your monthly financial plan:</p>
      <ul>
        <li><strong>Necessary Bills & Food (50% rule):</strong> Set aside ₹${(salary * 0.5).toLocaleString()} for utilities, groceries, and housing. Currently, you are spending ₹${totalExpenses.toLocaleString()} which is very well optimized!</li>
        <li><strong>Debt Servicing:</strong> You pay ₹${totalEMIs.toLocaleString()} in EMIs (approx. ${((totalEMIs/salary)*100).toFixed(0)}% of your salary). Try not to take any additional debt.</li>
        <li><strong>Extra repayment / emergency fund:</strong> You have <strong>₹${Math.max(0, netSavings).toLocaleString()}</strong> in leftover net savings. I recommend splitting this: 60% towards prepaying your Education Loan principal and 44% towards your emergency index/savings goals.</li>
      </ul>`;
    }

    return `<p>Hello! I am your AI Financial Advisor. I can analyze your active financial data and provide recommendations on:</p>
    <ul>
      <li>Optimizing loan repayments (Avalanche vs Snowball)</li>
      <li>Identifying potential areas to cut expenses</li>
      <li>Creating a monthly savings plan based on your salary of ₹${salary.toLocaleString()}</li>
    </ul>
    <p>Feel free to select one of the quick suggestions or ask a custom question!</p>`;
  };

  const handleSend = (textToSend) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    // User Message
    const userMsg = { sender: 'user', text };
    
    // Process response
    setTimeout(() => {
      const aiReply = generateAIResponse(text);
      const aiMsg = { sender: 'assistant', text: aiReply };
      onSendMessage(userMsg, aiMsg);
    }, 400);

    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-container">
      {/* Messages Scroll Area */}
      <div className="chat-messages">
        {chatHistory.map((msg, index) => (
          <div key={index} className={`chat-message ${msg.sender}`}>
            <div className={`chat-avatar ${msg.sender}`}>
              {msg.sender === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div className="chat-bubble">
              <div dangerouslySetInnerHTML={{ __html: msg.text }} />
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Suggestions Pills */}
      <div className="chat-suggestions">
        {quickQuestions.map((q, idx) => (
          <button 
            key={idx} 
            className="suggestion-pill"
            onClick={() => handleSend(q)}
          >
            <Sparkles size={12} style={{ marginRight: 4, display: 'inline', verticalAlign: 'middle', color: 'var(--color-primary)' }} />
            {q}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <div className="chat-input-area">
        <textarea
          className="chat-input"
          placeholder="Ask about your loans, savings, or budget..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button 
          className="btn btn-primary" 
          onClick={() => handleSend()}
          style={{ height: 46, padding: '0 20px' }}
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
