"use client";

import Link from "next/link";
import { Menu, UserRound, X, LogOut, Sun, Moon, Compass } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useRouter } from "next/navigation";

function ThemeToggle({ theme, onToggle, mounted }) {
  if (!mounted) {
    return (
      <div className="inline-flex h-8 w-16 shrink-0 rounded-full border border-slate-200 bg-slate-100 opacity-50 dark:border-slate-800 dark:bg-slate-800" />
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={onToggle}
      className={`group relative inline-flex h-8 w-16 shrink-0 cursor-pointer items-center rounded-full p-1 border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-herb-500 focus:ring-offset-2 ${
        isDark
          ? "bg-slate-900 border-herb-800/60 shadow-inner"
          : "bg-slate-100 border-slate-200 shadow-inner hover:bg-slate-200/80"
      }`}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      aria-pressed={isDark}
    >
      <span className="flex w-full justify-between px-1 text-[11px]">
        <Sun
          size={13}
          className={`transition-opacity duration-300 ${
            isDark ? "text-slate-600 opacity-50" : "text-amber-500 opacity-90"
          }`}
        />
        <Moon
          size={13}
          className={`transition-opacity duration-300 ${
            isDark ? "text-herb-400 opacity-90" : "text-slate-400 opacity-50"
          }`}
        />
      </span>

      <span
        className={`absolute top-1 left-1 flex h-6 w-6 items-center justify-center rounded-full shadow-md transition-all duration-300 ease-in-out ${
          isDark
            ? "translate-x-8 bg-herb-600 text-white shadow-herb-900/40"
            : "translate-x-0 bg-amber-400 text-amber-950 shadow-amber-400/30"
        }`}
      >
        {isDark ? (
          <Moon size={13} className="stroke-[2.5]" />
        ) : (
          <Sun size={13} className="stroke-[2.5]" />
        )}
      </span>
    </button>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, mounted } = useTheme();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
  ];

  if (user) {
    navLinks.push(
      { href: "/dashboard", label: "Dashboard" },
      { href: "/products", label: "Products" },
      { href: "/dashboard/ai-content", label: "AI Content" },
      { href: "/inventory", label: "Inventory" },
      { href: "/orders", label: "Orders" },
      { href: "/customers", label: "Customers" }
    );
  } else {
    navLinks.push({ href: "/login", label: "Login" });
  }

  return (
    <header className="sticky top-0 z-50 border-b border-herb-100 bg-white/95 shadow-sm backdrop-blur font-mono">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-herb-900">
          <span className="brand-logo-frame flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-herb-100 bg-white">
            <img
              src="/logo.png"
              alt="HerbSphere logo"
              className="brand-logo h-full w-full scale-[1.85] object-cover"
            />
          </span>
          <span>HerbSphere</span>
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs font-semibold text-slate-700 transition hover:text-herb-600"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:block mr-1">
            <ThemeToggle theme={theme} onToggle={toggleTheme} mounted={mounted} />
          </div>
          <div className="md:hidden mr-1">
            <ThemeToggle theme={theme} onToggle={toggleTheme} mounted={mounted} />
          </div>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("open-herbsphere-tour"))}
            title="Take Website Tour"
            className="hidden items-center gap-1 rounded-full border border-herb-200 bg-herb-50/50 dark:bg-[#1a3326] dark:border-[#274d39] px-3 py-1.5 text-xs font-bold text-herb-700 dark:text-herb-300 transition hover:bg-herb-100 dark:hover:bg-[#204230] sm:flex cursor-pointer shadow-xs"
          >
            <Compass size={13} className="text-herb-600 dark:text-herb-400" />
            <span>Tour</span>
          </button>
          {user ? (
            <div className="flex items-center gap-3">
              <span className="hidden text-xs text-slate-600 font-semibold sm:inline">
                {user.name}
              </span>
              <button
                type="button"
                title={user.name}
                className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-herb-100 bg-herb-50 text-herb-700"
              >
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
                ) : (
                  <UserRound size={16} />
                )}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                title="Log Out"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-herb-100 text-herb-700 transition hover:bg-red-50 hover:text-red-600 hover:border-red-200"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden items-center justify-center rounded-full border border-herb-100 px-4 py-1.5 text-xs font-bold text-herb-700 transition hover:bg-herb-50 sm:flex"
            >
              [ Sign In ]
            </Link>
          )}

          <button
            type="button"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            onClick={() => setIsOpen((value) => !value)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-herb-100 text-herb-700 transition hover:border-herb-300 hover:bg-herb-50 md:hidden"
          >
            {isOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {isOpen && (
        <div className="border-t border-herb-100 bg-white px-4 py-4 shadow-sm md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="rounded-md px-3 py-2.5 text-xs font-medium text-slate-700 transition hover:bg-herb-50 hover:text-herb-700"
              >
                {link.label}
              </Link>
            ))}
            {user && (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  handleLogout();
                }}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-left text-xs font-medium text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={14} />
                <span>Log Out</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
