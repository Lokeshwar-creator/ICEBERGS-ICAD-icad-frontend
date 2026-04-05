import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api/client";
import Signup from "../pages/SignUp";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Profile from "../pages/Profile";
import NewProject from "../pages/NewProject";
import Projects from "../pages/Projects";
import UploadPage from "../pages/UploadPage";
import ProjectWorkflow from "../pages/ProjectWorkflow";

export default function AppRoutes() {
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const res = await api.get("/auth/me");
                setUser(res.data);
                localStorage.setItem("user", JSON.stringify(res.data));
            } catch (err) {
                setUser(null);
                localStorage.removeItem("user");
            } finally {
                setLoading(false);
            }
        };
        checkAuth();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    const isAuthenticated = !!user;

    return (
        <BrowserRouter>
            <Routes>
                {/* Default route */}
                <Route path="/" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />} />

                {/* Auth pages */}
                <Route path="/signup" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Signup />} />
                <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />} />

                {/* Protected routes */}
                <Route
                    path="/new-project"
                    element={isAuthenticated ? <NewProject /> : <Navigate to="/login" />}
                />
                <Route
                    path="/dashboard"
                    element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />}
                />
                <Route
                    path="/projects"
                    element={isAuthenticated ? <Projects /> : <Navigate to="/login" />}
                />
                <Route
                    path="/upload/:id"
                    element={isAuthenticated ? <UploadPage /> : <Navigate to="/login" />}
                />
                <Route
                    path="/project/:id"
                    element={isAuthenticated ? <ProjectWorkflow /> : <Navigate to="/login" />}
                />
                <Route
                    path="/profile"
                    element={isAuthenticated ? <Profile /> : <Navigate to="/login" />}
                />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/login" />} />
            </Routes>
        </BrowserRouter>
    );
}