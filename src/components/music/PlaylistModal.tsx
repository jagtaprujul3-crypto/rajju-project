import React, { useState, useEffect } from 'react';
import { X, FolderPlus, Check } from 'lucide-react';
import type { YouTubeVideo, YouTubePlaylist } from '../../types/youtube';
import {
  getLocalPlaylists,
  createPlaylist,
  addVideoToPlaylist,
} from '../../services/youtubeService';
import './PlaylistModal.css';

interface PlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  video?: YouTubeVideo | null;
}

export const PlaylistModal: React.FC<PlaylistModalProps> = ({
  isOpen,
  onClose,
  video,
}) => {
  const [playlists, setPlaylists] = useState<YouTubePlaylist[]>(() => getLocalPlaylists());
  const [newTitle, setNewTitle] = useState<string>('');
  const [savedStatus, setSavedStatus] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPlaylists(getLocalPlaylists());
      setSavedStatus(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAddToPlaylist = (playlistId: string, plTitle: string) => {
    if (!video) return;
    const success = addVideoToPlaylist(playlistId, video);
    if (success) {
      setSavedStatus(`Added to "${plTitle}"!`);
      setPlaylists(getLocalPlaylists());
      setTimeout(() => {
        onClose();
      }, 1000);
    } else {
      setSavedStatus(`Already in "${plTitle}"!`);
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created = createPlaylist(newTitle.trim());
    if (video) {
      addVideoToPlaylist(created.id, video);
      setSavedStatus(`Created "${created.title}" & added video!`);
    } else {
      setSavedStatus(`Created playlist "${created.title}"!`);
    }
    setNewTitle('');
    setPlaylists(getLocalPlaylists());
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <div className="pl-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="pl-modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="pl-modal-header">
          <span>Save Video to Playlist</span>
          <button type="button" className="pl-modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="pl-modal-body">
          {/* Target Video Snippet */}
          {video && (
            <div className="pl-video-snippet">
              <img src={video.thumbnailUrl} alt={video.title} className="pl-video-thumb" />
              <div className="pl-video-info">
                <div className="pl-video-title">{video.title}</div>
                <div className="pl-video-channel">{video.channelTitle}</div>
              </div>
            </div>
          )}

          {savedStatus && (
            <div style={{ color: '#4CAF50', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Check size={14} />
              <span>{savedStatus}</span>
            </div>
          )}

          {/* Existing Playlists */}
          {video && (
            <>
              <div className="pl-section-title">Select a Playlist</div>
              <div className="pl-list-container">
                {playlists.map((pl) => {
                  const alreadyIn = pl.videos.some((v) => v.id === video.id);
                  return (
                    <div
                      key={pl.id}
                      className="pl-item-row"
                      onClick={() => handleAddToPlaylist(pl.id, pl.title)}
                    >
                      <span className="pl-item-title">{pl.title}</span>
                      <span className="pl-item-count">
                        {alreadyIn ? '✓ In Playlist' : `${pl.videos.length} videos`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Create New Playlist Form */}
          <div className="pl-section-title">Or Create New Playlist</div>
          <form className="pl-create-row" onSubmit={handleCreate}>
            <input
              type="text"
              className="pl-create-input"
              placeholder="e.g. Late Night Math Grind..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
            <button type="submit" className="pl-btn-create">
              <FolderPlus size={14} style={{ display: 'inline', marginRight: '4px' }} />
              Create
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
