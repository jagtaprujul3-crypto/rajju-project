import React, { useState, useEffect, useRef } from 'react';
import {
  lofiAudioEngine,
  type LoFiTrack,
} from '../../utils/lofiAudioEngine';
import { arcadeAudio } from '../../utils/arcadeAudio';
import { useYouTubePlayer } from '../../context/YouTubePlayerContext';
import {
  searchYouTubeVideos,
  extractYouTubeVideoId,
  CURATED_STUDY_PLAYLISTS,
} from '../../services/youtubeService';
import type { YouTubeVideo } from '../../types/youtube';
import './WinampPlayer.css';

type AudioSourceMode = 'youtube' | 'chiptune';
type WinampDrawerTab = 'none' | 'search' | 'queue' | 'direct';

const DEFAULT_YOUTUBE_TRACK: YouTubeVideo = {
  id: 'jfKfPfyJRdk',
  title: 'lofi hip hop radio 📚 - beats to relax/study to',
  channelTitle: 'Lofi Girl',
  thumbnailUrl: 'https://img.youtube.com/vi/jfKfPfyJRdk/hqdefault.jpg',
  duration: 'LIVE',
};

const WINAMP_GENRE_CHIPS = [
  { label: '☕ Lofi', query: 'lofi hip hop study beats' },
  { label: '🌌 Synthwave', query: 'synthwave chill retro beats' },
  { label: '🎹 Piano', query: 'peaceful piano study music' },
  { label: '🌧️ Rain Cafe', query: 'coffee shop ambient rain study' },
  { label: '⚡ Cyberpunk', query: 'cyberpunk electronic study mix' },
  { label: '🎻 Classical', query: 'classical study music mozart' },
];

export const WinampPlayer: React.FC = () => {
  // Global YouTube Player Context
  const {
    currentVideo,
    isPlaying: isYouTubePlaying,
    currentTime: ytCurrentTime,
    volume: ytVolume,
    queue,
    queueIndex,
    playVideo,
    playQueue,
    togglePlayPause: toggleYtPlayPause,
    nextTrack: ytNextTrack,
    prevTrack: ytPrevTrack,
    seekTo,
    setVolume: setYtVolume,
    addToQueue,
    removeFromQueue,
    clearQueue,
    setTheaterOpen,
    isTheaterOpen,
    playbackError,
  } = useYouTubePlayer();

  // Audio source: 'youtube' (default) vs 'chiptune'
  const [audioSource, setAudioSource] = useState<AudioSourceMode>('youtube');

  // Chiptune synthesizer state
  const [isLofiPlaying, setIsLofiPlaying] = useState<boolean>(false);
  const [currentLofiTrack, setCurrentLofiTrack] = useState<LoFiTrack>(() => lofiAudioEngine.getCurrentTrack());
  const [secondsElapsed, setSecondsElapsed] = useState<number>(0);

  // Winamp Window & Drawer State
  const [isMinimized, setIsMinimized] = useState<boolean>(() => {
    try {
      return localStorage.getItem('studyhub_winamp_minimized') === 'true';
    } catch {
      return false;
    }
  });
  const [activeDrawer, setActiveDrawer] = useState<WinampDrawerTab>('none');

  // Search State inside Winamp
  const [searchQuery, setSearchQuery] = useState<string>('lofi beats study');
  const [searchResults, setSearchResults] = useState<YouTubeVideo[]>(() =>
    CURATED_STUDY_PLAYLISTS.flatMap((p) => p.videos)
  );
  const [isSearching, setIsSearching] = useState<boolean>(false);

  // Direct URL Input inside Winamp
  const [directUrl, setDirectUrl] = useState<string>('');
  const [directError, setDirectError] = useState<string | null>(null);

  // Spectrum visualizer bars
  const [spectrumData, setSpectrumData] = useState<number[]>(new Array(14).fill(2));
  const animFrameRef = useRef<number | null>(null);

  const isPlaying = audioSource === 'youtube' ? isYouTubePlaying : isLofiPlaying;

  // Real-time audio spectrum animation
  useEffect(() => {
    let active = true;

    const renderSpectrum = () => {
      if (!active) return;

      if (isPlaying) {
        if (audioSource === 'chiptune') {
          const raw = lofiAudioEngine.getAnalyserData();
          const bars: number[] = [];
          const step = Math.max(1, Math.floor(raw.length / 14));
          for (let i = 0; i < 14; i++) {
            const val = raw[i * step] || 0;
            const percent = Math.min(100, Math.max(4, Math.round((val / 255) * 100)));
            bars.push(percent);
          }
          setSpectrumData(bars);
        } else {
          // Dynamic harmonic bounce for YouTube audio
          const now = Date.now() / 150;
          const bars: number[] = [];
          for (let i = 0; i < 14; i++) {
            const wave = Math.sin(now + i * 0.7) * 0.5 + 0.5;
            const jitter = (Math.random() * 0.3) * (wave > 0.3 ? 1 : 0);
            const val = Math.min(100, Math.max(6, Math.round((wave * 0.75 + jitter) * 100)));
            bars.push(val);
          }
          setSpectrumData(bars);
        }
      } else {
        // Flatline decay
        setSpectrumData((prev) => prev.map((v) => Math.max(2, v * 0.85)));
      }

      animFrameRef.current = requestAnimationFrame(renderSpectrum);
    };

    animFrameRef.current = requestAnimationFrame(renderSpectrum);

    return () => {
      active = false;
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [isPlaying, audioSource]);

  // Chiptune elapsed timer
  useEffect(() => {
    let interval: number | null = null;
    if (audioSource === 'chiptune' && isLofiPlaying) {
      interval = window.setInterval(() => {
        setSecondsElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval !== null) clearInterval(interval);
    };
  }, [audioSource, isLofiPlaying]);

  // Master Play / Pause
  const handlePlay = () => {
    arcadeAudio.playBlip();

    if (audioSource === 'youtube') {
      lofiAudioEngine.stop();
      setIsLofiPlaying(false);
      if (!currentVideo) {
        playVideo(DEFAULT_YOUTUBE_TRACK);
      } else {
        toggleYtPlayPause();
      }
    } else {
      if (isYouTubePlaying) {
        toggleYtPlayPause();
      }
      lofiAudioEngine.play(currentLofiTrack.id);
      setIsLofiPlaying(true);
    }
  };

  const handlePause = () => {
    arcadeAudio.playBlip();
    if (audioSource === 'youtube') {
      toggleYtPlayPause();
    } else {
      lofiAudioEngine.stop();
      setIsLofiPlaying(false);
    }
  };

  const handleStop = () => {
    arcadeAudio.playBlip();
    if (audioSource === 'youtube') {
      if (isYouTubePlaying) toggleYtPlayPause();
      seekTo(0);
    } else {
      lofiAudioEngine.stop();
      setIsLofiPlaying(false);
      setSecondsElapsed(0);
    }
  };

  const handleNext = () => {
    arcadeAudio.playBlip();
    if (audioSource === 'youtube') {
      ytNextTrack();
    } else {
      const next = lofiAudioEngine.nextTrack();
      setCurrentLofiTrack(next);
      setSecondsElapsed(0);
    }
  };

  const handlePrev = () => {
    arcadeAudio.playBlip();
    if (audioSource === 'youtube') {
      ytPrevTrack();
    } else {
      const prev = lofiAudioEngine.prevTrack();
      setCurrentLofiTrack(prev);
      setSecondsElapsed(0);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setYtVolume(Math.round(val * 100));
    lofiAudioEngine.setVolume(val);
  };

  const toggleMinimize = (min: boolean) => {
    arcadeAudio.playBlip();
    setIsMinimized(min);
    try {
      localStorage.setItem('studyhub_winamp_minimized', String(min));
    } catch {}
  };

  // Perform search inside Winamp
  const handleSearchSubmit = async (queryToSearch: string) => {
    const clean = queryToSearch.trim();
    if (!clean) return;

    setIsSearching(true);
    try {
      const res = await searchYouTubeVideos(clean, { maxResults: 12 });
      if (res.items && res.items.length > 0) {
        setSearchResults(res.items);
      }
    } catch {
      // Fallback to curated tracks if quota exceeded
      const fallback = CURATED_STUDY_PLAYLISTS.flatMap((p) => p.videos);
      setSearchResults(fallback);
    } finally {
      setIsSearching(false);
    }
  };

  // Direct YouTube URL playback (zero quota)
  const handleDirectPlay = (e: React.FormEvent) => {
    e.preventDefault();
    setDirectError(null);
    const videoId = extractYouTubeVideoId(directUrl);
    if (!videoId) {
      setDirectError('Invalid YouTube URL or ID');
      return;
    }

    const customVid: YouTubeVideo = {
      id: videoId,
      title: `YouTube Video (${videoId})`,
      channelTitle: 'YouTube',
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      duration: 'HD',
    };

    setAudioSource('youtube');
    lofiAudioEngine.stop();
    setIsLofiPlaying(false);
    playVideo(customVid);
    setDirectUrl('');
    setActiveDrawer('none');
  };

  const formatTimer = (totalSeconds: number) => {
    if (!totalSeconds || isNaN(totalSeconds) || totalSeconds < 0) return '00:00';
    const m = Math.floor(totalSeconds / 60);
    const s = Math.floor(totalSeconds % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Active track information
  const activeTitle =
    audioSource === 'youtube'
      ? currentVideo?.title || DEFAULT_YOUTUBE_TRACK.title
      : currentLofiTrack.title;

  const activeArtist =
    audioSource === 'youtube'
      ? currentVideo?.channelTitle || DEFAULT_YOUTUBE_TRACK.channelTitle
      : currentLofiTrack.artist;

  const activeSeconds = audioSource === 'youtube' ? ytCurrentTime : secondsElapsed;

  // ---------------------------------------------------------------------------
  // Docked Pill Mode (Minimized in bottom corner)
  // ---------------------------------------------------------------------------
  if (isMinimized) {
    return (
      <div
        className="winamp-docked-pill"
        onClick={() => toggleMinimize(false)}
        title="Winamp Audio Workstation (Click to open)"
        role="region"
        aria-label="Winamp Docked Audio Player"
      >
        <span className="winamp-docked-icon">⚡</span>
        <span className="winamp-pill-label">WINAMP:</span>
        <span className="winamp-docked-title">{activeTitle}</span>

        <button
          type="button"
          className="winamp-docked-btn"
          onClick={(e) => {
            e.stopPropagation();
            if (isPlaying) handlePause();
            else handlePlay();
          }}
          title={isPlaying ? 'Pause' : 'Play'}
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? '❚❚' : '▶'}
        </button>

        <button
          type="button"
          className="winamp-docked-btn"
          onClick={(e) => {
            e.stopPropagation();
            toggleMinimize(false);
          }}
          title="Restore full Winamp window"
          aria-label="Restore Player"
        >
          ⤢
        </button>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Full Winamp Window with Integrated YouTube Controls & Drawers
  // ---------------------------------------------------------------------------
  return (
    <div className="winamp-window" aria-label="Winamp Classic Audio Player">
      {/* Titlebar */}
      <div className="winamp-titlebar">
        <div className="winamp-titlebar-title">
          <span className="winamp-title-icon">⚡</span>
          <span>WINAMP 2.91 • {audioSource === 'youtube' ? 'YOUTUBE' : 'CHIPTUNE'}</span>
        </div>
        <div className="winamp-titlebar-controls">
          <button
            type="button"
            className="winamp-titlebar-btn"
            onClick={() => setTheaterOpen(!isTheaterOpen)}
            title={isTheaterOpen ? 'Exit Theater' : 'Expand Video Theater'}
            aria-label="Toggle Video Theater"
          >
            📺
          </button>
          <button
            type="button"
            className="winamp-titlebar-btn"
            onClick={() => toggleMinimize(true)}
            title="Minimize to desk taskbar"
            aria-label="Minimize player"
          >
            _
          </button>
          <button
            type="button"
            className="winamp-titlebar-btn"
            onClick={() => toggleMinimize(true)}
            title="Dock to bottom corner"
            aria-label="Close or dock player"
          >
            ✕
          </button>
        </div>
      </div>

      {/* LCD Screen Display */}
      <div className="winamp-lcd-panel">
        <div className="winamp-lcd-top">
          <div className="winamp-timer">
            {formatTimer(activeSeconds)}
          </div>
          <div className="winamp-badges">
            <span className="winamp-badge-kbps">
              {audioSource === 'youtube' ? 'YT STEREO' : `${currentLofiTrack.bitrate} STEREO`}
            </span>
            <span className="winamp-badge-mode">
              {isPlaying ? '▶ PLAYING' : '■ STOPPED'}
            </span>
          </div>
        </div>

        {/* Real-Time Spectrum Visualizer */}
        <div className="winamp-visualizer" title="Real-Time Audio Spectrum">
          {spectrumData.map((pct, idx) => (
            <div key={idx} className="winamp-bar">
              <div
                className="winamp-bar-fill"
                style={{ height: `${pct}%` }}
              />
            </div>
          ))}
        </div>

        {/* Scrolling Retro Marquee Ticker */}
        <div className="winamp-marquee-container">
          <span className="winamp-marquee-text">
            *** {audioSource === 'youtube' ? 'YOUTUBE' : 'CHIPTUNE'}: {activeTitle.toUpperCase()} — {activeArtist.toUpperCase()} *** WINAMP 2.91 STUDYHUB WORKSTATION ***
          </span>
        </div>
      </div>

      {/* Playback Error Toast inside Winamp */}
      {playbackError && (
        <div className="winamp-error-pill">
          <span>⚠️ {playbackError}</span>
        </div>
      )}

      {/* Lower Hardware Controls */}
      <div className="winamp-controls-panel">
        {/* Transport Buttons */}
        <div className="winamp-transport-buttons">
          <button
            type="button"
            className="winamp-transport-btn"
            onClick={handlePrev}
            title="Previous Track"
            aria-label="Previous Track"
          >
            |◄◄
          </button>
          <button
            type="button"
            className={`winamp-transport-btn ${isPlaying ? 'btn-active' : ''}`}
            onClick={handlePlay}
            title="Play Audio Track"
            aria-label="Play Track"
          >
            ►
          </button>
          <button
            type="button"
            className="winamp-transport-btn"
            onClick={handlePause}
            title="Pause Audio Track"
            aria-label="Pause Track"
          >
            ❚❚
          </button>
          <button
            type="button"
            className="winamp-transport-btn"
            onClick={handleStop}
            title="Stop Track"
            aria-label="Stop Track"
          >
            ■
          </button>
          <button
            type="button"
            className="winamp-transport-btn"
            onClick={handleNext}
            title="Next Track"
            aria-label="Next Track"
          >
            ►►|
          </button>
        </div>

        {/* Volume Row */}
        <div className="winamp-volume-row">
          <span>VOL:</span>
          <input
            type="range"
            className="winamp-volume-slider"
            min="0"
            max="1"
            step="0.05"
            value={ytVolume / 100}
            onChange={handleVolumeChange}
            aria-label="Audio Volume Slider"
          />
          <span>{Math.round(ytVolume)}%</span>
        </div>

        {/* Winamp Modular Toolbar */}
        <div className="winamp-modules-toolbar">
          <button
            type="button"
            className={`winamp-module-btn ${activeDrawer === 'search' ? 'active' : ''}`}
            onClick={() => setActiveDrawer(activeDrawer === 'search' ? 'none' : 'search')}
            title="Search YouTube Music"
          >
            🔍 SEARCH
          </button>

          <button
            type="button"
            className={`winamp-module-btn ${activeDrawer === 'queue' ? 'active' : ''}`}
            onClick={() => setActiveDrawer(activeDrawer === 'queue' ? 'none' : 'queue')}
            title="View Playback Queue & Curated Stations"
          >
            📋 QUEUE ({queue.length})
          </button>

          <button
            type="button"
            className={`winamp-module-btn ${isTheaterOpen ? 'active' : ''}`}
            onClick={() => setTheaterOpen(!isTheaterOpen)}
            title="Toggle 16:9 Video Theater"
          >
            📺 VIDEO
          </button>

          <button
            type="button"
            className="winamp-module-btn"
            onClick={() => {
              arcadeAudio.playBlip();
              if (audioSource === 'youtube') {
                setAudioSource('chiptune');
                if (isYouTubePlaying) toggleYtPlayPause();
              } else {
                setAudioSource('youtube');
                lofiAudioEngine.stop();
                setIsLofiPlaying(false);
              }
            }}
            title="Switch between YouTube Streams and 8-Bit Chiptune Synths"
          >
            {audioSource === 'youtube' ? '📻 8-BIT' : '📺 YOUTUBE'}
          </button>
        </div>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* Attached Drawer 1: YouTube Search Module */}
      {/* --------------------------------------------------------------------- */}
      {activeDrawer === 'search' && (
        <div className="winamp-drawer">
          <div className="winamp-drawer-header">
            <span>YOUTUBE SEARCH & DISCOVERY</span>
            <button
              type="button"
              className="winamp-drawer-close"
              onClick={() => setActiveDrawer('none')}
            >
              ✕
            </button>
          </div>

          {/* Search Input */}
          <form
            className="winamp-search-box"
            onSubmit={(e) => {
              e.preventDefault();
              handleSearchSubmit(searchQuery);
            }}
          >
            <input
              type="text"
              className="winamp-search-input"
              placeholder="Search YouTube songs, artists, lofi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button
              type="submit"
              className="winamp-search-btn"
              disabled={isSearching}
            >
              {isSearching ? '...' : 'FIND'}
            </button>
          </form>

          {/* Quick Genre Chips */}
          <div className="winamp-chips-row">
            {WINAMP_GENRE_CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                className="winamp-chip"
                onClick={() => {
                  setSearchQuery(chip.query);
                  handleSearchSubmit(chip.query);
                }}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Direct Link Form */}
          <form className="winamp-direct-form" onSubmit={handleDirectPlay}>
            <input
              type="text"
              className="winamp-direct-input"
              placeholder="Or paste YouTube URL / ID (zero quota)"
              value={directUrl}
              onChange={(e) => setDirectUrl(e.target.value)}
            />
            <button type="submit" className="winamp-direct-btn">
              PLAY URL
            </button>
          </form>
          {directError && <div className="winamp-error-text">{directError}</div>}

          {/* Search Results List */}
          <div className="winamp-results-list">
            {searchResults.map((video) => (
              <div
                key={video.id}
                className="winamp-result-item"
                onClick={() => {
                  setAudioSource('youtube');
                  lofiAudioEngine.stop();
                  setIsLofiPlaying(false);
                  playVideo(video);
                }}
                title={`Play ${video.title}`}
              >
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  className="winamp-thumb"
                  loading="lazy"
                />
                <div className="winamp-result-meta">
                  <div className="winamp-result-title">{video.title}</div>
                  <div className="winamp-result-channel">
                    {video.channelTitle} {video.duration ? `• ${video.duration}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  className="winamp-add-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    addToQueue(video);
                  }}
                  title="Add to Up Next queue"
                >
                  +
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* Attached Drawer 2: Queue & Radio Streams Module */}
      {/* --------------------------------------------------------------------- */}
      {activeDrawer === 'queue' && (
        <div className="winamp-drawer">
          <div className="winamp-drawer-header">
            <span>UP NEXT QUEUE & STATIONS ({queue.length})</span>
            {queue.length > 0 && (
              <button
                type="button"
                className="winamp-clear-btn"
                onClick={clearQueue}
                title="Clear queue"
              >
                CLEAR
              </button>
            )}
            <button
              type="button"
              className="winamp-drawer-close"
              onClick={() => setActiveDrawer('none')}
            >
              ✕
            </button>
          </div>

          {/* Curated 24/7 Radio Stations */}
          <div className="winamp-section-subtitle">24/7 STUDY STATIONS</div>
          <div className="winamp-stations-row">
            {CURATED_STUDY_PLAYLISTS.flatMap((p) => p.videos).slice(0, 4).map((station) => (
              <button
                key={station.id}
                type="button"
                className="winamp-station-btn"
                onClick={() => {
                  setAudioSource('youtube');
                  lofiAudioEngine.stop();
                  setIsLofiPlaying(false);
                  playVideo(station);
                }}
              >
                ▶ {station.channelTitle}
              </button>
            ))}
          </div>

          {/* Queue Items */}
          <div className="winamp-section-subtitle">PLAYBACK QUEUE</div>
          <div className="winamp-results-list">
            {queue.length === 0 ? (
              <div className="winamp-empty-queue">
                Queue is empty. Click [SEARCH] to add your favorite songs!
              </div>
            ) : (
              queue.map((item, idx) => {
                const isItemPlaying = idx === queueIndex;
                return (
                  <div
                    key={`${item.id}-${idx}`}
                    className={`winamp-result-item ${isItemPlaying ? 'playing' : ''}`}
                    onClick={() => {
                      setAudioSource('youtube');
                      lofiAudioEngine.stop();
                      setIsLofiPlaying(false);
                      playQueue(queue, idx);
                    }}
                  >
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="winamp-thumb"
                    />
                    <div className="winamp-result-meta">
                      <div className="winamp-result-title">
                        {isItemPlaying ? '▶ ' : ''}{item.title}
                      </div>
                      <div className="winamp-result-channel">{item.channelTitle}</div>
                    </div>
                    <button
                      type="button"
                      className="winamp-add-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFromQueue(idx);
                      }}
                      title="Remove from queue"
                    >
                      ✕
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
