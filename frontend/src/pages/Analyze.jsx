import React, { useState } from 'react';
import { Sparkles, Activity } from 'lucide-react';
import { apiUrl } from '../api';

export default function Analyze() {
  const [symbol, setSymbol] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);


  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!symbol) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(apiUrl(`/api/market/compare/${symbol}`));
      if (!res.ok) throw new Error("Ticker network/fetch error");
      const data = await res.json();
      
      const current_price = data.current_price;
      const proj = data.lstm.projections;
      const trend_up = proj[proj.length-1] > current_price;
      const recommendation = trend_up && (proj[proj.length-1] > current_price * 1.02) ? "STRONG BUY" : (!trend_up ? "SELL" : "HOLD");
      
      setAnalysis({
        symbol: data.symbol,
        current_price: current_price,
        projections: proj,
        recommendation: recommendation,
        mse_loss: data.lstm.mse
      });
    } catch (err) {
      setError("Unable to build algorithmic forecast. Ensure the ticker symbol is robust.");
      console.error(err);
    }
    setLoading(false);
  };


  return (
    <div className="page-content">
      <header className="page-header" style={{marginBottom: '24px'}}>
        <div>
          <h1>AI Analyzer</h1>
          <p className="subtitle">Algorithmic timeline forecasting via multiple AI architectures</p>
        </div>
      </header>

      <div className="card" style={{maxWidth: '800px', margin: '0 auto'}}>
        <h3 className="card-title text-green" style={{fontSize: '14px', marginBottom: '24px', letterSpacing: '1px', display:'flex', gap:'8px', alignItems:'center'}}>
          <Sparkles size={16} /> ASSET PROJECTION ENGINE (7-DAY RECURSIVE LSTM)
        </h3>
        
        <form onSubmit={handleAnalyze} style={{display: 'flex', gap: '12px', marginBottom: '32px'}}>
          <input 
            placeholder="Enter Asset Symbol (e.g. BTC-USD, RELIANCE.NS)" 
            value={symbol} onChange={e => setSymbol(e.target.value)} 
            style={{flexGrow: 1, padding: '16px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', color: 'white', fontSize:'15px'}}
          />
          <button className="btn-search" type="submit" disabled={loading} style={{padding: '0 32px'}}>
            {loading ? 'Deriving Tensors...' : 'Forecast 7 Days'}
          </button>
        </form>
        
        {error && <p style={{color: '#FF4D4D', fontSize: '13px'}}>{error}</p>}

        {analysis && (
          <div style={{background: 'rgba(0,0,0,0.2)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '24px'}}>
              <div>
                <h2 style={{margin: 0, fontSize: '28px'}}>{analysis.symbol}</h2>
                <span style={{fontSize: '14px', color: '#888'}}>Deep Neural Net Prediction</span>
              </div>
              <div style={{textAlign: 'right'}}>
                <h2 style={{fontFamily: 'monospace', margin: 0, fontSize: '28px'}}>₹{analysis.current_price?.toFixed(2)}</h2>
                <div style={{fontSize: '12px', color: '#888'}}>Current Baseline</div>
              </div>
            </div>
            
            <div style={{background: 'rgba(255,255,255,0.02)', borderRadius: '8px', padding: '20px', marginBottom: '24px'}}>
              <h4 style={{fontSize: '13px', color: '#888', marginBottom: '16px', letterSpacing: '1px', display:'flex', alignItems:'center', gap:'8px'}}><Activity size={14}/> 7-DAY PRICE TARGETS</h4>
              <div style={{display:'grid', gridTemplateColumns:'repeat(7, 1fr)', gap:'12px', textAlign:'center'}}>
                {analysis.projections?.map((proj, idx) => (
                  <div key={idx} style={{background:'rgba(0,0,0,0.4)', padding:'12px 0', borderRadius:'6px', border:'1px solid rgba(255,255,255,0.05)'}}>
                    <div style={{fontSize:'11px', color:'#888', marginBottom:'6px'}}>Day {idx+1}</div>
                    <div style={{fontFamily:'monospace', color: proj > analysis.current_price ? '#00FFA3' : '#FF4D4D', fontSize:'13px'}}>
                      ₹{proj.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{display: 'flex', gap: '16px'}}>
              <div style={{flex:1, padding: '16px', background: 'rgba(0,255,163,0.05)', borderRadius: '8px', borderLeft: '3px solid var(--accent-neon)'}}>
                <span style={{fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '8px', fontWeight: '600', letterSpacing: '1px'}}>VERDICT (LSTM TREND)</span>
                <span style={{fontSize: '20px', fontWeight: 'bold', color: 'var(--accent-neon)'}}>{analysis.recommendation}</span>
              </div>
              <div style={{flex:1, padding: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', borderLeft: '3px solid #888'}}>
                <span style={{fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '8px', fontWeight: '600', letterSpacing: '1px'}}>MSE LOSS METRICS</span>
                <span style={{fontSize: '20px', fontWeight: 'bold', color: '#ccc'}}>{analysis.mse_loss?.toFixed(4) || 'Optimizing...'}</span>
              </div>
            </div>
          </div>
        )}
      </div>


    </div>
  );
}
