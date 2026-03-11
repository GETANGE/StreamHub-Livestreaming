"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import VideoPlayer from "@/components/video/video-player";
import { uploadApi } from "@/lib/api";
import { formatTimeAgo } from "@/lib/utils";
import type { VideoUrls } from "@/types";

export default function WatchPage() {
  const params = useParams();
  const id = params.id as string;

  const [videoUrls, setVideoUrls] = useState<VideoUrls | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchVideo = async () => {
      try {
        const res = await uploadApi.getVideoUrls(id);
        setVideoUrls(res.data.data ?? res.data);
      } catch {
        setError("Failed to load video. It may have been removed.");
      } finally {
        setLoading(false);
      }
    };

    fetchVideo();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="aspect-video animate-pulse rounded-xl bg-zinc-800" />
              <div className="mt-4 space-y-3">
                <div className="h-6 w-3/4 animate-pulse rounded bg-zinc-800" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-zinc-800" />
              </div>
            </div>
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex gap-3 animate-pulse">
                  <div className="h-20 w-36 shrink-0 rounded-lg bg-zinc-800" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-full rounded bg-zinc-800" />
                    <div className="h-3 w-2/3 rounded bg-zinc-800" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !videoUrls) {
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
            Video not found
          </h2>
          <p className="mt-2 text-sm text-zinc-500">
            {error || "This video is unavailable."}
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

  return (
    <div className="min-h-screen bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Player + Info */}
          <div className="lg:col-span-2">
            <VideoPlayer
              src={videoUrls.stream.url}
              poster={videoUrls.thumbnail.url}
            />

            <div className="mt-4">
              <h1 className="text-xl font-bold text-white">Video</h1>
              <div className="mt-2 flex items-center gap-3 text-sm text-zinc-400">
                <span>{formatTimeAgo(new Date().toISOString())}</span>
              </div>
            </div>

            {/* Channel Info */}
            <div className="mt-6 flex items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 text-lg font-bold text-white">
                V
              </div>
              <div className="flex-1">
                <p className="font-semibold text-white">Video Channel</p>
                <p className="text-sm text-zinc-500">Uploaded video</p>
              </div>
            </div>

            {/* Description */}
            <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
              <h3 className="text-sm font-semibold text-zinc-300">
                Description
              </h3>
              <p className="mt-2 text-sm text-zinc-500">
                No description available.
              </p>
            </div>
          </div>

          {/* Related Videos (placeholder) */}
          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">
              Related Videos
            </h3>
            <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/50 py-12">
              <svg
                className="h-10 w-10 text-zinc-700"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125M3.375 19.5h1.5C5.496 19.5 6 18.996 6 18.375m-3.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125"
                />
              </svg>
              <p className="mt-3 text-sm text-zinc-500">
                Related videos coming soon
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
