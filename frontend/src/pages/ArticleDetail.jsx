
import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";

export default function ArticleDetail() {

    // ==========================================
    // 1. RÉCUPÉRER LE SLUG DE L'URL
    // ==========================================

    const { slug } = useParams();

    // ==========================================
    // 2. ÉTATS REACT
    // ==========================================

    const [article, setArticle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // ==========================================
    // 3. RÉCUPÉRER L'ARTICLE DEPUIS L'API
    // ==========================================

    useEffect(() => {

        const controller = new AbortController();

        async function loadArticle() {

            setLoading(true);
            setError("");
            setArticle(null);

            try {

                const response = await fetch(
                    `/api/news/${encodeURIComponent(slug)}`,
                    {
                        signal: controller.signal
                    }
                );

                if (response.status === 404) {

                    throw new Error(
                        "Cet article est introuvable ou n'est plus disponible."
                    );
                }

                if (!response.ok) {

                    throw new Error(
                        "Impossible de charger cet article."
                    );
                }

                const data = await response.json();

                setArticle(data);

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

        loadArticle();

        return () => controller.abort();

    }, [slug]);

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
    // 5. INTERFACE PUBLIQUE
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

            <main className="container py-5">

                {/* RETOUR AUX ACTUALITÉS */}

                <Link
                    to="/actualites"
                    className="btn btn-outline-primary mb-4"
                >
                    ← Retour aux actualités
                </Link>

                {/* CHARGEMENT */}

                {loading && (

                    <div className="text-center py-5" role="status">

                        <div className="spinner-border text-primary" />

                        <p className="mt-3">
                            Chargement de l'article...
                        </p>

                    </div>

                )}

                {/* ERREUR */}

                {error && (

                    <div className="alert alert-danger" role="alert">
                        {error}
                    </div>

                )}

                {/* ARTICLE COMPLET */}

                {!loading && !error && article && (

                    <article
                        className="card shadow-sm border-0 mx-auto"
                        style={{ maxWidth: "1000px" }}
                    >

                        <div className="card-body p-4 p-md-5">

                            {/* DATE */}

                            <p className="text-muted">

                                Publié le {formatDate(
                                    article.published_at
                                )}

                            </p>

                            {/* TITRE */}

                            <h1 className="fw-bold mb-4">

                                {article.title}

                            </h1>

                            {/* IMAGE */}

                            {article.image_url && (

                                <img
                                    src={article.image_url}
                                    alt={article.title}
                                    className="img-fluid rounded mb-4 w-100"
                                    referrerPolicy="no-referrer"
                                    style={{
                                        maxHeight: "550px",
                                        objectFit: "contain"
                                    }}
                                />

                            )}

                            {/* RÉSUMÉ */}

                            {article.summary && (

                                <p
                                    className="lead text-secondary"
                                    style={{ whiteSpace: "pre-wrap" }}
                                >
                                    {article.summary}
                                </p>

                            )}

                            <hr />

                            {/* CONTENU COMPLET */}

                            <div
                                className="fs-5"
                                style={{
                                    whiteSpace: "pre-wrap",
                                    lineHeight: "1.8",
                                    overflowWrap: "anywhere"
                                }}
                            >

                                {article.content}

                            </div>

                            {/* SOUTENIR L'ASSOCIATION */}

                            <section className="bg-light rounded p-4 mt-5 text-center">

                                <h2 className="h4 fw-bold">

                                    Soutenez nos actions

                                </h2>

                                <p>

                                    Ensemble, construisons
                                    un avenir meilleur.

                                </p>

                                <Link
                                    to="/faire-un-don"
                                    className="btn btn-success btn-lg"
                                >
                                    Faire un don
                                </Link>

                                <p className="small text-muted mt-2 mb-0">
                                    Formulaire de démonstration :
                                    aucun prélèvement réel.
                                </p>

                            </section>

                        </div>

                    </article>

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
