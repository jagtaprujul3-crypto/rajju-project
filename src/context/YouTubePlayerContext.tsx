import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  type ReactNode,
} from 'react';
import type { YouTubeVideo } from '../types/youtube';

// Declare YouTube IFrame global types
declare global {
  interface Window {
    YT: {
      Player: new (
        elementId: string | HTMLElement,
        options: {
          height?: string | number;
          width?: string | number;
          videoId?: string;
          playerVars?: {
            autoplay?: 0 | 1;
            controls?: 0 | 1;
            disablekb?: 0 | 1;
            enablejsapi?: 0 | 1;
            fs?: 0 | 1;
            iv_load_policy?: 1 | 3;
            modestbranding?: 1;
            origin?: string;
            rel?: 0 | 1;
            playsinline?: 0 | 1;
          };
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
            onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
            onError?: (event: { data: number; target: YTPlayerInstance }) => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState: {
        UNSTARTED: -1;
        ENDED: 0;
        PLAYING: 1;
        PAUSED: 2;
        BUFFERING: 3;
        CUED: 5;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  loadVideoById: (videoId: string, startSeconds?: number) => void;
  cueVideoById: (videoId: string, startSeconds?: number) => void;
  setVolume: (volume: number) => void;
  getVolume: () => number;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  destroy: () => void;
  getIframe: () => HTMLIFrameElement;
}

export interface YouTubePlayerContextType {
  currentVideo: YouTubeVideo | null;
  isPlaying: boolean;
  isBuffering: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  queue: YouTubeVideo[];
  queueIndex: number;
  isTheaterOpen: boolean;
  isMiniPlayerVisible: boolean;
  playbackError: string | null;

  // Actions
  playVideo: (video: YouTubeVideo) => void;
  playQueue: (videos: YouTubeVideo[], startIndex?: number) => void;
  togglePlayPause: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seekTo: (seconds: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  addToQueue: (video: YouTubeVideo) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  setTheaterOpen: (open: boolean) => void;
  setMiniPlayerVisible: (visible: boolean) => void;
  clearError: () => void;
}

const YouTubePlayerContext = createContext<YouTubePlayerContextType | null>(null);

const QUEUE_STORAGE_KEY = 'studyhub_youtube_queue';
const CURRENT_VIDEO_KEY = 'studyhub_youtube_current_video';

export const YouTubePlayerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentVideo, setCurrentVideo] = useState<YouTubeVideo | null>(() => {
    try {
      const saved = localStorage.getItem(CURRENT_VIDEO_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [queue, setQueue] = useState<YouTubeVideo[]>(() => {
    try {
      const saved = localStorage.getItem(QUEUE_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [queueIndex, setQueueIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolumeState] = useState<number>(80);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isTheaterOpen, setTheaterOpen] = useState<boolean>(false);
  const [isMiniPlayerVisible, setMiniPlayerVisible] = useState<boolean>(true);
  const [playbackError, setPlaybackError] = useState<string | null>(null);

  const playerRef = useRef<YTPlayerInstance | null>(null);
  const isPlayerReadyRef = useRef<boolean>(false);
  const pendingVideoIdRef = useRef<string | null>(null);
  const pollIntervalRef = useRef<number | null>(null);

  // Sync state to localStorage
  useEffect(() => {
    try {
      if (currentVideo) {
        localStorage.setItem(CURRENT_VIDEO_KEY, JSON.stringify(currentVideo));
      } else {
        localStorage.removeItem(CURRENT_VIDEO_KEY);
      }
    } catch {}
  }, [currentVideo]);

  useEffect(() => {
    try {
      localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(queue));
    } catch {}
  }, [queue]);

  // Handle next / prev navigation
  const nextTrack = useCallback(() => {
    if (queue.length === 0) return;
    const nextIdx = (queueIndex + 1) % queue.length;
    setQueueIndex(nextIdx);
    const nextVid = queue[nextIdx];
    if (nextVid) {
      setCurrentVideo(nextVid);
      if (playerRef.current && isPlayerReadyRef.current) {
        playerRef.current.loadVideoById(nextVid.id);
      }
    }
  }, [queue, queueIndex]);

  const prevTrack = useCallback(() => {
    if (queue.length === 0) return;
    // If more than 3 seconds in, restart track
    if (currentTime > 3 && playerRef.current && isPlayerReadyRef.current) {
      playerRef.current.seekTo(0);
      return;
    }
    const prevIdx = (queueIndex - 1 + queue.length) % queue.length;
    setQueueIndex(prevIdx);
    const prevVid = queue[prevIdx];
    if (prevVid) {
      setCurrentVideo(prevVid);
      if (playerRef.current && isPlayerReadyRef.current) {
        playerRef.current.loadVideoById(prevVid.id);
      }
    }
  }, [queue, queueIndex, currentTime]);

  // Initialize YouTube IFrame API script
  useEffect(() => {
    // If already loaded or script tag exists
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag?.parentNode?.insertBefore(tag, firstScriptTag);
    }

    const initPlayer = () => {
      if (!window.YT || !window.YT.Player) return;

      const hostElement = document.getElementById('youtube-global-iframe-host');
      if (!hostElement || playerRef.current) return;

      playerRef.current = new window.YT.Player('youtube-global-iframe-host', {
        height: '100%',
        width: '100%',
        videoId: currentVideo?.id || '',
        playerVars: {
          autoplay: 0,
          controls: 1,
          rel: 0,
          playsinline: 1,
          modestbranding: 1,
          enablejsapi: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            isPlayerReadyRef.current = true;
            event.target.setVolume(volume);
            if (pendingVideoIdRef.current) {
              event.target.loadVideoById(pendingVideoIdRef.current);
              pendingVideoIdRef.current = null;
              setIsPlaying(true);
            }
          },
          onStateChange: (event) => {
            if (!window.YT) return;
            const state = event.data;
            if (state === window.YT.PlayerState.PLAYING) {
              setIsPlaying(true);
              setIsBuffering(false);
              setPlaybackError(null);
            } else if (state === window.YT.PlayerState.PAUSED) {
              setIsPlaying(false);
              setIsBuffering(false);
            } else if (state === window.YT.PlayerState.BUFFERING) {
              setIsBuffering(true);
            } else if (state === window.YT.PlayerState.ENDED) {
              setIsPlaying(false);
              setIsBuffering(false);
              nextTrack();
            }
          },
          onError: (event) => {
            const code = event.data;
            let msg = 'Playback error occurred.';
            if (code === 101 || code === 150) {
              msg = 'Video embedding is restricted by content owner. Skipping to next...';
              setTimeout(nextTrack, 2000);
            } else if (code === 100) {
              msg = 'Video not found or has been removed.';
            } else if (code === 2) {
              msg = 'Invalid video parameters.';
            }
            setPlaybackError(msg);
            setIsPlaying(false);
            setIsBuffering(false);
          },
        },
      });
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      // Cleanup if needed
    };
  }, [nextTrack, volume]); // only run once on mount

  // Polling current time & duration when playing
  useEffect(() => {
    if (isPlaying) {
      pollIntervalRef.current = window.setInterval(() => {
        if (playerRef.current && isPlayerReadyRef.current) {
          try {
            const curr = playerRef.current.getCurrentTime() || 0;
            const dur = playerRef.current.getDuration() || 0;
            setCurrentTime(curr);
            setDuration(dur);
          } catch {}
        }
      }, 500);
    } else {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    }

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [isPlaying]);

  // Actions
  const playVideo = useCallback(
    (video: YouTubeVideo) => {
      setPlaybackError(null);
      setCurrentVideo(video);

      // Check if video is in queue, if not add it
      setQueue((prev) => {
        const idx = prev.findIndex((v) => v.id === video.id);
        if (idx !== -1) {
          setQueueIndex(idx);
          return prev;
        }
        setQueueIndex(prev.length);
        return [...prev, video];
      });

      if (playerRef.current && isPlayerReadyRef.current) {
        playerRef.current.loadVideoById(video.id);
        setIsPlaying(true);
      } else {
        pendingVideoIdRef.current = video.id;
        setIsPlaying(true);
      }
    },
    []
  );

  const playQueue = useCallback(
    (videos: YouTubeVideo[], startIndex: number = 0) => {
      if (!videos || videos.length === 0) return;
      setPlaybackError(null);
      setQueue(videos);
      const safeIndex = Math.max(0, Math.min(startIndex, videos.length - 1));
      setQueueIndex(safeIndex);
      const target = videos[safeIndex];
      setCurrentVideo(target);

      if (playerRef.current && isPlayerReadyRef.current) {
        playerRef.current.loadVideoById(target.id);
        setIsPlaying(true);
      } else {
        pendingVideoIdRef.current = target.id;
        setIsPlaying(true);
      }
    },
    []
  );

  const togglePlayPause = useCallback(() => {
    if (!playerRef.current || !isPlayerReadyRef.current) return;
    try {
      if (isPlaying) {
        playerRef.current.pauseVideo();
        setIsPlaying(false);
      } else {
        if (currentVideo) {
          playerRef.current.playVideo();
          setIsPlaying(true);
        }
      }
    } catch {}
  }, [isPlaying, currentVideo]);

  const seekTo = useCallback((seconds: number) => {
    if (!playerRef.current || !isPlayerReadyRef.current) return;
    try {
      playerRef.current.seekTo(seconds, true);
      setCurrentTime(seconds);
    } catch {}
  }, []);

  const setVolume = useCallback((val: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(val)));
    setVolumeState(clamped);
    if (playerRef.current && isPlayerReadyRef.current) {
      try {
        playerRef.current.setVolume(clamped);
        if (clamped > 0 && isMuted) {
          playerRef.current.unMute();
          setIsMuted(false);
        }
      } catch {}
    }
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    if (!playerRef.current || !isPlayerReadyRef.current) return;
    try {
      if (isMuted) {
        playerRef.current.unMute();
        setIsMuted(false);
      } else {
        playerRef.current.mute();
        setIsMuted(true);
      }
    } catch {}
  }, [isMuted]);

  const addToQueue = useCallback((video: YouTubeVideo) => {
    setQueue((prev) => {
      const exists = prev.some((v) => v.id === video.id);
      if (exists) return prev;
      return [...prev, video];
    });
  }, []);

  const removeFromQueue = useCallback((index: number) => {
    setQueue((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  const clearQueue = useCallback(() => {
    setQueue([]);
    setQueueIndex(0);
  }, []);

  const clearError = useCallback(() => {
    setPlaybackError(null);
  }, []);

  return (
    <YouTubePlayerContext.Provider
      value={{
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
        playVideo,
        playQueue,
        togglePlayPause,
        nextTrack,
        prevTrack,
        seekTo,
        setVolume,
        toggleMute,
        addToQueue,
        removeFromQueue,
        clearQueue,
        setTheaterOpen,
        setMiniPlayerVisible,
        clearError,
      }}
    >
      {children}
    </YouTubePlayerContext.Provider>
  );
};

export function useYouTubePlayer(): YouTubePlayerContextType {
  const ctx = useContext(YouTubePlayerContext);
  if (!ctx) {
    throw new Error('useYouTubePlayer must be used within a YouTubePlayerProvider');
  }
  return ctx;
}
