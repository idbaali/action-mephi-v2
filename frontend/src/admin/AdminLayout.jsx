
import React, { useState, useEffect } from "react";

import {
    NavLink,
    Outlet,
    useNavigate
} from "react-router-dom";

export default function AdminLayout() {

    const navigate = useNavigate();

    const [admin, setAdmin] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    // ==========================================
    // 1. RÉCUPÉRATION DE L'ADMINISTRATEUR
    // ==========================================

    useEffect(() => {

        async function loadAdmin() {

            try {

                const response = await fetch("/api/admin/me", {
                    credentials: "same-origin"
                });

                if (response.status === 401) {

                    navigate("/admin/login", {
                        replace: true
                    });

                    return;
                }

                if (!response.ok) {

                    throw new Error(
                        "Impossible de vérifier la session."
                    );
                }

                const data = await response.json();

                setAdmin(data.admin);

            } catch (error) {

                setError(error.message);

            } finally {

                setLoading(false);
            }
        }

        loadAdmin();

    }, [navigate]);

    // ==========================================
    // 2. DÉCONNEXION
    // ==========================================

    async function handleLogout() {

        setError("");

        try {

            const response = await fetch("/api/admin/logout", {

                method: "POST",
                credentials: "same-origin"

            });

            if (!response.ok) {

                throw new Error(
                    "Impossible de se déconnecter."
                );
            }

            navigate("/admin/login", {
                replace: true
            });

        } catch (error) {

            setError(error.message);
        }
    }

    // ==========================================
    // 3. STYLE DES LIENS DU MENU
    // ==========================================

    function menuClass({ isActive }) {

        return `nav-link rounded px-3 py-2 ${
            isActive
                ? "bg-primary text-white"
                : "text-white"
        }`;
    }

    // ==========================================
    // 4. VÉRIFICATION DE LA SESSION
    // ==========================================

    if (loading) {

        return (

            <div className="p-4">
                Chargement...
            </div>

        );
    }

    if (!admin) {

        return (

            <div className="p-4">
                {error || "Vérification de la session..."}
            </div>

        );
    }

    // ==========================================
    // 5. INTERFACE ADMINISTRATIVE
    // ==========================================

    return (

        <div className="container-fluid">

            <div className="row min-vh-100">

                {/* MENU LATÉRAL */}

                <aside className="col-md-3 col-lg-2 bg-dark text-white p-4">

                    <h4 className="fw-bold">
                        ACTION MEPHI
                    </h4>

                    <p className="text-white-50">
                        Administration
                    </p>

                    {/* Administrateur connecté */}

                    <div className="bg-secondary bg-opacity-25 rounded p-3 mb-3">

                        <strong>
                            {admin.name}
                        </strong>

                        <div className="small text-white-50 mt-2">
                            {admin.role}
                        </div>

                    </div>

                    <hr />

                    {/* NAVIGATION */}

                    <nav className="nav flex-column gap-2">

                        {/* Tableau de bord */}

                        <NavLink
                            to="/admin"
                            end
                            className={menuClass}
                        >
                            Tableau de bord
                        </NavLink>

                        {/* Gestion des dons */}

                        <NavLink
                            to="/admin/donations"
                            className={menuClass}
                        >
                            Dons
                        </NavLink>

                        {/* Gestion des donateurs */}

                        <NavLink
                            to="/admin/donors"
                            className={menuClass}
                        >
                            Donateurs
                        </NavLink>

                        {/* NOUVEAU : Gestion des actualités */}

                        <NavLink
                            to="/admin/news"
                            className={menuClass}
                        >
                            Actualités
                        </NavLink>

                        {/* Modules à développer */}

                        <span className="nav-link text-white-50">
                            Nos actions
                        </span>

                        <span className="nav-link text-white-50">
                            Bénévoles
                        </span>

                        <span className="nav-link text-white-50">
                            Newsletter
                        </span>

                        <span className="nav-link text-white-50">
                            Paramètres
                        </span>

                    </nav>

                    <hr />

                    {/* Retour vers le site public */}

                    <NavLink
                        to="/"
                        className="btn btn-outline-light w-100 mb-3"
                    >
                        Voir le site
                    </NavLink>

                    {/* Déconnexion */}

                    <button
                        type="button"
                        className="btn btn-danger w-100"
                        onClick={handleLogout}
                    >
                        Se déconnecter
                    </button>

                </aside>

                {/* CONTENU PRINCIPAL */}

                <main className="col-md-9 col-lg-10 bg-light p-4">

                    {error && (

                        <div className="alert alert-danger">
                            {error}
                        </div>

                    )}

                    {/* Affichage des pages administratives */}

                    <Outlet context={{ admin }} />

                </main>

            </div>

        </div>

    );
}
