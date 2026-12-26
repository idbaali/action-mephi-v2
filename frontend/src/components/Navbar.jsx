
import React, { useState, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import Footer, { SocialLinks } from "./Footer";

export default function Navbar() {

    const [menuOpen, setMenuOpen] = useState(false);

    // ==========================================
    // GESTION DU DÉFILEMENT MOBILE
    // ==========================================

    useEffect(() => {

        if (!menuOpen) return;

        const scrollPosition = window.scrollY;

        const previousStyles = {
            position: document.body.style.position,
            top: document.body.style.top,
            width: document.body.style.width,
            overflow: document.body.style.overflow
        };

        document.body.style.position = "fixed";
        document.body.style.top = `-${scrollPosition}px`;
        document.body.style.width = "100%";
        document.body.style.overflow = "hidden";

        return () => {

            Object.assign(document.body.style, previousStyles);

            window.scrollTo(0, scrollPosition);
        };

    }, [menuOpen]);

    // Fermer le menu lors du passage sur ordinateur

    useEffect(() => {

        function handleResize() {
            if (window.innerWidth > 1250) {
                setMenuOpen(false);
            }
        }

        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
        };

    }, []);

    function closeMenu() {
        setMenuOpen(false);
    }

    function TopLinks() {
        return (
            <>
                <span></span>
                <Link to="/newsletter" onClick={closeMenu}>
                    S'inscrire à la newsletter
                </Link>
                <span>Radio</span>
                <Link to="/contact" onClick={closeMenu}>
                    Contact
                </Link>


                <Link to="/admin/login" onClick={closeMenu}>
                    Connexion
                </Link>
            </>
        );
    }

    return (

        <header className="am-header">

            {/* BARRE SUPÉRIEURE */}

            <div className="am-topbar">

                <div className="am-social">

                    <span className="am-topbar-name">ACTION MEPHIBOSHETH</span>



                </div>

                <div className="am-top-links">
                    <TopLinks />
                </div>

            </div>

            {/* MENU PRINCIPAL */}

            <nav
                className="am-navbar"
                aria-label="Navigation principale"
                onKeyDown={event => {
                    if (event.key === "Escape") {
                        closeMenu();
                    }
                }}
            >

                {/* HAMBURGER MOBILE */}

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
                    {menuOpen ? "✕" : "☰"}
                </button>

                {/* ICÔNE DONATEUR MOBILE */}

                <Link
                    to="/espace-donateur/connexion"
                    className="am-mobile-user"
                    aria-label="Espace donateur"
                    onClick={closeMenu}
                >
                    <svg
                        width="22"
                        height="22"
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
                </Link>

                {/* LOGO OFFICIEL */}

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

                {/* FAIRE UN DON MOBILE */}

                <Link
                    to="/faire-un-don"
                    className="am-mobile-donation"
                    onClick={closeMenu}
                >
                    <span aria-hidden="true">♥</span>
                    FAIRE UN DON
                </Link>

                {/* LIENS DE NAVIGATION */}

                <div
                    id="am-navigation"
                    className={`am-navigation ${menuOpen ? "am-open" : ""
                        }`}
                >

                    <NavLink
                        to="/"
                        end
                        onClick={closeMenu}
                    >
                        ACCUEIL
                    </NavLink>

                    <NavLink
                        to="/nous-decouvrir"
                        onClick={closeMenu}
                    >
                        NOUS DÉCOUVRIR
                    </NavLink>

                    <a
                        href="/#actions"
                        onClick={closeMenu}
                    >
                        NOS DOMAINES D'ACTIONS
                    </a>

                    <NavLink
                        to="/actualites"
                        onClick={closeMenu}
                    >
                        ACTUALITÉS
                    </NavLink>

                    <span className="am-disabled">
                        BÉNÉVOLE
                    </span>

                    {/* RECHERCHE */}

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

                    {/* ESPACE DONATEUR */}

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

                    {/* FAIRE UN DON ORDINATEUR */}

                    <Link
                        to="/faire-un-don"
                        className="am-donation-button"
                        onClick={closeMenu}
                    >
                        <span aria-hidden="true">♥</span>
                        FAIRE UN DON
                    </Link>

                    {/* LIENS SECONDAIRES MOBILE */}

                    <div className="am-mobile-links">
                        <TopLinks />
                    </div>

                    {/* FOOTER DU MENU RESPONSIVE */}

                    <Footer mobile />

                </div>

            </nav>

        </header>
    );
}
