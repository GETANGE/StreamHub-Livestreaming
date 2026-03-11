"use client";

import { formatViewCount } from "@/lib/utils";

interface LiveBadgeProps {
  viewerCount?: number;
}

export default function LiveBadge({ viewerCount }: LiveBadgeProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-white">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
        </span>
        Live
      </span>
      {viewerCount !== undefined && (
        <span className="rounded bg-black/70 px-1.5 py-0.5 text-xs font-medium text-white">
          {formatViewCount(viewerCount)} watching
        </span>
      )}
    </div>
  );
}
