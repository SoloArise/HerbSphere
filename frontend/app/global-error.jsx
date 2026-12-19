"use client";

import React, { useEffect } from "react";
import { AlertOctagon, RotateCcw, Home } from "lucide-react";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error("Global error caught:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="bg-[#f8fbf7] font-sans antialiased">
        <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
          <div className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-8 shadow-lg">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600 mb-6 animate-pulse">
              <AlertOctagon size={28} />
            </div>

            <h1 className="text-xl font-bold text-slate-900 mb-2">
              Critical Application Error
            </h1>

            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              A critical application error occurred at the root level.
            </p>

            {error?.message && (
              <div className="mb-6 rounded-md bg-slate-50 p-3 text-[11px] text-left text-red-600 border border-slate-200 max-h-32 overflow-y-auto whitespace-pre-wrap font-mono">
                {error.message}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={() => reset()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 text-white border border-emerald-600 px-5 py-2.5 text-xs font-bold transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 cursor-pointer"
              >
                <RotateCcw size={14} />
                Try Again
              </button>
              <button
                type="button"
                onClick={() => (window.location.href = "/")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-white text-slate-700 border border-slate-300 px-5 py-2.5 text-xs font-bold transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 cursor-pointer"
              >
                <Home size={14} />
                Return Home
              </button>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
