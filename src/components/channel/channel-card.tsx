"use client";

import React from "react";
import Link from "next/link";
import { Users, Video } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatViewCount } from "@/lib/utils";
import type { Channel } from "@/types";

interface ChannelCardProps {
  channel: Channel;
}

const AVATAR_COLORS = [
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

export function ChannelCard({ channel }: ChannelCardProps) {
  const colorIndex = hashName(channel.name) % AVATAR_COLORS.length;
  const gradientColor = AVATAR_COLORS[colorIndex];
  const firstLetter = channel.name.charAt(0).toUpperCase();
  const subscriberCount = channel._count?.subscriptions ?? 0;
  const videoCount = channel._count?.videos ?? 0;

  return (
    <Link href={`/channels/${channel.id}`}>
      <div
        className={cn(
          "group relative bg-gray-900 border border-gray-800 rounded-xl p-4",
          "hover:border-gray-700 hover:scale-[1.02] transition-all duration-200",
          "cursor-pointer"
        )}
      >
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div
            className={cn(
              "flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center",
              "bg-gradient-to-br text-white text-lg font-bold",
              gradientColor
            )}
          >
            {firstLetter}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-white truncate group-hover:text-indigo-400 transition-colors">
              {channel.name}
            </h3>
            {channel.description && (
              <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">
                {channel.description}
              </p>
            )}
            <div className="flex items-center gap-3 mt-1.5">
              <span className="flex items-center gap-1 text-xs text-gray-500">
                <Users className="h-3 w-3" />
                {formatViewCount(subscriberCount)}
              </span>
              <span className="flex items-center gap-1 text-xs text-gray-500">
                <Video className="h-3 w-3" />
                {formatViewCount(videoCount)}
              </span>
            </div>
          </div>
        </div>

        {/* Paid badge */}
        {channel.isPaid && (
          <div className="absolute top-3 right-3">
            <span className="text-[10px] font-medium text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded-full border border-amber-400/20">
              Paid
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}
