import React, { useState, useEffect } from 'react';

const KnowledgeBaseManager = () => {
  const [knowledgeBases, setKnowledgeBases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingKB, setEditingKB] = useState(null);
  
  // Mock knowledge bases data
  const mockKnowledgeBases = [
    {
      id: '1',
      name: 'AI研究知识库',
      description: '包含人工智能领域的最新研究论文和技术文档',
      source_count: 25,
      document_count: 120,
      created_at: '2025-12-01',
      last_updated: '2025-12-15'
    },
    {
      id: '2',
      name: '产品需求文档',
      description: '产品开发相关的需求文档和设计规范',
      source_count: 15,
      document_count: 85,
      created_at: '2025-11-15',
      last_updated: '2025-12-10'
    },
    {
      id: '3',
      name: '技术博客合集',
      description: '收集的各类技术博客和教程文章',
      source_count: 30,
      document_count: 150,
      created_at: '2025-10-20',
      last_updated: '2025-12-05'
    },
    {
      id: '4',
      name: '项目管理手册',
      description: '项目管理相关的方法论和实践指南',
      source_count: 10,
      document_count: 60,
      created_at: '2025-12-05',
      last_updated: '2025-12-12'
    }
  ];
  
  // New knowledge base form state
  const [newKB, setNewKB] = useState({
    name: '',
    description: ''
  });
  
  useEffect(() => {
    // Simulate API call to fetch knowledge bases
    setTimeout(() => {
      setKnowledgeBases(mockKnowledgeBases);
      setLoading(false);
    }, 500);
  }, []);
  
  // Filter knowledge bases based on search term
  const filteredKBs = knowledgeBases.filter(kb => 
    kb.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    kb.description.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // Handle create new knowledge base
  const handleCreateKB = () => {
    if (!newKB.name.trim()) return;
    
    const kb = {
      id: (Date.now()).toString(),
      ...newKB,
      source_count: 0,
      document_count: 0,
      created_at: new Date().toISOString().split('T')[0],
      last_updated: new Date().toISOString().split('T')[0]
    };
    
    setKnowledgeBases(prev => [...prev, kb]);
    setShowCreateModal(false);
    setNewKB({ name: '', description: '' });
    alert(`成功创建知识库：${kb.name}`);
  };
  
  // Handle edit knowledge base
  const handleEditKB = (kb) => {
    setEditingKB({ ...kb });
  };
  
  // Handle update knowledge base
  const handleUpdateKB = () => {
    if (!editingKB.name.trim()) return;
    
    setKnowledgeBases(prev => 
      prev.map(kb => 
        kb.id === editingKB.id ? editingKB : kb
      )
    );
    setEditingKB(null);
    alert(`成功更新知识库：${editingKB.name}`);
  };
  
  // Handle delete knowledge base
  const handleDeleteKB = (id) => {
    if (window.confirm('确定要删除这个知识库吗？')) {
      setKnowledgeBases(prev => prev.filter(kb => kb.id !== id));
      alert('知识库已删除');
    }
  };
  
  // Handle KB item click
  const handleKBItemClick = (kb) => {
    alert(`打开知识库：${kb.name}`);
  };
  
  return (
    <div className="knowledge-base-manager">
      {/* Search Bar */}
      <div className="search-bar">
        <input
          type="text"
          className="search-input"
          placeholder="搜索知识库..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      
      {/* Header */}
      <div style={{ 
        padding: '1rem', 
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ fontSize: '1.125rem', fontWeight: '700', color: 'var(--text)' }}>知识库管理</div>
        <button 
          onClick={() => setShowCreateModal(true)}
          style={{ 
            padding: '0.5rem 1rem',
            backgroundColor: 'var(--accent)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '0.875rem',
            fontWeight: '500',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#4338CA';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = 'var(--accent)';
          }}
        >
          + 新建知识库
        </button>
      </div>
      
      {/* Knowledge Bases List */}
      <div style={{ padding: '1rem' }}>
        {loading ? (
          <div className="loading" style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted)' }}>
            Loading knowledge bases...
          </div>
        ) : filteredKBs.length === 0 ? (
          <div className="empty-state" style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted)' }}>
            No knowledge bases found
          </div>
        ) : (
          <div className="knowledge-bases-list">
            {filteredKBs.map(kb => (
              <div 
                key={kb.id} 
                style={{ 
                  backgroundColor: 'var(--panel)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  padding: '1rem',
                  marginBottom: '1rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onClick={() => handleKBItemClick(kb)}
                onMouseEnter={(e) => {
                  e.target.style.boxShadow = 'var(--hover-shadow)';
                  e.target.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.boxShadow = 'none';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '0.5rem'
                }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text)' }}>{kb.name}</h3>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditKB(kb);
                      }}
                      style={{ 
                        padding: '0.25rem 0.75rem',
                        backgroundColor: 'var(--bg)',
                        border: '1px solid var(--border)',
                        borderRadius: '6px',
                        color: 'var(--text)',
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      编辑
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteKB(kb.id);
                      }}
                      style={{ 
                        padding: '0.25rem 0.75rem',
                        backgroundColor: '#ef4444',
                        border: 'none',
                        borderRadius: '6px',
                        color: 'white',
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#dc2626';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = '#ef4444';
                      }}
                    >
                      删除
                    </button>
                  </div>
                </div>
                <p style={{ fontSize: '0.875rem', color: 'var(--muted)', marginBottom: '0.75rem' }}>{kb.description}</p>
                <div style={{ 
                  display: 'flex', 
                  gap: '1.5rem',
                  fontSize: '0.75rem',
                  color: 'var(--muted)'
                }}>
                  <span>{kb.source_count} 个来源</span>
                  <span>{kb.document_count} 个文档</span>
                  <span>创建于：{kb.created_at}</span>
                  <span>更新于：{kb.last_updated}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Create Knowledge Base Modal */}
      {showCreateModal && (
        <div style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0, 
          backgroundColor: 'rgba(0, 0, 0, 0.7)', 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          zIndex: 1000 
        }}>
          <div style={{ 
            backgroundColor: 'var(--panel)', 
            borderRadius: '12px', 
            width: '500px', 
            padding: '1.5rem',
            border: '1px solid var(--border)'
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text)', marginBottom: '1rem' }}>创建知识库</h3>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--text)', marginBottom: '0.5rem' }}>
                知识库名称 *
              </label>
              <input 
                type="text" 
                value={newKB.name}
                onChange={(e) => setNewKB(prev => ({ ...prev, name: e.target.value }))}
                style={{ 
                  width: '100%', 
                  padding: '0.75rem', 
                  backgroundColor: 'var(--bg)', 
                  border: '1px solid var(--border)', 
                  borderRadius: '8px', 
                  color: 'var(--text)', 
                  fontSize: '0.875rem' 
                }}
                placeholder="输入知识库名称"
              />
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--text)', marginBottom: '0.5rem' }}>
                描述
              </label>
              <textarea 
                value={newKB.description}
                onChange={(e) => setNewKB(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
                style={{ 
                  width: '100%', 
                  padding: '0.75rem', 
                  backgroundColor: 'var(--bg)', 
                  border: '1px solid var(--border)', 
                  borderRadius: '8px', 
                  color: 'var(--text)', 
                  fontSize: '0.875rem',
                  resize: 'vertical' 
                }}
                placeholder="输入知识库描述"
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button 
                onClick={() => setShowCreateModal(false)} 
                style={{ 
                  padding: '0.75rem 1.5rem', 
                  backgroundColor: 'var(--bg)', 
                  border: '1px solid var(--border)', 
                  borderRadius: '8px', 
                  color: 'var(--text)', 
                  fontSize: '0.875rem', 
                  fontWeight: '500', 
                  cursor: 'pointer', 
                  transition: 'all 0.2s ease' 
                }}
              >
                取消
              </button>
              <button 
                onClick={handleCreateKB} 
                style={{ 
                  padding: '0.75rem 1.5rem', 
                  backgroundColor: 'var(--accent)', 
                  border: 'none', 
                  borderRadius: '8px', 
                  color: 'white', 
                  fontSize: '0.875rem', 
                  fontWeight: '500', 
                  cursor: 'pointer', 
                  transition: 'all 0.2s ease' 
                }}
              >
                创建
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Edit Knowledge Base Modal */}
      {editingKB && (
        <div style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0, 
          backgroundColor: 'rgba(0, 0, 0, 0.7)', 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          zIndex: 1000 
        }}>
          <div style={{ 
            backgroundColor: 'var(--panel)', 
            borderRadius: '12px', 
            width: '500px', 
            padding: '1.5rem',
            border: '1px solid var(--border)'
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text)', marginBottom: '1rem' }}>编辑知识库</h3>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--text)', marginBottom: '0.5rem' }}>
                知识库名称 *
              </label>
              <input 
                type="text" 
                value={editingKB.name}
                onChange={(e) => setEditingKB(prev => ({ ...prev, name: e.target.value }))}
                style={{ 
                  width: '100%', 
                  padding: '0.75rem', 
                  backgroundColor: 'var(--bg)', 
                  border: '1px solid var(--border)', 
                  borderRadius: '8px', 
                  color: 'var(--text)', 
                  fontSize: '0.875rem' 
                }}
                placeholder="输入知识库名称"
              />
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--text)', marginBottom: '0.5rem' }}>
                描述
              </label>
              <textarea 
                value={editingKB.description}
                onChange={(e) => setEditingKB(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
                style={{ 
                  width: '100%', 
                  padding: '0.75rem', 
                  backgroundColor: 'var(--bg)', 
                  border: '1px solid var(--border)', 
                  borderRadius: '8px', 
                  color: 'var(--text)', 
                  fontSize: '0.875rem',
                  resize: 'vertical' 
                }}
                placeholder="输入知识库描述"
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button 
                onClick={() => setEditingKB(null)} 
                style={{ 
                  padding: '0.75rem 1.5rem', 
                  backgroundColor: 'var(--bg)', 
                  border: '1px solid var(--border)', 
                  borderRadius: '8px', 
                  color: 'var(--text)', 
                  fontSize: '0.875rem', 
                  fontWeight: '500', 
                  cursor: 'pointer', 
                  transition: 'all 0.2s ease' 
                }}
              >
                取消
              </button>
              <button 
                onClick={handleUpdateKB} 
                style={{ 
                  padding: '0.75rem 1.5rem', 
                  backgroundColor: 'var(--accent)', 
                  border: 'none', 
                  borderRadius: '8px', 
                  color: 'white', 
                  fontSize: '0.875rem', 
                  fontWeight: '500', 
                  cursor: 'pointer', 
                  transition: 'all 0.2s ease' 
                }}
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KnowledgeBaseManager;
