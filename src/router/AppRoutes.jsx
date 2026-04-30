import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { getStoredUser, seedDemoData } from "../data/mockData";
import Signup from "../pages/SignUp";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Profile from "../pages/Profile";
import NewProject from "../pages/NewProject";
import Projects from "../pages/Projects";
import ProjectWorkflow from "../pages/ProjectWorkflow";

// Seed demo project on first visit
seedDemoData();

export default function AppRoutes() {
  const user = getStoredUser();
  const isAuthenticated = !!user;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />} />
        <Route path="/signup" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Signup />} />
        <Route path="/login"  element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/dashboard"  element={isAuthenticated ? <Dashboard />       : <Navigate to="/login" />} />
        <Route path="/projects"   element={isAuthenticated ? <Projects />        : <Navigate to="/login" />} />
        <Route path="/new-project" element={isAuthenticated ? <NewProject />     : <Navigate to="/login" />} />
        <Route path="/project/:id" element={isAuthenticated ? <ProjectWorkflow /> : <Navigate to="/login" />} />
        <Route path="/profile"    element={isAuthenticated ? <Profile />         : <Navigate to="/login" />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}
