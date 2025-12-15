import React from 'react';

const Sidebar = ({ onNavClick, currentView }) => {
  return (
    <div className="sidebar-nav">
      <div 
        className={`sidebar-nav-item ${currentView === 'chat' ? 'active' : ''}`}
        onClick={() => onNavClick('chat')}
        title="聊天"
      >
        💬
      </div>
      <div 
        className={`sidebar-nav-item ${currentView === 'knowledgebase' ? 'active' : ''}`}
        onClick={() => onNavClick('knowledgebase')}
        title="知识库管理"
      >
        📚
      </div>
      <div 
        className="sidebar-nav-item"
        title="新建"
      >
        ➕
      </div>
      <div 
        className="sidebar-nav-item"
        title="文件夹"
      >
        📁
      </div>
    </div>
  );
};

export default Sidebar;
