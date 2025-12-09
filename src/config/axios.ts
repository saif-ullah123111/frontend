import axios from "axios";

// Create axios instance with default config
const axiosInstance = axios.create({
  baseURL: "http://localhost:3001",
  timeout: 10000, // 10 seconds timeout
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    // Add any default headers here if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for better error handling
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle network errors
    if (error.code === "ERR_NETWORK") {
      console.error("Network Error: Unable to connect to the server. Please ensure the server is running on port 3001.");
      error.message = "Unable to connect to the server. Please ensure the backend server is running.";
    } else if (error.response) {
      // Handle 401 Unauthorized - silently handle to prevent crashes
      if (error.response.status === 401) {
        // Don't log 401 errors to console as errors, just handle them gracefully
        // Clear invalid tokens silently
        if (typeof window !== "undefined") {
          try {
            localStorage.removeItem("userID");
            document.cookie = "access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
          } catch (e) {
            // Silently ignore cookie clearing errors
          }
        }
        // Mark error as handled to prevent error overlay
        error.isHandled = true;
        error.suppressError = true;
      } else {
        // Server responded with error status
        console.error("API Error:", error.response.status, error.response.data);
      }
    } else if (error.request) {
      // Request made but no response received
      console.error("No response received from server:", error.request);
      error.message = "No response from server. Please check your connection.";
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;

