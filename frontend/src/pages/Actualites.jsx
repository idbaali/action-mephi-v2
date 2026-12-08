
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function Actualites() {

    // ==========================================
    // 1. ÉTATS REACT
    // ==========================================

    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    // ==========================================
    // 2. RÉCUPÉRATION DES ARTICLES PUBLIÉS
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

                setArticles(data);

            } catch (error) {

                if (error.name !== "AbortError") {
                    setError(error.message);
                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadNews();

        return () => controller.abort();

    }, []);

    // ==========================================
    // 3. FORMATAGE DE LA DATE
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
    // 4. LIMITER LA LONGUEUR DU RÉSUMÉ
    // ==========================================

    function truncateText(text, maxLength = 180) {

        if (!text) return "";

        return text.length > maxLength
            ? text.slice(0, maxLength) + "..."
            : text;
    }

    // ==========================================
    // 5. RECHERCHE DES ARTICLES
    // ==========================================

    const filteredArticles = articles.filter(article => {

        const keyword = search.trim().toLowerCase();

        return [
            article.title,
            article.summary
        ].some(value =>
            String(value ?? "")
                .toLowerCase()
                .includes(keyword)
        );

    });

    // ==========================================
    // 6. INTERFACE PUBLIQUE
    // ==========================================

    return (

        <div className="bg-light min-vh-100">

            {/* MENU PUBLIC */}

            <nav className="navbar navbar-dark bg-dark">

                <div className="container">

                    <Link
                        to="/"
                        className="navbar-brand fw-bold"
                    >
                        ACTION MEPHI
                    </Link>

                    <div className="d-flex flex-wrap gap-3">

                        <Link
                            to="/"
                            className="text-white text-decoration-none"
                        >
                            Accueil
                        </Link>

                        <Link
                            to="/actualites"
                            className="text-white text-decoration-none"
                            aria-current="page"
                        >
                            Actualités
                        </Link>

                        <Link
                            to="/faire-un-don"
                            className="btn btn-success btn-sm"
                        >
                            Faire un don
                        </Link>

                    </div>

                </div>

            </nav>

            {/* BANNIÈRE */}

            <header className="bg-primary text-white text-center py-5">

                <div className="container">

                    <h1 className="display-5 fw-bold">
                        Nos actualités
                    </h1>

                    <p className="lead mb-0">
                        Découvrez nos projets, nos engagements
                        et nos actions solidaires.
                    </p>

                </div>

            </header>

            <main className="container py-5">

                {/* RECHERCHE */}

                <div className="mb-4">

                    <label
                        htmlFor="newsSearch"
                        className="form-label"
                    >
                        Rechercher une actualité
                    </label>

                    <input
                        id="newsSearch"
                        type="search"
                        className="form-control"
                        placeholder="Rechercher par titre ou résumé..."
                        value={search}
                        onChange={event =>
                            setSearch(event.target.value)
                        }
                    />

                </div>

                {/* CHARGEMENT */}

                {loading && (

                    <div className="text-center py-5" role="status">

                        <div className="spinner-border text-primary" />

                        <p className="mt-3">
                            Chargement des actualités...
                        </p>

                    </div>

                )}

                {/* ERREUR */}

                {error && (

                    <div className="alert alert-danger" role="alert">
                        {error}
                    </div>

                )}

                {/* AUCUN ARTICLE */}

                {!loading &&
                    !error &&
                    filteredArticles.length === 0 && (

                    <div className="alert alert-info">

                        Aucune actualité disponible.

                    </div>

                )}

                {/* LISTE DES ARTICLES */}

                {!loading && !error && (

                    <div className="row g-4">

                        {filteredArticles.map(article => (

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

                                        <h2 className="h5 fw-bold">

                                            {article.title}

                                        </h2>

                                        {/* RÉSUMÉ */}

                                        <p className="card-text text-secondary">

                                            {truncateText(article.summary)}

                                        </p>

                                        {/* LIEN VERS L'ARTICLE */}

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

            </main>

            {/* PIED DE PAGE */}

            <footer className="bg-dark text-white text-center py-4">

                <p className="mb-0">
                    © {new Date().getFullYear()} ACTION MEPHI
                    — Tous droits réservés.
                </p>

            </footer>

        </div>

    );
}
