import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [portalRole, setPortalRole] = useState('customer');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async event => {
    event.preventDefault(); setError(''); setLoading(true);
    try {
      if (mode === 'register') {
        const result = await apiRequest('/api/v1/auth/register', { method: 'POST', body: JSON.stringify(form) });
        if (!result.ok) throw new Error(result.data.message);
        setMode('login'); setPortalRole('customer'); setError('Registration successful. Please sign in as Customer.');
      } else {
        const result = await apiRequest('/api/v1/auth/login', { method: 'POST', body: JSON.stringify({ email: form.email, password: form.password, requestedRole: portalRole }) });
        if (!result.ok) throw new Error(result.data.message);
        login({ customer: result.data.customer, token: result.data.token, role: result.data.role });
        if (result.data.role === 'agent') navigate('/agent');
        else if (result.data.role === 'admin') navigate('/admin');
        else navigate('/my-parcels');
      }
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  const change = event => setForm({ ...form, [event.target.name]: event.target.value });

  return <main className="login-layout">
    <section className="login-hero"><div className="hero-icon">📦</div><h1>Swift, secure delivery.</h1><p>Book parcels and track every movement from one simple dashboard.</p></section>
    <section className="login-card">
      <h2>{mode === 'login' ? 'Welcome back' : 'Create customer account'}</h2>
      {mode === 'login' && <div className="role-tabs">
        <button type="button" className={portalRole === 'customer' ? 'active' : ''} onClick={() => setPortalRole('customer')}>Customer</button>
        <button type="button" className={portalRole === 'agent' ? 'active' : ''} onClick={() => setPortalRole('agent')}>Delivery Agent</button>
        <button type="button" className={portalRole === 'admin' ? 'active' : ''} onClick={() => setPortalRole('admin')}>Admin</button>
      </div>}
      {error && <div className={error.startsWith('Registration') ? 'success-box' : 'error-box'}>{error}</div>}
      <form onSubmit={submit}>
        {mode === 'register' && <label>Name<input name="name" value={form.name} onChange={change} required /></label>}
        <label>Email<input type="email" name="email" value={form.email} onChange={change} required /></label>
        {mode === 'register' && <label>Phone<input name="phone" value={form.phone} onChange={change} /></label>}
        <label>Password<input type="password" name="password" value={form.password} onChange={change} required /></label>
        <button className="primary-btn" disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Register'}</button>
      </form>
      <button className="text-btn" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
        {mode === 'login' ? 'New customer? Create account' : 'Already registered? Sign in'}
      </button>
    </section>
  </main>;
}
