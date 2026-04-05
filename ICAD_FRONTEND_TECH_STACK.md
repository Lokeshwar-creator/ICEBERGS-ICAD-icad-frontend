# ICAD Frontend Technical Documentation

This document provides a detailed overview of the technology stack, styling conventions, and architectural patterns used in the `icad-frontend` application.

## 1. Core Tech Stack
The project is a modern, client-side React application built for high performance and an optimized developer experience.

*   **Framework:** **React 19** (Functional components with Hooks).
*   **Build Tool:** **Vite 8** (Fast development server and HMR).
*   **Language:** **JavaScript (JSX)** with ES6+ syntax.
*   **Routing:** **React Router DOM 7** (Navigation, protected routes, and dynamic URL parameters).
*   **State Management:**
    *   **Local State:** `useState` and `useEffect` for component-level logic.
    *   **Persistence:** Heavy use of **Web Storage (localStorage)** to simulate a database for user sessions, project metadata, and engineering calculation data.
*   **Data Fetching:** **Axios** (Used for external API calls, e.g., Geoapify).

---

## 2. Styling & UI Design
The application follows a clean, professional "SaaS-style" aesthetic.

*   **Tailwind CSS:** The primary styling engine. Utility classes handle layout, spacing, and responsive design (e.g., `md:flex-row`, `px-6`).
*   **PostCSS:** Handles CSS processing, including the **Autoprefixer** plugin for cross-browser compatibility.
*   **Icons:** **Lucide React** for standardized UI icons and custom SVG sprites in `public/icons.svg`.
*   **Layout System:** A centralized `MainLayout` wrapper provides a persistent `Header` (navigation/profile) and `Footer` across all authenticated views.
*   **Responsive Design:** Mobile-first approach using Tailwind's breakpoint system.

---

## 3. Key Packages & Integrations
*   **Maps & Geolocation:**
    *   `leaflet` & `react-leaflet`: Integrated for map visualization.
    *   `@react-google-maps/api`: Support for Google Maps integration.
    *   **Geoapify API:** Powers `GeoSearch.jsx` (address autocomplete) and `GeoMap.jsx` (static map previews).
*   **Climate Data:** Integrates with the **Open-Meteo API** in `NewProject.jsx` to fetch summer/winter design temperatures automatically based on GPS coordinates.
*   **Icons:** `lucide-react` for UI elements (User, LogOut, Folder, etc.).

---

## 4. Application Architecture & Workflow

### Authentication & Security
*   **Mock Flow:** Implemented in `AppRoutes.jsx`.
*   **Storage:** User credentials and sessions are persisted in `localStorage`.
*   **Guards:** Protected routes redirect unauthenticated users back to the `/login` page.

### Project Management
*   **User Scoping:** Projects are stored using keys unique to the user's email (`projects_${user.email}`), allowing multi-user simulation on a single device.

### The HVAC Engineering Pipeline (`ProjectWorkflow.jsx`)
The application uses a **Step-based State Machine** (Steps 0–5) to guide users through the HVAC design process:
1.  **Project Details:** View metadata and an interactive DXF preview.
2.  **Layer Configuration:** Filter and categorize DWG layers (e.g., Wall, Glass, Furniture).
3.  **Room Detection:** A visual SVG-based viewer (`RoomDetection.jsx`) displays detected geometry.
4.  **Heat Load Analysis:** `HeatLoad.jsx` calculates cooling requirements using hardcoded thermal constants (Wall Q, Glass Q, People Q).
5.  **TR / CFM Calculation:** `TRCFMTable.jsx` applies HVAC "Thumb Rules" (e.g., 140 sq ft = 1 TR) for equipment sizing.
6.  **Export:** Generates dynamic PDF reports via print-window templates or CSV files for Excel.

### Engineering Logic
*   **Thermal Calculations:** Encapsulated within `HeatLoad.jsx` using industry-standard base constants.
*   **Unit Conversion:** Seamlessly toggles between Metric (m²) and Imperial (sq ft) with automatic re-calculation.

---

## 5. Directory Structure Overview
*   `/src/components`: Reusable UI elements (Project Cards, Tables, Map integrations).
*   `/src/layout`: Shared page structures (MainLayout).
*   `/src/pages`: Full-page views and routing endpoints.
*   `/src/router`: Centralized navigation and auth guard configuration.
*   `/public`: Static assets, brand logos, and icon sprites.
