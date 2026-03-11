"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Compass,
  Radio,
  Upload,
  ChevronLeft,
  ChevronRight,
  Tv,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";
import { channelApi } from "@/lib/api";
import { Avatar } from "@/components/ui/avatar";
import type { Channel } from "@/types";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/browse", label: "Browse", icon: Compass },
  { href: "/live", label: "Live", icon: Radio },
  { href: "/upload", label: "Upload", icon: Upload },
];

function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);
  const [channels, setChannels] = useState<Channel[]>([]);

  useEffect(() => {
    if (user) {
      channelApi
        .getMine()
        .then((res) => {
          setChannels(res.data.data ?? res.data ?? []);
        })
        .catch(() => {
          // silently fail
        });
    }
  }, [user]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <aside
      className={cn(
        "sticky top-16 hidden h-[calc(100vh-4rem)] flex-col border-r border-gray-800 bg-gray-950 transition-all duration-300 md:flex",
        collapsed ? "w-16" : "w-56"
      )}
    >
      {/* Navigation links */}
      <div className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-indigo-600/15 text-indigo-400"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "h-5 w-5 shrink-0",
                  active && "text-indigo-400"
                )}
              />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}

        {/* Your Channels */}
        {user && channels.length > 0 && (
          <div className="mt-4">
            {!collapsed && (
              <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                Your Channels
              </h3>
            )}
            {collapsed && (
              <div className="my-2 border-t border-gray-800" />
            )}
            <div className="flex flex-col gap-0.5">
              {channels.map((channel) => (
                <Link
                  key={channel.id}
                  href={`/channels/${channel.id}`}
                  title={collapsed ? channel.name : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-400 transition-colors hover:bg-white/5 hover:text-white",
                    pathname === `/channels/${channel.id}` &&
                      "bg-indigo-600/15 text-indigo-400"
                  )}
                >
                  <Avatar
                    alt={channel.name}
                    size="sm"
                    className="h-6 w-6 text-[10px]"
                  />
                  {!collapsed && (
                    <span className="truncate">{channel.name}</span>
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}

        {user && channels.length === 0 && !collapsed && (
          <div className="mt-4">
            <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
              Your Channels
            </h3>
            <Link
              href="/channels"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-500 transition-colors hover:bg-white/5 hover:text-gray-300"
            >
              <Tv className="h-4 w-4" />
              Create a channel
            </Link>
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      <div className="border-t border-gray-800 p-3">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex w-full items-center justify-center rounded-lg p-2 text-gray-500 transition-colors hover:bg-white/5 hover:text-gray-300"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>
    </aside>
  );
}

export { Sidebar };
