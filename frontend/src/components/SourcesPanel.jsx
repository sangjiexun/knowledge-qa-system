import React, { useState, useEffect } from 'react';

const SourcesPanel = () => {
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Mock data - will be replaced with API call
  const mockSources = [
    {
      id: '1',
      file_name: 'project_requirements.pdf',
      object_key: 'docs/project_requirements.pdf',
      file_size: 1234567,
      etag: 'abc123',
      last_modified: '2025-12-10T14:30:00Z',
      index_status: 'indexed',
      chunk_count: 45
    },
    {
      id: '2',
      file_name: 'technical_design.md',
      object_key: 'docs/technical_design.md',
      file_size: 890123,
      etag: 'def456',
      last_modified: '2025-12-11T09:15:00Z',
      index_status: 'indexing',
      chunk_count: 0
    },
    {
      id: '3',
      file_name: 'user_manual.docx',
      object_key: 'docs/user_manual.docx',
      file_size: 567890,
      etag: 'ghi789',
      last_modified: '2025-12-12T16:45:00Z',
      index_status: 'failed',
      chunk_count: 0
    },
    {
      id: '4',
      file_name: 'api_specifications.yaml',
      object_key: 'docs/api_specifications.yaml',
      file_size: 345678,
      etag: 'jkl012',
      last_modified: '2025-12-13T11:20:00Z',
      index_status: 'indexed',
      chunk_count: 28
    },
    {
      id: '5',
      file_name: 'meeting_notes.txt',
      object_key: 'notes/meeting_notes.txt',
      file_size: 123456,
      etag: 'mno345',
      last_modified: '2025-12-14T13:50:00Z',
      index_status: 'pending',
      chunk_count: 0
    }
  ];

  useEffect(() => {
    // Simulate API call
    const fetchSources = async () => {
      setLoading(true);
      try {
        // Replace with actual API call
        setTimeout(() => {
          setSources(mockSources);
          setLoading(false);
        }, 500);
      } catch (error) {
        console.error('Failed to fetch sources:', error);
        setLoading(false);
      }
    };

    fetchSources();
  }, []);

  // Filter sources based on search term
  const filteredSources = sources.filter(source => 
    source.file_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="sources-panel">
      <div className="search-bar">
        <input
          type="text"
          className="search-input"
          placeholder="搜索或写入..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      
      <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <div style={{ fontSize: '1.125rem', fontWeight: '700', color: 'var(--text)' }}>对话</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>1个来源</div>
        </div>
      </div>
      
      {/* Sources List */}
      <div className="sources-list" style={{ padding: '0 1rem' }}>
        {loading ? (
          <div className="loading" style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted)' }}>
            Loading sources...
          </div>
        ) : filteredSources.length === 0 ? (
          <div className="empty-state" style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted)' }}>
            No sources found
          </div>
        ) : (
          filteredSources.map(source => (
            <div key={source.id} style={{ padding: '1rem', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <h4 style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text)' }}>{source.file_name}</h4>
                <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                  {source.index_status === 'indexed' ? '已索引' : 
                   source.index_status === 'indexing' ? '索引中' : 
                   source.index_status === 'failed' ? '失败' : '待索引'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--muted)' }}>
                <span>{source.object_key}</span>
                <span>{formatFileSize(source.file_size)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SourcesPanel;