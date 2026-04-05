import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
    withCredentials: true, // Crucial for HttpOnly cookies
});

// Optional: Add a response interceptor to handle 401s globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Only redirect if we're not already on the login/signup pages
            if (!window.location.pathname.includes("/login") && !window.location.pathname.includes("/signup")) {
                localStorage.removeItem("user"); // Clear local state info
                window.location.href = "/login";
            }
        }
        return Promise.reject(error);
    }
);

export default api;
