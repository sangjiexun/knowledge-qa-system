import React from 'react';

const EvidenceDrawer = ({ isOpen, onClose, evidence }) => {
  if (!evidence) return null;

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  return (
    <div className={`evidence-drawer ${isOpen ? 'open' : ''}`}>
      <div className="evidence-drawer-header">
        <div>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600' }}>Evidence</h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>View the original context from your documents</p>
        </div>
        <button 
          className="btn btn-secondary"
          onClick={onClose}
          style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
        >
          Close
        </button>
      </div>
      
      <div className="evidence-drawer-content">
        <div className="evidence-file-info">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: '600' }}>{evidence.file_name}</h4>
            {evidence.page_number && (
              <span className="status-badge status-indexed">
                Page {evidence.page_number}
              </span>
            )}
          </div>
          
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.5rem' }}>
            <p>{evidence.object_key}</p>
            <p style={{ marginTop: '0.25rem' }}>
              Updated: {formatDate(evidence.last_modified)} • ETag: {evidence.etag}
            </p>
          </div>
          
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
            <p>
              Location: Paragraph {evidence.paragraph_index || 'N/A'} • 
              Characters {evidence.start_char}-{evidence.end_char}
            </p>
          </div>
        </div>
        
        <div className="evidence-text">
          {evidence.text}
        </div>
        
        {/* Evidence Actions */}
        <div className="evidence-actions" style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-secondary" style={{ flex: 1, fontSize: '0.875rem' }}>
            Copy Text
          </button>
          <button className="btn btn-secondary" style={{ flex: 1, fontSize: '0.875rem' }}>
            View Full Document
          </button>
        </div>
      </div>
    </div>
  );
};

export default EvidenceDrawer;
