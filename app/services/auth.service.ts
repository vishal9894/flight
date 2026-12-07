import api from "../lib/axios";


export const sendOtp = async (phone: string, countryCode: string) => {
  const response = await api.post("/pg/api/auth/send-login-otp", {
    phone,
    countryCode,
  });

  return response.data;
};

export const verifyOtp = async (
  phone: string,
  otp: string
) => {
  const response = await api.post(
    "/pg/api/auth/verify-login-otp",
    {
      phone,
      otp,
    }
  );

  // Store token and user data in localStorage
  if (typeof window !== "undefined" && response.data?.token) {
    localStorage.setItem("auth_token", response.data.token);
    
  }
  

  return response.data;
};

export const logout = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("auth_token");
   
  }
};

export const getStoredToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("auth_token");
  }
  return null;
};

export const getStoredUser = () => {
  if (typeof window !== "undefined") {
    const userData = localStorage.getItem("user_data");
    return userData ? JSON.parse(userData) : null;
  }
  return null;
};