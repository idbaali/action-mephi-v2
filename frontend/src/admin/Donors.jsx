import React, { useEffect, useState } from "react";

// ==========================================
// VALEURS INITIALES DU FORMULAIRE
// ==========================================

const initialForm = {
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    address: "",
    postal_code: "",
    city: "",
    country: "France"
};

export default function Donors() {

    // ==========================================
    // 1. ÉTATS REACT
    // ==========================================

    const [donors, setDonors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);

    // Recherche et filtrage
    const [search, setSearch] = useState("");
    const [countryFilter, setCountryFilter] = useState("");

    // NOUVEAU : filtre par statut
    const [statusFilter, setStatusFilter] = useState("active");

    // Historique des dons
    const [history, setHistory] = useState(null);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [historyError, setHistoryError] = useState("");

    // ==========================================
    // 2. RÉCUPÉRATION DES DONATEURS
    // ==========================================

    async function loadDonors() {

        setLoading(true);

        try {

            const response = await fetch("/api/admin/donors", {
                credentials: "same-origin"
            });

            if (!response.ok) {

                throw new Error(
                    "Impossible de récupérer les donateurs."
                );

            }

            const data = await response.json();

            setDonors(data);

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);

        }
    }

    useEffect(() => {

        loadDonors();

    }, []);

    // ==========================================
    // 3. MODIFICATION DES CHAMPS
    // ==========================================

    function handleChange(event) {

        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));

    }

    // ==========================================
    // 4. OUVERTURE DU FORMULAIRE D'AJOUT
    // ==========================================

    function handleAdd() {

        setEditingId(null);
        setForm(initialForm);
        setError("");
        setSuccess("");
        setShowHistory(false);
        setHistory(null);
        setShowForm(true);

    }

    // ==========================================
    // 5. FERMETURE DU FORMULAIRE
    // ==========================================

    function handleCancel() {

        setShowForm(false);
        setForm(initialForm);
        setEditingId(null);
        setError("");

    }

    // ==========================================
    // 6. MODIFIER UN DONATEUR
    // ==========================================

    function handleEdit(donor) {

        setEditingId(donor.id);

        setForm({
            first_name: donor.first_name || "",
            last_name: donor.last_name || "",
            email: donor.email || "",
            phone: donor.phone || "",
            address: donor.address || "",
            postal_code: donor.postal_code || "",
            city: donor.city || "",
            country: donor.country || ""
        });

        setError("");
        setSuccess("");
        setShowHistory(false);
        setHistory(null);
        setShowForm(true);

    }

    // ==========================================
    // 7. NOUVEAU : ARCHIVER UN DONATEUR
    // ==========================================

    async function handleArchive(donor) {

        if (saving || historyLoading) return;

        // Demander une confirmation
        const confirmed = window.confirm(
            `Voulez-vous archiver ${donor.first_name} ${donor.last_name} ? Son historique sera conservé.`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");
        setSaving(true);

        try {

            // Envoyer une requête PATCH au backend
            const response = await fetch(
                `/api/admin/donors/${donor.id}/archive`,
                {
                    method: "PATCH",
                    credentials: "same-origin"
                }
            );

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "Impossible d'archiver le donateur."
                );

            }

            // Fermer les éventuels formulaires ouverts
            setForm(initialForm);
            setEditingId(null);
            setShowForm(false);
            setShowHistory(false);
            setHistory(null);

            // Afficher le message de confirmation
            setSuccess(data.message);

            // Actualiser la liste des donateurs
            await loadDonors();

        } catch (error) {

            setError(error.message);

        } finally {

            setSaving(false);

        }
    }

    // ==========================================
    // 8. NOUVEAU : RESTAURER UN DONATEUR
    // ==========================================

    async function handleRestore(donor) {

        if (saving || historyLoading) return;

        const confirmed = window.confirm(
            `Voulez-vous restaurer ${donor.first_name} ${donor.last_name} ?`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");
        setSaving(true);

        try {

            // Appeler la route de restauration
            const response = await fetch(
                `/api/admin/donors/${donor.id}/restore`,
                {
                    method: "PATCH",
                    credentials: "same-origin"
                }
            );

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "Impossible de restaurer le donateur."
                );

            }

            setForm(initialForm);
            setEditingId(null);
            setShowForm(false);
            setShowHistory(false);
            setHistory(null);

            setSuccess(data.message);

            // Actualiser la liste
            await loadDonors();

        } catch (error) {

            setError(error.message);

        } finally {

            setSaving(false);

        }
    }

    // ==========================================
    // 9. AJOUTER OU MODIFIER UN DONATEUR
    // ==========================================

    async function handleSubmit(event) {

        event.preventDefault();

        if (saving) return;

        setError("");
        setSuccess("");
        setSaving(true);

        try {

            const isEditing = editingId !== null;

            const url = isEditing
                ? `/api/admin/donors/${editingId}`
                : "/api/admin/donors";

            const method = isEditing ? "PUT" : "POST";

            const response = await fetch(url, {

                method: method,

                headers: {
                    "Content-Type": "application/json"
                },

                credentials: "same-origin",

                body: JSON.stringify(form)

            });

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "Une erreur est survenue."
                );

            }

            setSuccess(
                isEditing
                    ? "Donateur modifié avec succès."
                    : "Donateur ajouté avec succès."
            );

            setForm(initialForm);
            setEditingId(null);
            setShowForm(false);

            // Afficher les actifs après un nouvel ajout
            if (!isEditing) {
                setStatusFilter("active");
                setSearch("");
                setCountryFilter("");
            }

            await loadDonors();

        } catch (error) {

            setError(error.message);

        } finally {

            setSaving(false);

        }
    }

    // ==========================================
    // 10. HISTORIQUE DES DONS
    // ==========================================

    async function handleHistory(donor) {

        if (historyLoading || saving) return;

        setHistory(null);
        setHistoryError("");
        setHistoryLoading(true);
        setShowHistory(true);
        setShowForm(false);
        setEditingId(null);
        setForm(initialForm);
        setError("");
        setSuccess("");

        try {

            const response = await fetch(
                `/api/admin/donors/${donor.id}/donations`,
                {
                    method: "GET",
                    credentials: "same-origin"
                }
            );

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "Impossible de récupérer l'historique."
                );

            }

            setHistory(data);

        } catch (error) {

            setHistoryError(error.message);

        } finally {

            setHistoryLoading(false);

        }
    }

    // Fermer l'historique
    function closeHistory() {

        setShowHistory(false);
        setHistory(null);
        setHistoryError("");

    }

    // ==========================================
    // 11. FONCTIONS DE FORMATAGE
    // ==========================================

    // Formatage des montants
    function formatAmount(amount, currency = "EUR") {

        return new Intl.NumberFormat("fr-FR", {
            style: "currency",
            currency: currency
        }).format(Number(amount));

    }

    // Formatage des dates
    function formatDate(date) {

        if (!date) return "—";

        return new Date(date).toLocaleDateString("fr-FR");

    }

    // NOUVEAU : date et heure d'archivage
    function formatDateTime(date) {

        if (!date) return "—";

        return new Date(date).toLocaleString("fr-FR");

    }

    // Formatage des moyens de paiement
    function formatProvider(provider) {

        switch (provider) {

            case "paypal":
                return "PayPal";

            case "card":
                return "Carte bancaire";

            default:
                return provider || "—";

        }
    }

    // Formatage des statuts des dons
    function formatStatus(status) {

        switch (status) {

            case "paid":
                return "Payé";

            case "pending":
                return "En attente";

            case "failed":
                return "Échoué";

            case "cancelled":
            case "canceled":
                return "Annulé";

            case "refunded":
                return "Remboursé";

            default:
                return status || "Inconnu";

        }
    }

    // Couleurs Bootstrap des statuts
    function statusClass(status) {

        switch (status) {

            case "paid":
                return "bg-success";

            case "pending":
                return "bg-warning text-dark";

            case "failed":
                return "bg-danger";

            case "cancelled":
            case "canceled":
                return "bg-secondary";

            case "refunded":
                return "bg-info text-dark";

            default:
                return "bg-secondary";

        }
    }

    // ==========================================
    // 12. NOUVEAU : STATISTIQUES DES DONATEURS
    // ==========================================

    // Nombre total de donateurs
    const totalDonors = donors.length;

    // Donateurs dont archived_at est NULL
    const activeDonors = donors.filter(
        donor => !donor.archived_at
    ).length;

    // Donateurs possédant une date d'archivage
    const archivedDonors = donors.filter(
        donor => Boolean(donor.archived_at)
    ).length;

    // ==========================================
    // 13. CHAMPS DU FORMULAIRE
    // ==========================================

    const fields = [
        {
            name: "first_name",
            label: "Prénom",
            required: true,
            maxLength: 100
        },
        {
            name: "last_name",
            label: "Nom",
            required: true,
            maxLength: 100
        },
        {
            name: "email",
            label: "Adresse e-mail",
            type: "email",
            required: true,
            maxLength: 255
        },
        {
            name: "phone",
            label: "Téléphone",
            type: "tel",
            maxLength: 30
        },
        {
            name: "address",
            label: "Adresse postale",
            maxLength: 255
        },
        {
            name: "postal_code",
            label: "Code postal",
            maxLength: 20
        },
        {
            name: "city",
            label: "Ville",
            maxLength: 100
        },
        {
            name: "country",
            label: "Pays",
            maxLength: 100
        }
    ];

    // ==========================================
    // 14. RECHERCHE ET FILTRAGE
    // ==========================================

    // Liste des pays sans doublons
    const countries = [...new Set(
        donors.map(donor => donor.country).filter(Boolean)
    )].sort();

    const filteredDonors = donors.filter(donor => {

        const searchText = search.trim().toLowerCase();

        // Filtre de recherche
        const matchesSearch = [
            donor.first_name,
            donor.last_name,
            donor.email,
            donor.phone,
            donor.address,
            donor.postal_code,
            donor.city,
            donor.country
        ].some(value =>
            String(value ?? "")
                .toLowerCase()
                .includes(searchText)
        );

        // Filtre par pays
        const matchesCountry =
            countryFilter === "" ||
            donor.country === countryFilter;

        // NOUVEAU : filtre par statut
        const matchesStatus =
            statusFilter === "all" ||
            (
                statusFilter === "active" &&
                !donor.archived_at
            ) ||
            (
                statusFilter === "archived" &&
                Boolean(donor.archived_at)
            );

        // Les trois conditions doivent être respectées
        return (
            matchesSearch &&
            matchesCountry &&
            matchesStatus
        );

    });

    // ==========================================
    // 15. EXPORT CSV
    // ==========================================

    function exportCSV() {

        const headers = [
            "ID",
            "Nom",
            "Prénom",
            "Email",
            "Téléphone",
            "Adresse",
            "Code postal",
            "Ville",
            "Pays",
            "Statut",
            "Date d'archivage"
        ];

        // Exporter uniquement les donateurs affichés
        const rows = filteredDonors.map(donor => [
            donor.id,
            donor.last_name,
            donor.first_name,
            donor.email,
            donor.phone,
            donor.address,
            donor.postal_code,
            donor.city,
            donor.country,

            // NOUVEAU : statut du donateur
            donor.archived_at ? "Archivé" : "Actif",

            // NOUVEAU : date d'archivage
            donor.archived_at
                ? formatDateTime(donor.archived_at)
                : ""
        ]);

        // Sécuriser les cellules CSV
        function escapeCSV(value) {

            let text = String(value ?? "");

            // Protection contre les formules Excel
            if (/^\s*[=+\-@]|^[\t\r\n]/.test(text)) {

                text = "'" + text;

            }

            return `"${text.replace(/"/g, '""')}"`;

        }

        const csvContent = [headers, ...rows]
            .map(row => row.map(escapeCSV).join(";"))
            .join("\r\n");

        const blob = new Blob(
            ["\uFEFF", csvContent],
            {
                type: "text/csv;charset=utf-8;"
            }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download =
            `donateurs-action-mephi-${new Date()
                .toISOString()
                .slice(0, 10)}.csv`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

    }

    // ==========================================
    // 16. INTERFACE GRAPHIQUE
    // ==========================================

    return (

        <div className="container-fluid py-4">

            {/* EN-TÊTE */}

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <h2 className="mb-0">
                    Gestion des donateurs
                </h2>

                <button
                    type="button"
                    className="btn btn-success"
                    onClick={showForm ? handleCancel : handleAdd}
                    disabled={saving || historyLoading}
                >
                    {showForm
                        ? "Fermer le formulaire"
                        : "+ Ajouter un donateur"}
                </button>

            </div>

            {/* MESSAGES D'ERREUR */}

            {error && (

                <div className="alert alert-danger" role="alert">
                    {error}
                </div>

            )}

            {/* MESSAGES DE CONFIRMATION */}

            {success && (

                <div className="alert alert-success" role="status">
                    {success}
                </div>

            )}

            {/* NOUVEAU : STATISTIQUES DES DONATEURS */}

            <div className="row g-3 mb-4">

                {/* TOTAL */}

                <div className="col-md-4">

                    <div className="card shadow-sm border-primary h-100">

                        <div className="card-body">

                            <h6>Total des donateurs</h6>

                            <h2 className="text-primary mb-0">
                                {loading ? "—" : totalDonors}
                            </h2>

                        </div>

                    </div>

                </div>

                {/* DONATEURS ACTIFS */}

                <div className="col-md-4">

                    <div className="card shadow-sm border-success h-100">

                        <div className="card-body">

                            <h6>Donateurs actifs</h6>

                            <h2 className="text-success mb-0">
                                {loading ? "—" : activeDonors}
                            </h2>

                        </div>

                    </div>

                </div>

                {/* DONATEURS ARCHIVÉS */}

                <div className="col-md-4">

                    <div className="card shadow-sm border-warning h-100">

                        <div className="card-body">

                            <h6>Donateurs archivés</h6>

                            <h2 className="text-warning mb-0">
                                {loading ? "—" : archivedDonors}
                            </h2>

                        </div>

                    </div>

                </div>

            </div>

            {/* FORMULAIRE D'AJOUT ET DE MODIFICATION */}

            {showForm && (

                <div className="card shadow-sm mb-4">

                    <div className="card-header">

                        <h5 className="mb-0">

                            {editingId !== null
                                ? "Modifier le donateur"
                                : "Nouveau donateur"}

                        </h5>

                    </div>

                    <div className="card-body">

                        <form onSubmit={handleSubmit}>

                            <div className="row g-3">

                                {fields.map(field => (

                                    <div
                                        className="col-md-6"
                                        key={field.name}
                                    >

                                        <label
                                            className="form-label"
                                            htmlFor={field.name}
                                        >
                                            {field.label}
                                            {field.required && " *"}
                                        </label>

                                        <input
                                            id={field.name}
                                            type={field.type || "text"}
                                            name={field.name}
                                            className="form-control"
                                            value={form[field.name]}
                                            onChange={handleChange}
                                            required={field.required}
                                            maxLength={field.maxLength}
                                            disabled={saving}
                                        />

                                    </div>

                                ))}

                            </div>

                            {/* BOUTONS DU FORMULAIRE */}

                            <div className="d-flex justify-content-end gap-2 mt-4">

                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    disabled={saving}
                                    onClick={handleCancel}
                                >
                                    Annuler
                                </button>

                                <button
                                    type="submit"
                                    className="btn btn-success"
                                    disabled={saving}
                                >

                                    {saving
                                        ? "Enregistrement..."
                                        : editingId !== null
                                            ? "Enregistrer les modifications"
                                            : "Enregistrer"}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

            {/* HISTORIQUE DES DONS */}

            {showHistory && (

                <div className="card shadow-sm mb-4">

                    <div className="card-header d-flex flex-wrap justify-content-between align-items-center gap-2">

                        <h5 className="mb-0">

                            Historique des dons

                            {history?.donor && (
                                ` — ${history.donor.first_name} ${history.donor.last_name}`
                            )}

                        </h5>

                        <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm"
                            onClick={closeHistory}
                            disabled={historyLoading}
                        >
                            Fermer
                        </button>

                    </div>

                    <div className="card-body">

                        <div className="alert alert-info">
                            Historique des transactions de test.
                        </div>

                        {/* CHARGEMENT */}

                        {historyLoading && (

                            <p role="status">
                                Chargement de l'historique...
                            </p>

                        )}

                        {/* ERREUR HISTORIQUE */}

                        {historyError && (

                            <div className="alert alert-danger" role="alert">
                                {historyError}
                            </div>

                        )}

                        {/* CONTENU HISTORIQUE */}

                        {history && !historyLoading && (

                            <>

                                <p className="text-muted">
                                    Email : {history.donor.email}
                                </p>

                                {/* NOUVEAU : STATUT DU DONATEUR */}

                                {history.donor.archived_at && (

                                    <div className="alert alert-warning">

                                        Ce donateur est archivé depuis le{" "}

                                        {formatDateTime(
                                            history.donor.archived_at
                                        )}.

                                        Son historique reste disponible.

                                    </div>

                                )}

                                {/* STATISTIQUES INDIVIDUELLES */}

                                <div className="row g-3 mb-4">

                                    <div className="col-md-4">

                                        <div className="card border-primary h-100">

                                            <div className="card-body">

                                                <h6>
                                                    Nombre de transactions
                                                </h6>

                                                <h3 className="text-primary">

                                                    {history.donations.length}

                                                </h3>

                                            </div>

                                        </div>

                                    </div>

                                    {history.statistics.map(stat => (

                                        <div
                                            className="col-md-4"
                                            key={stat.currency}
                                        >

                                            <div className="card border-success h-100">

                                                <div className="card-body">

                                                    <h6>
                                                        Total payé ({stat.currency})
                                                    </h6>

                                                    <h3 className="text-success">

                                                        {formatAmount(
                                                            stat.total_amount,
                                                            stat.currency
                                                        )}

                                                    </h3>

                                                    <small className="text-muted">

                                                        {stat.total_donations} transaction(s), tous statuts confondus

                                                    </small>

                                                </div>

                                            </div>

                                        </div>

                                    ))}

                                </div>

                                {/* TABLEAU DES TRANSACTIONS */}

                                <div className="table-responsive">

                                    <table className="table table-hover align-middle">

                                        <thead className="table-light">

                                            <tr>
                                                <th>ID</th>
                                                <th>Date</th>
                                                <th>Montant</th>
                                                <th>Paiement</th>
                                                <th>Référence</th>
                                                <th>Statut</th>
                                            </tr>

                                        </thead>

                                        <tbody>

                                            {history.donations.length === 0 ? (

                                                <tr>

                                                    <td
                                                        colSpan="6"
                                                        className="text-center py-4 text-muted"
                                                    >

                                                        Aucun don de test associé à ce donateur.

                                                    </td>

                                                </tr>

                                            ) : (

                                                history.donations.map(donation => (

                                                    <tr key={donation.id}>

                                                        <td>
                                                            {donation.id}
                                                        </td>

                                                        <td>
                                                            {formatDate(donation.created_at)}
                                                        </td>

                                                        <td className="fw-bold">

                                                            {formatAmount(
                                                                donation.amount,
                                                                donation.currency
                                                            )}

                                                        </td>

                                                        <td>

                                                            {formatProvider(
                                                                donation.provider
                                                            )}

                                                        </td>

                                                        <td>

                                                            {donation.provider_reference || "—"}

                                                        </td>

                                                        <td>

                                                            <span
                                                                className={`badge ${statusClass(donation.status)}`}
                                                            >

                                                                {formatStatus(donation.status)}

                                                            </span>

                                                        </td>

                                                    </tr>

                                                ))

                                            )}

                                        </tbody>

                                    </table>

                                </div>

                            </>

                        )}

                    </div>

                </div>

            )}

            {/* RECHERCHE ET FILTRAGE */}

            <div className="card shadow-sm mb-4">

                <div className="card-body">

                    <div className="row g-3">

                        {/* RECHERCHE */}

                        <div className="col-md-4">

                            <label
                                className="form-label"
                                htmlFor="search"
                            >
                                Rechercher un donateur
                            </label>

                            <input
                                id="search"
                                type="search"
                                className="form-control"
                                placeholder="Nom, prénom, email, ville..."
                                value={search}
                                onChange={event =>
                                    setSearch(event.target.value)
                                }
                            />

                        </div>

                        {/* FILTRE PAR PAYS */}

                        <div className="col-md-3">

                            <label
                                className="form-label"
                                htmlFor="countryFilter"
                            >
                                Pays
                            </label>

                            <select
                                id="countryFilter"
                                className="form-select"
                                value={countryFilter}
                                onChange={event =>
                                    setCountryFilter(event.target.value)
                                }
                            >

                                <option value="">
                                    Tous les pays
                                </option>

                                {countries.map(country => (

                                    <option
                                        key={country}
                                        value={country}
                                    >
                                        {country}
                                    </option>

                                ))}

                            </select>

                        </div>

                        {/* NOUVEAU : FILTRE PAR STATUT */}

                        <div className="col-md-3">

                            <label
                                className="form-label"
                                htmlFor="statusFilter"
                            >
                                Statut
                            </label>

                            <select
                                id="statusFilter"
                                className="form-select"
                                value={statusFilter}
                                onChange={event =>
                                    setStatusFilter(event.target.value)
                                }
                            >

                                <option value="all">
                                    Tous les donateurs
                                </option>

                                <option value="active">
                                    Donateurs actifs
                                </option>

                                <option value="archived">
                                    Donateurs archivés
                                </option>

                            </select>

                        </div>

                        {/* RÉINITIALISER LES FILTRES */}

                        <div className="col-md-2 d-flex align-items-end">

                            <button
                                type="button"
                                className="btn btn-outline-secondary w-100"
                                onClick={() => {

                                    setSearch("");
                                    setCountryFilter("");
                                    setStatusFilter("active");

                                }}
                            >
                                Réinitialiser
                            </button>

                        </div>

                    </div>

                    {/* EXPORT CSV */}

                    <div className="mt-3">

                        <button
                            type="button"
                            className="btn btn-outline-success"
                            onClick={exportCSV}
                            disabled={
                                loading ||
                                saving ||
                                filteredDonors.length === 0
                            }
                        >
                            Exporter CSV
                        </button>

                    </div>

                    <p className="text-muted mt-3 mb-0">

                        {filteredDonors.length} résultat(s) sur {donors.length}

                    </p>

                </div>

            </div>

            {/* LISTE DES DONATEURS */}

            {loading ? (

                <p role="status">Chargement...</p>

            ) : (

                <div className="card shadow-sm">

                    <div className="card-body table-responsive">

                        <table className="table table-hover align-middle">

                            <thead className="table-light">

                                <tr>
                                    <th>Nom</th>
                                    <th>Prénom</th>
                                    <th>Email</th>
                                    <th>Téléphone</th>
                                    <th>Ville</th>
                                    <th>Pays</th>
                                    <th>Statut</th>
                                    <th>Date d'archivage</th>
                                    <th>Actions</th>
                                </tr>

                            </thead>

                            <tbody>

                                {filteredDonors.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan="9"
                                            className="text-center py-4"
                                        >

                                            Aucun donateur trouvé.

                                        </td>

                                    </tr>

                                ) : (

                                    filteredDonors.map(donor => (

                                        <tr
                                            key={donor.id}
                                            className={
                                                donor.archived_at
                                                    ? "table-light"
                                                    : ""
                                            }
                                        >

                                            <td>{donor.last_name}</td>

                                            <td>{donor.first_name}</td>

                                            <td>{donor.email}</td>

                                            <td>{donor.phone || "—"}</td>

                                            <td>{donor.city || "—"}</td>

                                            <td>{donor.country || "—"}</td>

                                            {/* NOUVEAU : STATUT */}

                                            <td>

                                                {donor.archived_at ? (

                                                    <span className="badge bg-warning text-dark">
                                                        Archivé
                                                    </span>

                                                ) : (

                                                    <span className="badge bg-success">
                                                        Actif
                                                    </span>

                                                )}

                                            </td>

                                            {/* NOUVEAU : DATE D'ARCHIVAGE */}

                                            <td>

                                                {formatDateTime(
                                                    donor.archived_at
                                                )}

                                            </td>

                                            {/* ACTIONS */}

                                            <td>

                                                <div className="d-flex flex-wrap gap-2">

                                                    {/* MODIFIER */}

                                                    <button
                                                        type="button"
                                                        className="btn btn-primary btn-sm"
                                                        onClick={() => handleEdit(donor)}
                                                        disabled={saving || historyLoading}
                                                    >
                                                        Modifier
                                                    </button>

                                                    {/* HISTORIQUE */}

                                                    <button
                                                        type="button"
                                                        className="btn btn-info btn-sm"
                                                        onClick={() => handleHistory(donor)}
                                                        disabled={saving || historyLoading}
                                                    >
                                                        Historique
                                                    </button>

                                                    {/* NOUVEAU : ARCHIVER OU RESTAURER */}

                                                    {donor.archived_at ? (

                                                        <button
                                                            type="button"
                                                            className="btn btn-success btn-sm"
                                                            onClick={() => handleRestore(donor)}
                                                            disabled={saving || historyLoading}
                                                        >
                                                            Restaurer
                                                        </button>

                                                    ) : (

                                                        <button
                                                            type="button"
                                                            className="btn btn-warning btn-sm"
                                                            onClick={() => handleArchive(donor)}
                                                            disabled={saving || historyLoading}
                                                        >
                                                            Archiver
                                                        </button>

                                                    )}

                                                </div>

                                            </td>

                                        </tr>

                                    ))

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

            )}

        </div>

    );

}