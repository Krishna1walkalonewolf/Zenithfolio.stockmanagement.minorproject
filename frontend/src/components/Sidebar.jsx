import React from 'react';
import { NavLink } from 'react-router-dom';
import { Activity, LayoutDashboard, LineChart, Newspaper, Briefcase, Zap, Bot, Landmark, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

export default function Sidebar() {
  const { logout } = useAuth();
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Zap className="brand-logo" size={24} color="#00FFA3" fill="#00FFA3" />
        <div>
          <h2>Zenithfolio</h2>
          <span className="brand-subtitle">Intelligence Platform</span>
        </div>
      </div>
      
      <nav className="sidebar-nav">
        <NavLink to="/" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')} end>
          <Activity size={20} /> Overview
        </NavLink>
        <NavLink to="/prices" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
          <LineChart size={20} /> Prices
        </NavLink>
        <NavLink to="/analyze" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
          <Zap size={20} /> Analyze
        </NavLink>
        <NavLink to="/compare" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
          <Zap size={20} /> ML Compare
        </NavLink>
        <NavLink to="/chatbot" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
          <Bot size={20} /> Chatbot
        </NavLink>
        <NavLink to="/news" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
          <Newspaper size={20} /> News
        </NavLink>
        <NavLink to="/transactions" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
          <Landmark size={20} /> Ledger
        </NavLink>
        <NavLink to="/portfolio" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
          <Briefcase size={20} /> Portfolio
        </NavLink>
      </nav>
      
      <div className="sidebar-footer">
        <div className="status-indicator">
          <span className="dot"></span> LIVE
        </div>
        <button onClick={logout} style={{background: 'transparent', border: '1px solid rgba(255, 77, 77, 0.2)', color: 'var(--text-red)', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', marginTop: '16px', transition: 'all 0.2s'}}>
          <LogOut size={14} /> Disconnect
        </button>
      </div>
    </aside>
  );
}
