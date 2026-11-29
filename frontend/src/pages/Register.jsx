import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Zap, ShieldCheck } from 'lucide-react';
import { apiUrl } from '../api';

export default function Register() {
  const [formData, setFormData] = useState({
    username: '', password: '', email: '', mobile: '', gender: 'Male', age: '', document_id: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (parseInt(formData.age) < 18) {
      setError('You must be 18 or older to open a Zenithfolio vault.');
      return;
    }
    if (formData.document_id.length < 8) {
      setError('Please enter a valid Government Document ID string.');
      return;
    }

    try {
      const res = await fetch(apiUrl('/api/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
           ...formData,
           age: parseInt(formData.age)
        })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.detail || 'Registration failed');
      
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: 'var(--bg-main)', padding: '20px' }}>
      <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '40px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Zap size={48} color="var(--accent-neon)" fill="var(--accent-neon)" style={{ marginBottom: '16px' }} />
          <h1 style={{ margin: 0, fontSize: '28px', color: 'white' }}>Profile KYC Verification</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>
            <ShieldCheck size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
            Regulatory Legal Data Compliance
          </p>
        </div>

        {success ? (
           <div style={{ textAlign: 'center', color: 'var(--accent-neon)', padding: '20px', border: '1px solid var(--accent-neon)', borderRadius: '8px', background: 'rgba(0,255,163,0.05)' }}>
            <h3 style={{margin: '0 0 10px 0'}}>KYC Verification Successful</h3>
            <p style={{margin: 0, fontSize: '14px', color:'var(--text-muted)'}}>Routing you back to the secure local login gateway...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {error && <div style={{ padding: '12px', background: 'rgba(255,77,77,0.1)', color: '#FF4D4D', borderRadius: '8px', fontSize: '14px', textAlign: 'center', border: '1px solid #FF4D4D' }}>{error}</div>}
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px', letterSpacing: '1px' }}>USERNAME</label>
                <input type="text" required value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '6px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', color: 'white', outline: 'none' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px', letterSpacing: '1px' }}>PASSWORD</label>
                <input type="password" required value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '6px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', color: 'white', outline: 'none' }} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px', letterSpacing: '1px' }}>EMAIL ADDRESS</label>
                <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '6px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', color: 'white', outline: 'none' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px', letterSpacing: '1px' }}>MOBILE NUMBER</label>
                <input type="tel" required pattern="[0-9]{10,14}" value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '6px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', color: 'white', outline: 'none' }} />
              </div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
               <div>
                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px', letterSpacing: '1px' }}>GENDER</label>
                <select value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '6px', background: 'var(--bg-main)', border: '1px solid var(--border-color)', color: 'white', outline: 'none' }}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px', letterSpacing: '1px' }}>AGE (Requires 18+)</label>
                <input type="number" required min="18" max="100" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '6px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', color: 'white', outline: 'none' }} />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px', letterSpacing: '1px' }}>DOCUMENT ID (Aadhar/PAN/Passport)</label>
              <input type="text" required minLength="8" value={formData.document_id} onChange={e => setFormData({...formData, document_id: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '6px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', color: 'var(--accent-neon)', outline: 'none', fontFamily: 'monospace', fontSize: '16px', letterSpacing: '2px' }} />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '16px', marginTop: '16px', fontSize: '15px', fontWeight: 'bold' }}>
              SUBMIT SECURE KYC DETAILS
            </button>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <Link to="/login" style={{ color: 'var(--text-muted)', fontSize: '13px', textDecoration: 'underline' }}>
            Return to Authorized Login Menu
          </Link>
        </div>
      </div>
    </div>
  );
}
