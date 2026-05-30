import React, { useState } from 'react';
import { Search, Plus, Bell, Link, Unlink, Sun, Moon } from 'lucide-react';
import { useTopics } from '../context/TopicContext';

export default function TopBar({ onNewTopic, searchQuery, onSearch }) {
  const { topics, sheetConnected, connectSheet, disconnectSheet, theme, toggleTheme } = useTopics();
  const [showConnect, setShowConnect] = useState(false);
  const [sheetUrl, setSheetUrl] = useState('');

  const pendingReviews = topics.reduce((acc, t) =>
    acc + (t.todos || []).filter(td => td.isReview && !td.completed).length, 0
  );

  const handleConnect = () => {
    if (sheetUrl.trim()) {
      connectSheet(sheetUrl.trim());
      setShowConnect(false);
      setSheetUrl('');
    }
  };

  return (
    <div className="topbar">
      <div className="search-box">
        <Search />
        <input
          type="text"
          placeholder="Search topics, members, modules, branches..."
          value={searchQuery}
          onChange={e => onSearch(e.target.value)}
        />
      </div>

      <button className="btn btn-secondary btn-sm" onClick={toggleTheme} title="Toggle theme">
        {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
      </button>

      <div style={{ position: 'relative' }}>
        <Bell size={18} color="var(--text-secondary)" style={{ cursor: 'pointer' }} />
        {pendingReviews > 0 && (
          <span style={{
            position: 'absolute', top: -5, right: -5, background: 'var(--accent-red)',
            borderRadius: '50%', width: 15, height: 15, fontSize: 9, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white'
          }}>{pendingReviews > 9 ? '9+' : pendingReviews}</span>
        )}
      </div>

      {sheetConnected ? (
        <button className="btn btn-success btn-sm" onClick={disconnectSheet}>
          <Link size={12} /> Sheet
        </button>
      ) : (
        <button className="btn btn-secondary btn-sm" onClick={() => setShowConnect(!showConnect)}>
          <Unlink size={12} /> Sheet
        </button>
      )}

      {showConnect && (
        <div style={{
          position: 'absolute', top: 58, right: 120, background: 'var(--bg-card)',
          border: '1px solid var(--border-color)', borderRadius: 12, padding: 16, width: 340, zIndex: 300, boxShadow: 'var(--shadow)'
        }}>
          <label style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>
            Apps Script Deployment URL:
          </label>
          <input type="url" value={sheetUrl} onChange={e => setSheetUrl(e.target.value)}
            placeholder="https://script.google.com/macros/s/..."
            style={{ width: '100%', padding: '8px 12px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 12, marginBottom: 8, outline: 'none' }}
            onKeyDown={e => e.key === 'Enter' && handleConnect()}
          />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowConnect(false)}>Cancel</button>
            <button className="btn btn-primary btn-sm" onClick={handleConnect}>Connect</button>
          </div>
        </div>
      )}

      <button className="btn btn-primary" onClick={onNewTopic}>
        <Plus size={14} /> New Topic
      </button>
    </div>
  );
}
