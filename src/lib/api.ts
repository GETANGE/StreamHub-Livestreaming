import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8040/api/v1";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle 401 responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      window.location.href = "/";
    }
    return Promise.reject(error);
  },
);

export default api;

// ─── Auth ───
export const authApi = {
  getGoogleUrl: () => `${API_BASE_URL}/auth/google`,
  getMe: () => api.get("/auth/me"),
  logout: () => api.post("/auth/logout"),
};

// ─── Channels ───
export const channelApi = {
  getAll: (params?: { page?: number; limit?: number }) =>
    api.get("/channels", { params }),
  getById: (id: string) => api.get(`/channels/${id}`),
  create: (data: { name: string; description?: string; isPaid?: boolean; subscriptionPrice?: number }) =>
    api.post("/channels", data),
  update: (id: string, data: Partial<{ name: string; description: string; isPaid: boolean; subscriptionPrice: number }>) =>
    api.patch(`/channels/${id}`, data),
  delete: (id: string) => api.delete(`/channels/${id}`),
  getMine: () => api.get("/channels/mine"),
};

// ─── Videos / Uploads ───
export const uploadApi = {
  uploadVideo: (formData: FormData, onProgress?: (percent: number) => void) =>
    api.post("/uploads/video", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (e) => {
        if (onProgress && e.total) {
          onProgress(Math.round((e.loaded * 100) / e.total));
        }
      },
    }),
  uploadThumbnail: (formData: FormData) =>
    api.post("/uploads/thumbnail", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  uploadProfilePic: (formData: FormData) =>
    api.post("/uploads/profile-pic", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getVideoUrls: (videoId: string) => api.get(`/uploads/videos/${videoId}/urls`),
  deleteVideo: (videoId: string) => api.delete(`/uploads/videos/${videoId}`),
};

// ─── Livestreams ───
export const livestreamApi = {
  create: (data: { title: string; description?: string; channelId: string }) =>
    api.post("/livestreams", data),
  getActive: () => api.get("/livestreams/active"),
  getById: (id: string) => api.get(`/livestreams/${id}`),
  end: (id: string) => api.post(`/livestreams/${id}/end`),
  getByChannel: (channelId: string) => api.get(`/livestreams/channel/${channelId}`),
};

// ─── Stream Keys ───
export const streamKeyApi = {
  generate: (data: { channelId: string; label?: string }) =>
    api.post("/stream-keys", data),
  getMyKeys: () => api.get("/stream-keys/mine"),
  revoke: (id: string) => api.post(`/stream-keys/${id}/revoke`),
  rotate: (id: string) => api.post(`/stream-keys/${id}/rotate`),
};

// ─── Chat ───
export const chatApi = {
  getHistory: (streamId: string, params?: { before?: string; limit?: number }) =>
    api.get(`/chat/${streamId}/history`, { params }),
  getPinned: (streamId: string) => api.get(`/chat/${streamId}/pinned`),
};

// ─── Subscriptions ───
export const subscriptionApi = {
  subscribe: (channelId: string) => api.post("/subscriptions", { channelId }),
  unsubscribe: (channelId: string) => api.delete(`/subscriptions/${channelId}`),
  getMine: () => api.get("/subscriptions/mine"),
  checkSubscription: (channelId: string) => api.get(`/subscriptions/check/${channelId}`),
};

// ─── Notifications ───
export const notificationApi = {
  getAll: (params?: { page?: number; limit?: number }) =>
    api.get("/notifications", { params }),
  markRead: (id: string) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch("/notifications/read-all"),
  delete: (id: string) => api.delete(`/notifications/${id}`),
};

// ─── Payments ───
export const paymentApi = {
  initiate: (data: { channelId: string; phoneNumber: string; amount: number }) =>
    api.post("/payments/initiate", data),
};
