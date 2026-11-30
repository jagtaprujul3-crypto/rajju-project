import React from 'react';
import { useYouTubePlayer } from '../../context/YouTubePlayerContext';
import './YouTubeIFrameHost.css';

interface YouTubeIFrameHostProps {
  className?: string;
  onClick?: () => void;
}

export const YouTubeIFrameHost: React.FC<YouTubeIFrameHostProps> = ({
  className = '',
  onClick,
}) => {
  const { currentVideo, isTheaterOpen, setTheaterOpen } = useYouTubePlayer();

  if (!currentVideo) {
    return null;
  }

  return (
    <div
      className={`yt-iframe-shell ${className}`}
      onClick={onClick || (() => setTheaterOpen(!isTheaterOpen))}
      title="Official YouTube Player (Click to expand theater mode)"
    >
      <div id="youtube-global-iframe-host" style={{ width: '100%', height: '100%' }} />
      <div className="yt-iframe-dock-expand-overlay">
        <span>⤢ Theater</span>
      </div>
    </div>
  );
};
