"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import StreamCard from "@/components/stream/stream-card";
import { ChannelCard } from "@/components/channel/channel-card";
import { livestreamApi, channelApi } from "@/lib/api";
import type { LiveStream, Channel } from "@/types";

export default function HomePage() {
  const [streams, setStreams] = useState<LiveStream[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loadingStreams, setLoadingStreams] = useState(true);
  const [loadingChannels, setLoadingChannels] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStreams = async () => {
      try {
        const res = await livestreamApi.getActive();
        setStreams(res.data.data ?? res.data ?? []);
      } catch {
        setError("Failed to load live streams.");
      } finally {
        setLoadingStreams(false);
      }
    };

    const fetchChannels = async () => {
      try {
        const res = await channelApi.getAll({ limit: 8 });
        setChannels(res.data.data ?? res.data ?? []);
      } catch {
        // Non-critical
      } finally {
        setLoadingChannels(false);
      }
    };

    fetchStreams();
    fetchChannels();
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-zinc-800/50">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-zinc-950 to-indigo-900/20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-600/10 via-transparent to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">
              <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent">
                Live Streaming, Reimagined
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-zinc-400">
              Watch your favorite creators live, discover new channels, and
              broadcast to the world with ultra-low latency streaming.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Link
                href="/browse"
                className="rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-500/25 transition-all hover:from-purple-500 hover:to-indigo-500"
              >
                Browse Streams
              </Link>
              <Link
                href="/go-live"
                className="rounded-lg border border-zinc-700 bg-zinc-800/50 px-6 py-3 text-sm font-semibold text-zinc-200 transition-colors hover:border-zinc-600 hover:bg-zinc-800"
              >
                Go Live
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Live Now Section */}
        <section>
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500" />
              </span>
              <h2 className="text-2xl font-bold text-white">Live Now</h2>
            </div>
            <Link
              href="/browse"
              className="text-sm font-medium text-purple-400 transition-colors hover:text-purple-300"
            >
              View all
            </Link>
          </div>

          {loadingStreams ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-video rounded-xl bg-zinc-800" />
                  <div className="mt-3 flex gap-3">
                    <div className="h-9 w-9 shrink-0 rounded-full bg-zinc-800" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-3/4 rounded bg-zinc-800" />
                      <div className="h-3 w-1/2 rounded bg-zinc-800" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          ) : streams.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/50 py-16">
              <svg
                className="h-16 w-16 text-zinc-700"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 010 1.972l-11.54 6.347a1.125 1.125 0 01-1.667-.986V5.653z"
                />
              </svg>
              <h3 className="mt-4 text-lg font-semibold text-zinc-300">
                No one is live right now
              </h3>
              <p className="mt-1 text-sm text-zinc-500">
                Check back later or be the first to go live!
              </p>
              <Link
                href="/go-live"
                className="mt-6 rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-purple-500"
              >
                Start Streaming
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {streams.map((stream) => (
                <StreamCard key={stream.id} stream={stream} />
              ))}
            </div>
          )}
        </section>

        {/* Trending Channels Section */}
        <section className="mt-16">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">
              Trending Channels
            </h2>
            <Link
              href="/browse"
              className="text-sm font-medium text-purple-400 transition-colors hover:text-purple-300"
            >
              View all
            </Link>
          </div>

          {loadingChannels ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse rounded-xl border border-zinc-800 bg-zinc-900 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 shrink-0 rounded-full bg-zinc-800" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-3/4 rounded bg-zinc-800" />
                      <div className="h-3 w-1/2 rounded bg-zinc-800" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : channels.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {channels.map((channel) => (
                <ChannelCard key={channel.id} channel={channel} />
              ))}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
