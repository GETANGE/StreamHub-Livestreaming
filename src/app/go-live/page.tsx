"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth.store";
import { channelApi, livestreamApi, streamKeyApi } from "@/lib/api";
import { cn, formatTimeAgo } from "@/lib/utils";
import BrowserBroadcaster from "@/components/stream/browser-broadcaster";
import type { Channel, LiveStream, StreamKey } from "@/types";

type Mode = "obs" | "browser";

export default function GoLivePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuthStore();

  const [channels, setChannels] = useState<Channel[]>([]);
  const [loadingChannels, setLoadingChannels] = useState(true);

  const [mode, setMode] = useState<Mode>("obs");
  const [channelId, setChannelId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [creating, setCreating] = useState(false);
  const [createdStream, setCreatedStream] = useState<LiveStream | null>(null);
  const [streamKey, setStreamKey] = useState<string | null>(null);
  const [rtmpUrl, setRtmpUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Stream keys management
  const [existingKeys, setExistingKeys] = useState<StreamKey[]>([]);
  const [loadingKeys, setLoadingKeys] = useState(false);
  const [keyActionLoading, setKeyActionLoading] = useState<string | null>(null);

  const [copied, setCopied] = useState<string | null>(null);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/");
    }
  }, [user, authLoading, router]);

  // Fetch channels
  useEffect(() => {
    const fetchChannels = async () => {
      try {
        const res = await channelApi.getMine();
        const data = res.data.data ?? res.data ?? [];
        setChannels(data);
        if (data.length > 0) {
          setChannelId(data[0].id);
        }
      } catch {
        // User may not have channels
      } finally {
        setLoadingChannels(false);
      }
    };

    if (user) {
      fetchChannels();
    }
  }, [user]);

  // Fetch existing stream keys
  useEffect(() => {
    const fetchKeys = async () => {
      setLoadingKeys(true);
      try {
        const res = await streamKeyApi.getMyKeys();
        setExistingKeys(res.data.data ?? res.data ?? []);
      } catch {
        // Non-critical
      } finally {
        setLoadingKeys(false);
      }
    };

    if (user) {
      fetchKeys();
    }
  }, [user]);

  const handleCreateStream = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !channelId) return;

    setCreating(true);
    setError(null);

    try {
      // Create the livestream
      const streamRes = await livestreamApi.create({
        title: title.trim(),
        description: description.trim() || undefined,
        channelId,
      });
      const stream: LiveStream = streamRes.data.data ?? streamRes.data;
      setCreatedStream(stream);

      // Generate a stream key
      const keyRes = await streamKeyApi.generate({
        channelId,
        label: title.trim(),
      });
      const keyData = keyRes.data.data ?? keyRes.data;
      setStreamKey(keyData.key);
      setRtmpUrl(stream.rtmpUrl || `rtmp://localhost:1935/live`);

      // Refresh keys list
      const keysRes = await streamKeyApi.getMyKeys();
      setExistingKeys(keysRes.data.data ?? keysRes.data ?? []);
    } catch {
      setError("Failed to create stream. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // Fallback
    }
  };

  const handleRevokeKey = async (keyId: string) => {
    setKeyActionLoading(keyId);
    try {
      await streamKeyApi.revoke(keyId);
      setExistingKeys((prev) =>
        prev.map((k) =>
          k.id === keyId ? { ...k, status: "REVOKED" as const } : k
        )
      );
    } catch {
      // Ignore
    } finally {
      setKeyActionLoading(null);
    }
  };

  const handleRotateKey = async (keyId: string) => {
    setKeyActionLoading(keyId);
    try {
      const res = await streamKeyApi.rotate(keyId);
      const newKey = res.data.data ?? res.data;
      setExistingKeys((prev) =>
        prev.map((k) => (k.id === keyId ? newKey : k))
      );
    } catch {
      // Ignore
    } finally {
      setKeyActionLoading(null);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-700 border-t-purple-500" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-white">Go Live</h1>
        <p className="mt-2 text-sm text-zinc-500">
          Start broadcasting to your audience.
        </p>

        {/* Mode Selector */}
        <div className="mt-8 flex gap-3">
          <button
            onClick={() => setMode("obs")}
            className={cn(
              "flex-1 rounded-xl border p-4 text-left transition-all",
              mode === "obs"
                ? "border-purple-500 bg-purple-500/10"
                : "border-zinc-800 bg-zinc-900 hover:border-zinc-700"
            )}
          >
            <div className="flex items-center gap-3">
              <svg
                className={cn(
                  "h-8 w-8",
                  mode === "obs" ? "text-purple-400" : "text-zinc-600"
                )}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 12V5.25"
                />
              </svg>
              <div>
                <h3
                  className={cn(
                    "font-semibold",
                    mode === "obs" ? "text-white" : "text-zinc-400"
                  )}
                >
                  OBS / Software
                </h3>
                <p className="text-xs text-zinc-500">
                  Use OBS Studio or similar software
                </p>
              </div>
            </div>
          </button>

          <button
            onClick={() => setMode("browser")}
            className={cn(
              "flex-1 rounded-xl border p-4 text-left transition-all",
              mode === "browser"
                ? "border-purple-500 bg-purple-500/10"
                : "border-zinc-800 bg-zinc-900 hover:border-zinc-700"
            )}
          >
            <div className="flex items-center gap-3">
              <svg
                className={cn(
                  "h-8 w-8",
                  mode === "browser" ? "text-purple-400" : "text-zinc-600"
                )}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z"
                />
              </svg>
              <div>
                <h3
                  className={cn(
                    "font-semibold",
                    mode === "browser" ? "text-white" : "text-zinc-400"
                  )}
                >
                  Browser
                </h3>
                <p className="text-xs text-zinc-500">
                  Stream directly from your browser
                </p>
              </div>
            </div>
          </button>
        </div>

        {/* Stream Setup Form */}
        {!createdStream && (
          <form onSubmit={handleCreateStream} className="mt-8 space-y-6">
            {/* Channel */}
            <div>
              <label
                htmlFor="channel"
                className="block text-sm font-medium text-zinc-300"
              >
                Channel
              </label>
              {loadingChannels ? (
                <div className="mt-1.5 h-10 w-full animate-pulse rounded-lg bg-zinc-800" />
              ) : channels.length === 0 ? (
                <p className="mt-1.5 text-sm text-zinc-500">
                  You don&apos;t have any channels yet. Create one first.
                </p>
              ) : (
                <select
                  id="channel"
                  value={channelId}
                  onChange={(e) => setChannelId(e.target.value)}
                  required
                  className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-zinc-200 outline-none transition-colors focus:border-purple-500"
                >
                  {channels.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Title */}
            <div>
              <label
                htmlFor="title"
                className="block text-sm font-medium text-zinc-300"
              >
                Stream Title
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter stream title"
                required
                className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-zinc-200 placeholder-zinc-600 outline-none transition-colors focus:border-purple-500"
              />
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-zinc-300"
              >
                Description
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter stream description (optional)"
                rows={3}
                className="mt-1.5 w-full resize-none rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-zinc-200 placeholder-zinc-600 outline-none transition-colors focus:border-purple-500"
              />
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={!title.trim() || !channelId || creating}
              className="w-full rounded-lg bg-gradient-to-r from-red-600 to-pink-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-red-500/25 transition-all hover:from-red-500 hover:to-pink-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {creating ? "Creating Stream..." : "Create Stream"}
            </button>
          </form>
        )}

        {/* OBS Mode - Stream Details */}
        {createdStream && mode === "obs" && (
          <div className="mt-8 space-y-6">
            <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4">
              <div className="flex items-center gap-2">
                <svg
                  className="h-5 w-5 text-green-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <p className="text-sm font-medium text-green-400">
                  Stream created successfully!
                </p>
              </div>
              <p className="mt-1 text-xs text-green-400/70">
                Configure your streaming software with the details below.
              </p>
            </div>

            {/* RTMP URL */}
            <div>
              <label className="block text-sm font-medium text-zinc-300">
                RTMP URL
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={rtmpUrl || ""}
                  className="flex-1 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5 font-mono text-sm text-zinc-200 outline-none"
                />
                <button
                  onClick={() => handleCopy(rtmpUrl || "", "rtmp")}
                  className="shrink-0 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-700"
                >
                  {copied === "rtmp" ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>

            {/* Stream Key */}
            <div>
              <label className="block text-sm font-medium text-zinc-300">
                Stream Key
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  type="password"
                  readOnly
                  value={streamKey || ""}
                  className="flex-1 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5 font-mono text-sm text-zinc-200 outline-none"
                />
                <button
                  onClick={() => handleCopy(streamKey || "", "key")}
                  className="shrink-0 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-700"
                >
                  {copied === "key" ? "Copied!" : "Copy"}
                </button>
              </div>
              <p className="mt-1.5 text-xs text-zinc-600">
                Keep your stream key private. Do not share it with anyone.
              </p>
            </div>

            {/* Manage Stream Keys */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
              <h3 className="text-lg font-semibold text-white">
                Manage Stream Keys
              </h3>
              <p className="mt-1 text-sm text-zinc-500">
                View, revoke, or rotate your stream keys.
              </p>

              {loadingKeys ? (
                <div className="mt-4 space-y-3">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-16 animate-pulse rounded-lg bg-zinc-800"
                    />
                  ))}
                </div>
              ) : existingKeys.length === 0 ? (
                <p className="mt-4 text-sm text-zinc-600">
                  No stream keys found.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {existingKeys.map((key) => (
                    <div
                      key={key.id}
                      className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 p-4"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-mono text-sm text-zinc-300">
                            {key.key.slice(0, 8)}...{key.key.slice(-4)}
                          </p>
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[10px] font-medium",
                              key.status === "ACTIVE"
                                ? "bg-green-500/10 text-green-400"
                                : key.status === "REVOKED"
                                  ? "bg-red-500/10 text-red-400"
                                  : "bg-yellow-500/10 text-yellow-400"
                            )}
                          >
                            {key.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-zinc-600">
                          {key.label || "No label"}
                          {key.lastUsedAt &&
                            ` - Last used ${formatTimeAgo(key.lastUsedAt)}`}
                        </p>
                      </div>
                      {key.status === "ACTIVE" && (
                        <div className="ml-4 flex shrink-0 gap-2">
                          <button
                            onClick={() => handleRotateKey(key.id)}
                            disabled={keyActionLoading === key.id}
                            className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:bg-zinc-800 disabled:opacity-50"
                          >
                            Rotate
                          </button>
                          <button
                            onClick={() => handleRevokeKey(key.id)}
                            disabled={keyActionLoading === key.id}
                            className="rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/10 disabled:opacity-50"
                          >
                            Revoke
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Browser Mode - Broadcaster */}
        {createdStream && mode === "browser" && streamKey && (
          <div className="mt-8">
            <div className="mb-6 rounded-xl border border-green-500/30 bg-green-500/10 p-4">
              <div className="flex items-center gap-2">
                <svg
                  className="h-5 w-5 text-green-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <p className="text-sm font-medium text-green-400">
                  Stream &quot;{createdStream.title}&quot; is ready. Start
                  broadcasting below.
                </p>
              </div>
            </div>

            <BrowserBroadcaster
              streamKey={streamKey}
              onStop={() => {
                // Optionally end the stream
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
