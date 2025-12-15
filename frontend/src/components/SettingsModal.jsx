import React, { useState } from 'react';

const SettingsModal = ({ isOpen, onClose }) => {
  // State for settings - hooks must be at top level, before any returns
  const [settings, setSettings] = useState({
    // LLM settings
    llmModel: 'gpt-4',
    llmTemperature: 0.1,
    llmMaxTokens: 2048,
    
    // Embedding settings
    embeddingModel: 'text-embedding-ada-002',
    embeddingDimension: 1536,
    
    // Knowledge base optimization settings
    chunkSize: 1000,
    chunkOverlap: 200,
    vectorSearchTopK: 10,
    maxFileSizeMB: 100,
    
    // Indexing settings
    maxConcurrentJobs: 5,
    
    // Performance settings
    redisCacheTTL: 3600,
  });

  if (!isOpen) return null;

  // Handle setting change
  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Handle save settings
  const handleSave = () => {
    // Save settings to localStorage or API
    localStorage.setItem('appSettings', JSON.stringify(settings));
    onClose();
  };

  // Handle reset settings
  const handleReset = () => {
    setSettings({
      llmModel: 'gpt-4',
      llmTemperature: 0.1,
      llmMaxTokens: 2048,
      embeddingModel: 'text-embedding-ada-002',
      embeddingDimension: 1536,
      chunkSize: 1000,
      chunkOverlap: 200,
      vectorSearchTopK: 10,
      maxFileSizeMB: 100,
      maxConcurrentJobs: 5,
      redisCacheTTL: 3600,
    });
  };

  return (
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
        width: '800px', 
        maxHeight: '80vh', 
        overflow: 'hidden', 
        display: 'flex', 
        flexDirection: 'column' 
      }}>
        {/* Header */}
        <div style={{ 
          padding: '1.5rem', 
          borderBottom: '1px solid var(--border)', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center' 
        }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text)' }}>设置</h2>
          <button 
            onClick={onClose} 
            style={{ 
              background: 'none', 
              border: 'none', 
              fontSize: '1.5rem', 
              color: 'var(--muted)', 
              cursor: 'pointer', 
              padding: '0.5rem', 
              borderRadius: '6px', 
              transition: 'all 0.2s ease' 
            }}
            onMouseEnter={(e) => e.target.style.color = 'var(--text)'}
            onMouseLeave={(e) => e.target.style.color = 'var(--muted)'}
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div style={{ 
          padding: '1.5rem', 
          overflowY: 'auto', 
          flex: 1 
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            {/* LLM Settings */}
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text)', marginBottom: '1rem' }}>大模型设置</h3>
              
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--text)', marginBottom: '0.5rem' }}>
                  模型名称
                </label>
                <select 
                  value={settings.llmModel} 
                  onChange={(e) => handleSettingChange('llmModel', e.target.value)}
                  style={{ 
                    width: '100%', 
                    padding: '0.75rem', 
                    backgroundColor: 'var(--bg)', 
                    border: '1px solid var(--border)', 
                    borderRadius: '8px', 
                    color: 'var(--text)', 
                    fontSize: '0.875rem' 
                  }}
                >
                  <option value="gpt-4">GPT-4</option>
                  <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                  <option value="gpt-4-turbo">GPT-4 Turbo</option>
                  <option value="claude-3-opus">Claude 3 Opus</option>
                  <option value="claude-3-sonnet">Claude 3 Sonnet</option>
                  <option value="claude-3-haiku">Claude 3 Haiku</option>
                </select>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--text)', marginBottom: '0.5rem' }}>
                  温度 (0-2)
                </label>
                <input 
                  type="number" 
                  min="0" 
                  max="2" 
                  step="0.1"
                  value={settings.llmTemperature} 
                  onChange={(e) => handleSettingChange('llmTemperature', parseFloat(e.target.value))}
                  style={{ 
                    width: '100%', 
                    padding: '0.75rem', 
                    backgroundColor: 'var(--bg)', 
                    border: '1px solid var(--border)', 
                    borderRadius: '8px', 
                    color: 'var(--text)', 
                    fontSize: '0.875rem' 
                  }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--text)', marginBottom: '0.5rem' }}>
                  最大Token数
                </label>
                <input 
                  type="number" 
                  min="100" 
                  max="16384"
                  step="100"
                  value={settings.llmMaxTokens} 
                  onChange={(e) => handleSettingChange('llmMaxTokens', parseInt(e.target.value))}
                  style={{ 
                    width: '100%', 
                    padding: '0.75rem', 
                    backgroundColor: 'var(--bg)', 
                    border: '1px solid var(--border)', 
                    borderRadius: '8px', 
                    color: 'var(--text)', 
                    fontSize: '0.875rem' 
                  }}
                />
              </div>
            </div>

            {/* Embedding Settings */}
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text)', marginBottom: '1rem' }}>嵌入模型设置</h3>
              
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--text)', marginBottom: '0.5rem' }}>
                  嵌入模型
                </label>
                <select 
                  value={settings.embeddingModel} 
                  onChange={(e) => handleSettingChange('embeddingModel', e.target.value)}
                  style={{ 
                    width: '100%', 
                    padding: '0.75rem', 
                    backgroundColor: 'var(--bg)', 
                    border: '1px solid var(--border)', 
                    borderRadius: '8px', 
                    color: 'var(--text)', 
                    fontSize: '0.875rem' 
                  }}
                >
                  <option value="text-embedding-ada-002">text-embedding-ada-002</option>
                  <option value="text-embedding-3-small">text-embedding-3-small</option>
                  <option value="text-embedding-3-large">text-embedding-3-large</option>
                  <option value="all-MiniLM-L6-v2">all-MiniLM-L6-v2</option>
                  <option value="bge-large-en">bge-large-en</option>
                </select>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--text)', marginBottom: '0.5rem' }}>
                  嵌入维度
                </label>
                <input 
                  type="number" 
                  min="100" 
                  max="10000"
                  step="100"
                  value={settings.embeddingDimension} 
                  onChange={(e) => handleSettingChange('embeddingDimension', parseInt(e.target.value))}
                  style={{ 
                    width: '100%', 
                    padding: '0.75rem', 
                    backgroundColor: 'var(--bg)', 
                    border: '1px solid var(--border)', 
                    borderRadius: '8px', 
                    color: 'var(--text)', 
                    fontSize: '0.875rem' 
                  }}
                />
              </div>
            </div>

            {/* Knowledge Base Optimization Settings */}
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text)', marginBottom: '1rem' }}>知识库优化设置</h3>
              
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--text)', marginBottom: '0.5rem' }}>
                  分块大小
                </label>
                <input 
                  type="number" 
                  min="100" 
                  max="5000"
                  step="100"
                  value={settings.chunkSize} 
                  onChange={(e) => handleSettingChange('chunkSize', parseInt(e.target.value))}
                  style={{ 
                    width: '100%', 
                    padding: '0.75rem', 
                    backgroundColor: 'var(--bg)', 
                    border: '1px solid var(--border)', 
                    borderRadius: '8px', 
                    color: 'var(--text)', 
                    fontSize: '0.875rem' 
                  }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--text)', marginBottom: '0.5rem' }}>
                  分块重叠
                </label>
                <input 
                  type="number" 
                  min="0" 
                  max="1000"
                  step="50"
                  value={settings.chunkOverlap} 
                  onChange={(e) => handleSettingChange('chunkOverlap', parseInt(e.target.value))}
                  style={{ 
                    width: '100%', 
                    padding: '0.75rem', 
                    backgroundColor: 'var(--bg)', 
                    border: '1px solid var(--border)', 
                    borderRadius: '8px', 
                    color: 'var(--text)', 
                    fontSize: '0.875rem' 
                  }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--text)', marginBottom: '0.5rem' }}>
                  向量搜索Top K
                </label>
                <input 
                  type="number" 
                  min="1" 
                  max="50"
                  step="1"
                  value={settings.vectorSearchTopK} 
                  onChange={(e) => handleSettingChange('vectorSearchTopK', parseInt(e.target.value))}
                  style={{ 
                    width: '100%', 
                    padding: '0.75rem', 
                    backgroundColor: 'var(--bg)', 
                    border: '1px solid var(--border)', 
                    borderRadius: '8px', 
                    color: 'var(--text)', 
                    fontSize: '0.875rem' 
                  }}
                />
              </div>
            </div>

            {/* File and Indexing Settings */}
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text)', marginBottom: '1rem' }}>文件和索引设置</h3>
              
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--text)', marginBottom: '0.5rem' }}>
                  最大文件大小 (MB)
                </label>
                <input 
                  type="number" 
                  min="1" 
                  max="1000"
                  step="10"
                  value={settings.maxFileSizeMB} 
                  onChange={(e) => handleSettingChange('maxFileSizeMB', parseInt(e.target.value))}
                  style={{ 
                    width: '100%', 
                    padding: '0.75rem', 
                    backgroundColor: 'var(--bg)', 
                    border: '1px solid var(--border)', 
                    borderRadius: '8px', 
                    color: 'var(--text)', 
                    fontSize: '0.875rem' 
                  }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--text)', marginBottom: '0.5rem' }}>
                  最大并发作业数
                </label>
                <input 
                  type="number" 
                  min="1" 
                  max="20"
                  step="1"
                  value={settings.maxConcurrentJobs} 
                  onChange={(e) => handleSettingChange('maxConcurrentJobs', parseInt(e.target.value))}
                  style={{ 
                    width: '100%', 
                    padding: '0.75rem', 
                    backgroundColor: 'var(--bg)', 
                    border: '1px solid var(--border)', 
                    borderRadius: '8px', 
                    color: 'var(--text)', 
                    fontSize: '0.875rem' 
                  }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: 'var(--text)', marginBottom: '0.5rem' }}>
                  Redis缓存TTL (秒)
                </label>
                <input 
                  type="number" 
                  min="60" 
                  max="86400"
                  step="60"
                  value={settings.redisCacheTTL} 
                  onChange={(e) => handleSettingChange('redisCacheTTL', parseInt(e.target.value))}
                  style={{ 
                    width: '100%', 
                    padding: '0.75rem', 
                    backgroundColor: 'var(--bg)', 
                    border: '1px solid var(--border)', 
                    borderRadius: '8px', 
                    color: 'var(--text)', 
                    fontSize: '0.875rem' 
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ 
          padding: '1.5rem', 
          borderTop: '1px solid var(--border)', 
          display: 'flex', 
          justifyContent: 'flex-end', 
          gap: '1rem' 
        }}>
          <button 
            onClick={onClose} 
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
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'var(--bg)';
            }}
          >
            取消
          </button>
          <button 
            onClick={handleReset} 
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
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'var(--bg)';
            }}
          >
            重置
          </button>
          <button 
            onClick={handleSave} 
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
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#4338CA';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'var(--accent)';
            }}
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
