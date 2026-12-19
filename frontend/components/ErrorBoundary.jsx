"use client";

import React from "react";
import { AlertOctagon } from "lucide-react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an uncaught error:", error, errorInfo);
  }

  handleRefresh = () => {
    window.location.reload();
  };

  handleHome = () => {
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8fbf7] px-4 font-mono text-center">
          <div className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-8 shadow-soft">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600 mb-6 animate-bounce">
              <AlertOctagon size={28} />
            </div>
            
            <h1 className="text-xl font-bold text-slate-900 mb-2">
              Application Error
            </h1>
            
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Something went wrong while rendering this page. The system caught this error and prevented a complete crash.
            </p>

            {this.state.error && (
              <div className="mb-6 rounded-md bg-slate-50 p-3 text-[10px] text-left text-red-600 border border-slate-100 max-h-32 overflow-y-auto whitespace-pre-wrap font-mono">
                {this.state.error.toString()}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={this.handleRefresh}
                className="w-full sm:w-auto rounded-full bg-herb-600 text-white border border-herb-600 px-5 py-2 text-xs font-bold transition hover:bg-herb-700 focus:outline-none focus:ring-2 focus:ring-herb-500 focus:ring-offset-2 cursor-pointer"
              >
                Refresh Page
              </button>
              <button
                type="button"
                onClick={this.handleHome}
                className="w-full sm:w-auto rounded-full bg-white text-slate-700 border border-slate-300 px-5 py-2 text-xs font-bold transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 cursor-pointer"
              >
                Return Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
