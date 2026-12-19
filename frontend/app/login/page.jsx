"use client";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader } from "@/components/ui";

export default function LoginPage() {
  const { user, login, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (user) {
      router.push("/dashboard");
    }
  }, [user, router]);

  const validate = () => {
    const newErrors = {};
    if (!email) {
      newErrors.email = "Email address is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!password) {
      newErrors.password = "Password is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    const result = await login(email.trim(), password);
    setIsSubmitting(false);

    if (result.success) {
      router.push("/dashboard");
    }
  };

  const handleGoogleLogin = () => {
    let url = import.meta.env.VITE_API_URL;
    if (!url && typeof window !== "undefined") {
      const hostname = window.location.hostname;
      if (hostname !== "localhost" && hostname !== "127.0.0.1" && !hostname.startsWith("192.168.")) {
        url = "https://your-backend.onrender.com/api";
      }
    }
    if (!url) {
      url = "http://localhost:5000/api";
    }
    const baseApi = url.endsWith("/api") ? url : `${url}/api`;
    window.location.href = `${baseApi}/auth/google`;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fbf7]">
        <Loader label="VERIFYING AUTHENTICATION..." />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8fbf7] flex flex-col font-mono">
      <Navbar />
      <section className="mx-auto flex flex-1 flex-col justify-center px-4 py-16 sm:px-6 lg:px-8 w-full max-w-[440px]">
        <div className="border border-[#bbb] bg-white p-6 sm:p-10 shadow-sm">
          <div className="inline-block font-mono text-[9px] text-[#888] tracking-widest uppercase border border-[#ccc] px-2 py-0.5 mb-4">
            AUTHENTICATION CARD
          </div>
          
          <div className="flex justify-center mb-5">
            <div className="w-14 h-14 overflow-hidden border border-[#999] bg-white flex items-center justify-center rounded-full shadow-sm">
              <img
                src="/logo.png"
                alt="HerbSphere logo"
                className="h-full w-full scale-[1.85] object-cover"
              />
            </div>
          </div>

          <h1 className="text-center text-sm font-bold text-[#222] mb-6">
            Log In to HerbSphere
          </h1>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="text-[9px] text-[#666] block mb-1 tracking-wide uppercase font-bold">
                EMAIL ADDRESS
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({ ...errors, email: "" });
                }}
                className={`w-full border px-3 py-2 text-[11px] outline-none focus:border-[#333] ${
                  errors.email ? "border-red-500" : "border-[#999]"
                }`}
                placeholder="Enter your email address"
              />
              {errors.email && (
                <p className="mt-1 text-[9px] text-red-600 font-bold">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="text-[9px] text-[#666] block mb-1 tracking-wide uppercase font-bold">
                PASSWORD
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors({ ...errors, password: "" });
                }}
                className={`w-full border px-3 py-2 text-[11px] outline-none focus:border-[#333] ${
                  errors.password ? "border-red-500" : "border-[#999]"
                }`}
                placeholder="Enter your password"
              />
              {errors.password && (
                <p className="mt-1 text-[9px] text-red-600 font-bold">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 w-full cursor-pointer border border-[#333] bg-[#333] text-white font-mono text-[10px] tracking-wide py-2.5 transition hover:bg-[#444] disabled:opacity-50"
            >
              {isSubmitting ? "[ LOGGING IN... ]" : "[ LOG IN ]"}
            </button>
          </form>

          <div className="w-full border-t border-dashed border-[#ccc] my-6" />

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full cursor-pointer border border-[#999] bg-white text-[#333] font-mono text-[10px] tracking-wide py-2.5 transition hover:bg-slate-50 flex items-center justify-center gap-2"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            [ CONTINUE WITH GOOGLE ]
          </button>

          <p className="font-mono text-[9px] text-center text-[#888] mt-6">
            Don&apos;t have an account?{" "}
            <span
              onClick={() => router.push("/register")}
              className="underline cursor-pointer text-[#555] font-bold"
            >
              Sign Up
            </span>
          </p>
        </div>
      </section>
      <Footer />
    </main>
  );
}
