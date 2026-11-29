import React, { useState, useEffect } from 'react';
import './Overview.css';
import { ArrowDownRight, ArrowUpRight, RefreshCw, Briefcase, Activity, Landmark } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../api';

export default function Overview() {
  const { token } = useAuth();
  const [holdings, setHoldings] = useState([]);
  const [marketQuotes, setMarketQuotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch User Portfolio
    fetch(apiUrl('/api/portfolio'), { headers: { 'Authorization': `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => setHoldings(data.holdings || []))
      .catch(console.error);

    // Fetch Generic Live Asset Quotes
    fetch(apiUrl('/api/market/quotes'))
      .then(res => res.json())
      .then(data => {
        setMarketQuotes(data.quotes || []);
        setLoading(false);
      })
      .catch(console.error);
  }, [token]);

  const totalCost = holdings.reduce((sum, h) => sum + (h.quantity * (h.purchase_price || 0)), 0);
  const totalValue = holdings.reduce((sum, h) => sum + (h.quantity * (h.current_price !== undefined ? h.current_price : (h.purchase_price * 1.05))), 0);
  const totalPnL = totalValue - totalCost;
  const pnlPercent = totalCost > 0 ? (totalPnL / totalCost) * 100 : 0;

  return (
    <div className="page-content overview-page">
      <header className="page-header" style={{marginBottom: '24px'}}>
        <div>
          <h1>Market Overview</h1>
          <p className="subtitle">Real-time asset intelligence & Unified Portfolio Tracking</p>
        </div>
        <div className="header-actions">
          <button className="btn-primary" onClick={() => window.location.reload()}><RefreshCw size={14} /> Refresh Matrix</button>
        </div>
      </header>

      <div className="grid-4-col mb-4">
        <div className="card stat-card" style={{background: 'rgba(0, 255, 163, 0.05)', border: '1px solid rgba(0, 255, 163, 0.2)'}}>
          <span className="stat-label text-green"><Briefcase size={12} style={{display: 'inline', marginRight: '4px'}}/> PORTFOLIO VALUE</span>
          <h2>₹{totalValue.toFixed(2)}</h2>
        </div>
        <div className="card stat-card">
          <span className="stat-label">INVESTMENT COST</span>
          <h2>₹{totalCost.toFixed(2)}</h2>
        </div>
        <div className="card stat-card">
          <span className="stat-label">TOTAL PNL</span>
          <h2 className={totalPnL >= 0 ? "text-green" : "text-red"}>{totalPnL >= 0 ? '+' : ''}₹{totalPnL.toFixed(2)}</h2>
        </div>
        <div className="card stat-card">
          <span className="stat-label">RETURN YIELD %</span>
          <h2 className={totalPnL >= 0 ? "text-green" : "text-red"}>{totalPnL >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}%</h2>
        </div>
      </div>

      <section className="market-conditions bullish" style={{marginBottom: '32px'}}>
        <Activity size={20} className="text-green" />
        <div>
          <h3 style={{margin: '0 0 4px 0'}}>Live Market Scanner Active</h3>
          <p style={{margin: 0, fontSize: '13px', color: 'var(--text-muted)'}}>Broadcasting bulk equity & crypto asset metrics via yFinance integration.</p>
        </div>
      </section>

      <div className="section-title" style={{marginTop: '24px', marginBottom: '16px', fontSize: '12px', letterSpacing: '2px', color: '#888'}}>TRACKED GLOBAL ASSETS</div>
      
      {loading ? (
        <div style={{color: 'var(--text-muted)', fontSize: '14px', fontStyle: 'italic'}}>Ingesting massive market payload...</div>
      ) : (
        <div className="grid-4-col">
          {marketQuotes.map((asset, i) => (
            <div key={asset.symbol + i} className="card coin-card">
              <div className="card-top">
                <div>
                  <h4>{asset.symbol}</h4>
                  <span className="coin-name" style={{fontSize: '11px', color: '#888'}}>{asset.asset_type === 'CRYPTO' ? 'Cryptocurrency' : 'Equities'}</span>
                </div>
                <span className="badge">{asset.asset_type === 'CRYPTO' ? 'crypto' : 'stock'}</span>
              </div>
              <div className="price-info" style={{marginTop: '16px'}}>
                <h2 style={{fontSize: '20px'}}>₹{(asset.current_price || 0).toFixed(2)}</h2>
                <span className={(asset.change_percent || 0) >= 0 ? "text-green flex-center" : "text-red flex-center"} style={{fontSize: '12px', marginTop: '6px'}}>
                  {(asset.change_percent || 0) >= 0 ? <ArrowUpRight size={14}/> : <ArrowDownRight size={14}/>} 
                  {(asset.change_percent || 0) >= 0 ? '+' : ''}{(asset.change_percent || 0).toFixed(2)}% 
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
