import "./globals.css";
import { ToastProvider } from "@/components/ui";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import ErrorBoundary from "@/components/ErrorBoundary";
import OnboardingTour from "@/components/OnboardingTour";
import AIChatBotWidget from "@/components/AIChatBotWidget";

// Server-side localStorage mockup/safeguard for SSR
if (typeof window === "undefined" && typeof globalThis !== "undefined") {
  try {
    const mockLocalStorage = {
      getItem: (key) => {
        return null;
      },
      setItem: (key, val) => {},
      removeItem: (key) => {},
      clear: () => {}
    };
    Object.defineProperty(globalThis, "localStorage", {
      get() {
        return mockLocalStorage;
      },
      configurable: true,
      enumerable: true
    });
  } catch (e) {
    console.warn("Failed to patch globalThis.localStorage:", e);
  }
}


export const metadata = {
  title: "HerbSphere | AI-Powered Herbal & Aromatics Business Suite",
  description: "Digitally empower your herbal and aromatics business with real-time stock management, custom-grade AI marketing generation, and customer analytics.",
  metadataBase: new URL("https://your-vercel-domain.vercel.app"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "HerbSphere | Intelligent Herbal Business Management",
    description: "Empowering herbal and aromatics businesses with AI analytics, catalog tracking, client directories, and marketing copy generation.",
    url: "https://your-vercel-domain.vercel.app",
    siteName: "HerbSphere",
    images: [
      {
        url: "/logo.png",
        width: 800,
        height: 800,
        alt: "HerbSphere Logo",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "HerbSphere | AI-Powered Herbal Business Suite",
    description: "Empowering herbal and aromatics businesses with AI analytics and catalog tracking.",
    images: ["/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>
          <ErrorBoundary>
            <AuthProvider>
              {children}
              <ToastProvider />
              <OnboardingTour />
              <AIChatBotWidget />
            </AuthProvider>
          </ErrorBoundary>
        </ThemeProvider>
      </body>
    </html>
  );
}
