"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { getBrowserStreamSocket } from "@/lib/socket";

interface BrowserBroadcasterProps {
  streamKey: string;
  onStop?: () => void;
}

type Quality = "720p" | "1080p";

const QUALITY_CONSTRAINTS: Record<Quality, MediaTrackConstraints> = {
  "720p": { width: 1280, height: 720, frameRate: 30 },
  "1080p": { width: 1920, height: 1080, frameRate: 30 },
};

export default function BrowserBroadcaster({
  streamKey,
  onStop,
}: BrowserBroadcasterProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [isStreaming, setIsStreaming] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [quality, setQuality] = useState<Quality>("720p");
  const [duration, setDuration] = useState(0);
  const [bytesSent, setBytesSent] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [hasMediaAccess, setHasMediaAccess] = useState(false);

  const formatBytes = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024)
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  };

  const formatDuration = (seconds: number): string => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, "0")}:${m
      .toString()
      .padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const initMedia = useCallback(async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: QUALITY_CONSTRAINTS[quality],
        audio: true,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setHasMediaAccess(true);
    } catch (err) {
      const message =
        err instanceof DOMException && err.name === "NotAllowedError"
          ? "Camera and microphone permissions are required to stream."
          : "Could not access camera or microphone. Please check your device settings.";
      setError(message);
      setHasMediaAccess(false);
    }
  }, [quality]);

  useEffect(() => {
    initMedia();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [initMedia]);

  const startStreaming = useCallback(() => {
    const stream = streamRef.current;
    if (!stream) return;

    const socket = getBrowserStreamSocket();
    socket.connect();
    socket.emit("start-stream", { streamKey });

    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
      ? "video/webm;codecs=vp9,opus"
      : "video/webm;codecs=vp8,opus";

    const mediaRecorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: quality === "1080p" ? 4_500_000 : 2_500_000,
    });

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        setBytesSent((prev) => prev + event.data.size);
        socket.emit("stream-chunk", event.data);
      }
    };

    mediaRecorder.onstop = () => {
      socket.emit("stop-stream", { streamKey });
      socket.disconnect();
    };

    mediaRecorder.start(1000); // Send chunks every second
    mediaRecorderRef.current = mediaRecorder;

    setIsStreaming(true);
    setDuration(0);
    setBytesSent(0);

    timerRef.current = setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);
  }, [streamKey, quality]);

  const stopStreaming = useCallback(() => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    mediaRecorderRef.current = null;

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    setIsStreaming(false);
    onStop?.();
  }, [onStop]);

  const toggleCamera = useCallback(() => {
    const stream = streamRef.current;
    if (!stream) return;

    const videoTracks = stream.getVideoTracks();
    videoTracks.forEach((track) => {
      track.enabled = !track.enabled;
    });
    setIsCameraOn((prev) => !prev);
  }, []);

  const toggleMic = useCallback(() => {
    const stream = streamRef.current;
    if (!stream) return;

    const audioTracks = stream.getAudioTracks();
    audioTracks.forEach((track) => {
      track.enabled = !track.enabled;
    });
    setIsMicOn((prev) => !prev);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  return (
    <div className="flex flex-col gap-4">
      {/* Preview */}
      <div className="relative aspect-video overflow-hidden rounded-xl bg-zinc-900">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="h-full w-full -scale-x-100 object-cover"
        />

        {!hasMediaAccess && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-zinc-900">
            <svg
              className="h-16 w-16 text-zinc-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z"
              />
            </svg>
            <p className="text-sm text-zinc-400">Camera preview</p>
          </div>
        )}

        {/* Streaming indicator */}
        {isStreaming && (
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold uppercase text-white">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
              </span>
              Live
            </span>
            <span className="rounded bg-black/70 px-2 py-1 font-mono text-xs text-white">
              {formatDuration(duration)}
            </span>
          </div>
        )}
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
          <button
            onClick={initMedia}
            className="ml-2 font-medium text-red-300 underline hover:text-red-200"
          >
            Retry
          </button>
        </div>
      )}

      {/* Stats bar */}
      {isStreaming && (
        <div className="flex items-center gap-6 rounded-lg bg-zinc-800/50 px-4 py-3 text-sm text-zinc-300">
          <div className="flex items-center gap-2">
            <span className="text-zinc-500">Duration</span>
            <span className="font-mono font-medium">
              {formatDuration(duration)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-zinc-500">Sent</span>
            <span className="font-mono font-medium">
              {formatBytes(bytesSent)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-zinc-500">Quality</span>
            <span className="font-medium">{quality}</span>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Start / Stop */}
        {!isStreaming ? (
          <button
            onClick={startStreaming}
            disabled={!hasMediaAccess}
            className="rounded-lg bg-red-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Start Streaming
          </button>
        ) : (
          <button
            onClick={stopStreaming}
            className="rounded-lg bg-zinc-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-600"
          >
            Stop Streaming
          </button>
        )}

        {/* Camera toggle */}
        <button
          onClick={toggleCamera}
          disabled={!hasMediaAccess}
          className={`rounded-lg p-2.5 transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
            isCameraOn
              ? "bg-zinc-700 text-white hover:bg-zinc-600"
              : "bg-red-600/20 text-red-400 hover:bg-red-600/30"
          }`}
          title={isCameraOn ? "Turn off camera" : "Turn on camera"}
        >
          {isCameraOn ? (
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9A2.25 2.25 0 0013.5 5.25h-9A2.25 2.25 0 002.25 7.5v9A2.25 2.25 0 004.5 18.75z"
              />
            </svg>
          ) : (
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M12 18.75H4.5a2.25 2.25 0 01-2.25-2.25V9m17.25 0l-7.5 7.5M3.375 7.5l7.5 7.5"
              />
            </svg>
          )}
        </button>

        {/* Mic toggle */}
        <button
          onClick={toggleMic}
          disabled={!hasMediaAccess}
          className={`rounded-lg p-2.5 transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
            isMicOn
              ? "bg-zinc-700 text-white hover:bg-zinc-600"
              : "bg-red-600/20 text-red-400 hover:bg-red-600/30"
          }`}
          title={isMicOn ? "Mute microphone" : "Unmute microphone"}
        >
          {isMicOn ? (
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z"
              />
            </svg>
          ) : (
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 19L5 5m7 0v7m0 0l-3-3m3 3l3-3m-3 10.5a6 6 0 006-6v-1.5M6 12.75v-1.5m6 9v3.75m-3.75 0h7.5"
              />
            </svg>
          )}
        </button>

        {/* Quality selector */}
        <select
          value={quality}
          onChange={(e) => setQuality(e.target.value as Quality)}
          disabled={isStreaming}
          className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm text-zinc-200 outline-none transition-colors focus:border-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="720p">720p</option>
          <option value="1080p">1080p</option>
        </select>
      </div>
    </div>
  );
}
