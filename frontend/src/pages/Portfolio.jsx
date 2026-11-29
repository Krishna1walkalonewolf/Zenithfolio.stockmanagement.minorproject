import React, { useState, useEffect } from 'react';
import './Portfolio.css';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../api';

export default function Portfolio() {
  const [holdings, setHoldings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newHolding, setNewHolding] = useState({ asset_symbol: '', activity_type: 'BUY', quantity: '', unit_price: '', activity_date: '' });

  // Charting state
  const [selectedHolding, setSelectedHolding] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [chartLoading, setChartLoading] = useState(false);
  const { token } = useAuth();

  const fetchPortfolio = () => {
    fetch(apiUrl('/api/portfolio'), { headers: { 'Authorization': `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => {
        setHoldings(data.holdings || []);
        if (data.holdings && data.holdings.length > 0 && !selectedHolding) {
          handleSelect(data.holdings[0]);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching portfolio:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const handleAddHolding = (e) => {
    e.preventDefault();
    fetch(apiUrl('/api/activities'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({
        ...newHolding,
        quantity: parseFloat(newHolding.quantity),
        unit_price: parseFloat(newHolding.unit_price)
      })
    }).then(res => res.json()).then(() => {
      setShowAddModal(false);
      fetchPortfolio();
      setNewHolding({ asset_symbol: '', activity_type: 'BUY', quantity: '', unit_price: '', activity_date: '' });
    });
  };

  const handleSelect = (h) => {
    setSelectedHolding(h);
    setChartLoading(true);
    fetch(apiUrl(`/api/market/quote/${h.asset_symbol}`))
      .then(res => res.json())
      .then(data => {
        setChartData(data.history || []);
        setChartLoading(false);
      })
      .catch(() => {
        setChartData([]);
        setChartLoading(false);
      });
  };

  const totalCost = holdings.reduce((sum, h) => sum + (h.quantity * (h.purchase_price || 0)), 0);
  const totalValue = holdings.reduce((sum, h) => sum + (h.quantity * (h.current_price !== undefined ? h.current_price : (h.purchase_price * 1.05))), 0);
  const totalPnL = totalValue - totalCost;
  const pnlPercent = totalCost > 0 ? (totalPnL / totalCost) * 100 : 0;

  return (
    <div className="page-content portfolio-page">
      <header className="page-header" style={{marginBottom: '24px'}}>
        <div>
          <h1>Portfolio</h1>
          <p className="subtitle">Real-time DB-backed tracking & Historical Charting</p>
        </div>
        <button className="btn-primary" onClick={() => setShowAddModal(true)}>+ Add Transaction</button>
      </header>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2 style={{marginTop: 0}}>Add Ledger Transaction</h2>
            <form onSubmit={handleAddHolding} className="add-holding-form">
              <div style={{display: 'flex', gap: '10px'}}>
                <select value={newHolding.activity_type} onChange={e => setNewHolding({...newHolding, activity_type: e.target.value})} style={{padding: '12px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)', color: 'white', flex: 1}}>
                  <option value="BUY">BUY</option>
                  <option value="SELL">SELL</option>
                </select>
                <input placeholder="Symbol" required value={newHolding.asset_symbol} onChange={e => setNewHolding({...newHolding, asset_symbol: e.target.value.toUpperCase()})} style={{flex: 2}} />
              </div>
              <input type="number" step="0.01" placeholder="Quantity" required value={newHolding.quantity} onChange={e => setNewHolding({...newHolding, quantity: e.target.value})} />
              <input type="number" step="0.01" placeholder="Unit Price (₹)" required value={newHolding.unit_price} onChange={e => setNewHolding({...newHolding, unit_price: e.target.value})} />
              <input type="date" required value={newHolding.activity_date} onChange={e => setNewHolding({...newHolding, activity_date: e.target.value})} />
              <div style={{display: 'flex', gap: '10px', marginTop: '16px'}}>
                <button type="submit" className="btn-primary">Save to SQLite</button>
                <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid-4-col mb-4">
        <div className="card stat-card">
          <span className="stat-label">TOTAL VALUE</span>
          <h2>₹{totalValue.toFixed(2)}</h2>
        </div>
        <div className="card stat-card">
          <span className="stat-label">TOTAL COST</span>
          <h2>₹{totalCost.toFixed(2)}</h2>
        </div>
        <div className="card stat-card">
          <span className="stat-label">TOTAL PNL</span>
          <h2 className={totalPnL >= 0 ? "text-green" : "text-red"}>{totalPnL >= 0 ? '+' : ''}₹{totalPnL.toFixed(2)}</h2>
        </div>
        <div className="card stat-card">
          <span className="stat-label">PNL %</span>
          <h2 className={totalPnL >= 0 ? "text-green" : "text-red"}>{totalPnL >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}%</h2>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 1.2fr) 3fr', gap: '24px' }}>
        <div className="card" style={{height: 'fit-content', padding: 0, overflow: 'hidden'}}>
          <div className="card-header border-bottom" style={{padding: '24px', marginBottom: '0'}}>
            <h4 className="card-title m-0">Your Assets</h4>
          </div>
          <div className="holdings-table" style={{maxHeight: '400px', overflowY: 'auto'}}>
            {loading ? (
              <div className="empty-state">Loading data...</div>
            ) : holdings.length === 0 ? (
              <div className="empty-state text-muted" style={{fontSize: '13px', padding: '16px'}}>No holdings. Click 'Add Holding'.</div>
            ) : (
              <table className="data-table" style={{width: '100%', borderCollapse: 'collapse'}}>
                <tbody>
                  {holdings.map((h, i) => (
                    <tr 
                      key={h.id || i} 
                      onClick={() => handleSelect(h)}
                      style={{
                        cursor: 'pointer', 
                        background: selectedHolding?.id === h.id ? 'rgba(0, 255, 163, 0.05)' : 'transparent',
                        borderLeft: selectedHolding?.id === h.id ? '3px solid var(--accent-neon)' : '3px solid transparent',
                        transition: 'background 0.2s',
                        borderBottom: '1px solid rgba(255,255,255,0.05)'
                      }}
                    >
                      <td style={{padding: '16px 24px'}}>
                        <strong style={{fontSize: '15px'}}>{h.asset_symbol}</strong>
                        <div style={{fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px'}}>{h.quantity} shares</div>
                      </td>
                      <td style={{padding: '16px 24px', textAlign: 'right'}}>
                        <div style={{fontSize: '14px', fontFamily: 'monospace'}}>₹{(h.quantity * (h.purchase_price || 0)).toFixed(2)}</div>
                        <div style={{fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px'}}>Avg: ₹{(h.purchase_price || 0).toFixed(2)}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="card">
          {selectedHolding ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                <div>
                  <h2 style={{margin: '0 0 8px 0'}}>{selectedHolding.asset_symbol} Performance</h2>
                  <p className="text-muted" style={{margin: 0, fontSize: '13px'}}>
                    Tracking 1-Month historical returns mapped against your Cost Basis <strong style={{color: 'white'}}>(₹{(selectedHolding.purchase_price || 0).toFixed(2)})</strong>
                  </p>
                </div>
                {chartData.length > 0 && !chartLoading && (
                  <div className="text-right">
                    <h3 style={{margin: 0, fontSize: '24px', fontFamily: 'monospace'}} className={chartData[chartData.length-1].price >= (selectedHolding.purchase_price || 0) ? 'text-green' : 'text-red'}>
                      Live: ₹{chartData[chartData.length-1].price.toFixed(2)}
                    </h3>
                    <span style={{fontSize: '13px', display: 'inline-block', marginTop: '4px', padding: '4px 10px', borderRadius: '4px', background: 'rgba(0,0,0,0.2)'}} className={chartData[chartData.length-1].price >= (selectedHolding.purchase_price || 0) ? 'text-green' : 'text-red'}>
                      {((chartData[chartData.length-1].price - (selectedHolding.purchase_price || 0)) / (selectedHolding.purchase_price || 1) * 100).toFixed(2)}% True Return
                    </span>
                  </div>
                )}
              </div>
              
              <div style={{ height: '350px', width: '100%', position: 'relative', marginTop: '32px' }}>
                {chartLoading ? (
                  <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text-muted)'}}>
                    Pulling historical vectors...
                  </div>
                ) : chartData.length === 0 ? (
                  <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--red-loss)'}}>
                    Unable to fetch historical mapping for {selectedHolding.asset_symbol}.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <XAxis dataKey="date" stroke="#444" tick={{fill: '#888', fontSize: 12}} dy={10} />
                      <YAxis domain={['auto', 'auto']} stroke="#444" tick={{fill: '#888', fontSize: 12}} tickFormatter={val => `₹${val}`} />
                      <Tooltip 
                        contentStyle={{backgroundColor: '#151515', border: '1px solid #333', borderRadius: '8px', color: 'white'}} 
                        formatter={(value) => [`₹${value}`, "Market Value"]}
                        labelStyle={{color: '#888', marginBottom: '8px'}}
                      />
                      <ReferenceLine 
                        y={selectedHolding.purchase_price || 0} 
                        stroke="#FFba08" 
                        strokeDasharray="3 3" 
                        label={{ position: 'insideBottomRight', value: 'Avg Cost Basis', fill: '#FFba08', fontSize: 11, backgroundColor: '#000' }} 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="price" 
                        stroke={chartData[chartData.length-1].price >= (selectedHolding.purchase_price || 0) ? "#00FFA3" : "#FF4D4D"} 
                        strokeWidth={2} 
                        dot={false}
                        activeDot={{ r: 6, fill: '#fff', strokeWidth: 0 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </>
          ) : (
            <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', minHeight: '300px', color: 'var(--text-muted)'}}>
              Select a holding from your list to analyze its performance graph.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
