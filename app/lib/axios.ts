import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

// Debug: Log the base URL in development
if (process.env.NODE_ENV === 'development') {
  console.log('API Base URL:', process.env.NEXT_PUBLIC_API_BASE_URL);
}

// Add auth token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("auth_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  // Debug: Log request URL in development
  if (process.env.NODE_ENV === 'development') {
    console.log('API Request:', config.method?.toUpperCase(), config.url, config.baseURL);
  }
  return config;
});

// Handle 401 responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isGoogleLoginRequest = error.config?.url?.endsWith(
      "/pg/api/auth/google-login"
    );
    if (
      error.response?.status === 401 &&
      typeof window !== "undefined" &&
      localStorage.getItem("auth_token") &&
      !isGoogleLoginRequest
    ) {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user_data");
      if (window.location.pathname !== "/") {
        window.location.replace("/");
      }
    }
    
    // Debug: Log error details
    if (process.env.NODE_ENV === 'development') {
      console.error('API Error:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        url: error.config?.url,
        baseURL: error.config?.baseURL,
        data: error.response?.data,
      });
    } else if (process.env.NODE_ENV === 'production') {
      // In production, log minimal error info
      console.error('API Error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

export default api;