"use client";

import Link from "next/link";
import Image from "next/image";
import type { LiveStream } from "@/types";
import { formatViewCount } from "@/lib/utils";
import LiveBadge from "./live-badge";

interface StreamCardProps {
  stream: LiveStream;
}

export default function StreamCard({ stream }: StreamCardProps) {
  return (
    <Link href={`/live/${stream.id}`} className="group block">
      <div className="relative aspect-video overflow-hidden rounded-xl bg-zinc-800">
        {stream.thumbnailUrl ? (
          <Image
            src={stream.thumbnailUrl}
            alt={stream.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-purple-900/50 to-zinc-900">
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
                d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 010 1.972l-11.54 6.347a1.125 1.125 0 01-1.667-.986V5.653z"
              />
            </svg>
          </div>
        )}

        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* LIVE badge */}
        <div className="absolute top-3 left-3">
          <LiveBadge />
        </div>

        {/* Viewer count */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded bg-black/70 px-2 py-1 text-xs font-medium text-white">
          <svg
            className="h-3.5 w-3.5"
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
          {formatViewCount(stream.currentViewers)}
        </div>
      </div>

      <div className="mt-3 flex gap-3">
        {/* Streamer avatar */}
        {stream.streamer?.imageUrl ? (
          <Image
            src={stream.streamer.imageUrl}
            alt={stream.streamer.username}
            width={36}
            height={36}
            className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-red-500"
          />
        ) : (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-700 text-sm font-semibold text-zinc-300 ring-2 ring-red-500">
            {(stream.streamer?.username || stream.channel?.name || "?")
              .charAt(0)
              .toUpperCase()}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-1 text-sm font-semibold text-zinc-100 group-hover:text-white">
            {stream.title}
          </h3>
          <p className="mt-0.5 text-sm text-zinc-400">
            {stream.streamer?.username || stream.channel?.name || "Unknown"}
          </p>
        </div>
      </div>
    </Link>
  );
}
