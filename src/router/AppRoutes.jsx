// import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// import { getStoredUser, seedDemoData } from "../data/mockData";
// import api from "../api/client";
// import Signup from "../pages/SignUp";
// import Login from "../pages/Login";
// import Dashboard from "../pages/Dashboard";
// import Profile from "../pages/Profile";
// import NewProject from "../pages/NewProject";
// import Projects from "../pages/Projects";
// import ProjectWorkflow from "../pages/ProjectWorkflow";


// export default function AppRoutes() {
//   const user = getStoredUser();
//   const isAuthenticated = !!user;

//   return (
//     <BrowserRouter>
//       <Routes>
//         <Route path="/" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />} />
//         <Route path="/signup" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Signup />} />
//         <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />} />
//         <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
//         <Route path="/projects" element={isAuthenticated ? <Projects /> : <Navigate to="/login" />} />
//         <Route path="/new-project" element={isAuthenticated ? <NewProject /> : <Navigate to="/login" />} />
//         <Route path="/project/:id" element={isAuthenticated ? <ProjectWorkflow /> : <Navigate to="/login" />} />
//         <Route path="/profile" element={isAuthenticated ? <Profile /> : <Navigate to="/login" />} />
//         <Route path="*" element={<Navigate to="/login" />} />
//       </Routes>
//     </BrowserRouter>
//   );
// }



import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Signup from "../pages/SignUp";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Profile from "../pages/Profile";
import NewProject from "../pages/NewProject";
import Projects from "../pages/Projects";
import ProjectWorkflow from "../pages/ProjectWorkflow";

export default function AppRoutes() {
  // ✅ REAL AUTH CHECK (no mock)
  const isAuthenticated = sessionStorage.getItem("auth") === "true";

  return (
    <BrowserRouter>
      <Routes>

        {/* Always start at login */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* Public Routes */}
        <Route
          path="/login"
          element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" />}
        />

        <Route
          path="/signup"
          element={!isAuthenticated ? <Signup /> : <Navigate to="/dashboard" />}
        />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />}
        />

        <Route
          path="/projects"
          element={isAuthenticated ? <Projects /> : <Navigate to="/login" />}
        />

        <Route
          path="/new-project"
          element={isAuthenticated ? <NewProject /> : <Navigate to="/login" />}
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