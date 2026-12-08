
import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";

export default function Navbar() {

    // ==========================================
    // 1. GESTION DU MENU MOBILE
    // ==========================================

    const [menuOpen, setMenuOpen] = useState(false);

    function closeMenu() {
        setMenuOpen(false);
    }

    return (

        <header className="am-header">

            {/* ==========================================
                2. BARRE SUPÉRIEURE
            ========================================== */}

            <div className="am-topbar">

                <div className="am-social">
                    SUIVEZ-NOUS
                </div>

                <div className="am-top-links">

                    <span>S'inscrire à la newsletter</span>

                    <span>Radio</span>

                    <span>Contact</span>

                    <span>FAQ</span>

                    <Link to="/admin/login">
                        Connexion
                    </Link>

                </div>

            </div>

            {/* ==========================================
                3. MENU PRINCIPAL
            ========================================== */}

            <nav
                className="am-navbar"
                aria-label="Navigation principale"
            >

                {/* LOGO OFFICIEL ACTION MEPHI */}

                <Link
                    to="/"
                    className="am-brand"
                    onClick={closeMenu}
                >

                    <img
                        src="/images/logo-action-mephi.png"
                        alt="ACTION MEPHI"
                        className="am-logo"
                    />

                </Link>

                {/* BOUTON MENU MOBILE */}

                <button
                    type="button"
                    className="am-menu-toggle"
                    aria-label={
                        menuOpen
                            ? "Fermer le menu"
                            : "Afficher le menu"
                    }
                    aria-expanded={menuOpen}
                    aria-controls="am-navigation"
                    onClick={() => setMenuOpen(previous => !previous)}
                >
                    ☰
                </button>

                {/* ==========================================
                    4. LIENS DE NAVIGATION
                ========================================== */}

                <div
                    id="am-navigation"
                    className={`am-navigation ${menuOpen ? "am-open" : ""
                        }`}
                >

                    {/* ACCUEIL */}

                    <NavLink
                        to="/"
                        end
                        onClick={closeMenu}
                    >
                        ACCUEIL
                    </NavLink>

                    {/* NOUS DÉCOUVRIR */}

                    <NavLink
                        to="/nous-decouvrir"
                        onClick={closeMenu}
                    >
                        NOUS DÉCOUVRIR
                    </NavLink>

                    {/* NOS DOMAINES D'ACTIONS */}

                    <a
                        href="/#actions"
                        onClick={closeMenu}
                    >
                        NOS DOMAINES D'ACTIONS
                    </a>

                    {/* ACTUALITÉS */}

                    <NavLink
                        to="/actualites"
                        onClick={closeMenu}
                    >
                        ACTUALITÉS
                    </NavLink>

                    {/* BÉNÉVOLE - À DÉVELOPPER */}

                    <span className="am-disabled">
                        BÉNÉVOLE
                    </span>

                    {/* RECHERCHE DES ACTUALITÉS */}

                    <Link
                        to="/actualites"
                        className="am-search"
                        aria-label="Accéder aux actualités"
                        onClick={closeMenu}
                    >

                        <svg
                            width="21"
                            height="21"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            aria-hidden="true"
                        >
                            <circle cx="10" cy="10" r="6" />

                            <path d="M15 15 L21 21" />

                        </svg>

                    </Link>

                    {/* ==========================================
                        5. ESPACE DONATEUR
                        Lien administratif provisoire
                    ========================================== */}

                    <NavLink
                        to="/espace-donateur/connexion"
                        className="am-donor-button"
                        onClick={closeMenu}
                    >

                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            aria-hidden="true"
                        >

                            <circle cx="12" cy="12" r="10" />

                            <circle cx="12" cy="9" r="3" />

                            <path d="M6 19 Q6 13 12 13 Q18 13 18 19" />

                        </svg>

                        ESPACE DONATEUR

                    </NavLink>

                    {/* ==========================================
                        6. FAIRE UN DON
                    ========================================== */}

                    <Link
                        to="/faire-un-don"
                        className="am-donation-button"
                        onClick={closeMenu}
                    >

                        <span aria-hidden="true">♥</span>

                        FAIRE UN DON

                    </Link>

                </div>

            </nav>

        </header>

    );
}
