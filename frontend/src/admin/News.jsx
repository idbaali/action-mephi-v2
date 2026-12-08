
import React, { useState, useEffect } from "react";

// ==========================================
// VALEURS INITIALES DU FORMULAIRE
// ==========================================

const initialForm = {
    title: "",
    summary: "",
    content: "",
    image_url: ""
};

export default function News() {

    // ==========================================
    // 1. ÉTATS REACT
    // ==========================================

    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [form, setForm] = useState(initialForm);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [preview, setPreview] = useState(null);

    // ==========================================
    // 2. RÉCUPÉRER LES ARTICLES
    // ==========================================

    async function loadNews() {

        setLoading(true);

        try {

            const response = await fetch("/api/admin/news", {
                credentials: "same-origin"
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Impossible de charger les articles."
                );
            }

            setArticles(data);

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);

        }
    }

    // Charger les articles au démarrage
    useEffect(() => {

        loadNews();

    }, []);

    // ==========================================
    // 3. GÉRER LES CHAMPS DU FORMULAIRE
    // ==========================================

    function handleChange(event) {

        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    // ==========================================
    // 4. AJOUTER UN ARTICLE
    // ==========================================

    function handleAdd() {

        setForm(initialForm);
        setEditingId(null);
        setShowForm(true);
        setPreview(null);
        setError("");
        setSuccess("");

    }

    // ==========================================
    // 5. ANNULER LE FORMULAIRE
    // ==========================================

    function handleCancel() {

        setForm(initialForm);
        setEditingId(null);
        setShowForm(false);

    }

    // ==========================================
    // 6. MODIFIER UN ARTICLE
    // ==========================================

    function handleEdit(article) {

        setEditingId(article.id);

        setForm({
            title: article.title || "",
            summary: article.summary || "",
            content: article.content || "",
            image_url: article.image_url || ""
        });

        setShowForm(true);
        setPreview(null);
        setError("");
        setSuccess("");

    }

    // ==========================================
    // 7. ENREGISTRER UN ARTICLE
    // ==========================================

    async function handleSubmit(event) {

        event.preventDefault();

        if (saving) return;

        setSaving(true);
        setError("");
        setSuccess("");

        try {

            // Déterminer s'il s'agit d'un ajout
            // ou d'une modification

            const isEditing = editingId !== null;

            const url = isEditing
                ? `/api/admin/news/${editingId}`
                : "/api/admin/news";

            const method = isEditing ? "PUT" : "POST";

            const response = await fetch(url, {

                method,

                credentials: "same-origin",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(form)

            });

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message || "Impossible d'enregistrer l'article."
                );
            }

            setSuccess(data.message);
            handleCancel();
            setStatusFilter("all");
            setSearch("");

            // Actualiser la liste
            await loadNews();

        } catch (error) {

            setError(error.message);

        } finally {

            setSaving(false);

        }
    }

    // ==========================================
    // 8. PUBLIER, DÉPUBLIER, ARCHIVER, RESTAURER
    // ==========================================

    async function handleAction(article, action) {

        if (saving) return;

        const actions = {
            publish: "publier",
            unpublish: "dépublier",
            archive: "archiver",
            restore: "restaurer"
        };

        if (!actions[action]) return;

        let message =
            `Voulez-vous ${actions[action]} cet article ?`;

        // Prévenir en cas de republication automatique
        if (
            action === "restore" &&
            article.status === "published"
        ) {
            message +=
                "\nCet article sera de nouveau visible sur le site public.";
        }

        if (!window.confirm(message)) return;

        setSaving(true);
        setError("");
        setSuccess("");

        try {

            const response = await fetch(
                `/api/admin/news/${article.id}/${action}`,
                {
                    method: "PATCH",
                    credentials: "same-origin"
                }
            );

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message || "Opération impossible."
                );
            }

            setSuccess(data.message);
            setPreview(null);
            handleCancel();

            await loadNews();

        } catch (error) {

            setError(error.message);

        } finally {

            setSaving(false);

        }
    }

    // ==========================================
    // 9. PRÉVISUALISER UN ARTICLE
    // ==========================================

    function handlePreview(article) {

        setPreview(article);
        setShowForm(false);

    }

    // ==========================================
    // 10. FORMATAGE DES DATES
    // ==========================================

    function formatDate(date) {

        if (!date) return "—";

        return new Date(date).toLocaleString("fr-FR");

    }

    // ==========================================
    // 11. VÉRIFICATION DES URL D'IMAGES
    // ==========================================

    function isSafeImageUrl(value) {

        if (!value) return false;

        try {

            return new URL(value).protocol === "https:";

        } catch {

            return false;

        }
    }

    // ==========================================
    // 12. STATISTIQUES
    // ==========================================

    const totalArticles = articles.length;

    const publishedArticles = articles.filter(
        article =>
            article.status === "published" &&
            !article.archived_at
    ).length;

    const draftArticles = articles.filter(
        article =>
            article.status === "draft" &&
            !article.archived_at
    ).length;

    const archivedArticles = articles.filter(
        article => Boolean(article.archived_at)
    ).length;

    const statistics = [
        {
            label: "Total des articles",
            value: totalArticles,
            color: "primary"
        },
        {
            label: "Articles publiés",
            value: publishedArticles,
            color: "success"
        },
        {
            label: "Brouillons",
            value: draftArticles,
            color: "secondary"
        },
        {
            label: "Articles archivés",
            value: archivedArticles,
            color: "warning"
        }
    ];

    // ==========================================
    // 13. RECHERCHE ET FILTRAGE
    // ==========================================

    const filteredArticles = articles.filter(article => {

        const keyword = search.trim().toLowerCase();

        const matchesSearch = [
            article.title,
            article.summary,
            article.content,
            article.slug
        ].some(value =>
            String(value ?? "")
                .toLowerCase()
                .includes(keyword)
        );

        const matchesStatus =
            statusFilter === "all" ||
            (
                statusFilter === "archived" &&
                Boolean(article.archived_at)
            ) ||
            (
                statusFilter === article.status &&
                !article.archived_at
            );

        return matchesSearch && matchesStatus;

    });

    // ==========================================
    // 14. INTERFACE GRAPHIQUE
    // ==========================================

    return (

        <div className="container-fluid py-4">

            {/* EN-TÊTE */}

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <h2 className="mb-0">
                    Gestion des actualités
                </h2>

                <button
                    className="btn btn-success"
                    onClick={showForm ? handleCancel : handleAdd}
                    disabled={saving}
                >
                    {showForm
                        ? "Fermer le formulaire"
                        : "+ Ajouter un article"}
                </button>

            </div>

            {/* MESSAGES */}

            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}

            {success && (
                <div className="alert alert-success" role="status">
                    {success}
                </div>
            )}

            {/* STATISTIQUES */}

            <div className="row g-3 mb-4">

                {statistics.map(stat => (

                    <div
                        className="col-sm-6 col-xl-3"
                        key={stat.label}
                    >

                        <div className={`card shadow-sm h-100 border-${stat.color}`}>

                            <div className="card-body">

                                <h6>{stat.label}</h6>

                                <h2 className={`text-${stat.color} mb-0`}>
                                    {loading ? "—" : stat.value}
                                </h2>

                            </div>

                        </div>

                    </div>

                ))}

            </div>

            {/* FORMULAIRE */}

            {showForm && (

                <div className="card shadow-sm mb-4">

                    <div className="card-header">

                        <h5 className="mb-0">
                            {editingId !== null
                                ? "Modifier l'article"
                                : "Nouvel article"}
                        </h5>

                    </div>

                    <div className="card-body">

                        <form onSubmit={handleSubmit}>

                            {/* TITRE */}

                            <div className="mb-3">

                                <label
                                    htmlFor="title"
                                    className="form-label"
                                >
                                    Titre de l'article *
                                </label>

                                <input
                                    id="title"
                                    type="text"
                                    name="title"
                                    className="form-control"
                                    value={form.title}
                                    onChange={handleChange}
                                    maxLength={255}
                                    required
                                    disabled={saving}
                                />

                            </div>

                            {/* RÉSUMÉ */}

                            <div className="mb-3">

                                <label
                                    htmlFor="summary"
                                    className="form-label"
                                >
                                    Résumé
                                </label>

                                <textarea
                                    id="summary"
                                    name="summary"
                                    className="form-control"
                                    rows="3"
                                    value={form.summary}
                                    onChange={handleChange}
                                    maxLength={1000}
                                    disabled={saving}
                                />

                            </div>

                            {/* CONTENU */}

                            <div className="mb-3">

                                <label
                                    htmlFor="content"
                                    className="form-label"
                                >
                                    Contenu de l'article *
                                </label>

                                <textarea
                                    id="content"
                                    name="content"
                                    className="form-control"
                                    rows="10"
                                    value={form.content}
                                    onChange={handleChange}
                                    maxLength={50000}
                                    required
                                    disabled={saving}
                                />

                            </div>

                            {/* IMAGE */}

                            <div className="mb-3">

                                <label
                                    htmlFor="image_url"
                                    className="form-label"
                                >
                                    URL de l'image
                                </label>

                                <input
                                    id="image_url"
                                    type="url"
                                    name="image_url"
                                    className="form-control"
                                    placeholder="https://exemple.com/image.jpg"
                                    value={form.image_url}
                                    onChange={handleChange}
                                    maxLength={500}
                                    disabled={saving}
                                />

                                <small className="text-muted">
                                    Utiliser une adresse HTTPS.
                                </small>

                            </div>

                            {/* APERÇU DE L'IMAGE */}

                            {isSafeImageUrl(form.image_url) && (

                                <img
                                    src={form.image_url}
                                    alt="Aperçu de l'article"
                                    className="img-fluid rounded mb-3"
                                    referrerPolicy="no-referrer"
                                    style={{
                                        maxHeight: "250px",
                                        objectFit: "contain"
                                    }}
                                />

                            )}

                            {/* BOUTONS */}

                            <div className="d-flex flex-wrap justify-content-end gap-2">

                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={handleCancel}
                                    disabled={saving}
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
                                            : "Enregistrer en brouillon"}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

            {/* PRÉVISUALISATION */}

            {preview && (

                <div className="card shadow-sm mb-4">

                    <div className="card-header d-flex justify-content-between align-items-center">

                        <h5 className="mb-0">
                            Prévisualisation
                        </h5>

                        <button
                            className="btn btn-outline-secondary btn-sm"
                            onClick={() => setPreview(null)}
                        >
                            Fermer
                        </button>

                    </div>

                    <div className="card-body">

                        {isSafeImageUrl(preview.image_url) && (

                            <img
                                src={preview.image_url}
                                alt={preview.title}
                                className="img-fluid rounded mb-4"
                                referrerPolicy="no-referrer"
                                style={{
                                    maxHeight: "350px",
                                    objectFit: "contain"
                                }}
                            />

                        )}

                        <h2>{preview.title}</h2>

                        <p className="lead">
                            {preview.summary}
                        </p>

                        <div style={{ whiteSpace: "pre-wrap" }}>
                            {preview.content}
                        </div>

                    </div>

                </div>

            )}

            {/* RECHERCHE ET FILTRES */}

            <div className="card shadow-sm mb-4">

                <div className="card-body">

                    <div className="row g-3">

                        <div className="col-md-6">

                            <label
                                htmlFor="search"
                                className="form-label"
                            >
                                Rechercher un article
                            </label>

                            <input
                                id="search"
                                type="search"
                                className="form-control"
                                placeholder="Titre, résumé, contenu..."
                                value={search}
                                onChange={event =>
                                    setSearch(event.target.value)
                                }
                            />

                        </div>

                        <div className="col-md-4">

                            <label
                                htmlFor="statusFilter"
                                className="form-label"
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
                                    Tous les articles
                                </option>

                                <option value="published">
                                    Articles publiés
                                </option>

                                <option value="draft">
                                    Brouillons
                                </option>

                                <option value="archived">
                                    Articles archivés
                                </option>

                            </select>

                        </div>

                        <div className="col-md-2 d-flex align-items-end">

                            <button
                                className="btn btn-outline-secondary w-100"
                                onClick={() => {
                                    setSearch("");
                                    setStatusFilter("all");
                                }}
                            >
                                Réinitialiser
                            </button>

                        </div>

                    </div>

                    <p className="text-muted mt-3 mb-0">
                        {filteredArticles.length} résultat(s)
                        sur {articles.length}
                    </p>

                </div>

            </div>

            {/* TABLEAU DES ARTICLES */}

            {loading ? (

                <p role="status">Chargement des actualités...</p>

            ) : (

                <div className="card shadow-sm">

                    <div className="card-body table-responsive">

                        <table className="table table-hover align-middle">

                            <thead className="table-light">

                                <tr>
                                    <th>Image</th>
                                    <th>Titre</th>
                                    <th>Statut</th>
                                    <th>Création</th>
                                    <th>Publication</th>
                                    <th>Actions</th>
                                </tr>

                            </thead>

                            <tbody>

                                {filteredArticles.length === 0 ? (

                                    <tr>
                                        <td
                                            colSpan="6"
                                            className="text-center py-4 text-muted"
                                        >
                                            Aucun article trouvé.
                                        </td>
                                    </tr>

                                ) : (

                                    filteredArticles.map(article => (

                                        <tr key={article.id}>

                                            {/* IMAGE */}

                                            <td>

                                                {isSafeImageUrl(article.image_url) ? (

                                                    <img
                                                        src={article.image_url}
                                                        alt=""
                                                        className="rounded"
                                                        referrerPolicy="no-referrer"
                                                        style={{
                                                            width: "80px",
                                                            height: "60px",
                                                            objectFit: "cover"
                                                        }}
                                                    />

                                                ) : (

                                                    <small className="text-muted">
                                                        Sans image
                                                    </small>

                                                )}

                                            </td>

                                            {/* TITRE */}

                                            <td>

                                                <strong>
                                                    {article.title}
                                                </strong>

                                                <div className="small text-muted">
                                                    {article.slug}
                                                </div>

                                            </td>

                                            {/* STATUT */}

                                            <td>

                                                {article.archived_at ? (

                                                    <span className="badge bg-warning text-dark">
                                                        Archivé
                                                    </span>

                                                ) : article.status === "published" ? (

                                                    <span className="badge bg-success">
                                                        Publié
                                                    </span>

                                                ) : (

                                                    <span className="badge bg-secondary">
                                                        Brouillon
                                                    </span>

                                                )}

                                            </td>

                                            <td>
                                                {formatDate(article.created_at)}
                                            </td>

                                            <td>
                                                {formatDate(article.published_at)}
                                            </td>

                                            {/* ACTIONS */}

                                            <td>

                                                <div className="d-flex flex-wrap gap-2">

                                                    <button
                                                        className="btn btn-info btn-sm"
                                                        onClick={() =>
                                                            handlePreview(article)
                                                        }
                                                        disabled={saving}
                                                    >
                                                        Aperçu
                                                    </button>

                                                    <button
                                                        className="btn btn-primary btn-sm"
                                                        onClick={() =>
                                                            handleEdit(article)
                                                        }
                                                        disabled={saving}
                                                    >
                                                        Modifier
                                                    </button>

                                                    {article.archived_at ? (

                                                        <button
                                                            className="btn btn-success btn-sm"
                                                            onClick={() =>
                                                                handleAction(article, "restore")
                                                            }
                                                            disabled={saving}
                                                        >
                                                            Restaurer
                                                        </button>

                                                    ) : (

                                                        <>

                                                            {article.status === "draft" ? (

                                                                <button
                                                                    className="btn btn-success btn-sm"
                                                                    onClick={() =>
                                                                        handleAction(article, "publish")
                                                                    }
                                                                    disabled={saving}
                                                                >
                                                                    Publier
                                                                </button>

                                                            ) : (

                                                                <button
                                                                    className="btn btn-outline-secondary btn-sm"
                                                                    onClick={() =>
                                                                        handleAction(article, "unpublish")
                                                                    }
                                                                    disabled={saving}
                                                                >
                                                                    Dépublier
                                                                </button>

                                                            )}

                                                            <button
                                                                className="btn btn-warning btn-sm"
                                                                onClick={() =>
                                                                    handleAction(article, "archive")
                                                                }
                                                                disabled={saving}
                                                            >
                                                                Archiver
                                                            </button>

                                                        </>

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
