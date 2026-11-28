import React from 'react';

const Loading = ({ fullScreen = false, text = 'Loading...' }) => {
  if (fullScreen) {
    return (
      <div className="fullscreen-loader">
        <div className="spinner"></div>
        <p className="loader-text">{text}</p>
      </div>
    );
  }

  return (
    <div className="inline-loader">
      <div className="spinner-sm"></div>
      <span>{text}</span>
    </div>
  );
};

export default Loading;
