"use client";

import { useState, useEffect } from "react";
import { Sparkles, ArrowRight, ArrowLeft, X, CheckCircle2, Sprout, ShoppingBag, Layers, ShieldCheck } from "lucide-react";

const TOUR_STEPS = [
  {
    step: 1,
    title: "Welcome to HerbSphere",
    subtitle: "Next-Gen Botanical OS & Business Command Center",
    description: "Empower your herbal, aromatics, and botanical enterprise with real-time stock management, custom-grade AI marketing descriptions, client directories, and sales analytics.",
    icon: Sprout,
    badge: "Getting Started",
    color: "from-herb-500 to-emerald-600",
    highlight: "Control Center",
  },
  {
    step: 2,
    title: "Products Directory",
    subtitle: "Centralized Botanical Raw Materials & Catalog",
    description: "Add, manage, and search your raw herbs, essential oils, and packaging items. Click 'AI Copy' on any product card to instantly generate custom marketing copy.",
    icon: ShoppingBag,
    badge: "Catalog Management",
    color: "from-emerald-600 to-teal-600",
    highlight: "Products & 1-Click AI Copy",
  },
  {
    step: 3,
    title: "AI Content Copywriter",
    subtitle: "Gemini AI-Powered Marketing Engine",
    description: "Generate compliant product descriptions, Instagram captions, marketing copy, SEO keywords, and selling points. Export formatted PDF datasheets or 1-Click Save straight into your catalog.",
    icon: Sparkles,
    badge: "AI Generation",
    color: "from-amber-500 to-emerald-600",
    highlight: "AI Copywriter & PDF Export",
  },
  {
    step: 4,
    title: "Stock Inventory & AI Intelligence",
    subtitle: "Real-Time Stock Thresholds & Recommendations",
    description: "Monitor inventory levels, receive automatic low-stock alerts, and leverage AI Inventory Intelligence to run restock campaigns before supplies run out.",
    icon: Layers,
    badge: "Logistics & Analytics",
    color: "from-teal-600 to-herb-700",
    highlight: "Stock Alerts & Restock Insights",
  },
  {
    step: 5,
    title: "Sprout AI Assistant",
    subtitle: "Always Here on the Bottom-Right of Your Screen",
    description: "Need help anytime? Your floating Sprout AI Assistant is anchored at the bottom-right of every section. Ask questions, explore features, or replay this tour whenever you like!",
    icon: ShieldCheck,
    badge: "24/7 AI Assistance",
    color: "from-herb-600 to-emerald-800",
    highlight: "Floating Help Bot",
  },
];

export default function OnboardingTour() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    // Check if user has already completed tour
    const tourCompleted = localStorage.getItem("herbsphere_tour_completed");
    if (!tourCompleted) {
      // Auto open tour for first-time visitors after a short delay
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  // Listen for global custom event to trigger tour manually
  useEffect(() => {
    const handleOpenTour = () => {
      setCurrentStepIndex(0);
      setIsOpen(true);
    };
    window.addEventListener("open-herbsphere-tour", handleOpenTour);
    return () => window.removeEventListener("open-herbsphere-tour", handleOpenTour);
  }, []);

  const handleNext = () => {
    if (currentStepIndex < TOUR_STEPS.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      handleFinish();
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleFinish = () => {
    localStorage.setItem("herbsphere_tour_completed", "true");
    setIsOpen(false);
  };

  const handleSkip = () => {
    localStorage.setItem("herbsphere_tour_completed", "true");
    setIsOpen(false);
  };

  if (!isOpen) return null;

  const currentStep = TOUR_STEPS[currentStepIndex];
  const StepIcon = currentStep.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 selection:bg-herb-500 selection:text-white font-mono">
      {/* Dimmed Animated Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-md transition-opacity duration-300 animate-fadeIn"
        onClick={handleSkip}
      />

      {/* Tour Card Box */}
      <div className="relative w-full max-w-lg transform overflow-hidden rounded-3xl border border-herb-200/80 bg-white dark:bg-[#16221c] dark:border-[#253a2f] p-6 sm:p-8 shadow-2xl transition-all animate-scaleUp">
        {/* Top Header Bar */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#253a2f] pb-4 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-herb-700 dark:text-herb-300 uppercase tracking-widest bg-herb-50 dark:bg-[#1a3326] border border-herb-200 dark:border-[#274d39] px-2.5 py-0.5 rounded-full">
              {currentStep.badge}
            </span>
            <span className="text-[10px] text-slate-400 font-bold">
              Step {currentStepIndex + 1} of {TOUR_STEPS.length}
            </span>
          </div>

          <button
            onClick={handleSkip}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition cursor-pointer p-1 rounded-full hover:bg-slate-100 dark:hover:bg-[#1e3126]"
            title="Skip Tour"
          >
            <X size={18} />
          </button>
        </div>

        {/* Step Content */}
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className={`h-14 w-14 shrink-0 rounded-2xl bg-gradient-to-br ${currentStep.color} text-white flex items-center justify-center shadow-lg transform transition-transform duration-300 hover:scale-105`}>
              <StepIcon size={28} />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight leading-tight">
                {currentStep.title}
              </h2>
              <p className="text-xs font-bold text-herb-600 dark:text-herb-400 mt-0.5">
                {currentStep.subtitle}
              </p>
            </div>
          </div>

          <div className="bg-slate-50/80 dark:bg-[#111c17] border border-slate-100 dark:border-[#253a2f] rounded-2xl p-4">
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
              {currentStep.description}
            </p>
          </div>

          {/* Highlight Key Feature Pill */}
          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-700 dark:text-slate-300 bg-herb-50/50 dark:bg-[#1a3326]/50 border border-herb-100 dark:border-[#253a2f] px-3 py-1.5 rounded-xl">
            <Sparkles size={12} className="text-amber-500 animate-spin" />
            <span>Key Feature: <span className="text-herb-700 dark:text-herb-300 font-extrabold">{currentStep.highlight}</span></span>
          </div>
        </div>

        {/* Step Indicator Dots & Navigation Bar */}
        <div className="mt-8 pt-4 border-t border-slate-100 dark:border-[#253a2f] flex items-center justify-between">
          {/* Progress Dots */}
          <div className="flex items-center gap-1.5">
            {TOUR_STEPS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentStepIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === currentStepIndex
                    ? "w-6 bg-herb-600 dark:bg-herb-500"
                    : "w-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300"
                }`}
                title={`Go to step ${idx + 1}`}
              />
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {currentStepIndex > 0 && (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111c17] px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 transition hover:bg-slate-50 dark:hover:bg-[#1e3126] cursor-pointer"
              >
                <ArrowLeft size={13} /> Back
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-full bg-herb-600 hover:bg-herb-700 text-white px-5 py-2 text-xs font-bold transition focus:outline-none focus:ring-2 focus:ring-herb-500 shadow-md cursor-pointer"
            >
              {currentStepIndex === TOUR_STEPS.length - 1 ? (
                <>
                  <CheckCircle2 size={14} /> Finish Tour
                </>
              ) : (
                <>
                  Next <ArrowRight size={13} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
