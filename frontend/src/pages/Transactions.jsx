import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../api';

export default function Transactions() {
  const { token } = useAuth();
  const [metrics, setMetrics] = useState({ deposits: 0, withdrawals: 0, net_invested: 0 });
  const [charts, setCharts] = useState({ '1D': [], '1W': [], '1M': [], '1Y': [] });
  const [timeframe, setTimeframe] = useState('1M');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAct, setNewAct] = useState({ type: 'DEPOSIT', amount: '' });

  const fetchMetrics = () => {
    fetch(apiUrl('/api/portfolio/metrics'), {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(r => r.json())
    .then(data => {
      if (data && data.metrics && data.charts) {
        setMetrics(data.metrics);
        setCharts(data.charts);
      }
    })
    .catch(err => console.error('Ledger API error:', err));
  };

  useEffect(() => {
    fetchMetrics();
  }, [token]);

  const handleAddFlow = (e) => {
    e.preventDefault();
    fetch(apiUrl('/api/activities'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({
        asset_symbol: 'CASH',
        activity_type: newAct.type,
        quantity: 1,
        unit_price: parseFloat(newAct.amount),
        activity_date: new Date().toISOString().split('T')[0]
      })
    }).then(() => {
      setShowAddModal(false);
      setNewAct({ type: 'DEPOSIT', amount: '' });
      fetchMetrics();
    });
  };

  const chartData = charts[timeframe] || [];
  const currentVal = chartData.length ? chartData[chartData.length-1].value : 0;
  const startVal = chartData.length ? chartData[0].value : 1;
  const pnl = currentVal - startVal;
  const pnlPct = (pnl / startVal) * 100;

  return (
    <div className="page-content">
      <header className="page-header" style={{marginBottom: '24px'}}>
        <div>
          <h1>Ledger & Cash Flow</h1>
          <p className="subtitle">Track aggregate Capital Injections and Multi-Timeframe P/L curves explicitly.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowAddModal(true)}>+ Transfer Cash</button>
      </header>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2 style={{marginTop: 0}}>Log Cash Transfer</h2>
            <form onSubmit={handleAddFlow} style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
              <select value={newAct.type} onChange={e => setNewAct({...newAct, type: e.target.value})} style={{padding: '12px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid #333', outline: 'none'}}>
                <option value="DEPOSIT">DEPOSIT INTO PORTFOLIO</option>
                <option value="WITHDRAWAL">WITHDRAW CASH</option>
              </select>
              <input type="number" step="0.01" placeholder="Amount (₹)" required value={newAct.amount} onChange={e => setNewAct({...newAct, amount: e.target.value})} style={{padding: '12px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid #333', outline: 'none'}} />
              <div style={{display: 'flex', gap: '10px'}}>
                  <button type="submit" className="btn-primary" style={{flex: 1}}>Execute Transfer</button>
                  <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid-4-col mb-4">
        <div className="card stat-card">
          <span className="stat-label">TOTAL DEPOSITED</span>
          <h2>₹{metrics.deposits.toFixed(2)}</h2>
        </div>
        <div className="card stat-card">
          <span className="stat-label">TOTAL WITHDRAWN</span>
          <h2>₹{metrics.withdrawals.toFixed(2)}</h2>
        </div>
        <div className="card stat-card">
          <span className="stat-label">{timeframe} RETURN PNL</span>
          <h2 className={pnl >= 0 ? "text-green" : "text-red"}>{pnl >= 0 ? '+' : ''}₹{pnl.toFixed(2)}</h2>
        </div>
        <div className="card stat-card">
          <span className="stat-label">{timeframe} RETURN %</span>
          <h2 className={pnl >= 0 ? "text-green" : "text-red"}>{pnl >= 0 ? '+' : ''}{pnlPct.toFixed(2)}%</h2>
        </div>
      </div>

      <div className="card">
        <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '24px', alignItems: 'center'}}>
          <h3 style={{margin: 0}}>Historical Equity Curve</h3>
          <div style={{display: 'flex', gap: '8px'}}>
            {['1D', '1W', '1M', '1Y'].map(tf => (
              <button key={tf} onClick={() => setTimeframe(tf)} style={{padding: '6px 14px', borderRadius: '4px', background: timeframe === tf ? 'var(--accent-neon)' : '#222', color: timeframe === tf ? '#000' : '#888', border: 'none', cursor: 'pointer', fontWeight: 'bold'}}>{tf}</button>
            ))}
          </div>
        </div>
        <div style={{height: '400px'}}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <XAxis dataKey="date" stroke="#444" tick={{fill: '#888', fontSize: 12}} />
              <YAxis domain={['auto', 'auto']} stroke="#444" tick={{fill: '#888', fontSize: 12}} tickFormatter={v => `₹${v}`} />
              <Tooltip contentStyle={{backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px', color: 'white'}} />
              <Line type="monotone" dataKey="value" stroke={pnl >= 0 ? "#00FFA3" : "#FF4D4D"} strokeWidth={3} dot={false} activeDot={{ r: 6, fill: '#fff', strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
