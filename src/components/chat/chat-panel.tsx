"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { Send, Pin, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { getChatSocket } from "@/lib/socket";
import { chatApi } from "@/lib/api";
import { ChatMessageItem } from "@/components/chat/chat-message";
import type { ChatMessage } from "@/types";

interface ChatPanelProps {
  streamId: string;
}

export function ChatPanel({ streamId }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [pinnedMessage, setPinnedMessage] = useState<ChatMessage | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef(getChatSocket());

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  // Load chat history and pinned message
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const [historyRes, pinnedRes] = await Promise.all([
          chatApi.getHistory(streamId, { limit: 50 }),
          chatApi.getPinned(streamId),
        ]);
        setMessages(historyRes.data.data ?? historyRes.data ?? []);
        const pinned = pinnedRes.data.data ?? pinnedRes.data ?? null;
        if (pinned) setPinnedMessage(pinned);
      } catch {
        // Silently fail - chat history is non-critical
      }
    };
    loadHistory();
  }, [streamId]);

  // Socket connection and event listeners
  useEffect(() => {
    const socket = socketRef.current;

    socket.connect();
    socket.emit("join-stream", { streamId });

    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);

    const handleChatMessage = (msg: ChatMessage) => {
      setMessages((prev) => [...prev, msg]);
      if (msg.isPinned) setPinnedMessage(msg);
    };

    const handleMessageDeleted = (data: { messageId: string }) => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === data.messageId ? { ...m, status: "DELETED" as const } : m
        )
      );
      if (pinnedMessage?.id === data.messageId) setPinnedMessage(null);
    };

    const handleUserMuted = (data: { userId: string; username: string }) => {
      const systemMsg: ChatMessage = {
        id: `system-mute-${Date.now()}`,
        streamId,
        userId: "system",
        message: `${data.username} has been muted`,
        status: "VISIBLE",
        isHighlighted: false,
        isPinned: false,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, systemMsg]);
    };

    const handleUserBanned = (data: { userId: string; username: string }) => {
      const systemMsg: ChatMessage = {
        id: `system-ban-${Date.now()}`,
        streamId,
        userId: "system",
        message: `${data.username} has been banned`,
        status: "VISIBLE",
        isHighlighted: false,
        isPinned: false,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, systemMsg]);
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("chat-message", handleChatMessage);
    socket.on("message-deleted", handleMessageDeleted);
    socket.on("user-muted", handleUserMuted);
    socket.on("user-banned", handleUserBanned);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("chat-message", handleChatMessage);
      socket.off("message-deleted", handleMessageDeleted);
      socket.off("user-muted", handleUserMuted);
      socket.off("user-banned", handleUserBanned);
      socket.emit("leave-stream", { streamId });
      socket.disconnect();
    };
  }, [streamId]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const isNearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight < 100;
    if (isNearBottom) scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSend = () => {
    const trimmed = inputValue.trim();
    if (!trimmed || !isConnected) return;
    socketRef.current.emit("send-message", {
      streamId,
      message: trimmed,
    });
    setInputValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div
      className={cn(
        "flex flex-col bg-gray-900 border border-gray-800",
        "w-full md:w-[300px] h-full"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
        <h3 className="text-sm font-semibold text-white">Stream Chat</h3>
        <div
          className={cn(
            "h-2 w-2 rounded-full",
            isConnected ? "bg-green-500" : "bg-red-500"
          )}
        />
      </div>

      {/* Pinned message banner */}
      {pinnedMessage && pinnedMessage.status !== "DELETED" && (
        <div className="flex items-center gap-2 px-3 py-2 bg-amber-500/10 border-b border-amber-500/20">
          <Pin className="h-3.5 w-3.5 text-amber-400 flex-shrink-0" />
          <p className="text-xs text-amber-200 truncate flex-1">
            <span className="font-bold">{pinnedMessage.user?.username}: </span>
            {pinnedMessage.message}
          </p>
          <button
            onClick={() => setPinnedMessage(null)}
            className="text-gray-500 hover:text-gray-300 transition-colors"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Messages */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent"
      >
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-gray-600">No messages yet</p>
          </div>
        ) : (
          <div className="py-2">
            {messages.map((msg) => (
              <ChatMessageItem key={msg.id} message={msg} />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-3 border-t border-gray-800">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isConnected ? "Send a message..." : "Connecting..."}
            disabled={!isConnected}
            className={cn(
              "flex-1 bg-gray-800 text-sm text-gray-100 placeholder-gray-500",
              "rounded-lg px-3 py-2 outline-none",
              "border border-gray-700 focus:border-indigo-500 transition-colors",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim() || !isConnected}
            className={cn(
              "flex items-center justify-center w-9 h-9 rounded-lg transition-colors",
              "bg-indigo-600 hover:bg-indigo-500 text-white",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
