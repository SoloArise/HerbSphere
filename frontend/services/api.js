import axios from "axios";
import { toast } from "@/components/ui/Toast";

const getApiBaseUrl = () => {
  let url = import.meta.env.VITE_API_URL;
  
  if (!url && typeof window !== "undefined") {
    const hostname = window.location.hostname;
    // Fallback to production URL if client is hosted on Vercel or similar non-localhost origin
    if (hostname !== "localhost" && hostname !== "127.0.0.1" && !hostname.startsWith("192.168.")) {
      url = "https://your-backend.onrender.com/api";
    }
  }

  // Fallback to local API port 5000 if not resolved
  if (!url) {
    url = "http://localhost:5000/api";
  }

  // If base url ends with /api, strip it because request paths explicitly prepend /api (e.g. api.get("/api/products"))
  if (url.endsWith("/api")) {
    url = url.substring(0, url.length - 4);
  }
  return url;
};

const api = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor: Attach Token
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Handle API and Network Errors globally
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    
    // Check if the request should be retried
    // Only retry idempotent GET requests that have not reached their max retry count
    const isGetRequest = config && config.method && config.method.toLowerCase() === "get";
    const isRetryableError =
      !error.response || // Network error
      error.code === "ECONNABORTED" || // Timeout
      [502, 503, 504].includes(error.response?.status); // Server error

    if (config && isGetRequest && isRetryableError) {
      config.__retryCount = config.__retryCount || 0;
      if (config.__retryCount < 2) {
        config.__retryCount += 1;
        // Wait 1000ms before retrying
        await new Promise((resolve) => setTimeout(resolve, 1000));
        return api(config);
      }
    }

    const skipGlobalToast = config && config.skipGlobalToast;

    if (!skipGlobalToast) {
      if (error.response) {
        const status = error.response.status;
        const message = error.response.data?.message || "";

        if (status === 401) {
          if (typeof window !== "undefined") {
            localStorage.removeItem("token");
            toast.error("Session expired. Please log in again.");
            // Trigger a redirect if we aren't already on the login page
            if (window.location.pathname !== "/login" && window.location.pathname !== "/register") {
              window.location.href = "/login";
            }
          }
        } else if (status === 403) {
          toast.error("Access Forbidden: You do not have permission to access this resource.");
        } else if (status === 404) {
          toast.error("Requested resource not found.");
        } else if (status >= 500) {
          toast.error("Server Error: Something went wrong on our end. Please try again later.");
        } else {
          // Fallback for other 4xx errors
          toast.error(message || "Request failed.");
        }
      } else if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
        toast.error("Request timed out. Please try again.");
      } else if (typeof window !== "undefined" && !window.navigator.onLine) {
        toast.error("Network Offline. Please check your internet connection.");
      } else {
        toast.error("Network error. Unable to contact server.");
      }
    }

    return Promise.reject(error);
  }
);

export default api;

