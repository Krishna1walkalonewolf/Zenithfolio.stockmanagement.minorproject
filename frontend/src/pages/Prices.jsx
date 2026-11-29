import React, { useState, useEffect } from 'react';
import './Prices.css';
import { Search } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { apiUrl } from '../api';

export default function Prices() {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [filter, setFilter] = useState('All');
  const [quotes, setQuotes] = useState([]);
  const [loadingQuotes, setLoadingQuotes] = useState(true);
  const [activeAsset, setActiveAsset] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loadingChart, setLoadingChart] = useState(false);
  const [timeframe, setTimeframe] = useState('1mo');

  // Universal Search Hook
  useEffect(() => {
    if (searchTerm.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(() => {
      setIsSearching(true);
      fetch(apiUrl(`/api/market/search?q=${searchTerm}`))
        .then(res => res.json())
        .then(data => {
          setSearchResults(data.results || []);
          setIsSearching(false);
        })
        .catch(() => setIsSearching(false));
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    setLoadingQuotes(true);
    fetch(apiUrl('/api/market/quotes'))
      .then(res => res.json())
      .then(data => {
        if (data.quotes && data.quotes.length > 0) {
          setQuotes(data.quotes);
          setActiveAsset(data.quotes[0]);
        }
        setLoadingQuotes(false);
      })
      .catch(() => setLoadingQuotes(false));
  }, []);

  useEffect(() => {
    if (activeAsset?.symbol) {
      setLoadingChart(true);
      fetch(apiUrl(`/api/market/quote/${activeAsset.symbol}?period=${timeframe}`))
        .then(res => res.json())
        .then(data => {
          setChartData(data.history || []);
          if (data.meta) {
            setActiveAsset(prev => prev && prev.symbol === data.symbol ? {...prev, price: data.meta.price, change_percent: data.meta.change_percent} : prev);
          }
          setLoadingChart(false);
        })
        .catch(() => {
          setChartData([]);
          setLoadingChart(false);
        });
    }
  }, [activeAsset?.symbol, timeframe]);

  const filteredQuotes = filter === 'All' ? quotes : quotes.filter(q => {
    if (filter === 'Crypto') return q.symbol.includes('-USD');
    if (filter === 'Stock') return q.symbol.includes('.NS') || q.symbol.includes('.BO') || !q.symbol.includes('-');
    if (filter === 'Commodity') return q.symbol.includes('=F');
    return true;
  });

  return (
    <div className="page-content prices-page">
      <header className="page-header">
        <div>
          <h1>Prices</h1>
          <p className="subtitle">Interactive live asset prices from NSE, BSE & Crypto</p>
        </div>
      </header>

      <div className="prices-container">
        <div className="asset-sidebar">
          <div className="search-bar">
            <Search size={16} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search global symbols..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          {!searchTerm && (
            <div className="asset-filters">
              {['All', 'Stock', 'Crypto', 'Commodity'].map(f => (
                <button 
                  key={f} 
                  className={filter === f ? 'active' : ''}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          )}

          <div className="quotes-list" style={{maxHeight:'500px', overflowY:'auto'}}>
            {searchTerm ? (
              <div className="search-results">
                <h4 style={{fontSize: '11px', color: '#888', marginBottom: '8px', padding: '0 16px', letterSpacing: '1px'}}>GLOBAL SEARCH RESULTS</h4>
                {isSearching ? <p className="text-muted" style={{padding: '0 16px', fontSize: '13px'}}>Querying Yahoo Finance...</p> : null}
                {searchResults.map(res => (
                  <div 
                    key={res.symbol} 
                    className={`quote-card ${activeAsset?.symbol === res.symbol ? 'active' : ''}`}
                    onClick={() => setActiveAsset({ symbol: res.symbol, name: res.name, price: 0, change_percent: 0 })}
                  >
                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                      <div>
                        <strong>{res.symbol}</strong>
                        <div style={{fontSize:'12px', color:'#888', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '140px'}}>{res.name}</div>
                      </div>
                      <div style={{fontSize: '11px', background: 'rgba(255,255,255,0.05)', padding: '4px 8px', borderRadius: '4px'}}>{res.type}</div>
                    </div>
                  </div>
                ))}
                {!isSearching && searchResults.length === 0 && <p className="text-muted" style={{padding: '0 16px', fontSize: '13px'}}>No assets found.</p>}
              </div>
            ) : (
              loadingQuotes ? (
                <div className="empty-state" style={{padding:'12px', fontSize: '13px', color:'#888'}}>Loading live market data...</div>
              ) : (
                filteredQuotes.map(q => (
                  <div 
                    key={q.symbol} 
                    className={`quote-card ${activeAsset?.symbol === q.symbol ? 'active' : ''}`}
                    onClick={() => setActiveAsset(q)}
                  >
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                      <div>
                        <strong>{q.symbol}</strong>
                        <div style={{fontSize: '12px', color: 'var(--text-muted)'}}>{q.name}</div>
                      </div>
                      <div style={{textAlign: 'right'}}>
                        <div style={{fontFamily: 'monospace'}}>₹{(q.current_price || q.price || 0).toFixed(2)}</div>
                        <div className={(q.change_percent || 0) >= 0 ? "text-green" : "text-red"} style={{fontSize: '12px'}}>
                          {(q.change_percent || 0) >= 0 ? '+' : ''}{(q.change_percent || 0).toFixed(2)}%
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )
            )}
          </div>
        </div>
        
        <div className="chart-area card">
          {activeAsset ? (
            <>
              <div className="chart-header">
                <div>
                  <h2>{activeAsset.symbol} <span style={{fontSize:'12px',color:'#888',fontWeight:'normal'}}>{activeAsset.name}</span></h2>
                  <h1 className="chart-price">₹{(activeAsset.current_price || activeAsset.price || 0).toFixed(2)}</h1>
                  <span className={(activeAsset.change_percent || 0) >= 0 ? "text-green" : "text-red"}>
                    {(activeAsset.change_percent || 0) >= 0 ? '+' : ''}{(activeAsset.change_percent || 0).toFixed(2)}% today
                  </span>
                </div>
                <div className="chart-timeframes">
                  {['5d', '1mo', '3mo', '6mo', '1y'].map(tf => (
                    <button 
                      key={tf} 
                      className={timeframe === tf ? 'active' : ''} 
                      onClick={() => setTimeframe(tf)}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>
              <div className="chart-placeholder" style={{height:'350px', width: '100%', position: 'relative', marginTop:'32px'}}>
                {loadingChart ? (
                  <div style={{display:'flex', justifyContent:'center', alignItems:'center', height:'100%', color:'#888'}}>
                    Building interactive chart vectors...
                  </div>
                ) : chartData.length === 0 ? (
                  <div style={{display:'flex', justifyContent:'center', alignItems:'center', height:'100%', color:'#FF4D4D'}}>
                    No historical data pulled for this timeframe.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <XAxis dataKey="date" stroke="#444" tick={{fill: '#888', fontSize: 12}} />
                      <YAxis domain={['auto', 'auto']} stroke="#444" tick={{fill: '#888', fontSize: 12}} />
                      <Tooltip contentStyle={{backgroundColor: '#151515', border: '1px solid #333', borderRadius: '8px', color: 'white'}} />
                      <Line type="monotone" dataKey="price" stroke={activeAsset.change_percent >= 0 ? "#00FFA3" : "#FF4D4D"} strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </>
          ) : (
            <div className="chart-placeholder"><p className="text-muted">Select an asset to view its chart</p></div>
          )}
        </div>
      </div>
    </div>
  );
}
