import type {
  YouTubeVideo,
  YouTubePlaylist,
  YouTubeSearchResponse,
  YouTubeApiConfigStatus,
} from '../types/youtube';

const API_KEY_STORAGE_KEY = 'studyhub_youtube_api_key';
const PLAYLISTS_STORAGE_KEY = 'studyhub_youtube_playlists';
const RECENT_SEARCHES_KEY = 'studyhub_youtube_recent_searches';

export function getStoredApiKey(): string {
  try {
    return localStorage.getItem(API_KEY_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredApiKey(key: string): void {
  try {
    if (key.trim()) {
      localStorage.setItem(API_KEY_STORAGE_KEY, key.trim());
    } else {
      localStorage.removeItem(API_KEY_STORAGE_KEY);
    }
    window.dispatchEvent(new CustomEvent('studyhub_youtube_key_changed'));
  } catch {}
}

export function clearStoredApiKey(): void {
  try {
    localStorage.removeItem(API_KEY_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent('studyhub_youtube_key_changed'));
  } catch {}
}

/**
 * Checks YouTube Data API configuration on server and client.
 */
export async function checkYouTubeApiStatus(): Promise<YouTubeApiConfigStatus> {
  const clientKey = getStoredApiKey();

  try {
    const res = await fetch('/api/youtube/status', {
      headers: {
        ...(clientKey ? { 'x-youtube-key': clientKey } : {}),
      },
    });

    if (res.ok) {
      const data = await res.json();
      return data;
    }
  } catch {
    // If backend proxy isn't reachable, check client key
  }

  if (clientKey) {
    return {
      configured: true,
      source: 'client_key',
      maskedKey: `${clientKey.slice(0, 4)}...${clientKey.slice(-4)}`,
    };
  }

  return {
    configured: false,
    source: 'missing',
  };
}

/**
 * Searches for YouTube music videos.
 */
export async function searchYouTubeVideos(
  query: string,
  options?: { pageToken?: string; maxResults?: number }
): Promise<YouTubeSearchResponse> {
  const cleanQuery = query.trim();
  if (!cleanQuery) {
    return { success: true, items: [] };
  }

  saveRecentSearch(cleanQuery);

  const clientKey = getStoredApiKey();
  const maxResults = options?.maxResults || 24;

  // First try backend proxy
  try {
    const url = new URL('/api/youtube/search', window.location.origin);
    url.searchParams.set('q', cleanQuery);
    url.searchParams.set('maxResults', String(maxResults));
    if (options?.pageToken) {
      url.searchParams.set('pageToken', options.pageToken);
    }

    const res = await fetch(url.toString(), {
      headers: {
        Accept: 'application/json',
        ...(clientKey ? { 'x-youtube-key': clientKey } : {}),
      },
    });

    const data = await res.json();

    if (!res.ok) {
      throw {
        status: res.status,
        code: data?.error || 'SEARCH_ERROR',
        message: data?.message || 'YouTube search request failed',
        reason: data?.reason,
      };
    }

    return {
      success: true,
      items: data.items || [],
      nextPageToken: data.nextPageToken,
      prevPageToken: data.prevPageToken,
      totalResults: data.totalResults,
    };
  } catch (err: unknown) {
    const errorObj = err as { code?: string; message?: string; reason?: string };

    // If client key is available and server proxy failed, attempt direct client request as fallback
    if (clientKey && errorObj?.code === 'YOUTUBE_KEY_MISSING') {
      return searchDirectClient(cleanQuery, clientKey, options);
    }

    throw errorObj;
  }
}

/**
 * Direct client fallback search if user entered API key and backend proxy isn't available.
 */
async function searchDirectClient(
  query: string,
  key: string,
  options?: { pageToken?: string; maxResults?: number }
): Promise<YouTubeSearchResponse> {
  const maxResults = options?.maxResults || 24;
  const searchUrl = new URL('https://www.googleapis.com/youtube/v3/search');
  searchUrl.searchParams.set('part', 'snippet');
  searchUrl.searchParams.set('q', query);
  searchUrl.searchParams.set('type', 'video');
  searchUrl.searchParams.set('videoEmbeddable', 'true');
  searchUrl.searchParams.set('maxResults', String(maxResults));
  searchUrl.searchParams.set('key', key);
  if (options?.pageToken) {
    searchUrl.searchParams.set('pageToken', options.pageToken);
  }

  const res = await fetch(searchUrl.toString());
  const data = await res.json();

  if (!res.ok) {
    const reason = data?.error?.errors?.[0]?.reason || '';
    throw {
      status: res.status,
      code: reason === 'quotaExceeded' ? 'YOUTUBE_QUOTA_EXCEEDED' : 'YOUTUBE_SEARCH_FAILED',
      message: data?.error?.message || 'Direct YouTube search failed',
      reason,
    };
  }

  const rawItems = Array.isArray(data.items) ? data.items : [];
  const items: YouTubeVideo[] = rawItems
    .filter((item: { id?: { videoId?: string } }) => Boolean(item.id?.videoId))
    .map((item: {
      id: { videoId: string };
      snippet: {
        title: string;
        description: string;
        channelTitle: string;
        channelId: string;
        publishedAt: string;
        thumbnails?: { high?: { url: string }; medium?: { url: string }; default?: { url: string } };
      };
    }) => ({
      id: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      channelTitle: item.snippet.channelTitle,
      channelId: item.snippet.channelId,
      publishedAt: item.snippet.publishedAt,
      thumbnailUrl:
        item.snippet.thumbnails?.high?.url ||
        item.snippet.thumbnails?.medium?.url ||
        `https://img.youtube.com/vi/${item.id.videoId}/hqdefault.jpg`,
    }));

  return {
    success: true,
    items,
    nextPageToken: data.nextPageToken,
    prevPageToken: data.prevPageToken,
    totalResults: data.pageInfo?.totalResults,
  };
}

/**
 * Extracts a YouTube Video ID from any URL or raw ID.
 */
export function extractYouTubeVideoId(input: string): string | null {
  if (!input) return null;
  const trimmed = input.trim();

  // If already an 11-char ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  // Handle standard youtube.com, youtu.be, music.youtube.com URLs
  const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|music\.youtube\.com\/watch\?v=)([^"&?\/\s]{11})/;
  const match = trimmed.match(regExp);
  return match && match[1].length === 11 ? match[1] : null;
}

/* ----------------------------------------------------------------------------
   Local Playlists Management
   ---------------------------------------------------------------------------- */

export const CURATED_STUDY_PLAYLISTS: YouTubePlaylist[] = [
  {
    id: 'curated_lofi_girl',
    title: '☕ Lofi Girl — Study / Relax Sessions',
    description: 'Iconic mellow chillhop and study beats for deep work and homework.',
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
    videos: [
      {
        id: 'jfKfPfyJRdk',
        title: 'lofi hip hop radio 📚 - beats to relax/study to',
        channelTitle: 'Lofi Girl',
        thumbnailUrl: 'https://img.youtube.com/vi/jfKfPfyJRdk/hqdefault.jpg',
        duration: 'LIVE',
      },
      {
        id: '4xDzrJKXOOY',
        title: 'synthwave radio 🌌 - chill synth / retro beats',
        channelTitle: 'Lofi Girl',
        thumbnailUrl: 'https://img.youtube.com/vi/4xDzrJKXOOY/hqdefault.jpg',
        duration: 'LIVE',
      },
      {
        id: '5yx6BWlEVcY',
        title: 'Chillhop Radio - jazzy & lofi hip hop beats',
        channelTitle: 'Chillhop Music',
        thumbnailUrl: 'https://img.youtube.com/vi/5yx6BWlEVcY/hqdefault.jpg',
        duration: 'LIVE',
      },
      {
        id: 'WPni755-Krg',
        title: 'peaceful piano radio 🎹 - study & relaxation music',
        channelTitle: 'Lofi Girl',
        thumbnailUrl: 'https://img.youtube.com/vi/WPni755-Krg/hqdefault.jpg',
        duration: 'LIVE',
      },
    ],
  },
  {
    id: 'curated_cyber_synth',
    title: '⚡ Synthwave 1999 — Cyber Study',
    description: 'Retro futuristic neon electronic rhythms for intense late-night coding.',
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
    videos: [
      {
        id: 'MVPTGNGiI-4',
        title: 'Synthwave Radio 24/7 🚀 Chill Retro Beats',
        channelTitle: 'Nightride FM',
        thumbnailUrl: 'https://img.youtube.com/vi/MVPTGNGiI-4/hqdefault.jpg',
        duration: 'LIVE',
      },
      {
        id: 'f87vI0y4J-0',
        title: '1 A.M Study Session 📚 [lofi hip hop/chill beats]',
        channelTitle: 'Lofi Girl',
        thumbnailUrl: 'https://img.youtube.com/vi/f87vI0y4J-0/hqdefault.jpg',
        duration: '31:42',
      },
      {
        id: 'kgx4WGK0oNU',
        title: 'Coffee Shop Radio ☕ - 24/7 lofi & jazzy hip-hop beats',
        channelTitle: 'STEEZYASFUCK',
        thumbnailUrl: 'https://img.youtube.com/vi/kgx4WGK0oNU/hqdefault.jpg',
        duration: 'LIVE',
      },
    ],
  },
];

export function getLocalPlaylists(): YouTubePlaylist[] {
  try {
    const raw = localStorage.getItem(PLAYLISTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {}

  // Initialize with curated defaults
  try {
    localStorage.setItem(PLAYLISTS_STORAGE_KEY, JSON.stringify(CURATED_STUDY_PLAYLISTS));
  } catch {}
  return CURATED_STUDY_PLAYLISTS;
}

export function saveLocalPlaylists(playlists: YouTubePlaylist[]): void {
  try {
    localStorage.setItem(PLAYLISTS_STORAGE_KEY, JSON.stringify(playlists));
    window.dispatchEvent(new CustomEvent('studyhub_youtube_playlists_changed'));
  } catch {}
}

export function createPlaylist(title: string, description?: string): YouTubePlaylist {
  const current = getLocalPlaylists();
  const newPl: YouTubePlaylist = {
    id: `pl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: title.trim(),
    description: description?.trim() || '',
    videos: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const updated = [newPl, ...current];
  saveLocalPlaylists(updated);
  return newPl;
}

export function deletePlaylist(playlistId: string): void {
  const current = getLocalPlaylists();
  const updated = current.filter((p) => p.id !== playlistId);
  saveLocalPlaylists(updated);
}

export const deleteLocalPlaylist = deletePlaylist;

export function addVideoToPlaylist(playlistId: string, video: YouTubeVideo): boolean {
  const current = getLocalPlaylists();
  const target = current.find((p) => p.id === playlistId);
  if (!target) return false;

  const exists = target.videos.some((v) => v.id === video.id);
  if (exists) return false;

  target.videos.push(video);
  target.updatedAt = new Date().toISOString();
  saveLocalPlaylists(current);
  return true;
}

export function removeVideoFromPlaylist(playlistId: string, videoId: string): boolean {
  const current = getLocalPlaylists();
  const target = current.find((p) => p.id === playlistId);
  if (!target) return false;

  target.videos = target.videos.filter((v) => v.id !== videoId);
  target.updatedAt = new Date().toISOString();
  saveLocalPlaylists(current);
  return true;
}

/* ----------------------------------------------------------------------------
   Recent Searches
   ---------------------------------------------------------------------------- */

export function getRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
    return raw ? JSON.parse(raw) : ['Lofi Hip Hop Study', 'Chillhop beats', 'Synthwave focus', 'Relaxing piano'];
  } catch {
    return ['Lofi Hip Hop Study', 'Chillhop beats', 'Synthwave focus', 'Relaxing piano'];
  }
}

export function saveRecentSearch(query: string): void {
  try {
    const current = getRecentSearches().filter((q) => q.toLowerCase() !== query.toLowerCase());
    const updated = [query, ...current].slice(0, 10);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  } catch {}
}
