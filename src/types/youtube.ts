export interface YouTubeVideo {
  id: string;
  title: string;
  channelTitle: string;
  channelId?: string;
  description?: string;
  thumbnailUrl: string;
  publishedAt?: string;
  duration?: string;
  durationSeconds?: number;
  viewCount?: string;
}

export interface YouTubePlaylist {
  id: string;
  title: string;
  description?: string;
  videos: YouTubeVideo[];
  createdAt: string;
  updatedAt: string;
}

export interface YouTubeSearchResponse {
  success: boolean;
  items: YouTubeVideo[];
  nextPageToken?: string;
  prevPageToken?: string;
  totalResults?: number;
  error?: string;
  message?: string;
  reason?: string;
}

export interface YouTubeApiConfigStatus {
  configured: boolean;
  source: 'server_env' | 'client_key' | 'missing';
  maskedKey?: string;
}
