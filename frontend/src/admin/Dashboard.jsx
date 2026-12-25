import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {

    const navigate = useNavigate();

    // États React
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Récupération des statistiques
    async function loadStats() {

        setLoading(true);
        setError("");

        try {

            const response = await fetch("/api/admin/stats", {
                credentials: "same-origin",
                cache: "no-store"
            });

            // Vérification de la session
            if (response.status === 401) {

                navigate("/admin/login", {
                    replace: true
                });

                return;
            }

            if (!response.ok) {
                throw new Error("Erreur de récupération");
            }

            const data = await response.json();

            setStats(data);

        } catch (error) {

            setError(
                "Impossible de récupérer les statistiques."
            );

        } finally {

            setLoading(false);
        }
    }

    // Chargement automatique
    useEffect(() => {
        loadStats();
    }, []);

    // Formatage des montants en euros
    function formatEuro(amount) {

        return Number(amount).toLocaleString("fr-FR", {
            style: "currency",
            currency: "EUR"
        });
    }

    return (

        <div className="container-fluid">

            {/* En-tête */}

            <div className="d-flex flex-wrap justify-content-between align-items-center mb-3">

                <h1 className="fw-bold">
                    Tableau de bord
                </h1>

                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={loadStats}
                    disabled={loading}
                >
                    {loading
                        ? "Chargement..."
                        : "Actualiser"}
                </button>

            </div>

            <p className="text-muted">
                Bienvenue dans l'administration
                d'ACTION MEPHI.
            </p>

            {/* Information sur le mode test */}

            <div className={import.meta.env.VITE_STRIPE_MODE === "live"
            ? "alert alert-success"
            : "alert alert-warning"}>
            {import.meta.env.VITE_STRIPE_MODE === "live"
                ? "Mode production : paiements réels."
                : "Mode test : aucun paiement réel."}
        </div>

            {/* Chargement */}

            {loading && (

                <div className="alert alert-info" role="status">
                    Chargement des statistiques...
                </div>

            )}

            {/* Gestion des erreurs */}

            {error && (

                <div className="alert alert-danger" role="alert">
                    {error}
                </div>

            )}

            {/* Statistiques */}

            {!loading && !error && stats && (

                <div className="row g-3 mt-3">

                    {/* Total des dons */}

                    <div className="col-md-6 col-xl-3">

                        <div className="card shadow-sm border-0 p-3 h-100">

                            <h6>Dons simulés</h6>

                            <h2 className="text-success fw-bold">
                                {formatEuro(stats.total_amount)}
                            </h2>

                        </div>

                    </div>

                    {/* Nombre de transactions */}

                    <div className="col-md-6 col-xl-3">

                        <div className="card shadow-sm border-0 p-3 h-100">

                            <h6>Transactions de test</h6>

                            <h2 className="fw-bold">
                                {stats.total_donations}
                            </h2>

                        </div>

                    </div>

                    {/* Carte bancaire */}

                    <div className="col-md-6 col-xl-3">

                        <div className="card shadow-sm border-0 p-3 h-100">

                            <h6>Carte bancaire (test)</h6>

                            <h2 className="fw-bold">
                                {formatEuro(stats.card_amount)}
                            </h2>

                        </div>

                    </div>

                    {/* PayPal */}

                    <div className="col-md-6 col-xl-3">

                        <div className="card shadow-sm border-0 p-3 h-100">

                            <h6>PayPal (test)</h6>

                            <h2 className="fw-bold">
                                {formatEuro(stats.paypal_amount)}
                            </h2>

                        </div>

                    </div>

                </div>

            )}

        </div>
    );
}