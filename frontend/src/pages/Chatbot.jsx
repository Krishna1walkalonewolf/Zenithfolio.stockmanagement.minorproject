import React, { useState } from 'react';
import { Bot, ShieldCheck } from 'lucide-react';
import { apiUrl } from '../api';

export default function Chatbot() {
  const [chatPrompt, setChatPrompt] = useState('');
  const [chatResponse, setChatResponse] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const handleChat = async (e) => {
    e.preventDefault();
    if (!chatPrompt) return;
    setChatLoading(true);
    try {
      const context = 'I am managing my portfolio locally on Zenithfolio.';
      
      const res = await fetch(apiUrl('/api/ai/chat'), {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ prompt: chatPrompt, context })
      });
      const data = await res.json();
      setChatResponse(data.response);
    } catch (err) {
      console.error(err);
      setChatResponse("Failed to reach SECURE AI backend.");
    }
    setChatLoading(false);
  };

  return (
    <div className="page-content">
      <header className="page-header" style={{marginBottom: '24px'}}>
        <div>
          <h1>Ollama Intelligence</h1>
          <p className="subtitle">Local language model executing strictly on your local hardware securely.</p>
        </div>
      </header>
      
      <div className="card">
        <h3 className="card-title text-green" style={{fontSize: '14px', marginBottom: '24px', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '8px'}}>
          <Bot size={16} /> SECURE OFFLINE CHAT AGENT
        </h3>
        <p style={{fontSize: '13px', color: 'var(--text-muted)', marginBottom: '24px', lineHeight: '1.5'}}>
          Ask Zenithfolio AI to formulate investment strategies, assess macro market conditions, or clarify news impact. <br/>
          <ShieldCheck size={14} style={{display:'inline', verticalAlign:'text-bottom', marginRight:'4px', color:'var(--accent-neon)'}}/>
          Zero Cloud Dependency — All inferences physically process on your local hardware securely.
        </p>

        <form onSubmit={handleChat} style={{display: 'flex', flexDirection:'column', gap: '16px'}}>
          <textarea 
            rows={5}
            placeholder="Ask me anything... (e.g., 'What does NVDA\'s current trend imply about tech sector consolidation?')" 
            value={chatPrompt} onChange={e => setChatPrompt(e.target.value)} 
            style={{padding: '16px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', color: 'white', resize: 'vertical', fontFamily: 'inherit', fontSize: '15px'}}
          />
          <button className="btn-search" type="submit" disabled={chatLoading} style={{alignSelf: 'flex-start', padding: '0 32px'}}>
            {chatLoading ? 'Generating Secure Context...' : 'Send to Local AI'}
          </button>
        </form>

        {chatResponse && (
          <div style={{marginTop: '32px', padding: '24px', borderRadius: '12px', border: '1px solid var(--accent-neon)', background: 'rgba(0,0,0,0.3)', lineHeight: '1.6', fontSize: '14px', whiteSpace: 'pre-wrap'}}>
            <div style={{color: 'var(--accent-neon)', fontWeight: 'bold', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px'}}>
              <Bot size={16} /> ZENITHFOLIO AI
            </div>
            {chatResponse}
          </div>
        )}
      </div>
    </div>
  );
}
