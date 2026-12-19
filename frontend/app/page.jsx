"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { 
  Sprout, Sparkles, TrendingUp, Users, ShoppingBag, Database, 
  ArrowRight, ShieldCheck, CheckCircle2, ChevronRight, Play, ArrowUpRight
} from "lucide-react";

export default function Home() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState("inventory");

  // Mock data for the interactive showcase tabs
  const mockProducts = [
    { name: "Organic Chamomile (Whole)", category: "Herbal Blend", price: "Rs. 450", stock: 120, status: "In Stock", code: "HS-CHM-01" },
    { name: "Lavender Absolute Oil", category: "Essential Oil", price: "Rs. 1,200", stock: 12, status: "Low Stock", code: "HS-LAV-08" },
    { name: "Peppermint Crushed Leaf", category: "Botanical Leaf", price: "Rs. 320", stock: 0, status: "Out of Stock", code: "HS-PEP-14" },
  ];

  const mockAiOutput = {
    title: "Lavender Absolute Oil Copy",
    prompt: "Generate an eco-luxury marketing description for French Lavender Absolute.",
    response: "Indulge in the pure sensory elevation of our premium Lavender Absolute. Steam-distilled at peak bloom, this botanical treasure delivers a deep, herbaceous floral aroma ideal for premium wellness blends, soothing skincare formulations, and natural perfume alchemy."
  };

  return (
    <main className="min-h-screen bg-[#f8fbf7] flex flex-col font-mono selection:bg-herb-500 selection:text-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16 lg:pt-28 lg:pb-24 border-b border-herb-100 bg-gradient-to-b from-[#f2fbf4] via-[#f8fbf7] to-white">
        {/* Ambient background glows */}
        <div className="absolute top-1/4 left-1/10 w-72 h-72 bg-herb-100 rounded-full blur-3xl opacity-60 -z-10 animate-pulse" />
        <div className="absolute bottom-1/4 right-1/10 w-96 h-96 bg-emerald-50 rounded-full blur-3xl opacity-50 -z-10" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Heading and CTA */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-herb-200 bg-herb-50/80 px-3.5 py-1 text-[10px] font-bold text-herb-700 tracking-wide uppercase">
                <Sparkles size={11} className="text-herb-500 animate-spin" />
                Next-Gen Botanical OS
              </div>
              
              <h1 className="text-4xl sm:text-5xl font-extrabold text-herb-900 leading-[1.1] tracking-tight">
                Cultivate Clarity in Your <span className="bg-gradient-to-r from-herb-600 to-emerald-700 bg-clip-text text-transparent">Herbal Business</span>
              </h1>
              
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl font-sans">
                Digitally empower your herbal and aromatics enterprise. HerbSphere aggregates real-time inventory levels, generates custom-grade AI marketing descriptions, tracks clients, and visualizes sales performance — all in a single, intuitive command center.
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                {loading ? (
                  <div className="h-10 w-36 bg-slate-200 rounded-full animate-pulse" />
                ) : user ? (
                  <Link
                    href="/dashboard"
                    className="group inline-flex items-center gap-2 rounded-full bg-herb-600 px-6 py-3 text-xs font-bold text-white shadow-soft transition hover:bg-herb-700 hover:scale-[1.02]"
                  >
                    Enter Control Panel
                    <ArrowRight size={14} className="transition group-hover:translate-x-1" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/register"
                      className="group inline-flex items-center gap-2 rounded-full bg-herb-600 px-6 py-3 text-xs font-bold text-white shadow-soft transition hover:bg-herb-700 hover:scale-[1.02]"
                    >
                      Initialize Account
                      <ArrowRight size={14} className="transition group-hover:translate-x-1" />
                    </Link>
                    <Link
                      href="/login"
                      className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50 hover:border-slate-400"
                    >
                      Sign In
                    </Link>
                  </>
                )}
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1 text-xs font-bold text-herb-600 hover:text-herb-700 py-3 px-2"
                >
                  Learn More <ChevronRight size={13} />
                </Link>
              </div>

              {/* Trust Badge Grid */}
              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-100 max-w-md">
                <div>
                  <h4 className="text-lg font-bold text-herb-900">100%</h4>
                  <p className="text-[10px] text-slate-500 font-sans">Botanical Scoped</p>
                </div>
                <div>
                  <h4 className="text-lg font-bold text-herb-900">Real-Time</h4>
                  <p className="text-[10px] text-slate-500 font-sans">Inventory Tracking</p>
                </div>
                <div>
                  <h4 className="text-lg font-bold text-herb-900">Gemini AI</h4>
                  <p className="text-[10px] text-slate-500 font-sans">Powered Copywriter</p>
                </div>
              </div>
            </div>

            {/* Right Column: Premium Mockup Graphic */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-[420px] rounded-2xl border border-slate-200 bg-white p-5 shadow-soft transition-all duration-500 hover:rotate-1 hover:scale-[1.01]">
                <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-4">
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
                  </div>
                  <span className="text-[9px] text-slate-400 font-bold tracking-widest uppercase">Live Metrics Feed</span>
                </div>

                <div className="space-y-4">
                  <div className="rounded-xl bg-herb-50/50 border border-herb-100 p-4">
                    <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Gross Revenue Tracker</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-black text-herb-900">Rs. 84,250</span>
                      <span className="text-[9px] font-bold text-emerald-600 flex items-center gap-0.5">
                        <TrendingUp size={10} /> +12.4%
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-slate-100 bg-slate-50/40 p-3">
                      <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider block">Gross Orders</span>
                      <span className="text-sm font-extrabold text-slate-800">42 Invoices</span>
                    </div>
                    <div className="rounded-xl border border-slate-100 bg-slate-50/40 p-3">
                      <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider block">Low Stock Alert</span>
                      <span className="text-sm font-extrabold text-amber-600">3 Items Left</span>
                    </div>
                  </div>

                  {/* SVG Chart Mini Preview */}
                  <div className="rounded-xl border border-slate-100 bg-white p-3">
                    <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider block mb-3">Seasonal Demand Curve</span>
                    <div className="flex items-end justify-between h-14 px-1 gap-2 pt-2">
                      <div className="w-full bg-herb-100 rounded-t h-[40%]" />
                      <div className="w-full bg-herb-100 rounded-t h-[65%]" />
                      <div className="w-full bg-herb-500 rounded-t h-[90%]" />
                      <div className="w-full bg-herb-100 rounded-t h-[55%]" />
                      <div className="w-full bg-herb-100 rounded-t h-[75%]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Feature Showcase (Interactive Tabs) */}
      <section className="py-16 border-b border-herb-100 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-[9px] text-herb-600 font-bold tracking-widest uppercase border border-herb-200 bg-herb-50 px-2.5 py-0.5 rounded-full">Interactive Demo</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-herb-900 mt-3">Explore the Control Interface</h2>
            <p className="text-xs text-slate-500 mt-2 font-sans">Get a preview of how HerbSphere structures catalog entities and invokes generative intelligence.</p>
          </div>

          {/* Tabs header */}
          <div className="flex justify-center border-b border-slate-200 mb-8 max-w-md mx-auto">
            <button
              onClick={() => setActiveTab("inventory")}
              className={`flex-1 pb-3 text-xs font-bold text-center border-b-2 transition ${
                activeTab === "inventory" ? "border-herb-600 text-herb-800" : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              Smart Catalog
            </button>
            <button
              onClick={() => setActiveTab("ai")}
              className={`flex-1 pb-3 text-xs font-bold text-center border-b-2 transition ${
                activeTab === "ai" ? "border-herb-600 text-herb-800" : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              AI Copywriter
            </button>
            <button
              onClick={() => setActiveTab("analytics")}
              className={`flex-1 pb-3 text-xs font-bold text-center border-b-2 transition ${
                activeTab === "analytics" ? "border-herb-600 text-herb-800" : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              CRM & Allocations
            </button>
          </div>

          {/* Tabs Body */}
          <div className="max-w-4xl mx-auto border border-slate-200 rounded-2xl bg-[#fafdf8] p-5 sm:p-8 shadow-sm">
            {activeTab === "inventory" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Product Inventory</span>
                  <span className="text-[10px] font-bold text-herb-700">Displaying 3 of 42 Items</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {mockProducts.map((p, idx) => (
                    <div key={idx} className="border border-slate-200 rounded-xl bg-white p-4 flex flex-col justify-between shadow-xs">
                      <div>
                        <span className="text-[8px] font-mono text-slate-400 block mb-1">{p.code}</span>
                        <h4 className="text-xs font-bold text-slate-800 leading-tight mb-0.5">{p.name}</h4>
                        <span className="text-[9px] text-slate-400 block">{p.category}</span>
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-xs font-extrabold text-slate-700">{p.price}</span>
                        <span className={`text-[8px] font-bold uppercase border rounded-full px-2 py-0.5 ${
                          p.status === "In Stock" ? "border-emerald-200 bg-emerald-50 text-emerald-700" :
                          p.status === "Low Stock" ? "border-amber-255 bg-amber-50 text-amber-700" :
                          "border-red-200 bg-red-50/60 text-red-600"
                        }`}>
                          {p.status} ({p.stock} Qty)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "ai" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">AI Content Hub</span>
                  <span className="text-[8px] font-bold text-amber-600 flex items-center gap-1 animate-pulse">
                    <Sparkles size={10} /> Gemini Integration Active
                  </span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                  <div>
                    <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider block">Prompt Input</span>
                    <p className="text-xs text-slate-800 font-sans italic bg-slate-50 p-2.5 rounded-lg border border-slate-150 mt-1">
                      "{mockAiOutput.prompt}"
                    </p>
                  </div>
                  <div>
                    <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider block">Generated Response</span>
                    <div className="text-xs text-slate-700 leading-relaxed font-sans bg-herb-50/30 p-3 rounded-lg border border-herb-100/50 mt-1 relative">
                      <p>{mockAiOutput.response}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "analytics" && (
              <div className="space-y-5">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Fulfillment & Operations</span>
                  <span className="text-[10px] font-bold text-slate-400">July Metrics</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Category Breakdown */}
                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3.5">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Allocations</span>
                    <div className="space-y-2.5">
                      <div>
                        <div className="flex justify-between text-[10px] font-bold text-slate-700 mb-0.5">
                          <span>Essential Oils</span>
                          <span>45%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-herb-500 h-full rounded-full" style={{ width: "45%" }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-[10px] font-bold text-slate-700 mb-0.5">
                          <span>Botanical Powders</span>
                          <span>35%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-herb-500 h-full rounded-full" style={{ width: "35%" }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-[10px] font-bold text-slate-700 mb-0.5">
                          <span>Teas & Infusions</span>
                          <span>20%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-herb-500 h-full rounded-full" style={{ width: "20%" }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Order Status Allocation */}
                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Fulfillment Distribution</span>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-700 pb-1.5 border-b border-slate-50">
                        <span className="flex items-center gap-1.5"><CheckCircle2 size={12} className="text-emerald-500" /> Fulfilled</span>
                        <span className="font-extrabold">24 orders</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-700 pb-1.5 border-b border-slate-50">
                        <span className="flex items-center gap-1.5"><TrendingUp size={12} className="text-amber-500" /> Processing</span>
                        <span className="font-extrabold">12 orders</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-700">
                        <span className="flex items-center gap-1.5"><Database size={12} className="text-slate-400" /> Pending</span>
                        <span className="font-extrabold">6 orders</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Benefits and Features Grid */}
      <section className="py-16 bg-[#f8fbf7] border-b border-herb-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[9px] text-herb-600 font-bold tracking-widest uppercase border border-herb-200 bg-herb-50 px-2.5 py-0.5 rounded-full">Suite Modules</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-herb-900 mt-3">Comprehensive Botanical Suite</h2>
            <p className="text-xs text-slate-500 mt-2 font-sans">Purpose-built workflows to automate physical stock management and marketing pipelines.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card 1: Inventory */}
            <div className="border border-slate-200 rounded-2xl bg-white p-6 shadow-xs hover:shadow-soft transition-all duration-300 hover:-translate-y-1">
              <div className="h-10 w-10 rounded-xl bg-herb-50 border border-herb-100 flex items-center justify-center text-herb-600 mb-4">
                <ShoppingBag size={20} />
              </div>
              <h3 className="text-sm font-bold text-slate-800 mb-2">Smart Inventory</h3>
              <p className="text-xs text-slate-500 leading-relaxed font-sans">
                Real-time stock alerts, dynamic levels categorizations, and safety margin thresholds to safeguard distribution.
              </p>
            </div>

            {/* Card 2: AI */}
            <div className="border border-slate-200 rounded-2xl bg-white p-6 shadow-xs hover:shadow-soft transition-all duration-300 hover:-translate-y-1">
              <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mb-4">
                <Sparkles size={20} />
              </div>
              <h3 className="text-sm font-bold text-slate-800 mb-2">AI Marketing</h3>
              <p className="text-xs text-slate-500 leading-relaxed font-sans">
                Instantly compose luxury or informational descriptions for herbs, blends, and products utilizing integrated Gemini AI.
              </p>
            </div>

            {/* Card 3: CRM */}
            <div className="border border-slate-200 rounded-2xl bg-white p-6 shadow-xs hover:shadow-soft transition-all duration-300 hover:-translate-y-1">
              <div className="h-10 w-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 mb-4">
                <Users size={20} />
              </div>
              <h3 className="text-sm font-bold text-slate-800 mb-2">CRM Directory</h3>
              <p className="text-xs text-slate-500 leading-relaxed font-sans">
                Keep catalog invoices mapped directly to client profiles to analyze historical order values and frequency.
              </p>
            </div>

            {/* Card 4: Operations */}
            <div className="border border-slate-200 rounded-2xl bg-white p-6 shadow-xs hover:shadow-soft transition-all duration-300 hover:-translate-y-1">
              <div className="h-10 w-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600 mb-4">
                <TrendingUp size={20} />
              </div>
              <h3 className="text-sm font-bold text-slate-800 mb-2">Demand Curve</h3>
              <p className="text-xs text-slate-500 leading-relaxed font-sans">
                Monitor sales graphs, order values, and fulfillment status in a unified dashboard to drive production schedules.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="py-16 bg-white relative overflow-hidden">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-herb-600 to-emerald-800 p-8 sm:p-12 text-center text-white relative overflow-hidden shadow-soft">
            {/* Ambient pattern */}
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

            <h2 className="text-3xl font-extrabold tracking-tight">Streamline Your Botanical Enterprise Today</h2>
            <p className="mx-auto mt-4 max-w-xl text-xs text-herb-100 leading-relaxed font-sans">
              Enter the command console to organize inventory, generate copywriting, and track clients with modern, real-time analytics dashboards.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              {loading ? (
                <div className="h-10 w-36 bg-herb-700/50 rounded-full animate-pulse" />
              ) : user ? (
                <Link
                  href="/dashboard"
                  className="rounded-full bg-white px-6 py-3 text-xs font-bold text-herb-800 transition hover:bg-herb-50 hover:scale-[1.02]"
                >
                  Enter Console
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="rounded-full bg-white px-6 py-3 text-xs font-bold text-herb-800 transition hover:bg-herb-50 hover:scale-[1.02]"
                  >
                    Get Started Free
                  </Link>
                  <Link
                    href="/login"
                    className="rounded-full border border-herb-300 bg-transparent px-6 py-3 text-xs font-bold text-white transition hover:bg-white/10"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
