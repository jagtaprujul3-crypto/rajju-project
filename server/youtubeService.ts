/**
 * Server-side YouTube Data API v3 Proxy Service
 * Handles secure communication with Google YouTube API without exposing keys to clients.
 */

export interface YouTubeVideoSummary {
  id: string;
  title: string;
  description: string;
  channelTitle: string;
  channelId: string;
  publishedAt: string;
  thumbnailUrl: string;
  duration?: string;
  durationSeconds?: number;
  viewCount?: string;
}

export interface YouTubeSearchResponse {
  items: YouTubeVideoSummary[];
  nextPageToken?: string;
  prevPageToken?: string;
  totalResults?: number;
}

/**
 * Parses an ISO 8601 duration string (e.g. PT4M13S, PT1H2M30S) into human readable mm:ss or hh:mm:ss.
 */
export function parseISO8601Duration(iso: string): { formatted: string; totalSeconds: number } {
  if (!iso || typeof iso !== 'string') {
    return { formatted: '00:00', totalSeconds: 0 };
  }

  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) {
    return { formatted: '00:00', totalSeconds: 0 };
  }

  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseInt(match[3] || '0', 10);

  const totalSeconds = hours * 3600 + minutes * 60 + seconds;

  if (hours > 0) {
    const formatted = `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    return { formatted, totalSeconds };
  }

  const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  return { formatted, totalSeconds };
}

/**
 * Resolves the YouTube API key from client header, environment variables, or fallback.
 */
export function resolveYouTubeApiKey(clientKey?: string): string | null {
  if (clientKey && typeof clientKey === 'string' && clientKey.trim().length > 10) {
    return clientKey.trim();
  }

  const envKey =
    process.env.YOUTUBE_API_KEY ||
    process.env.VITE_YOUTUBE_API_KEY ||
    process.env.YOUTUBE_DATA_API_KEY ||
    process.env.GOOGLE_API_KEY;

  if (envKey && typeof envKey === 'string' && envKey.trim().length > 10 && envKey !== 'your_youtube_api_key_here') {
    return envKey.trim();
  }

  return null;
}

/**
 * Checks status of YouTube API key availability.
 */
export function getYouTubeConfigStatus(clientKey?: string): {
  configured: boolean;
  source: 'server_env' | 'client_key' | 'missing';
  maskedKey?: string;
} {
  if (clientKey && clientKey.trim().length > 10) {
    const k = clientKey.trim();
    return {
      configured: true,
      source: 'client_key',
      maskedKey: `${k.slice(0, 4)}...${k.slice(-4)}`,
    };
  }

  const envKey = resolveYouTubeApiKey();
  if (envKey) {
    return {
      configured: true,
      source: 'server_env',
      maskedKey: `${envKey.slice(0, 4)}...${envKey.slice(-4)}`,
    };
  }

  return {
    configured: false,
    source: 'missing',
  };
}

/**
 * Searches YouTube for music and videos using YouTube Data API v3.
 */
export async function searchYouTubeVideos(params: {
  query: string;
  maxResults?: number;
  pageToken?: string;
  apiKey?: string;
}): Promise<YouTubeSearchResponse> {
  const key = resolveYouTubeApiKey(params.apiKey);
  if (!key) {
    const err = new Error(
      'YouTube Data API key is not configured. Please add YOUTUBE_API_KEY to your .env file or enter an API key in the music player settings.'
    );
    (err as unknown as { code: string }).code = 'YOUTUBE_KEY_MISSING';
    throw err;
  }

  const maxResults = Math.min(50, Math.max(1, params.maxResults || 20));
  const searchUrl = new URL('https://www.googleapis.com/youtube/v3/search');
  searchUrl.searchParams.set('part', 'snippet');
  searchUrl.searchParams.set('q', params.query);
  searchUrl.searchParams.set('type', 'video');
  searchUrl.searchParams.set('videoEmbeddable', 'true');
  searchUrl.searchParams.set('maxResults', String(maxResults));
  searchUrl.searchParams.set('key', key);

  if (params.pageToken) {
    searchUrl.searchParams.set('pageToken', params.pageToken);
  }

  const response = await fetch(searchUrl.toString(), {
    headers: {
      Accept: 'application/json',
    },
  });

  const data = (await response.json()) as any;

  if (!response.ok) {
    const errorObj = data?.error || {};
    const firstReason = errorObj.errors?.[0]?.reason || '';
    const message = errorObj.message || 'YouTube API search request failed';

    const err = new Error(message);
    (err as unknown as { status: number; reason: string }).status = response.status;
    (err as unknown as { status: number; reason: string }).reason = firstReason;

    if (firstReason === 'quotaExceeded' || response.status === 429) {
      (err as unknown as { code: string }).code = 'YOUTUBE_QUOTA_EXCEEDED';
    } else if (firstReason === 'keyInvalid' || response.status === 400 || response.status === 401) {
      (err as unknown as { code: string }).code = 'YOUTUBE_KEY_INVALID';
    }
    throw err;
  }

  const rawItems = Array.isArray(data.items) ? data.items : [];
  const videoIds = rawItems
    .map((item: { id?: { videoId?: string } }) => item.id?.videoId)
    .filter((id: unknown): id is string => Boolean(id));

  // Enrich with video details (duration, view count) if we have video IDs
  let detailsMap = new Map<string, { durationFormatted: string; durationSeconds: number; viewCount?: string }>();
  if (videoIds.length > 0) {
    try {
      detailsMap = await fetchVideoDetails(videoIds, key);
    } catch {
      // Non-fatal if details enrichment fails
    }
  }

  const items: YouTubeVideoSummary[] = rawItems
    .filter((item: { id?: { videoId?: string } }) => Boolean(item.id?.videoId))
    .map((item: {
      id: { videoId: string };
      snippet: {
        title: string;
        description: string;
        channelTitle: string;
        channelId: string;
        publishedAt: string;
        thumbnails?: {
          high?: { url: string };
          medium?: { url: string };
          default?: { url: string };
        };
      };
    }) => {
      const vid = item.id.videoId;
      const details = detailsMap.get(vid);
      const thumbs = item.snippet.thumbnails;
      const thumbnailUrl =
        thumbs?.high?.url ||
        thumbs?.medium?.url ||
        thumbs?.default?.url ||
        `https://img.youtube.com/vi/${vid}/hqdefault.jpg`;

      // Decode HTML entities in YouTube titles & description
      const cleanTitle = decodeHtmlEntities(item.snippet.title);
      const cleanChannel = decodeHtmlEntities(item.snippet.channelTitle);

      return {
        id: vid,
        title: cleanTitle,
        description: item.snippet.description || '',
        channelTitle: cleanChannel,
        channelId: item.snippet.channelId,
        publishedAt: item.snippet.publishedAt,
        thumbnailUrl,
        duration: details?.durationFormatted,
        durationSeconds: details?.durationSeconds,
        viewCount: details?.viewCount ? formatViewCount(details.viewCount) : undefined,
      };
    });

  return {
    items,
    nextPageToken: data.nextPageToken,
    prevPageToken: data.prevPageToken,
    totalResults: data.pageInfo?.totalResults,
  };
}

/**
 * Enriches video list with exact durations and view counts.
 */
async function fetchVideoDetails(
  videoIds: string[],
  key: string
): Promise<Map<string, { durationFormatted: string; durationSeconds: number; viewCount?: string }>> {
  const map = new Map<string, { durationFormatted: string; durationSeconds: number; viewCount?: string }>();
  if (videoIds.length === 0) return map;

  const url = new URL('https://www.googleapis.com/youtube/v3/videos');
  url.searchParams.set('part', 'contentDetails,statistics');
  url.searchParams.set('id', videoIds.join(','));
  url.searchParams.set('key', key);

  const res = await fetch(url.toString(), {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) return map;

  const data = (await res.json()) as any;
  const list = Array.isArray(data.items) ? data.items : [];

  for (const item of list) {
    const id = item.id;
    const isoDuration = item.contentDetails?.duration;
    const viewCount = item.statistics?.viewCount;
    const parsed = parseISO8601Duration(isoDuration);

    map.set(id, {
      durationFormatted: parsed.formatted,
      durationSeconds: parsed.totalSeconds,
      viewCount,
    });
  }

  return map;
}

function decodeHtmlEntities(str: string): string {
  if (!str) return '';
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

function formatViewCount(raw: string): string {
  const num = parseInt(raw, 10);
  if (isNaN(num)) return raw;
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1)}B views`;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M views`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K views`;
  return `${num} views`;
}
