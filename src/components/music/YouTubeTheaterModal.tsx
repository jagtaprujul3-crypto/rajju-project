import React, { useEffect } from 'react';
import {
  X,
  Plus,
  ExternalLink,
  Share2,
} from 'lucide-react';
import { useYouTubePlayer } from '../../context/YouTubePlayerContext';
import './YouTubeTheaterModal.css';

interface YouTubeTheaterModalProps {
  onOpenPlaylistModal?: () => void;
}

export const YouTubeTheaterModal: React.FC<YouTubeTheaterModalProps> = ({
  onOpenPlaylistModal,
}) => {
  const {
    isTheaterOpen,
    setTheaterOpen,
    currentVideo,
    queue,
    queueIndex,
    playQueue,
  } = useYouTubePlayer();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isTheaterOpen) {
        setTheaterOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTheaterOpen, setTheaterOpen]);

  const handleShare = async () => {
    if (!currentVideo) return;
    const url = `https://www.youtube.com/watch?v=${currentVideo.id}`;
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      alert('YouTube video link copied to clipboard!');
    }
  };

  const isVisible = Boolean(isTheaterOpen && currentVideo);

  return (
    <div
      className={`yt-theater-backdrop ${isVisible ? 'yt-theater-open' : 'yt-theater-closed'}`}
      onClick={() => setTheaterOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="YouTube Video Theater"
      style={{
        opacity: isVisible ? 1 : 0,
        visibility: isVisible ? 'visible' : 'hidden',
        pointerEvents: isVisible ? 'auto' : 'none',
        transition: 'opacity 0.2s ease, visibility 0.2s ease',
      }}
    >
      <div className="yt-theater-dialog" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="yt-theater-header">
          <div className="yt-theater-badge">
            <span className="yt-theater-logo">YouTube</span>
            <span>StudyHUB Music Theater</span>
          </div>
          <button
            type="button"
            className="yt-theater-close-btn"
            onClick={() => setTheaterOpen(false)}
            aria-label="Close Theater"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content Layout */}
        <div className="yt-theater-content">
          {/* Left Stage */}
          <div className="yt-theater-stage">
            {/* 16:9 Aspect Ratio Frame Container */}
            <div className="yt-player-aspect-wrapper">
              <div id="youtube-global-iframe-host" />
            </div>

            {/* Video Details */}
            <div className="yt-theater-video-details">
              <h2 className="yt-theater-video-title">{currentVideo?.title || 'StudyHUB YouTube Music Player'}</h2>

              <div className="yt-theater-channel-row">
                <div className="yt-theater-channel-info">
                  <div className="yt-channel-avatar">
                    {currentVideo?.channelTitle ? currentVideo.channelTitle.charAt(0).toUpperCase() : 'Y'}
                  </div>
                  <div>
                    <div className="yt-channel-name">{currentVideo?.channelTitle || 'YouTube Music'}</div>
                    <div className="yt-channel-sub">
                      {currentVideo?.viewCount ? `${currentVideo.viewCount} • ` : ''}
                      Official YouTube Stream
                    </div>
                  </div>
                </div>

                <div className="yt-theater-actions-bar">
                  {onOpenPlaylistModal && (
                    <button
                      type="button"
                      className="yt-btn-theater-action"
                      onClick={onOpenPlaylistModal}
                    >
                      <Plus size={15} />
                      <span>Save to Playlist</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="yt-btn-theater-action"
                    onClick={handleShare}
                  >
                    <Share2 size={15} />
                    <span>Share</span>
                  </button>
                  {currentVideo && (
                    <a
                      href={`https://www.youtube.com/watch?v=${currentVideo.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="yt-btn-theater-action btn-youtube"
                    >
                      <ExternalLink size={14} />
                      <span>Watch on YouTube</span>
                    </a>
                  )}
                </div>
              </div>

              {currentVideo?.description && (
                <div className="yt-theater-description">
                  {currentVideo.description}
                </div>
              )}
            </div>
          </div>

          {/* Right Up-Next Queue */}
          <div className="yt-theater-sidebar">
            <div className="yt-sidebar-title">
              <span>Up Next ({queue.length})</span>
            </div>

            <div className="yt-sidebar-queue-list">
              {queue.map((video, idx) => (
                <div
                  key={`${video.id}-${idx}`}
                  className={`yt-sidebar-item ${idx === queueIndex ? 'playing' : ''}`}
                  onClick={() => playQueue(queue, idx)}
                >
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className="yt-sidebar-thumb"
                  />
                  <div className="yt-sidebar-item-meta">
                    <span className="yt-sidebar-item-title">{video.title}</span>
                    <span className="yt-sidebar-item-channel">{video.channelTitle}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
