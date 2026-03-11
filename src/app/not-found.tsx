"use client";

import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950">
      <div className="text-center">
        {/* Illustration */}
        <div className="mx-auto flex h-32 w-32 items-center justify-center">
          <svg
            className="h-full w-full text-zinc-800"
            viewBox="0 0 120 120"
            fill="none"
          >
            {/* TV outline */}
            <rect
              x="15"
              y="20"
              width="90"
              height="65"
              rx="8"
              stroke="currentColor"
              strokeWidth="3"
            />
            {/* Screen */}
            <rect
              x="22"
              y="27"
              width="76"
              height="48"
              rx="4"
              fill="currentColor"
              fillOpacity="0.3"
            />
            {/* Static lines */}
            <line
              x1="30"
              y1="42"
              x2="90"
              y2="42"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <line
              x1="30"
              y1="52"
              x2="90"
              y2="52"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="6 3"
            />
            <line
              x1="30"
              y1="62"
              x2="90"
              y2="62"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="3 6"
            />
            {/* Stand */}
            <line
              x1="45"
              y1="85"
              x2="40"
              y2="100"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <line
              x1="75"
              y1="85"
              x2="80"
              y2="100"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Base */}
            <line
              x1="35"
              y1="100"
              x2="85"
              y2="100"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <h1 className="mt-6 text-6xl font-extrabold text-zinc-700">404</h1>
        <h2 className="mt-3 text-xl font-semibold text-zinc-300">
          Page not found
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-zinc-500">
          The page you are looking for does not exist or has been moved.
        </p>

        <Link
          href="/"
          className="mt-8 inline-block rounded-lg bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-purple-500"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
