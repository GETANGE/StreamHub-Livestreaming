"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Hls from "hls.js";
import { getLiveSocket } from "@/lib/socket";
import { formatViewCount } from "@/lib/utils";
import LiveBadge from "./live-badge";

interface StreamPlayerProps {
  src: string;
  streamId: string;
}

export default function StreamPlayer({ src, streamId }: StreamPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [viewerCount, setViewerCount] = useState(0);

  const initPlayer = useCallback(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    setIsLoading(true);
    setHasError(false);
    setErrorMessage("");

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        liveSyncDurationCount: 3,
        liveMaxLatencyDurationCount: 5,
        liveDurationInfinity: true,
        startLevel: -1,
      });

      hls.loadSource(src);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setIsLoading(false);
        video.play().catch(() => {});
      });

      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              setErrorMessage("Network error. Reconnecting...");
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              hls.recoverMediaError();
              break;
            default:
              setErrorMessage("Stream ended or encountered an error.");
              setHasError(true);
              hls.destroy();
              break;
          }
        }
      });

      hlsRef.current = hls;
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
      video.addEventListener("loadedmetadata", () => {
        setIsLoading(false);
        video.play().catch(() => {});
      });
    } else {
      setHasError(true);
      setErrorMessage("HLS is not supported in this browser.");
    }
  }, [src]);

  // Initialize HLS player
  useEffect(() => {
    initPlayer();

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [initPlayer]);

  // Connect to live socket for viewer count
  useEffect(() => {
    const socket = getLiveSocket();

    socket.connect();
    socket.emit("join-stream", streamId);

    socket.on("viewer-count", (count: number) => {
      setViewerCount(count);
    });

    return () => {
      socket.emit("leave-stream", streamId);
      socket.off("viewer-count");
      socket.disconnect();
    };
  }, [streamId]);

  const handleRetry = () => {
    initPlayer();
  };

  return (
    <div className="relative w-full overflow-hidden rounded-xl bg-black">
      <div className="relative aspect-video">
        <video
          ref={videoRef}
          controls
          playsInline
          className="h-full w-full"
          onWaiting={() => setIsLoading(true)}
          onPlaying={() => setIsLoading(false)}
          onCanPlay={() => setIsLoading(false)}
        />

        {/* Live badge + viewer count overlay */}
        <div className="absolute top-4 left-4">
          <LiveBadge viewerCount={viewerCount} />
        </div>

        {/* Viewer count bottom-right */}
        <div className="absolute bottom-14 right-4 flex items-center gap-1.5 rounded-lg bg-black/70 px-3 py-1.5 text-sm font-medium text-white backdrop-blur-sm">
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
          {formatViewCount(viewerCount)}
        </div>

        {/* Loading spinner */}
        {isLoading && !hasError && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-zinc-600 border-t-red-500" />
          </div>
        )}

        {/* Error state */}
        {hasError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/80">
            <svg
              className="h-16 w-16 text-zinc-500"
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
            <p className="text-sm text-zinc-400">{errorMessage}</p>
            <button
              onClick={handleRetry}
              className="rounded-lg bg-red-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
