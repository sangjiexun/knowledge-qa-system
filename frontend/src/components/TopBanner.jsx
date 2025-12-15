import React from 'react';

const TopBanner = () => {
  return (
    <div className="top-banner">
      <div className="banner-left">
        <span>🔍 Knowledge QA System - NotebookLM Style</span>
      </div>
      <div className="banner-right">
        <span className="status-badge status-indexed">
          5 sources indexed
        </span>
      </div>
    </div>
  );
};

export default TopBanner;
