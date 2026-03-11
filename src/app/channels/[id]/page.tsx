"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ChannelHeader } from "@/components/channel/channel-header";
import StreamCard from "@/components/stream/stream-card";
import { channelApi, livestreamApi, subscriptionApi } from "@/lib/api";
import { useAuthStore } from "@/stores/auth.store";
import { cn, formatTimeAgo } from "@/lib/utils";
import type { Channel, LiveStream } from "@/types";

type Tab = "videos" | "live" | "about";

export default function ChannelPage() {
  const params = useParams();
  const id = params.id as string;
  const { user } = useAuthStore();

  const [channel, setChannel] = useState<Channel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<Tab>("live");
  const [streams, setStreams] = useState<LiveStream[]>([]);
  const [loadingStreams, setLoadingStreams] = useState(false);

  const [isSubscribed, setIsSubscribed] = useState(false);
  const [checkingSub, setCheckingSub] = useState(false);

  // Fetch channel
  useEffect(() => {
    if (!id) return;

    const fetchChannel = async () => {
      try {
        const res = await channelApi.getById(id);
        setChannel(res.data.data ?? res.data);
      } catch {
        setError("Channel not found.");
      } finally {
        setLoading(false);
      }
    };

    fetchChannel();
  }, [id]);

  // Check subscription status
  useEffect(() => {
    if (!id || !user) return;

    const checkSub = async () => {
      setCheckingSub(true);
      try {
        const res = await subscriptionApi.checkSubscription(id);
        const data = res.data.data ?? res.data;
        setIsSubscribed(!!data?.isSubscribed || !!data);
      } catch {
        // Not subscribed
      } finally {
        setCheckingSub(false);
      }
    };

    checkSub();
  }, [id, user]);

  // Fetch streams when Live tab is active
  const fetchStreams = useCallback(async () => {
    if (!id) return;
    setLoadingStreams(true);
    try {
      const res = await livestreamApi.getByChannel(id);
      setStreams(res.data.data ?? res.data ?? []);
    } catch {
      // Non-critical
    } finally {
      setLoadingStreams(false);
    }
  }, [id]);

  useEffect(() => {
    if (activeTab === "live") {
      fetchStreams();
    }
  }, [activeTab, fetchStreams]);

  const handleSubscribe = () => {
    setIsSubscribed(true);
  };

  const handleUnsubscribe = () => {
    setIsSubscribed(false);
  };

  const isOwner = user?.id === channel?.ownerId;

  const tabs: { key: Tab; label: string }[] = [
    { key: "videos", label: "Videos" },
    { key: "live", label: "Live" },
    { key: "about", label: "About" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-52 animate-pulse rounded-xl bg-zinc-800" />
          <div className="mt-6 space-y-3">
            <div className="h-6 w-48 animate-pulse rounded bg-zinc-800" />
            <div className="h-4 w-96 animate-pulse rounded bg-zinc-800" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !channel) {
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
            Channel not found
          </h2>
          <p className="mt-2 text-sm text-zinc-500">
            {error || "This channel does not exist."}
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
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Channel Header */}
        {!checkingSub && (
          <ChannelHeader
            channel={channel}
            isOwner={isOwner}
            isSubscribed={isSubscribed}
            onSubscribe={handleSubscribe}
            onUnsubscribe={handleUnsubscribe}
          />
        )}

        {/* Tabs */}
        <div className="mt-6 flex items-center gap-1 border-b border-zinc-800">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "relative px-4 py-3 text-sm font-medium transition-colors",
                activeTab === tab.key
                  ? "text-white"
                  : "text-zinc-500 hover:text-zinc-300"
              )}
            >
              {tab.label}
              {activeTab === tab.key && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-purple-500" />
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="py-8">
          {/* Videos Tab */}
          {activeTab === "videos" && (
            <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/50 py-16">
              <svg
                className="h-12 w-12 text-zinc-700"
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
              <h3 className="mt-4 text-lg font-semibold text-zinc-300">
                No videos yet
              </h3>
              <p className="mt-1 text-sm text-zinc-500">
                This channel hasn&apos;t uploaded any videos.
              </p>
            </div>
          )}

          {/* Live Tab */}
          {activeTab === "live" && (
            <>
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
              ) : streams.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/50 py-16">
                  <svg
                    className="h-12 w-12 text-zinc-700"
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
                  <p className="mt-3 text-sm text-zinc-500">
                    No active streams for this channel.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {streams.map((stream) => (
                    <StreamCard key={stream.id} stream={stream} />
                  ))}
                </div>
              )}
            </>
          )}

          {/* About Tab */}
          {activeTab === "about" && (
            <div className="max-w-2xl space-y-6">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                <h3 className="text-lg font-semibold text-white">
                  About {channel.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  {channel.description || "No description provided."}
                </p>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                <h3 className="text-lg font-semibold text-white">Stats</h3>
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                  <div>
                    <p className="text-2xl font-bold text-white">
                      {channel._count?.subscriptions ?? 0}
                    </p>
                    <p className="text-sm text-zinc-500">Subscribers</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-white">
                      {channel._count?.videos ?? 0}
                    </p>
                    <p className="text-sm text-zinc-500">Videos</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-white">
                      {channel._count?.liveStreams ?? 0}
                    </p>
                    <p className="text-sm text-zinc-500">Streams</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                <h3 className="text-lg font-semibold text-white">Details</h3>
                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-500">Created</span>
                    <span className="text-zinc-300">
                      {formatTimeAgo(channel.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-500">Type</span>
                    <span className="text-zinc-300">
                      {channel.isPaid ? "Paid" : "Free"}
                    </span>
                  </div>
                  {channel.isPaid && channel.subscriptionPrice && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-zinc-500">Price</span>
                      <span className="text-zinc-300">
                        {channel.currency}{" "}
                        {channel.subscriptionPrice.toLocaleString()} / month
                      </span>
                    </div>
                  )}
                  {channel.owner && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-zinc-500">Owner</span>
                      <span className="text-zinc-300">
                        {channel.owner.username}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
