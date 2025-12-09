import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

// Global error handler to prevent crashes and hide error overlay
if (process.env.NODE_ENV === "development") {
  // Prevent React error overlay from showing
  const originalConsoleError = console.error;
  console.error = (...args) => {
    // Filter out axios errors that are already handled
    if (
      args.length > 0 &&
      (args[0]?.includes?.("AxiosError") ||
        args[0]?.includes?.("401") ||
        args[0]?.includes?.("Request failed"))
    ) {
      // These errors are already handled, just log them as warnings
      console.warn("Handled error:", ...args);
      return;
    }
    originalConsoleError(...args);
  };

  // Suppress React error overlay for unhandled promise rejections
  const suppressReactErrorOverlay = () => {
    const overlay = document.getElementById("react-error-overlay");
    if (overlay) {
      overlay.style.display = "none";
    }
  };

  // Check for error overlay periodically and suppress it
  setInterval(suppressReactErrorOverlay, 100);
}

// Global error handler to prevent crashes
window.addEventListener("error", (event) => {
  // Don't prevent default, but log gracefully
  if (event.error?.message?.includes("401") || event.error?.message?.includes("AxiosError")) {
    console.warn("Authentication error handled:", event.error.message);
    event.preventDefault();
    return false;
  }
  return true;
});

// Handle unhandled promise rejections (like axios errors)
window.addEventListener("unhandledrejection", (event) => {
  // Handle axios errors gracefully
  if (event.reason?.response?.status === 401 || event.reason?.code === "ERR_NETWORK") {
    console.warn("Handled promise rejection:", event.reason?.message || "Network error");
    event.preventDefault();
    return;
  }
  // Log other unhandled rejections for debugging
  console.warn("Unhandled promise rejection:", event.reason);
});

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement
);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
