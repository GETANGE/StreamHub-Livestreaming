"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import type { Video } from "@/types";
import { formatDuration, formatViewCount, formatTimeAgo } from "@/lib/utils";

interface VideoCardProps {
  video: Video;
}

export default function VideoCard({ video }: VideoCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Link href={`/watch/${video.id}`} className="group block">
      <div
        className="relative aspect-video overflow-hidden rounded-xl bg-zinc-800"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {video.thumbnailUrl ? (
          <Image
            src={video.thumbnailUrl}
            alt={video.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-zinc-800">
            <svg
              className="h-12 w-12 text-zinc-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9A2.25 2.25 0 0013.5 5.25h-9A2.25 2.25 0 002.25 7.5v9A2.25 2.25 0 004.5 18.75z"
              />
            </svg>
          </div>
        )}

        {/* Hover overlay */}
        <div
          className={`absolute inset-0 bg-black/40 transition-opacity duration-200 ${
            isHovered ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Duration badge */}
        {video.duration > 0 && (
          <div className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs font-medium text-white">
            {formatDuration(video.duration)}
          </div>
        )}
      </div>

      <div className="mt-3 flex gap-3">
        {/* Channel avatar */}
        {video.channel?.owner?.imageUrl || video.user?.imageUrl ? (
          <Image
            src={video.channel?.owner?.imageUrl || video.user?.imageUrl || ""}
            alt={video.channel?.name || video.user?.username || ""}
            width={36}
            height={36}
            className="h-9 w-9 shrink-0 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-700 text-sm font-semibold text-zinc-300">
            {(video.channel?.name || video.user?.username || "?")
              .charAt(0)
              .toUpperCase()}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-100 group-hover:text-white">
            {video.title}
          </h3>
          <p className="mt-1 text-sm text-zinc-400 hover:text-zinc-300">
            {video.channel?.name || video.user?.username || "Unknown"}
          </p>
          <div className="flex items-center gap-1 text-sm text-zinc-500">
            <span>{formatViewCount(0)} views</span>
            <span>&middot;</span>
            <span>{formatTimeAgo(video.createdAt)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
