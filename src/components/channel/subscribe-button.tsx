"use client";

import React, { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { subscriptionApi } from "@/lib/api";

interface SubscribeButtonProps {
  channelId: string;
  isSubscribed: boolean;
  isPaid: boolean;
  price?: number;
  currency?: string;
  onToggle: () => void;
}

export function SubscribeButton({
  channelId,
  isSubscribed,
  isPaid,
  price,
  currency,
  onToggle,
}: SubscribeButtonProps) {
  const [loading, setLoading] = useState(false);
  const [hovering, setHovering] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    try {
      if (isSubscribed) {
        await subscriptionApi.unsubscribe(channelId);
      } else {
        await subscriptionApi.subscribe(channelId);
      }
      onToggle();
    } catch {
      // Error handling delegated to parent or toast
    } finally {
      setLoading(false);
    }
  };

  const showUnsubscribe = isSubscribed && hovering;

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      className={cn(
        "inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200",
        "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        isSubscribed
          ? showUnsubscribe
            ? "bg-red-600/10 text-red-400 border border-red-500/30 hover:bg-red-600/20 focus:ring-red-500"
            : "bg-gray-700 text-gray-100 border border-gray-600 hover:bg-gray-600 focus:ring-gray-500"
          : "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-500/25 focus:ring-indigo-500"
      )}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : isSubscribed ? (
        showUnsubscribe ? (
          <>Unsubscribe</>
        ) : (
          <>
            <Check className="h-4 w-4" />
            Subscribed
          </>
        )
      ) : (
        <>
          Subscribe
          {isPaid && price != null && currency && (
            <span className="text-xs opacity-80">
              {currency} {price.toLocaleString()}
            </span>
          )}
        </>
      )}
    </button>
  );
}
