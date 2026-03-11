"use client";

import React, { useEffect } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Sidebar } from "@/components/layout/sidebar";
import { useAuthStore } from "@/stores/auth.store";

function LayoutShell({ children }: { children: React.ReactNode }) {
  const { fetchUser, initialized } = useAuthStore();

  useEffect(() => {
    if (!initialized) {
      fetchUser();
    }
  }, [initialized, fetchUser]);

  return (
    <div className="flex min-h-screen flex-col bg-gray-950 text-white">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}

export { LayoutShell };
