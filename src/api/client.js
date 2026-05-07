import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000", // your backend
  withCredentials: true, // IMPORTANT for auth cookies
});

// Optional: handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (!window.location.pathname.includes("/login")) {
        localStorage.removeItem("user");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;