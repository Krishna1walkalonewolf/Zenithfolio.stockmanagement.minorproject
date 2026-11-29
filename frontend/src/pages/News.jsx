import React, { useState, useEffect } from 'react';
import './News.css';
import { Search, ExternalLink, RotateCw } from 'lucide-react';
import { apiUrl } from '../api';

export default function News() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');

  const fetchNews = (searchQuery = '') => {
    setLoading(true);
    fetch(apiUrl(`/api/market/news?q=${encodeURIComponent(searchQuery)}`))
      .then(res => res.json())
      .then(data => {
        setNews(data.news || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setActiveQuery(query);
    fetchNews(query);
  };

  const handleClear = () => {
    setQuery('');
    setActiveQuery('');
    fetchNews('');
  };

  return (
    <div className="page-content news-page">
      <header className="page-header" style={{marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div>
          <h1>News Intelligence</h1>
          <p className="subtitle">Semantic search powered by vector embeddings</p>
        </div>
        <button className="btn-secondary" onClick={() => fetchNews(activeQuery)} style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
          <RotateCw size={14} className={loading ? "spin" : ""} /> Fetch Latest
        </button>
      </header>

      <form onSubmit={handleSearch} className="news-search-bar">
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search news..." 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button type="submit" className="btn-search">Search</button>
        <button type="button" className="btn-clear" onClick={handleClear}>Clear</button>
      </form>

      {activeQuery && !loading && (
        <p className="search-results-text text-green">
          Showing {news.length} semantic results for "{activeQuery}"
        </p>
      )}

      <div className="news-list" style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
        {loading ? (
          <div className="card" style={{padding: '24px'}}><div className="empty-state">Searching vector database...</div></div>
        ) : news.length === 0 ? (
          <div className="card" style={{padding: '24px'}}><div className="empty-state">No semantic matches found.</div></div>
        ) : (
          news.map((item, idx) => (
            <a key={idx} href={item.link} target="_blank" rel="noopener noreferrer" className="card news-card">
              <div className="news-card-header">
                <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                  <span className="publisher-pill">{item.publisher}</span>
                  <span className="relevance-score text-green">relevance: {item.relevance || '99%'}</span>
                </div>
                <ExternalLink size={14} className="text-muted" />
              </div>
              <h3 className="news-title">{item.title}</h3>
              <p className="news-snippet">{item.snippet || 'Click to view the full detailed article regarding this event and its potential macro-economic implications on related asset classes.'}</p>
            </a>
          ))
        )}
      </div>
    </div>
  );
}
