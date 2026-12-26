
import React from "react";

import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

// ==========================================
// 1. PAGES PUBLIQUES
// ==========================================

import Home from "./pages/Home";
import DonationForm from "./pages/DonationForm";
import Actualites from "./pages/Actualites";
import ArticleDetail from "./pages/ArticleDetail";
import NousDecouvrir from "./pages/NousDecouvrir";
import Contact from "./pages/Contact";

// ==========================================
// 2. ESPACE DONATEUR
// ==========================================

import DonorLogin from "./donor/DonorLogin";
import DonorDashboard from "./donor/DonorDashboard";
import DonorProtectedRoute from "./donor/DonorProtectedRoute";
import DonorRegister from "./donor/DonorRegister";
import DonorVerify from "./donor/DonorVerify";

// ==========================================
// 3. ADMINISTRATION
// ==========================================

import Dashboard from "./admin/Dashboard";
import Login from "./admin/Login";
import ProtectedRoute from "./admin/ProtectedRoute";
import Donations from "./admin/Donations";
import AdminLayout from "./admin/AdminLayout";
import Donors from "./admin/Donors";
import News from "./admin/News";

// ==========================================
// 4. CONFIGURATION DES ROUTES
// ==========================================

export default function App() {

    return (

        <BrowserRouter>

            <Routes>

                {/* PAGES PUBLIQUES */}

                <Route
                    path="/"
                    element={<Home />}
                />

                <Route
                    path="/nous-decouvrir"
                    element={<NousDecouvrir />}
                />

                <Route
                    path="/contact"
                    element={<Contact />}
                />

                <Route
                    path="/faire-un-don"
                    element={<DonationForm />}
                />

                <Route
                    path="/actualites"
                    element={<Actualites />}
                />

                <Route
                    path="/actualites/:slug"
                    element={<ArticleDetail />}
                />

                {/* INSCRIPTION DONATEUR */}

                <Route
                    path="/espace-donateur/inscription"
                    element={<DonorRegister />}
                />

                {/* ACTIVATION DONATEUR */}

                <Route
                    path="/espace-donateur/verification"
                    element={<DonorVerify />}
                />

                {/* CONNEXION DONATEUR */}

                <Route
                    path="/espace-donateur/connexion"
                    element={<DonorLogin />}
                />

                {/* ESPACE PRIVÉ DONATEUR */}

                <Route
                    path="/espace-donateur"
                    element={
                        <DonorProtectedRoute>
                            <DonorDashboard />
                        </DonorProtectedRoute>
                    }
                />

                {/* CONNEXION ADMINISTRATEUR */}

                <Route
                    path="/admin/login"
                    element={<Login />}
                />

                {/* ADMINISTRATION PROTÉGÉE */}

                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute>
                            <AdminLayout />
                        </ProtectedRoute>
                    }
                >

                    <Route
                        index
                        element={<Dashboard />}
                    />

                    <Route
                        path="donations"
                        element={<Donations />}
                    />

                    <Route
                        path="donors"
                        element={<Donors />}
                    />

                    <Route
                        path="news"
                        element={<News />}
                    />

                </Route>

            </Routes>

        </BrowserRouter>

    );
}
