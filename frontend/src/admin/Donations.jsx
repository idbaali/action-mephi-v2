
import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Donations() {

    const navigate = useNavigate();

    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [provider, setProvider] = useState("all");
    const [status, setStatus] = useState("all");

    // Récupération des dons depuis notre API
    async function loadDonations() {

        setLoading(true);
        setError("");

        try {

            const response = await fetch("/api/admin/donations", {
                credentials: "same-origin"
            });

            if (response.status === 401) {
                navigate("/admin/login", { replace: true });
                return;
            }

            if (!response.ok) {
                throw new Error("Impossible de récupérer les dons.");
            }

            const data = await response.json();

            setDonations(data);

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);
        }
    }

    useEffect(() => {
        loadDonations();
    }, []);

    // Formatage des montants
    function formatEuro(amount) {

        return Number(amount).toLocaleString("fr-FR", {
            style: "currency",
            currency: "EUR"
        });
    }

    // Formatage des dates
    function formatDate(date) {

        return new Date(date).toLocaleString("fr-FR", {
            dateStyle: "short",
            timeStyle: "short"
        });
    }

    // Traduction des moyens de paiement
    function formatProvider(provider) {

        if (provider === "card") return "Carte bancaire";
        if (provider === "paypal") return "PayPal";

        return provider;
    }

    // Traduction des statuts
    function formatStatus(status) {

        const labels = {
            pending: "En attente",
            paid: "Payé",
            failed: "Échoué",
            refunded: "Remboursé"
        };

        return labels[status] || status;
    }

    // Couleurs des statuts
    function statusColor(status) {

        const colors = {
            pending: "bg-warning text-dark",
            paid: "bg-success",
            failed: "bg-danger",
            refunded: "bg-secondary"
        };

        return colors[status] || "bg-secondary";
    }

    // Recherche et filtrage
    const filteredDonations = donations.filter((donation) => {

        const term = search.trim().toLowerCase();

        const matchSearch =
            String(donation.id).includes(term) ||
            String(donation.amount).includes(term) ||
            formatProvider(donation.provider)
                .toLowerCase()
                .includes(term);

        const matchProvider =
            provider === "all" ||
            donation.provider === provider;

        const matchStatus =
            status === "all" ||
            donation.status === status;

        return matchSearch && matchProvider && matchStatus;
    });

    // Calcul du montant total filtré
    const total = filteredDonations.reduce(
        (sum, donation) => sum + Math.round(Number(donation.amount) * 100),
        0
    ) / 100;

    // Exportation CSV
    function exportCSV() {

        const headers = [
            "ID",
            "Montant",
            "Devise",
            "Paiement",
            "Statut",
            "Date",
            "Mode"
        ];

        const rows = filteredDonations.map((donation) => [
            donation.id,
            Number(donation.amount).toFixed(2).replace(".", ","),
            "EUR",
            formatProvider(donation.provider),
            formatStatus(donation.status),
            formatDate(donation.created_at),
            Number(donation.is_test) === 0 ? "RÉEL" : "TEST"
        ]);

        const csv = [headers, ...rows]
            .map((row) => row.map((value) => {
                const text = String(value);
                const safe = /^[=+\-@\t\r\n]/.test(text)
                    ? "'" + text
                    : text;
                return '"' + safe.replace(/"/g, '""') + '"';
            }).join(";"))
            .join("\r\n");

        const blob = new Blob(["\uFEFF" + csv], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "action-mephi-dons-test.csv";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    return (

        <div className="container-fluid bg-light min-vh-100 p-4">

            {/* En-tête */}

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>
                    <h1 className="fw-bold">
                        Gestion des dons
                    </h1>

                    <p className="text-muted">
                        Administration ACTION MEPHI
                    </p>
                </div>

                <div className="d-flex flex-wrap gap-2">

                    <Link
                        to="/admin"
                        className="btn btn-outline-secondary"
                    >
                        Tableau de bord
                    </Link>

                    <button
                        className="btn btn-primary"
                        onClick={loadDonations}
                        disabled={loading}
                    >
                        Actualiser
                    </button>

                    <button
                        className="btn btn-success"
                        onClick={exportCSV}
                        disabled={loading || !!error || filteredDonations.length === 0}
                    >
                        Exporter CSV
                    </button>

                </div>

            </div>

            {/* Information sur le mode test */}

            <div className={import.meta.env.VITE_STRIPE_MODE === "live"
            ? "alert alert-success"
            : "alert alert-warning"}>
            {import.meta.env.VITE_STRIPE_MODE === "live"
                ? "Mode production : paiements réels."
                : "Mode test : aucun paiement réel."}
        </div>

            {/* Statistiques */}

            <div className="row g-3 mb-4">

                <div className="col-md-4">

                    <div className="card shadow-sm border-0 p-3">

                        <h6>Total des dons sélectionnés</h6>

                        <h2 className="text-success">
                            {formatEuro(total)}
                        </h2>

                    </div>

                </div>

                <div className="col-md-4">

                    <div className="card shadow-sm border-0 p-3">

                        <h6>Transactions sélectionnées</h6>

                        <h2>{filteredDonations.length}</h2>

                    </div>

                </div>

                <div className="col-md-4">

                    <div className="card shadow-sm border-0 p-3">

                        <h6>Total des transactions</h6>

                        <h2>{donations.length}</h2>

                    </div>

                </div>

            </div>

            {/* Recherche et filtres */}

            <div className="card shadow-sm border-0 p-3 mb-4">

                <div className="row g-3">

                    <div className="col-md-6">

                        <label htmlFor="search" className="form-label">
                            Rechercher
                        </label>

                        <input
                            id="search"
                            type="search"
                            className="form-control"
                            placeholder="ID, montant ou paiement..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                    </div>

                    <div className="col-md-3">

                        <label htmlFor="provider" className="form-label">
                            Moyen de paiement
                        </label>

                        <select
                            id="provider"
                            className="form-select"
                            value={provider}
                            onChange={(e) => setProvider(e.target.value)}
                        >

                            <option value="all">
                                Tous les paiements
                            </option>

                            <option value="card">
                                Carte bancaire
                            </option>

                            <option value="paypal">
                                PayPal
                            </option>

                        </select>

                    </div>

                    <div className="col-md-3">

                        <label htmlFor="status" className="form-label">
                            Statut
                        </label>

                        <select
                            id="status"
                            className="form-select"
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                        >

                            <option value="all">Tous les statuts</option>
                            <option value="pending">En attente</option>
                            <option value="paid">Payé</option>
                            <option value="failed">Échoué</option>
                            <option value="refunded">Remboursé</option>

                        </select>

                    </div>

                </div>

            </div>

            {/* Chargement */}

            {loading && (
                <div className="alert alert-info" role="status">
                    Chargement des dons...
                </div>
            )}

            {/* Erreurs */}

            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}

            {/* Tableau des dons */}

            {!loading && !error && (

                <div className="card shadow-sm border-0">

                    <div className="table-responsive">

                        <table className="table table-hover align-middle mb-0">

                            <thead className="table-dark">

                                <tr>
                                    <th scope="col">ID</th>
                                    <th scope="col">Montant</th>
                                    <th scope="col">Paiement</th>
                                    <th scope="col">Statut</th>
                                    <th scope="col">Date</th>
                                    <th scope="col">Mode</th>
                                </tr>

                            </thead>

                            <tbody>

                                {filteredDonations.map((donation) => (

                                    <tr key={donation.id}>

                                        <td>#{donation.id}</td>

                                        <td className="fw-bold text-success">
                                            {formatEuro(donation.amount)}
                                        </td>

                                        <td>
                                            {formatProvider(donation.provider)}
                                        </td>

                                        <td>

                                            <span className={`badge ${statusColor(donation.status)}`}>

                                                {formatStatus(donation.status)}

                                            </span>

                                        </td>

                                        <td>
                                            {formatDate(donation.created_at)}
                                        </td>

                                        <td>

                                            <span className={Number(donation.is_test) === 0
        ? "badge bg-success"
        : "badge bg-info text-dark"}>
        {Number(donation.is_test) === 0 ? "RÉEL" : "TEST"}
    </span>

                                        </td>

                                    </tr>

                                ))}

                                {filteredDonations.length === 0 && (

                                    <tr>

                                        <td
                                            colSpan="6"
                                            className="text-center text-muted p-4"
                                        >
                                            Aucun don trouvé.
                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                    <div className="card-footer bg-white text-muted">

                        {filteredDonations.length} transaction(s)

                    </div>

                </div>

            )}

        </div>
    );
}
