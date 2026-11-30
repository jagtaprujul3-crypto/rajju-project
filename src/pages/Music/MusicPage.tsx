import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  X,
  Play,
  Plus,
  Bookmark,
  Sparkles,
  Key,
  AlertCircle,
  ListMusic,
  Trash2,
  CheckCircle2,
  Radio,
} from 'lucide-react';
import { useYouTubePlayer } from '../../context/YouTubePlayerContext';
import {
  searchYouTubeVideos,
  checkYouTubeApiStatus,
  extractYouTubeVideoId,
  CURATED_STUDY_PLAYLISTS,
  getLocalPlaylists,
  deleteLocalPlaylist,
} from '../../services/youtubeService';
import { PlaylistModal } from '../../components/music/PlaylistModal';
import { YouTubeSetupModal } from '../../components/music/YouTubeSetupModal';
import type {
  YouTubeVideo,
  YouTubePlaylist,
  YouTubeApiConfigStatus,
} from '../../types/youtube';
import './MusicPage.css';

const GENRE_CHIPS = [
  { label: '☕ Lo-Fi Study Beats', query: 'lofi hip hop study beats' },
  { label: '🌌 Synthwave Focus', query: 'synthwave study chill retro' },
  { label: '🎹 Peaceful Piano', query: 'peaceful piano study music' },
  { label: '🌧️ Ambient Rain Cafe', query: 'coffee shop ambient rain study' },
  { label: '⚡ Cyberpunk 1999', query: 'cyberpunk electronic study mix' },
  { label: '🎻 Classical Mastery', query: 'mozart chopin classical for studying' },
  { label: '🎸 Acoustic Chill', query: 'acoustic guitar chill study' },
  { label: '🎧 Deep Focus Alpha Waves', query: 'alpha waves deep focus study music' },
];

export const MusicPage: React.FC = () => {
  const {
    currentVideo,
    isPlaying,
    playVideo,
    playQueue,
    addToQueue,
  } = useYouTubePlayer();

  // Search state
  const [searchQuery, setSearchQuery] = useState<string>('lofi hip hop radio study');
  const [results, setResults] = useState<YouTubeVideo[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<{ code?: string; message?: string } | null>(null);

  // Direct URL input
  const [directInput, setDirectInput] = useState<string>('');
  const [directError, setDirectError] = useState<string | null>(null);

  // Active Tab
  const [activeTab, setActiveTab] = useState<'search' | 'curated' | 'playlists'>('search');

  // Local Playlists
  const [userPlaylists, setUserPlaylists] = useState<YouTubePlaylist[]>(getLocalPlaylists);

  // API Status & Modals
  const [apiStatus, setApiStatus] = useState<YouTubeApiConfigStatus | null>(null);
  const [isSetupModalOpen, setIsSetupModalOpen] = useState<boolean>(false);
  const [isPlaylistModalOpen, setIsPlaylistModalOpen] = useState<boolean>(false);
  const [targetVideoForPlaylist, setTargetVideoForPlaylist] = useState<YouTubeVideo | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Check API configuration
  const refreshApiStatus = useCallback(async () => {
    try {
      const status = await checkYouTubeApiStatus();
      setApiStatus(status);
    } catch {
      setApiStatus({ configured: false, source: 'missing' });
    }
  }, []);

  const refreshPlaylists = useCallback(() => {
    setUserPlaylists(getLocalPlaylists());
  }, []);

  useEffect(() => {
    refreshApiStatus();

    const handleKeyChange = () => refreshApiStatus();
    const handlePlaylistChange = () => refreshPlaylists();

    window.addEventListener('studyhub_youtube_key_changed', handleKeyChange);
    window.addEventListener('studyhub_youtube_playlists_changed', handlePlaylistChange);

    return () => {
      window.removeEventListener('studyhub_youtube_key_changed', handleKeyChange);
      window.removeEventListener('studyhub_youtube_playlists_changed', handlePlaylistChange);
    };
  }, [refreshApiStatus, refreshPlaylists]);

  // Perform search
  const handleSearch = useCallback(
    async (queryToSearch: string) => {
      const clean = queryToSearch.trim();
      if (!clean) return;

      setIsLoading(true);
      setSearchError(null);
      setActiveTab('search');

      try {
        const resp = await searchYouTubeVideos(clean, { maxResults: 24 });
        setResults(resp.items || []);
        if (resp.items.length === 0) {
          setSearchError({
            message: `No music videos found for "${clean}". Try another artist, song, or genre.`,
          });
        }
      } catch (err: unknown) {
        const errObj = err as { code?: string; message?: string };
        setSearchError(errObj);
        // Fallback to curated if quota or missing key
        if (errObj?.code === 'YOUTUBE_QUOTA_EXCEEDED' || errObj?.code === 'YOUTUBE_KEY_MISSING') {
          // If search fails due to key/quota, populate initial results with curated videos so page is never empty
          const fallbackVideos = CURATED_STUDY_PLAYLISTS.flatMap((p) => p.videos);
          setResults(fallbackVideos);
        }
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Initial search on mount
  useEffect(() => {
    handleSearch('lofi hip hop radio study');
  }, [handleSearch]);

  // Handle direct YouTube URL/ID playback
  const handleDirectPlay = (e: React.FormEvent) => {
    e.preventDefault();
    setDirectError(null);

    const videoId = extractYouTubeVideoId(directInput);
    if (!videoId) {
      setDirectError('Please enter a valid YouTube video URL or 11-character video ID.');
      return;
    }

    const directVideo: YouTubeVideo = {
      id: videoId,
      title: `YouTube Video (${videoId})`,
      channelTitle: 'YouTube',
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      duration: 'HD',
    };

    playVideo(directVideo);
    showToast(`Now playing YouTube video: ${videoId}`);
    setDirectInput('');
  };

  const handleOpenPlaylistModal = (video: YouTubeVideo) => {
    setTargetVideoForPlaylist(video);
    setIsPlaylistModalOpen(true);
  };

  const handleDeletePlaylist = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete playlist "${name}"?`)) {
      deleteLocalPlaylist(id);
      refreshPlaylists();
      showToast(`Playlist "${name}" deleted.`);
    }
  };

  return (
    <div className="music-page-root">
      <div className="music-container">
        {/* Toast Notification */}
        {toastMessage && (
          <div
            style={{
              position: 'fixed',
              top: '70px',
              right: '20px',
              background: '#1F1F2E',
              border: '1px solid #3F3F5A',
              color: '#FFFFFF',
              padding: '10px 16px',
              borderRadius: '6px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              zIndex: 3000,
              fontSize: '13px',
              animation: 'fade-in 0.2s ease-out',
            }}
          >
            <CheckCircle2 size={16} color="#00E676" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Hero Header Card */}
        <section className="music-hero-card">
          <div className="music-hero-top">
            <div className="music-hero-title-group">
              <div className="music-hero-badge">
                <Radio size={12} />
                <span>YOUTUBE MUSIC LOUNGE</span>
              </div>
              <h1 className="music-hero-title">StudyHUB Music & Video Player</h1>
              <p className="music-hero-subtitle">
                Search music videos, stream official YouTube study beats, curate custom focus playlists, and study with high-fidelity sound.
              </p>
            </div>

            <div className="music-hero-actions">
              <button
                type="button"
                className="music-btn-setup"
                onClick={() => setIsSetupModalOpen(true)}
                title="Configure YouTube Data API v3 Key"
              >
                <Key size={14} />
                <span>API Settings</span>
                {apiStatus?.configured ? (
                  <span style={{ color: '#00E676', fontSize: '11px', fontWeight: 'bold' }}>● Active</span>
                ) : (
                  <span style={{ color: '#FFB74D', fontSize: '11px', fontWeight: 'bold' }}>● Setup</span>
                )}
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <form
            className="music-search-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch(searchQuery);
            }}
          >
            <div className="music-search-input-box">
              <Search size={18} className="music-search-icon" />
              <input
                type="text"
                className="music-search-input"
                placeholder="Search songs, artists, lofi beats, classical concerts, or albums..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search YouTube Music"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="music-clear-search-btn"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <button
              type="submit"
              className="music-search-submit-btn"
              disabled={isLoading || !searchQuery.trim()}
            >
              {isLoading ? 'Searching...' : 'Search'}
            </button>
          </form>

          {/* Quick Genre Chips */}
          <div className="music-genre-chips" role="toolbar" aria-label="Quick genre filters">
            {GENRE_CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                className="music-genre-chip"
                onClick={() => {
                  setSearchQuery(chip.query);
                  handleSearch(chip.query);
                }}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Direct URL Play Input */}
          <form
            onSubmit={handleDirectPlay}
            style={{
              display: 'flex',
              gap: '8px',
              alignItems: 'center',
              background: '#0F0F17',
              padding: '8px 12px',
              borderRadius: '6px',
              border: '1px solid #2B2B3E',
              flexWrap: 'wrap',
            }}
          >
            <span style={{ fontSize: '11px', color: '#9E9EAE', fontWeight: 600 }}>
              Direct Play (Zero Quota):
            </span>
            <input
              type="text"
              placeholder="Paste any YouTube URL or 11-char Video ID (e.g. https://youtu.be/jfKfPfyJRdk)"
              value={directInput}
              onChange={(e) => setDirectInput(e.target.value)}
              style={{
                flex: 1,
                minWidth: '220px',
                background: '#1A1A26',
                border: '1px solid #36364C',
                borderRadius: '4px',
                padding: '6px 10px',
                color: '#FFFFFF',
                fontSize: '12px',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              className="btn btn-secondary btn-sm"
              style={{ padding: '6px 12px', fontSize: '11px' }}
            >
              ▶ Play Direct
            </button>
            {directError && (
              <span style={{ color: '#FF8A80', fontSize: '11px', width: '100%' }}>
                {directError}
              </span>
            )}
          </form>
        </section>

        {/* API Quota or Missing Key Warning Banner */}
        {searchError && (
          <div className="music-error-banner" role="alert">
            <div className="music-error-left">
              <AlertCircle size={22} color="#FF5252" />
              <div>
                <div className="music-error-title">
                  {searchError.code === 'YOUTUBE_QUOTA_EXCEEDED'
                    ? 'YouTube Data API Quota Limit Reached'
                    : searchError.code === 'YOUTUBE_KEY_MISSING'
                    ? 'YouTube API Key Not Configured'
                    : 'Search Notice'}
                </div>
                <div className="music-error-desc">
                  {searchError.code === 'YOUTUBE_QUOTA_EXCEEDED'
                    ? 'Daily YouTube Data API search quota has been exceeded for this key. You can paste custom video URLs directly above, or switch to your own YouTube Data API key in API Settings.'
                    : searchError.code === 'YOUTUBE_KEY_MISSING'
                    ? 'No YouTube Data API key was found in the environment. Please add your API key in Settings or play videos directly with YouTube links.'
                    : searchError.message}
                </div>
              </div>
            </div>

            <button
              type="button"
              className="music-btn-setup"
              onClick={() => setIsSetupModalOpen(true)}
              style={{ background: '#D32F2F', borderColor: '#FF5252', whiteSpace: 'nowrap' }}
            >
              Configure API Key
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="music-tabs-bar" role="tablist">
          <button
            type="button"
            className={`music-tab-btn ${activeTab === 'search' ? 'active' : ''}`}
            onClick={() => setActiveTab('search')}
            role="tab"
            aria-selected={activeTab === 'search'}
          >
            <Search size={14} />
            <span>Search Results {results.length > 0 ? `(${results.length})` : ''}</span>
          </button>

          <button
            type="button"
            className={`music-tab-btn ${activeTab === 'curated' ? 'active' : ''}`}
            onClick={() => setActiveTab('curated')}
            role="tab"
            aria-selected={activeTab === 'curated'}
          >
            <Sparkles size={14} />
            <span>Curated Study Channels ({CURATED_STUDY_PLAYLISTS.length})</span>
          </button>

          <button
            type="button"
            className={`music-tab-btn ${activeTab === 'playlists' ? 'active' : ''}`}
            onClick={() => setActiveTab('playlists')}
            role="tab"
            aria-selected={activeTab === 'playlists'}
          >
            <ListMusic size={14} />
            <span>My Playlists ({userPlaylists.length})</span>
          </button>
        </div>

        {/* Tab 1: Search Results Grid */}
        {activeTab === 'search' && (
          <div>
            {isLoading ? (
              <div className="music-video-grid">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="music-skeleton-card" />
                ))}
              </div>
            ) : results.length === 0 ? (
              <div
                style={{
                  background: '#181824',
                  borderRadius: '8px',
                  padding: '48px 20px',
                  textAlign: 'center',
                  color: '#9E9EAE',
                }}
              >
                <Search size={36} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
                <h3 style={{ color: '#FFFFFF', margin: '0 0 6px' }}>No Videos Found</h3>
                <p style={{ fontSize: '13px', margin: '0 0 16px' }}>
                  Try searching for popular artists or click one of the quick genre chips above.
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => handleSearch('lofi study beats')}
                >
                  Load Popular Study Beats
                </button>
              </div>
            ) : (
              <div className="music-video-grid">
                {results.map((video) => {
                  const isCurrent = currentVideo?.id === video.id;
                  return (
                    <div
                      key={video.id}
                      className="music-video-card"
                      onClick={() => playVideo(video)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') playVideo(video);
                      }}
                      title={`Click to play: ${video.title}`}
                    >
                      <div className="music-thumb-container">
                        <img
                          src={video.thumbnailUrl}
                          alt={video.title}
                          className="music-thumb-img"
                          loading="lazy"
                        />
                        {video.duration && (
                          <span className="music-duration-badge">{video.duration}</span>
                        )}
                        <div className="music-play-overlay">
                          <div className="music-play-icon-badge">
                            {isCurrent && isPlaying ? (
                              <span style={{ fontSize: '16px' }}>❚❚</span>
                            ) : (
                              <Play size={20} style={{ marginLeft: '2px' }} />
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="music-video-info">
                        <h4 className="music-video-title">{video.title}</h4>
                        <div className="music-video-channel">{video.channelTitle}</div>
                        {video.viewCount && (
                          <div className="music-video-meta">{video.viewCount}</div>
                        )}
                      </div>

                      <div className="music-video-card-actions" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className="music-btn-card-action"
                          onClick={() => playVideo(video)}
                          title="Play track"
                        >
                          <Play size={12} />
                          <span>Play</span>
                        </button>
                        <button
                          type="button"
                          className="music-btn-card-action"
                          onClick={() => {
                            addToQueue(video);
                            showToast(`Added "${video.title}" to queue.`);
                          }}
                          title="Add to Up Next queue"
                        >
                          <Plus size={12} />
                          <span>Queue</span>
                        </button>
                        <button
                          type="button"
                          className="music-btn-card-action"
                          onClick={() => handleOpenPlaylistModal(video)}
                          title="Save to local playlist"
                        >
                          <Bookmark size={12} />
                          <span>Save</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Curated Study Playlists */}
        {activeTab === 'curated' && (
          <div className="music-playlists-grid">
            {CURATED_STUDY_PLAYLISTS.map((playlist) => (
              <div key={playlist.id} className="music-playlist-card">
                <div className="music-playlist-header">
                  <h3 className="music-playlist-title">{playlist.title}</h3>
                  <span className="music-playlist-count">{playlist.videos.length} tracks</span>
                </div>

                <p className="music-playlist-desc">{playlist.description}</p>

                <div
                  style={{
                    display: 'flex',
                    gap: '6px',
                    margin: '8px 0',
                    overflowX: 'auto',
                    paddingBottom: '4px',
                  }}
                >
                  {playlist.videos.map((vid) => (
                    <img
                      key={vid.id}
                      src={vid.thumbnailUrl}
                      alt={vid.title}
                      style={{
                        width: '70px',
                        height: '42px',
                        borderRadius: '4px',
                        objectFit: 'cover',
                        flexShrink: 0,
                      }}
                      title={vid.title}
                    />
                  ))}
                </div>

                <div className="music-playlist-actions">
                  <button
                    type="button"
                    className="music-btn-playlist-play"
                    onClick={() => {
                      playQueue(playlist.videos, 0);
                      showToast(`Playing playlist "${playlist.title}"`);
                    }}
                  >
                    <Play size={13} />
                    <span>Play All ({playlist.videos.length})</span>
                  </button>

                  <button
                    type="button"
                    className="music-btn-card-action"
                    onClick={() => {
                      playlist.videos.forEach((v) => addToQueue(v));
                      showToast(`Added ${playlist.videos.length} tracks to queue.`);
                    }}
                    title="Add all tracks to playback queue"
                  >
                    <Plus size={13} />
                    <span>+ Queue</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: User Local Playlists */}
        {activeTab === 'playlists' && (
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
              }}
            >
              <span style={{ fontSize: '13px', color: '#D0D0E0' }}>
                Your Custom Offline Playlists ({userPlaylists.length})
              </span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setTargetVideoForPlaylist(null);
                  setIsPlaylistModalOpen(true);
                }}
              >
                + Create New Playlist
              </button>
            </div>

            {userPlaylists.length === 0 ? (
              <div
                style={{
                  background: '#181824',
                  borderRadius: '8px',
                  padding: '48px 20px',
                  textAlign: 'center',
                  color: '#9E9EAE',
                }}
              >
                <ListMusic size={36} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
                <h3 style={{ color: '#FFFFFF', margin: '0 0 6px' }}>No Playlists Created Yet</h3>
                <p style={{ fontSize: '13px', margin: '0 0 16px' }}>
                  Organize your favorite YouTube study tracks into custom study sessions.
                </p>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setTargetVideoForPlaylist(null);
                    setIsPlaylistModalOpen(true);
                  }}
                >
                  Create Your First Playlist
                </button>
              </div>
            ) : (
              <div className="music-playlists-grid">
                {userPlaylists.map((pl) => (
                  <div key={pl.id} className="music-playlist-card">
                    <div className="music-playlist-header">
                      <h3 className="music-playlist-title">{pl.title}</h3>
                      <button
                        type="button"
                        onClick={() => handleDeletePlaylist(pl.id, pl.title)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#A0A0B0',
                          cursor: 'pointer',
                          padding: '4px',
                        }}
                        title="Delete Playlist"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {pl.description && (
                      <p className="music-playlist-desc">{pl.description}</p>
                    )}

                    <div style={{ fontSize: '11px', color: '#8E8E9E', margin: '4px 0' }}>
                      {pl.videos.length} {pl.videos.length === 1 ? 'track' : 'tracks'}
                    </div>

                    {pl.videos.length > 0 && (
                      <div
                        style={{
                          display: 'flex',
                          gap: '6px',
                          margin: '8px 0',
                          overflowX: 'auto',
                          paddingBottom: '4px',
                        }}
                      >
                        {pl.videos.map((vid) => (
                          <img
                            key={vid.id}
                            src={vid.thumbnailUrl}
                            alt={vid.title}
                            style={{
                              width: '70px',
                              height: '42px',
                              borderRadius: '4px',
                              objectFit: 'cover',
                              flexShrink: 0,
                            }}
                            title={vid.title}
                          />
                        ))}
                      </div>
                    )}

                    <div className="music-playlist-actions">
                      <button
                        type="button"
                        className="music-btn-playlist-play"
                        disabled={pl.videos.length === 0}
                        onClick={() => {
                          if (pl.videos.length > 0) {
                            playQueue(pl.videos, 0);
                            showToast(`Playing playlist "${pl.title}"`);
                          }
                        }}
                      >
                        <Play size={13} />
                        <span>Play All</span>
                      </button>

                      <button
                        type="button"
                        className="music-btn-card-action"
                        disabled={pl.videos.length === 0}
                        onClick={() => {
                          pl.videos.forEach((v) => addToQueue(v));
                          showToast(`Added ${pl.videos.length} tracks to queue.`);
                        }}
                        title="Add to queue"
                      >
                        <Plus size={13} />
                        <span>+ Queue</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Playlist Management Modal */}
      <PlaylistModal
        isOpen={isPlaylistModalOpen}
        onClose={() => {
          setIsPlaylistModalOpen(false);
          setTargetVideoForPlaylist(null);
          refreshPlaylists();
        }}
        video={targetVideoForPlaylist}
      />

      {/* API Setup Modal */}
      <YouTubeSetupModal
        isOpen={isSetupModalOpen}
        onClose={() => {
          setIsSetupModalOpen(false);
          refreshApiStatus();
        }}
      />
    </div>
  );
};
