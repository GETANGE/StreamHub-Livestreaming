export interface User {
  id: string;
  email: string;
  username: string;
  phoneNumber?: string;
  imageUrl?: string;
  isActive: boolean;
  isAdmin: boolean;
  createdAt: string;
}

export interface Video {
  id: string;
  title: string;
  description?: string;
  duration: number;
  uploadedBy?: string;
  channelId?: string;
  originalUrl?: string;
  cdnUrl?: string;
  thumbnailUrl?: string;
  streamingUrl?: string;
  createdAt: string;
  channel?: Channel;
  user?: User;
}

export interface Channel {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  isPaid: boolean;
  subscriptionPrice?: number;
  currency: string;
  createdAt: string;
  owner?: User;
  _count?: {
    subscriptions: number;
    videos: number;
    liveStreams: number;
  };
}

export interface LiveStream {
  id: string;
  title: string;
  description?: string;
  channelId: string;
  streamerId: string;
  status: "IDLE" | "LIVE" | "ENDED" | "PROCESSING_VOD";
  thumbnailUrl?: string;
  streamKey: string;
  rtmpUrl?: string;
  hlsUrl?: string;
  peakViewers: number;
  currentViewers: number;
  totalViews: number;
  startedAt?: string;
  endedAt?: string;
  duration: number;
  createdAt: string;
  channel?: Channel;
  streamer?: User;
}

export interface ChatMessage {
  id: string;
  streamId: string;
  userId: string;
  message: string;
  status: "VISIBLE" | "DELETED" | "FLAGGED";
  isHighlighted: boolean;
  isPinned: boolean;
  replyToId?: string;
  createdAt: string;
  user?: User;
}

export interface StreamKey {
  id: string;
  key: string;
  userId: string;
  channelId: string;
  status: "ACTIVE" | "REVOKED" | "EXPIRED";
  label?: string;
  lastUsedAt?: string;
  expiresAt?: string;
  createdAt: string;
}

export interface Subscription {
  id: string;
  userId: string;
  channelId: string;
  status: "ACTIVE" | "EXPIRED" | "CANCELLED";
  startDate: string;
  endDate?: string;
  channel?: Channel;
}

export interface Notification {
  id: string;
  message: string;
  type: "INFO" | "ALERT" | "WARNING";
  userId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface VideoUrls {
  thumbnail: { url: string; source: "cdn" | "minio" };
  stream: { url: string; source: "cdn" | "minio" };
  raw: { url: string; source: "minio" };
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}
