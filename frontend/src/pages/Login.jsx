import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Store, User, Lock, Phone, Mail, ArrowRight, ArrowLeft, ShieldCheck } from 'lucide-react';

const Login = () => {
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '';
  const initialMode = searchParams.get('mode') === 'register';

  const [isRegister, setIsRegister] = useState(initialMode);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [regFullName, setRegFullName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { login, register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setIsRegister(searchParams.get('mode') === 'register');
  }, [searchParams]);

  const navigateAfterAuth = (data) => {
    if (redirectTarget && redirectTarget.startsWith('/')) {
      navigate(redirectTarget, { replace: true });
      return;
    }
    if (data.role === 'ROLE_ADMIN' || data.role === 'ADMIN') {
      navigate('/admin', { replace: true });
    } else {
      navigate('/customer', { replace: true });
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(username, password);
      navigateAfterAuth(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (regPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    setLoading(true);
    try {
      const data = await register({
        fullName: regFullName,
        username: regUsername,
        email: regEmail,
        phone: regPhone,
        password: regPassword,
        role: 'ROLE_CUSTOMER',
      });
      setSuccessMsg('Account created! Redirecting...');
      setTimeout(() => {
        navigateAfterAuth(data);
      }, 700);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card-container">
        <div style={{ marginBottom: '1rem' }}>
          <Link to="/" className="sf-link-pill" style={{ fontSize: '0.82rem', padding: '0.4rem 0.85rem' }}>
            <ArrowLeft size={14} /> Back to Storefront
          </Link>
        </div>

        <div className="login-brand-header">
          <div className="login-brand-icon">
            <Store size={30} />
          </div>
          <h1 className="login-brand-title sf-serif">Kirana Fresh</h1>
          <p className="login-brand-subtitle">Supermarket Storefront &amp; Digital Khata Portal</p>
        </div>

        {error && <div className="alert-box alert-error">{error}</div>}
        {successMsg && <div className="alert-box alert-success">{successMsg}</div>}

        {!isRegister ? (
          <form onSubmit={handleLogin} className="auth-form">
            <h2 className="auth-title">Sign In to Your Account</h2>

            <div className="form-group">
              <label>Username or Email</label>
              <div className="input-with-icon">
                <User size={18} className="input-icon" />
                <input
                  type="text"
                  placeholder="Enter username or email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Authenticating...' : 'Sign In'}
              <ArrowRight size={18} />
            </button>

            <div className="auth-toggle">
              <span>New customer? </span>
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setIsRegister(true);
                  setError('');
                }}
              >
                Create an account
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="auth-form">
            <h2 className="auth-title">Customer Registration</h2>

            <div className="form-group">
              <label>Full Name</label>
              <div className="input-with-icon">
                <User size={18} className="input-icon" />
                <input
                  type="text"
                  placeholder="e.g. Ramesh Kumar"
                  value={regFullName}
                  onChange={(e) => setRegFullName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  placeholder="ramesh"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <div className="input-with-icon">
                  <Phone size={16} className="input-icon" />
                  <input
                    type="tel"
                    placeholder="9876543210"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <div className="input-with-icon">
                <Mail size={18} className="input-icon" />
                <input
                  type="email"
                  placeholder="ramesh@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Creating Account...' : 'Register as Customer'}
              <ArrowRight size={18} />
            </button>

            <div className="auth-toggle">
              <span>Already registered? </span>
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setIsRegister(false);
                  setError('');
                }}
              >
                Sign In
              </button>
            </div>
          </form>
        )}

        <div
          style={{
            marginTop: '1.25rem',
            paddingTop: '1rem',
            borderTop: '1px solid var(--border-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.4rem',
            fontSize: '0.78rem',
            color: 'var(--text-muted)',
          }}
        >
          <ShieldCheck size={14} /> Protected by JWT &amp; Spring Security
        </div>
      </div>
    </div>
  );
};

export default Login;
