"use client";

import React from "react";
import { Pin } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatTimeAgo } from "@/lib/utils";
import type { ChatMessage } from "@/types";

interface ChatMessageProps {
  message: ChatMessage;
}

const AVATAR_COLORS = [
  "bg-red-600",
  "bg-orange-600",
  "bg-amber-600",
  "bg-emerald-600",
  "bg-teal-600",
  "bg-cyan-600",
  "bg-blue-600",
  "bg-indigo-600",
  "bg-violet-600",
  "bg-purple-600",
  "bg-fuchsia-600",
  "bg-pink-600",
];

const USERNAME_COLORS = [
  "text-red-400",
  "text-orange-400",
  "text-amber-400",
  "text-emerald-400",
  "text-teal-400",
  "text-cyan-400",
  "text-blue-400",
  "text-indigo-400",
  "text-violet-400",
  "text-purple-400",
  "text-fuchsia-400",
  "text-pink-400",
];

function hashUsername(username: string): number {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

export function ChatMessageItem({ message }: ChatMessageProps) {
  const username = message.user?.username ?? "Anonymous";
  const colorIndex = hashUsername(username) % AVATAR_COLORS.length;
  const avatarColor = AVATAR_COLORS[colorIndex];
  const usernameColor = USERNAME_COLORS[colorIndex];
  const firstLetter = username.charAt(0).toUpperCase();
  const isDeleted = message.status === "DELETED";

  return (
    <div
      className={cn(
        "group flex items-start gap-2 px-3 py-1.5 hover:bg-white/5 transition-colors",
        message.isHighlighted && "border-l-2 border-indigo-500 bg-indigo-500/5",
        message.isPinned && "bg-amber-500/5"
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white",
          avatarColor
        )}
      >
        {firstLetter}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className={cn("text-sm font-bold", usernameColor)}>
            {username}
          </span>
          {message.isPinned && (
            <Pin className="h-3 w-3 text-amber-400" />
          )}
          <span className="text-[10px] text-gray-500">
            {formatTimeAgo(message.createdAt)}
          </span>
        </div>
        {isDeleted ? (
          <p className="text-sm text-gray-600 italic">[message deleted]</p>
        ) : (
          <p className="text-sm text-gray-300 break-words">{message.message}</p>
        )}
      </div>
    </div>
  );
}
