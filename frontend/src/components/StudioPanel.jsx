import React, { useState } from 'react';

const StudioPanel = () => {
  const [activeTab, setActiveTab] = useState('citations');
  const [generating, setGenerating] = useState(false);
  
  // Studio cards configuration
  const studioCards = [
    {
      id: 'qa',
      icon: '❓',
      title: '问答笔记',
      color: 'studio-card-qa'
    },
    {
      id: 'video',
      icon: '🎬',
      title: '视频笔记',
      color: 'studio-card-video'
    },
    {
      id: 'mindmap',
      icon: '🧠',
      title: '思维导图',
      color: 'studio-card-mindmap'
    },
    {
      id: 'report',
      icon: '📋',
      title: '报告',
      color: 'studio-card-report'
    },
    {
      id: 'flashcards',
      icon: '💡',
      title: '卡片',
      color: 'studio-card-flashcards'
    },
    {
      id: 'summary',
      icon: '📝',
      title: '摘要',
      color: 'studio-card-summary'
    },
    {
      id: 'essay',
      icon: '📚',
      title: 'Essay',
      color: 'studio-card-essay'
    },
    {
      id: 'template',
      icon: '📄',
      title: '模板',
      color: 'studio-card-template'
    }
  ];
  
  // Mock recent projects
  const mockProjects = [
    {
      id: '1',
      name: '切换结构与人工智能：九月至十一月记录',
      meta: '4个来源 · 10个文档'
    },
    {
      id: '2',
      name: 'TensorFlow：创新架构与团队协作',
      meta: '3个来源 · 8个文档'
    },
    {
      id: '3',
      name: '从0到1搭建一个AI应用',
      meta: '5个来源 · 12个文档'
    },
    {
      id: '4',
      name: '知识图谱与智能模型',
      meta: '2个来源 · 5个文档'
    }
  ];

  const handleGenerate = (type) => {
    setGenerating(true);
    // Simulate generation process
    setTimeout(() => {
      setGenerating(false);
      setActiveTab(type);
      alert(`开始创建${studioCards.find(card => card.id === type)?.title}...`);
    }, 1000);
  };

  const handleProjectClick = (project) => {
    alert(`打开项目：${project.name}`);
  };

  const handleCardEdit = (e, cardId) => {
    e.stopPropagation();
    alert(`编辑${studioCards.find(card => card.id === cardId)?.title}模板...`);
  };

  return (
    <div className="studio-panel">
      <div className="studio-header">
        <h2 className="studio-title">Studio</h2>
      </div>
      
      {/* Studio Cards Grid */}
      <div className="studio-cards-grid">
        {studioCards.map(card => (
          <div 
            key={card.id}
            className={`studio-card ${card.color}`}
            onClick={() => handleGenerate(card.id)}
          >
            <div className="studio-card-content">
              <div className="studio-card-icon">{card.icon}</div>
              <div className="studio-card-text">{card.title}</div>
            </div>
            <div 
              className="studio-card-edit"
              onClick={(e) => handleCardEdit(e, card.id)}
            >
              ✏️
            </div>
          </div>
        ))}
      </div>
      
      {/* Recent Projects */}
      <div className="recent-projects">
        <h3 className="recent-projects-title">最近项目</h3>
        <div className="recent-projects-list">
          {mockProjects.map(project => (
            <div 
              key={project.id} 
              className="recent-project-item"
              onClick={() => handleProjectClick(project)}
            >
              <div className="recent-project-info">
                <div className="recent-project-name">{project.name}</div>
                <div className="recent-project-meta">{project.meta}</div>
              </div>
              <div className="recent-project-actions">
                <span style={{ fontSize: '0.875rem', color: 'var(--muted)', cursor: 'pointer' }}>•••</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Add Note Button */}
      <button 
        className="add-note-btn" 
        onClick={() => handleGenerate('qa')}
        disabled={generating}
      >
        {generating ? '生成中...' : '📝 添加笔记'}
      </button>
    </div>
  );
};

export default StudioPanel;
