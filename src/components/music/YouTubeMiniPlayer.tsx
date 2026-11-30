import React, { useState } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  ListMusic,
  Maximize2,
  Minimize2,
  Plus,
  AlertCircle,
  X,
} from 'lucide-react';
import { useYouTubePlayer } from '../../context/YouTubePlayerContext';
import './YouTubeMiniPlayer.css';

interface YouTubeMiniPlayerProps {
  onOpenPlaylistModal?: () => void;
}

export const YouTubeMiniPlayer: React.FC<YouTubeMiniPlayerProps> = ({
  onOpenPlaylistModal,
}) => {
  const {
    currentVideo,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    volume,
    isMuted,
    queue,
    queueIndex,
    isTheaterOpen,
    isMiniPlayerVisible,
    playbackError,
    togglePlayPause,
    nextTrack,
    prevTrack,
    seekTo,
    setVolume,
    toggleMute,
    removeFromQueue,
    clearQueue,
    playQueue,
    setTheaterOpen,
    setMiniPlayerVisible,
    clearError,
  } = useYouTubePlayer();

  const [isQueueOpen, setIsQueueOpen] = useState<boolean>(false);
  const [seekingTime, setSeekingTime] = useState<number | null>(null);

  if (!currentVideo) {
    return null;
  }

  // Format seconds to mm:ss or hh:mm:ss
  const formatTime = (secs: number) => {
    if (!secs || isNaN(secs) || secs <= 0) return '0:00';
    const s = Math.floor(secs % 60);
    const m = Math.floor((secs / 60) % 60);
    const h = Math.floor(secs / 3600);
    if (h > 0) {
      return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const activeTime = seekingTime !== null ? seekingTime : currentTime;
  const progressPercent = duration > 0 ? (activeTime / duration) * 100 : 0;

  // Collapsed Pill View
  if (!isMiniPlayerVisible) {
    return (
      <div
        className="yt-mini-player-collapsed-pill"
        onClick={() => setMiniPlayerVisible(true)}
        title="Expand YouTube Music Player"
      >
        <span className="yt-pill-icon">▶</span>
        <span className="yt-pill-title">{currentVideo.title}</span>
        <button
          type="button"
          className="yt-pill-btn"
          onClick={(e) => {
            e.stopPropagation();
            togglePlayPause();
          }}
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? '❚❚' : '▶'}
        </button>
      </div>
    );
  }

  return (
    <div className="yt-mini-player-bar" role="region" aria-label="YouTube Music Player">
      {/* Error Toast */}
      {playbackError && (
        <div className="yt-playback-error-toast">
          <AlertCircle size={15} />
          <span>{playbackError}</span>
          <button
            type="button"
            className="yt-toast-dismiss"
            onClick={clearError}
            aria-label="Dismiss error"
          >
            ✕
          </button>
        </div>
      )}

      {/* Left Section: Mini Video Preview & Meta */}
      <div className="yt-player-left">
        <div
          className="yt-iframe-mini-dock"
          onClick={() => setTheaterOpen(!isTheaterOpen)}
          title="Click to expand full video theater"
        >
          <img
            src={currentVideo.thumbnailUrl}
            alt={currentVideo.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div className="yt-iframe-dock-expand-overlay">
            <span>⤢ Theater</span>
          </div>
        </div>

        <div className="yt-player-meta">
          <span className="yt-player-title" title={currentVideo.title}>
            {currentVideo.title}
          </span>
          <div className="yt-player-channel">
            <span className="yt-badge-official">YT</span>
            <span>{currentVideo.channelTitle}</span>
          </div>
        </div>

        <div className="yt-player-left-actions">
          {onOpenPlaylistModal && (
            <button
              type="button"
              className="yt-btn-icon"
              onClick={onOpenPlaylistModal}
              title="Add to Playlist"
              aria-label="Add to Playlist"
            >
              <Plus size={16} />
            </button>
          )}
          <button
            type="button"
            className="yt-btn-icon"
            onClick={() => setTheaterOpen(!isTheaterOpen)}
            title={isTheaterOpen ? 'Exit Theater' : 'Expand Video Theater'}
            aria-label="Toggle Theater"
          >
            <Maximize2 size={16} />
          </button>
        </div>
      </div>

      {/* Center Section: Transport Controls & Scrubber */}
      <div className="yt-player-center">
        <div className="yt-transport-row">
          <button
            type="button"
            className="yt-btn-transport"
            onClick={prevTrack}
            title="Previous Track"
            aria-label="Previous Track"
          >
            <SkipBack size={18} />
          </button>

          <button
            type="button"
            className="yt-btn-play-large"
            onClick={togglePlayPause}
            title={isPlaying ? 'Pause' : 'Play'}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isBuffering ? (
              <span style={{ fontSize: '12px' }}>⏳</span>
            ) : isPlaying ? (
              <Pause size={18} />
            ) : (
              <Play size={18} style={{ marginLeft: '2px' }} />
            )}
          </button>

          <button
            type="button"
            className="yt-btn-transport"
            onClick={nextTrack}
            title="Next Track"
            aria-label="Next Track"
          >
            <SkipForward size={18} />
          </button>
        </div>

        {/* Progress Scrubber */}
        <div className="yt-scrubber-row">
          <span className="yt-timestamp">{formatTime(activeTime)}</span>
          <input
            type="range"
            className="yt-progress-slider"
            min={0}
            max={duration || 100}
            step={1}
            value={activeTime}
            onChange={(e) => setSeekingTime(parseFloat(e.target.value))}
            onMouseUp={(e) => {
              const val = parseFloat((e.target as HTMLInputElement).value);
              seekTo(val);
              setSeekingTime(null);
            }}
            onTouchEnd={(e) => {
              const val = parseFloat((e.target as HTMLInputElement).value);
              seekTo(val);
              setSeekingTime(null);
            }}
            style={{
              background: `linear-gradient(to right, #FF0000 0%, #FF0000 ${progressPercent}%, #333344 ${progressPercent}%, #333344 100%)`,
            }}
            aria-label="Seek time"
          />
          <span className="yt-timestamp">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right Section: Volume & Queue */}
      <div className="yt-player-right">
        {/* Queue Toggle */}
        <button
          type="button"
          className="yt-queue-toggle-btn"
          onClick={() => setIsQueueOpen(!isQueueOpen)}
          title="Toggle Playback Queue"
          aria-expanded={isQueueOpen}
        >
          <ListMusic size={14} />
          <span>Queue ({queue.length})</span>
        </button>

        {/* Volume */}
        <div className="yt-volume-control">
          <button
            type="button"
            className="yt-btn-icon"
            onClick={toggleMute}
            title={isMuted ? 'Unmute' : 'Mute'}
            aria-label="Toggle mute"
          >
            {isMuted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <input
            type="range"
            className="yt-volume-slider"
            min={0}
            max={100}
            value={isMuted ? 0 : volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            aria-label="Volume slider"
          />
        </div>

        {/* Minimize */}
        <button
          type="button"
          className="yt-btn-icon"
          onClick={() => setMiniPlayerVisible(false)}
          title="Minimize player to bar"
          aria-label="Minimize Player"
        >
          <Minimize2 size={16} />
        </button>
      </div>

      {/* Queue Drawer */}
      {isQueueOpen && (
        <div className="yt-queue-drawer" role="dialog" aria-label="Playback Queue">
          <div className="yt-queue-header">
            <span>UP NEXT ({queue.length})</span>
            {queue.length > 0 && (
              <button
                type="button"
                className="yt-queue-clear-btn"
                onClick={clearQueue}
              >
                Clear All
              </button>
            )}
          </div>

          <div className="yt-queue-list">
            {queue.length === 0 ? (
              <div style={{ padding: '16px', textAlign: 'center', color: '#8E8E9E', fontSize: '11px' }}>
                Queue is empty. Click "+ Queue" on any video to add tracks!
              </div>
            ) : (
              queue.map((item, idx) => (
                <div
                  key={`${item.id}-${idx}`}
                  className={`yt-queue-item ${idx === queueIndex ? 'active' : ''}`}
                  onClick={() => playQueue(queue, idx)}
                >
                  <img src={item.thumbnailUrl} alt={item.title} className="yt-queue-thumb" />
                  <div className="yt-queue-item-meta">
                    <span className="yt-queue-item-title">{item.title}</span>
                    <span className="yt-queue-item-channel">{item.channelTitle}</span>
                  </div>
                  <button
                    type="button"
                    className="yt-queue-remove-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFromQueue(idx);
                    }}
                    title="Remove from queue"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
