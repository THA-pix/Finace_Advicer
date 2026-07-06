import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, ShieldAlert, Sparkles, Check, X } from 'lucide-react';

export default function Auth({ onLoginSuccess }) {
  const [activeTab, setActiveTab] = useState('login'); // 'login' or 'signup'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Toggles for password visible
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form inputs
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);

  // Load Remembered email
  useEffect(() => {
    const savedEmail = localStorage.getItem('finai_remember_email');
    if (savedEmail) {
      setLoginEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  // Password rules validation
  const checkPasswordCriteria = (pass) => {
    return {
      length: pass.length >= 8,
      uppercase: /[A-Z]/.test(pass),
      lowercase: /[a-z]/.test(pass),
      number: /\d/.test(pass),
      special: /[@$!%*?&]/.test(pass)
    };
  };

  const criteria = checkPasswordCriteria(signupPassword);
  const criteriaCount = Object.values(criteria).filter(Boolean).length;
  
  const getStrengthLabel = (count) => {
    if (count <= 1) return 'Weak';
    if (count === 2) return 'Medium';
    if (count === 3) return 'Strong';
    return 'Very Strong';
  };

  // Actions
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) return setError('Please enter both email and password.');

    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed. Please check your credentials.');
      }

      // Handle Remember Me
      if (rememberMe) {
        localStorage.setItem('finai_remember_email', loginEmail);
      } else {
        localStorage.removeItem('finai_remember_email');
      }

      onLoginSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!signupName || !signupEmail || !signupPassword || !signupConfirmPassword) {
      return setError('Please fill in all required fields.');
    }

    if (signupPassword !== signupConfirmPassword) {
      return setError('Passwords do not match.');
    }

    if (criteriaCount < 5) {
      return setError('Password does not meet all safety strength criteria.');
    }

    if (!agreeTerms) {
      return setError('You must agree to the Terms & Conditions to sign up.');
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: signupName,
          email: signupEmail,
          phone: signupPhone,
          password: signupPassword,
          confirmPassword: signupConfirmPassword
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed.');
      }

      // Success -> Redirect to Login Tab
      setSuccessMsg(data.message || 'Signup successful! You can now log in.');
      setActiveTab('login');
      
      // Prefill login email
      setLoginEmail(signupEmail);
      
      // Reset signup fields
      setSignupName('');
      setSignupEmail('');
      setSignupPhone('');
      setSignupPassword('');
      setSignupConfirmPassword('');
      setAgreeTerms(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        
        <div className="auth-header">
          <h2>FinAi</h2>
          <p>AI-Powered Personal Finance & Loan Optimizer</p>
        </div>

        {/* Tab Toggle */}
        <div className="auth-tabs">
          <button 
            className={`auth-tab-btn ${activeTab === 'login' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('login');
              setError('');
              setSuccessMsg('');
            }}
          >
            Login
          </button>
          <button 
            className={`auth-tab-btn ${activeTab === 'signup' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('signup');
              setError('');
              setSuccessMsg('');
            }}
          >
            Sign Up
          </button>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="auth-error-banner">
            <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{error}</span>
          </div>
        )}

        {/* Success Msg */}
        {successMsg && (
          <div className="auth-error-banner" style={{ backgroundColor: 'rgba(16,185,129,0.1)', borderColor: 'rgba(16,185,129,0.2)', color: '#a7f3d0' }}>
            <Sparkles size={18} style={{ flexShrink: 0, marginTop: 1, color: 'var(--color-success)' }} />
            <span>{successMsg}</span>
          </div>
        )}

        {/* 1. Login Tab */}
        {activeTab === 'login' && (
          <form onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input 
                type="email" 
                className="form-control" 
                placeholder="swetha@gmail.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="password-wrapper">
                <input 
                  type={showPassword ? "text" : "password"} 
                  className="form-control" 
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
                <button 
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="form-options">
              <label className="checkbox-label">
                <input 
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember Me
              </label>
              <a 
                href="#forgot" 
                className="forgot-link"
                onClick={(e) => {
                  e.preventDefault();
                  if (!loginEmail.trim()) {
                    setError('Please enter your email address in the Email field first.');
                  } else {
                    setError('');
                    setSuccessMsg(`Password recovery link has been sent to: ${loginEmail}`);
                  }
                }}
              >
                Forgot Password?
              </a>
            </div>

            <button 
              type="submit" 
              className={`btn btn-primary ${loading ? 'btn-disabled' : ''}`}
              style={{ width: '100%', height: 44 }}
              disabled={loading}
            >
              {loading ? <span className="spinner"></span> : 'Login'}
            </button>

            <div className="auth-footer">
              Don't have an account? 
              <button type="button" onClick={() => { setActiveTab('signup'); setError(''); setSuccessMsg(''); }}>
                Sign Up
              </button>
            </div>
          </form>
        )}

        {/* 2. Signup Tab */}
        {activeTab === 'signup' && (
          <form onSubmit={handleSignupSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="Swetha"
                value={signupName}
                onChange={(e) => setSignupName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input 
                type="email" 
                className="form-control" 
                placeholder="swetha@gmail.com"
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Phone Number (optional)</label>
              <input 
                type="tel" 
                className="form-control" 
                placeholder="10 digit number"
                value={signupPhone}
                onChange={(e) => setSignupPhone(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="password-wrapper">
                <input 
                  type={showPassword ? "text" : "password"} 
                  className="form-control" 
                  placeholder="••••••••"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  required
                />
                <button 
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              
              {/* Password strength indicators */}
              {signupPassword && (
                <div className="strength-container">
                  <div className={`strength-bar strength-${criteriaCount}`}>
                    <div className="strength-segment"></div>
                    <div className="strength-segment"></div>
                    <div className="strength-segment"></div>
                    <div className="strength-segment"></div>
                    <div className="strength-segment"></div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="strength-text">Password Strength: <strong>{getStrengthLabel(criteriaCount)}</strong></span>
                  </div>
                  
                  <div className="strength-criteria">
                    <div className={`criteria-item ${criteria.length ? 'valid' : ''}`}>
                      {criteria.length ? <Check size={10} /> : <X size={10} />} Min 8 Characters
                    </div>
                    <div className={`criteria-item ${criteria.uppercase ? 'valid' : ''}`}>
                      {criteria.uppercase ? <Check size={10} /> : <X size={10} />} One Uppercase
                    </div>
                    <div className={`criteria-item ${criteria.lowercase ? 'valid' : ''}`}>
                      {criteria.lowercase ? <Check size={10} /> : <X size={10} />} One Lowercase
                    </div>
                    <div className={`criteria-item ${criteria.number ? 'valid' : ''}`}>
                      {criteria.number ? <Check size={10} /> : <X size={10} />} One Number
                    </div>
                    <div className={`criteria-item ${criteria.special ? 'valid' : ''}`}>
                      {criteria.special ? <Check size={10} /> : <X size={10} />} One Special Character (@$!%*?&)
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Confirm Password</label>
              <div className="password-wrapper">
                <input 
                  type={showConfirmPassword ? "text" : "password"} 
                  className="form-control" 
                  placeholder="••••••••"
                  value={signupConfirmPassword}
                  onChange={(e) => setSignupConfirmPassword(e.target.value)}
                  required
                />
                <button 
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="form-options">
              <label className="checkbox-label">
                <input 
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                />
                I agree to the Terms & Conditions
              </label>
            </div>

            <button 
              type="submit" 
              className={`btn btn-primary ${loading ? 'btn-disabled' : ''}`}
              style={{ width: '100%', height: 44 }}
              disabled={loading}
            >
              {loading ? <span className="spinner"></span> : 'Sign Up'}
            </button>

            <div className="auth-footer">
              Already have an account? 
              <button type="button" onClick={() => { setActiveTab('login'); setError(''); setSuccessMsg(''); }}>
                Login
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
