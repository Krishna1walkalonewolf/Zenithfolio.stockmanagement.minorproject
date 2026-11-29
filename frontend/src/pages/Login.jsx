import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Zap, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../api';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      const formData = new URLSearchParams();
      formData.append('username', username);
      formData.append('password', password);

      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData.toString()
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.detail || 'Login failed');
      
      login(data.access_token);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: 'var(--bg-main)' }}>
      <div className="card" style={{ width: '100%', maxWidth: '420px', padding: '40px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Zap size={48} color="var(--accent-neon)" fill="var(--accent-neon)" style={{ marginBottom: '16px' }} />
          <h1 style={{ margin: 0, fontSize: '28px', color: 'white' }}>Zenithfolio</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>
            <ShieldCheck size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
            Zero-Cloud Private Vault
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {error && <div style={{ padding: '12px', background: 'rgba(255,77,77,0.1)', color: '#FF4D4D', borderRadius: '8px', fontSize: '14px', textAlign: 'center', border: '1px solid #FF4D4D' }}>{error}</div>}
          
          <div>
            <label htmlFor="username" style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', letterSpacing: '1px' }}>USERNAME</label>
            <input 
              type="text" 
              id="username"
              name="username"
              autoComplete="username"
              required
              value={username} onChange={e => setUsername(e.target.value)} 
              style={{ width: '100%', padding: '14px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', color: 'white', outline: 'none' }}
            />
          </div>
          
          <div>
            <label htmlFor="password" style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', letterSpacing: '1px' }}>PASSWORD</label>
            <input 
              type="password" 
              id="password"
              name="password"
              autoComplete="current-password"
              required
              value={password} onChange={e => setPassword(e.target.value)} 
              style={{ width: '100%', padding: '14px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', color: 'white', outline: 'none' }}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%', padding: '16px', marginTop: '8px', fontSize: '16px', fontWeight: 'bold' }}>
            ACCESS ENCLAVE
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <Link to="/register" style={{ color: 'var(--text-muted)', fontSize: '13px', textDecoration: 'underline' }}>
            Need a local profile? Initialize KYC Verification here.
          </Link>
          <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '10px', opacity: 0.75 }}>
            Demo Guest Access: <code style={{ color: 'var(--accent-neon)' }}>demo</code> / <code style={{ color: 'var(--accent-neon)' }}>demo1234</code>
          </p>
        </div>
      </div>
    </div>
  );
}
