"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import StreamPlayer from "@/components/stream/stream-player";
import { ChatPanel } from "@/components/chat/chat-panel";
import { livestreamApi } from "@/lib/api";
import { formatViewCount, formatTimeAgo } from "@/lib/utils";
import type { LiveStream } from "@/types";

export default function LiveStreamPage() {
  const params = useParams();
  const id = params.id as string;

  const [stream, setStream] = useState<LiveStream | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchStream = async () => {
      try {
        const res = await livestreamApi.getById(id);
        setStream(res.data.data ?? res.data);
      } catch {
        setError("Failed to load stream.");
      } finally {
        setLoading(false);
      }
    };

    fetchStream();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row">
            <div className="flex-1">
              <div className="aspect-video animate-pulse rounded-xl bg-zinc-800" />
              <div className="mt-4 space-y-3">
                <div className="h-6 w-3/4 animate-pulse rounded bg-zinc-800" />
                <div className="h-4 w-1/3 animate-pulse rounded bg-zinc-800" />
              </div>
            </div>
            <div className="h-[600px] w-full animate-pulse rounded-lg bg-zinc-800 lg:w-[300px]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !stream) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="text-center">
          <svg
            className="mx-auto h-16 w-16 text-zinc-700"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
            />
          </svg>
          <h2 className="mt-4 text-xl font-semibold text-zinc-300">
            Stream not found
          </h2>
          <p className="mt-2 text-sm text-zinc-500">
            {error || "This stream is unavailable."}
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-purple-500"
          >
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  const isEnded = stream.status === "ENDED" || stream.status === "PROCESSING_VOD";

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {isEnded ? (
          /* Stream ended state */
          <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/50 py-20">
            <svg
              className="h-20 w-20 text-zinc-700"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 9.563C9 9.252 9.252 9 9.563 9h4.874c.311 0 .563.252.563.563v4.874c0 .311-.252.563-.563.563H9.564A.562.562 0 019 14.437V9.564z"
              />
            </svg>
            <h2 className="mt-6 text-2xl font-bold text-white">
              Stream has ended
            </h2>
            <p className="mt-2 text-sm text-zinc-500">
              {stream.title} by{" "}
              {stream.streamer?.username || stream.channel?.name || "Unknown"}
            </p>
            <div className="mt-4 flex items-center gap-4 text-sm text-zinc-500">
              <span>{formatViewCount(stream.totalViews)} total views</span>
              <span>Peak: {formatViewCount(stream.peakViewers)} viewers</span>
              {stream.endedAt && (
                <span>Ended {formatTimeAgo(stream.endedAt)}</span>
              )}
            </div>
            <Link
              href="/"
              className="mt-8 rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-purple-500"
            >
              Browse Live Streams
            </Link>
          </div>
        ) : (
          /* Active stream layout */
          <div className="flex flex-col gap-4 lg:flex-row">
            {/* Player + Info */}
            <div className="flex-1 min-w-0">
              {stream.hlsUrl ? (
                <StreamPlayer src={stream.hlsUrl} streamId={stream.id} />
              ) : (
                <div className="flex aspect-video items-center justify-center rounded-xl bg-zinc-900">
                  <div className="text-center">
                    <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-zinc-700 border-t-purple-500" />
                    <p className="mt-4 text-sm text-zinc-500">
                      Waiting for stream to start...
                    </p>
                  </div>
                </div>
              )}

              {/* Stream Info */}
              <div className="mt-4">
                <h1 className="text-xl font-bold text-white">
                  {stream.title}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/channels/${stream.channelId}`}
                    className="flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 text-xs font-bold text-white">
                      {(
                        stream.streamer?.username ||
                        stream.channel?.name ||
                        "?"
                      )
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                    <span className="font-medium">
                      {stream.streamer?.username ||
                        stream.channel?.name ||
                        "Unknown"}
                    </span>
                  </Link>
                  <span className="text-zinc-700">|</span>
                  <span className="flex items-center gap-1.5 text-sm text-zinc-500">
                    <svg
                      className="h-4 w-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" />
                      <path
                        fillRule="evenodd"
                        d="M.664 10.59a1.651 1.651 0 010-1.186A10.004 10.004 0 0110 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0110 17c-4.257 0-7.893-2.66-9.336-6.41z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {formatViewCount(stream.currentViewers)} watching
                  </span>
                  {stream.startedAt && (
                    <>
                      <span className="text-zinc-700">|</span>
                      <span className="text-sm text-zinc-500">
                        Started {formatTimeAgo(stream.startedAt)}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Description */}
              {stream.description && (
                <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                  <p className="text-sm text-zinc-400">{stream.description}</p>
                </div>
              )}
            </div>

            {/* Chat Panel */}
            <div className="h-[600px] lg:h-auto lg:min-h-[600px]">
              <ChatPanel streamId={stream.id} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
