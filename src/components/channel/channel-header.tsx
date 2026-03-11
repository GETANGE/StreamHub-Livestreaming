"use client";

import React from "react";
import { Users, Video, Radio, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatViewCount } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { SubscribeButton } from "@/components/channel/subscribe-button";
import type { Channel } from "@/types";

interface ChannelHeaderProps {
  channel: Channel;
  isOwner: boolean;
  isSubscribed: boolean;
  onSubscribe: () => void;
  onUnsubscribe: () => void;
}

const BANNER_GRADIENTS = [
  "from-red-900/40 to-orange-900/40",
  "from-orange-900/40 to-amber-900/40",
  "from-emerald-900/40 to-teal-900/40",
  "from-teal-900/40 to-cyan-900/40",
  "from-cyan-900/40 to-blue-900/40",
  "from-blue-900/40 to-indigo-900/40",
  "from-indigo-900/40 to-violet-900/40",
  "from-violet-900/40 to-purple-900/40",
  "from-purple-900/40 to-fuchsia-900/40",
  "from-fuchsia-900/40 to-pink-900/40",
];

const AVATAR_GRADIENTS = [
  "from-red-600 to-orange-600",
  "from-orange-600 to-amber-600",
  "from-emerald-600 to-teal-600",
  "from-teal-600 to-cyan-600",
  "from-cyan-600 to-blue-600",
  "from-blue-600 to-indigo-600",
  "from-indigo-600 to-violet-600",
  "from-violet-600 to-purple-600",
  "from-purple-600 to-fuchsia-600",
  "from-fuchsia-600 to-pink-600",
];

function hashName(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

export function ChannelHeader({
  channel,
  isOwner,
  isSubscribed,
  onSubscribe,
  onUnsubscribe,
}: ChannelHeaderProps) {
  const colorIndex = hashName(channel.name) % BANNER_GRADIENTS.length;
  const bannerGradient = BANNER_GRADIENTS[colorIndex];
  const avatarGradient = AVATAR_GRADIENTS[colorIndex];
  const firstLetter = channel.name.charAt(0).toUpperCase();

  const subscriberCount = channel._count?.subscriptions ?? 0;
  const videoCount = channel._count?.videos ?? 0;
  const liveStreamCount = channel._count?.liveStreams ?? 0;

  return (
    <div className="w-full">
      {/* Banner */}
      <div
        className={cn(
          "relative h-40 md:h-52 bg-gradient-to-r rounded-xl overflow-hidden",
          bannerGradient
        )}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/5 to-transparent" />
      </div>

      {/* Profile section */}
      <div className="relative px-4 md:px-6 pb-4">
        {/* Avatar */}
        <div
          className={cn(
            "absolute -top-10 left-4 md:left-6 w-20 h-20 rounded-full",
            "flex items-center justify-center bg-gradient-to-br",
            "text-white text-3xl font-bold border-4 border-gray-900",
            "shadow-xl",
            avatarGradient
          )}
        >
          {firstLetter}
        </div>

        {/* Actions (top right) */}
        <div className="flex justify-end pt-3">
          {isOwner ? (
            <Button variant="secondary" size="sm">
              <Settings className="h-4 w-4" />
              Edit Channel
            </Button>
          ) : (
            <SubscribeButton
              channelId={channel.id}
              isSubscribed={isSubscribed}
              isPaid={channel.isPaid}
              price={channel.subscriptionPrice}
              currency={channel.currency}
              onToggle={isSubscribed ? onUnsubscribe : onSubscribe}
            />
          )}
        </div>

        {/* Channel info */}
        <div className="mt-4">
          <h1 className="text-2xl font-bold text-white">{channel.name}</h1>
          {channel.description && (
            <p className="mt-1.5 text-sm text-gray-400 max-w-2xl">
              {channel.description}
            </p>
          )}

          {/* Stats */}
          <div className="flex items-center gap-4 mt-4">
            <div className="flex items-center gap-1.5 text-sm text-gray-400">
              <Users className="h-4 w-4 text-gray-500" />
              <span className="font-medium text-white">
                {formatViewCount(subscriberCount)}
              </span>
              subscribers
            </div>
            <div className="flex items-center gap-1.5 text-sm text-gray-400">
              <Video className="h-4 w-4 text-gray-500" />
              <span className="font-medium text-white">
                {formatViewCount(videoCount)}
              </span>
              videos
            </div>
            <div className="flex items-center gap-1.5 text-sm text-gray-400">
              <Radio className="h-4 w-4 text-gray-500" />
              <span className="font-medium text-white">
                {formatViewCount(liveStreamCount)}
              </span>
              streams
            </div>
          </div>

          {/* Paid channel price */}
          {channel.isPaid && channel.subscriptionPrice && (
            <div className="mt-3">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-full border border-amber-400/20">
                {channel.currency} {channel.subscriptionPrice.toLocaleString()} / month
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
