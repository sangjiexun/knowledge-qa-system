import React, { useState } from 'react';
import './App.css';
import Sidebar from './components/Sidebar';
import SourcesPanel from './components/SourcesPanel';
import ChatPanel from './components/ChatPanel';
import StudioPanel from './components/StudioPanel';
import EvidenceDrawer from './components/EvidenceDrawer';
import TopNav from './components/TopNav';
import SettingsModal from './components/SettingsModal';
import KnowledgeBaseManager from './components/KnowledgeBaseManager';

function App() {
  const [selectedEvidence, setSelectedEvidence] = useState(null);
  const [showDrawer, setShowDrawer] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [currentView, setCurrentView] = useState('chat'); // 'chat' or 'knowledgebase'

  const handleCitationClick = (evidence) => {
    setSelectedEvidence(evidence);
    setShowDrawer(true);
  };

  const handleSettingsClick = () => {
    setShowSettings(true);
  };

  const handleSettingsClose = () => {
    setShowSettings(false);
  };

  const handleNavClick = (view) => {
    setCurrentView(view);
  };

  return (
    <div className="app-container">
      {/* Top Navigation */}
      <TopNav onSettingsClick={handleSettingsClick} />
      
      {/* Main Layout */}
      <div className="main-layout">
        {/* Sidebar Navigation */}
        <div className="sidebar">
          <Sidebar onNavClick={handleNavClick} currentView={currentView} />
        </div>
        
        {currentView === 'chat' ? (
          /* Chat View */
          <>
            {/* Left Panel - Sources */}
            <div className="left-panel">
              <SourcesPanel />
            </div>
            
            {/* Middle Panel - Chat */}
            <div className="middle-panel">
              <ChatPanel onCitationClick={handleCitationClick} />
            </div>
            
            {/* Right Panel - Studio */}
            <div className="right-panel">
              <StudioPanel />
            </div>
          </>
        ) : (
          /* Knowledge Base Manager View */
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <KnowledgeBaseManager />
          </div>
        )}
      </div>
      
      {/* Evidence Drawer */}
      <EvidenceDrawer 
        isOpen={showDrawer} 
        onClose={() => setShowDrawer(false)} 
        evidence={selectedEvidence} 
      />
      
      {/* Settings Modal */}
      <SettingsModal 
        isOpen={showSettings} 
        onClose={handleSettingsClose} 
      />
    </div>
  );
}

export default App;
