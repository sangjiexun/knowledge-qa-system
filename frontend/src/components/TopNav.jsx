import React from 'react';

const TopNav = ({ onSettingsClick }) => {
  return (
    <div className="top-nav">
      <div className="top-nav-left">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#4F46E5' }}>极读AI</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>知识库</div>
        </div>
      </div>
      <div className="top-nav-right">
        <button 
          className="btn btn-secondary" 
          style={{ 
            padding: '0.5rem 1rem', 
            fontSize: '0.875rem',
            backgroundColor: 'var(--bg)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            color: 'var(--text)',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'var(--bg)';
          }}
        >
          + 创建笔记本
        </button>
        <button 
          className="btn btn-secondary" 
          style={{ 
            padding: '0.5rem', 
            fontSize: '1rem', 
            width: '40px', 
            height: '40px',
            backgroundColor: 'var(--bg)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            color: 'var(--text)',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'var(--bg)';
          }}
        >
          🔗
        </button>
        <button 
          className="btn btn-secondary" 
          style={{ 
            padding: '0.5rem', 
            fontSize: '1rem', 
            width: '40px', 
            height: '40px',
            backgroundColor: 'var(--bg)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            color: 'var(--text)',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onClick={onSettingsClick}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'var(--bg)';
          }}
        >
          ⚙️
        </button>
        <button 
          className="btn btn-secondary" 
          style={{ 
            padding: '0.5rem', 
            fontSize: '1rem', 
            width: '40px', 
            height: '40px', 
            borderRadius: '50%', 
            background: '#4F46E5', 
            color: 'white',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          🧑
        </button>
      </div>
    </div>
  );
};

export default TopNav;
