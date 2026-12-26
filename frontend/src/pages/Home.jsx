import React, { useState, useEffect } from "react";

// Navigation entre les pages
import { Link } from "react-router-dom";

// Menu principal réutilisable
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Newsletter from "../components/Newsletter";
import FooterInfo from "../components/FooterInfo";


import Carousel from "../components/Carousel";

// Composant de dons réutilisable
import DonationForm from "./DonationForm";

export default function Home() {

    // ==========================================
    // 1. DOMAINES D'INTERVENTION
    // ==========================================

    const actions = [
        "Construction du centre à Menkau",
        "Éducation et formation",
        "Handicap et inclusion",
        "Accès à l’eau potable"
    ];

    // ==========================================
    // 2. ÉTATS DES ACTUALITÉS
    // ==========================================

    const [articles, setArticles] = useState([]);
    const [loadingNews, setLoadingNews] = useState(true);
    const [newsError, setNewsError] = useState("");

    // ==========================================
    // 3. RÉCUPÉRER LES DERNIÈRES ACTUALITÉS
    // ==========================================

    useEffect(() => {

        const controller = new AbortController();

        async function loadNews() {

            try {

                const response = await fetch("/api/news", {
                    signal: controller.signal
                });

                if (!response.ok) {

                    throw new Error(
                        "Impossible de charger les actualités."
                    );
                }

                const data = await response.json();

                // Afficher uniquement les 3 derniers articles
                setArticles(data.slice(0, 3));

            } catch (error) {

                if (error.name !== "AbortError") {
                    setNewsError(error.message);
                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoadingNews(false);
                }
            }
        }

        loadNews();

        return () => controller.abort();

    }, []);

    // ==========================================
    // 4. FORMATAGE DE LA DATE
    // ==========================================

    function formatDate(date) {

        if (!date) return "";

        return new Date(date).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    // ==========================================
    // 5. LIMITER LA LONGUEUR DU RÉSUMÉ
    // ==========================================

    function truncateText(text, maxLength = 180) {

        if (!text) return "";

        return text.length > maxLength
            ? text.slice(0, maxLength) + "..."
            : text;
    }

    return (

        <>

            {

            /* ==========================================
            6. BARRE DE NAVIGATION
            ========================================== */}

            <Navbar />

            <main>

                {

                /* ==========================================
                    7. SECTION D'ACCUEIL
                ========================================== */}

                <header
                    id="accueil"
                    className="hero text-center"
                >
                    <Carousel />

                    <div className="container hero-content">


                        <p className="text-uppercase">
                            Solidarité · Dignité · Inclusion
                        </p>

                        <h1>
                            Ensemble, construisons un avenir meilleur.
                        </h1>

                        <p className="lead">
                            Soutenons les personnes en situation
                            de handicap et les enfants orphelins.
                        </p>

                        <a
                            className="btn btn-warning btn-lg"
                            href="#don"
                        >
                            Soutenir nos actions
                        </a>

                    </div>

                </header>

                {/* ==========================================
                    8. PRÉSENTATION DE L'ASSOCIATION
                ========================================== */}

                <section
                    id="association"
                    className="container py-5"
                >

                    <h2>Qui sommes-nous ?</h2>

                    <p>
                        ACTION MEPHI œuvre pour l’inclusion,
                        la dignité et l’autonomie des
                        personnes vulnérables.
                    </p>

                    {/* UTILISATION DES DONS */}

                    <h2 id="actions" className="mt-5">
                        À quoi servent vos dons ?
                    </h2>

                    <div className="row g-3">

                        {actions.map(action => (

                            <div
                                className="col-md-6 col-lg-3"
                                key={action}
                            >

                                <article className="card h-100 p-4">

                                    <h3 className="h5">
                                        {action}
                                    </h3>

                                </article>

                            </div>

                        ))}

                    </div>

                </section>

                {/* ==========================================
                    9. NOUVEAU : DERNIÈRES ACTUALITÉS
                ========================================== */}

                <section
                    id="actualites"
                    className="bg-light py-5"
                >

                    <div className="container">

                        <div className="text-center mb-5">

                            <h2 className="fw-bold">
                                Nos dernières actualités
                            </h2>

                            <p className="text-secondary">
                                Découvrez nos projets, nos engagements
                                et nos actions solidaires.
                            </p>

                        </div>

                        {/* CHARGEMENT */}

                        {loadingNews && (

                            <div
                                className="text-center py-4"
                                role="status"
                            >

                                <div className="spinner-border text-primary" />

                                <p className="mt-3">
                                    Chargement des actualités...
                                </p>

                            </div>

                        )}

                        {/* MESSAGE D'ERREUR */}

                        {newsError && (

                            <div
                                className="alert alert-danger"
                                role="alert"
                            >
                                {newsError}
                            </div>

                        )}

                        {/* AUCUN ARTICLE */}

                        {!loadingNews &&
                            !newsError &&
                            articles.length === 0 && (

                                <p className="text-center text-muted">

                                    Aucune actualité disponible
                                    pour le moment.

                                </p>

                            )}

                        {/* AFFICHAGE DES ARTICLES */}

                        {!loadingNews && !newsError && (

                            <div className="row g-4">

                                {articles.map(article => (

                                    <div
                                        className="col-md-6 col-lg-4"
                                        key={article.id}
                                    >

                                        <article className="card h-100 shadow-sm border-0">

                                            {/* IMAGE */}

                                            {article.image_url && (

                                                <img
                                                    src={article.image_url}
                                                    alt={article.title}
                                                    className="card-img-top"
                                                    loading="lazy"
                                                    referrerPolicy="no-referrer"
                                                    style={{
                                                        height: "240px",
                                                        objectFit: "contain",
                                                        backgroundColor: "#f8f9fa"
                                                    }}
                                                />

                                            )}

                                            <div className="card-body d-flex flex-column">

                                                {/* DATE */}

                                                <small className="text-muted mb-2">

                                                    Publié le {formatDate(
                                                        article.published_at
                                                    )}

                                                </small>

                                                {/* TITRE */}

                                                <h3 className="h5 fw-bold">

                                                    {article.title}

                                                </h3>

                                                {/* RÉSUMÉ */}

                                                <p className="text-secondary">

                                                    {truncateText(
                                                        article.summary
                                                    )}

                                                </p>

                                                {/* LIRE LA SUITE */}

                                                <Link
                                                    to={`/actualites/${encodeURIComponent(article.slug)}`}
                                                    className="btn btn-primary mt-auto align-self-start"
                                                >
                                                    Lire la suite →
                                                </Link>

                                            </div>

                                        </article>

                                    </div>

                                ))}

                            </div>

                        )}

                        {/* VOIR TOUTES LES ACTUALITÉS */}

                        <div className="text-center mt-5">

                            <Link
                                to="/actualites"
                                className="btn btn-outline-primary btn-lg"
                            >
                                Voir toutes les actualités
                            </Link>

                        </div>

                    </div>

                </section>

                {/* ==========================================
                    10. FORMULAIRE DE DONS RÉUTILISABLE
                ========================================== */}

                <section
                    id="don"
                    className="container py-5"
                >

                    <DonationForm embedded={true} />

                </section>

            </main>

            {/* ==========================================
                11. PIED DE PAGE
            ========================================== */}

            <Newsletter />
            <FooterInfo />
            <Footer />

        </>

    );

}
