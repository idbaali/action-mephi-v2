import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

// ==========================================
// VALEURS INITIALES DU FORMULAIRE
// ==========================================

const initialForm = {
    first_name: "",
    last_name: "",
    email: "",
    amount: 50,
    method: "card"
};

// ==========================================
// COMPOSANT RÉUTILISABLE
// ==========================================

export default function DonationForm({
    embedded = false
}) {

    // ==========================================
    // 1. GESTION DES ÉTATS REACT
    // ==========================================

    const [form, setForm] = useState(initialForm);

    const [loading, setLoading] = useState(false);

    const [success, setSuccess] = useState("");

    const [error, setError] = useState("");

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const orderId = params.get("token");

        if (params.get("paypal") !== "success" || !orderId) {
            return;
        }

        setLoading(true);

        fetch("/api/donations/paypal/capture", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ orderId })
        })
        .then(async response => {
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setSuccess(data.message);

            const url = new URL(window.location.href);
            url.searchParams.delete("paypal");
            url.searchParams.delete("token");
            url.searchParams.delete("PayerID");
            window.history.replaceState({}, "", url);
        })
        .catch(error => setError(error.message))
        .finally(() => setLoading(false));

    }, []);


    // Montants proposés
    const amounts = [10, 20, 50, 100, 200];

    // ==========================================
    // 2. MODIFICATION DES CHAMPS
    // ==========================================

    function handleChange(event) {

        const { name, value } = event.target;

        setForm(previousForm => ({
            ...previousForm,
            [name]: value
        }));

        setError("");
        setSuccess("");

    }

    // ==========================================
    // 3. SÉLECTION DU MONTANT
    // ==========================================

    function handleAmount(amount) {

        setForm(previousForm => ({
            ...previousForm,
            amount: amount
        }));

        setError("");
        setSuccess("");

    }

    // ==========================================
    // 4. ENVOI DU FORMULAIRE
    // ==========================================

    async function handleSubmit(event) {

        // Empêcher le rechargement de la page
        event.preventDefault();

        // Empêcher les envois multiples
        if (loading) {
            return;
        }

        setError("");
        setSuccess("");

        // Conversion du montant en nombre
        const amount = Number(form.amount);

        // Vérification des champs obligatoires
        if (
            !form.first_name.trim() ||
            !form.last_name.trim() ||
            !form.email.trim()
        ) {

            setError(
                "Veuillez remplir tous les champs obligatoires."
            );

            return;

        }

        // Vérification de l'adresse email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(form.email.trim())) {

            setError("Adresse email invalide.");

            return;

        }

        // Vérification du montant
        if (
            !Number.isFinite(amount) ||
            amount < 1 ||
            amount > 10000 ||
            Math.abs(
                amount * 100 - Math.round(amount * 100)
            ) > 1e-7
        ) {

            setError(
                "Le montant doit être compris entre 1 € et 10 000 €, avec deux décimales maximum."
            );

            return;

        }

        // Vérification du moyen de paiement
        if (!["card", "paypal"].includes(form.method)) {

            setError("Moyen de paiement invalide.");

            return;

        }

        // Activer le chargement
        setLoading(true);

        try {

            // Communication avec le backend Express
            const response = await fetch(
                "/api/donations/checkout",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        first_name: form.first_name.trim(),
                        last_name: form.last_name.trim(),
                        email: form.email.trim().toLowerCase(),
                        amount: amount,
                        method: form.method
                    })
                }
            );

            // Récupération de la réponse du serveur
            const data = await response.json();

            // Vérification du résultat
            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "Impossible d'enregistrer le don."
                );

            }

            // Message de confirmation
            
            if (data.checkoutUrl) {
                window.location.assign(data.checkoutUrl);
                return;
            }

            setSuccess(data.message);

            // Réinitialisation du formulaire
            setForm(initialForm);

        } catch (error) {

            setError(
                error.message ||
                "Impossible de joindre le serveur."
            );

        } finally {

            // Désactiver le chargement
            setLoading(false);

        }

    }

    // ==========================================
    // 5. FORMATAGE DU MONTANT EN EUROS
    // ==========================================

    function formatAmount(amount) {

        return new Intl.NumberFormat("fr-FR", {
            style: "currency",
            currency: "EUR"
        }).format(amount);

    }

    // ==========================================
    // 6. CONTENU DU FORMULAIRE
    // ==========================================

    const formContent = (

        <div className="donation shadow-sm">

            <h2 className="mb-3">
                Faire un don
            </h2>

            {/* Avertissement de simulation */}
            {import.meta.env.VITE_STRIPE_MODE !== "live" && (


            <div
                className="alert alert-warning"
                role="note"
            >

                Mode démonstration :
                aucun paiement réel.

            </div>
            )}

            {/* Message de succès */}

            {success && (

                <div
                    className="alert alert-success"
                    role="status"
                >
                    {success}
                </div>

            )}

            {/* Message d'erreur */}

            {error && (

                <div
                    className="alert alert-danger"
                    role="alert"
                >
                    {error}
                </div>

            )}

            <form onSubmit={handleSubmit}>

                <fieldset disabled={loading}>

                    {/* ==========================================
                        INFORMATIONS DU DONATEUR
                    ========================================== */}

                    <h3 className="h5 mb-4">
                        1. Vos informations
                    </h3>

                    <div className="row">

                        {/* Prénom */}

                        <div className="col-md-6 mb-3">

                            <label
                                htmlFor="first_name"
                                className="form-label"
                            >
                                Prénom *
                            </label>

                            <input
                                type="text"
                                id="first_name"
                                name="first_name"
                                className="form-control"
                                value={form.first_name}
                                onChange={handleChange}
                                placeholder="Votre prénom"
                                autoComplete="given-name"
                                maxLength={100}
                                required
                            />

                        </div>

                        {/* Nom */}

                        <div className="col-md-6 mb-3">

                            <label
                                htmlFor="last_name"
                                className="form-label"
                            >
                                Nom *
                            </label>

                            <input
                                type="text"
                                id="last_name"
                                name="last_name"
                                className="form-control"
                                value={form.last_name}
                                onChange={handleChange}
                                placeholder="Votre nom"
                                autoComplete="family-name"
                                maxLength={100}
                                required
                            />

                        </div>

                    </div>

                    {/* Adresse email */}

                    <div className="mb-4">

                        <label
                            htmlFor="email"
                            className="form-label"
                        >
                            Adresse email *
                        </label>

                        <input
                            type="email"
                            id="email"
                            name="email"
                            className="form-control"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="exemple@email.com"
                            autoComplete="email"
                            maxLength={255}
                            required
                        />

                    </div>

                    <hr className="my-4" />

                    {/* ==========================================
                        MONTANT DU DON
                    ========================================== */}

                    <h3 className="h5 mb-3">
                        2. Montant de votre don
                    </h3>

                    <fieldset>

                        <legend className="h6">
                            Choisissez un montant
                        </legend>

                        <div className="d-flex flex-wrap gap-2 mb-3">

                            {amounts.map(amount => (

                                <button
                                    key={amount}
                                    type="button"
                                    aria-pressed={
                                        Number(form.amount) === amount
                                    }
                                    className={
                                        Number(form.amount) === amount
                                            ? "btn btn-primary"
                                            : "btn btn-outline-primary"
                                    }
                                    onClick={() =>
                                        handleAmount(amount)
                                    }
                                >

                                    {amount} €

                                </button>

                            ))}

                        </div>

                    </fieldset>

                    {/* Montant personnalisé */}

                    <div className="mb-4">

                        <label
                            htmlFor="amount"
                            className="form-label"
                        >
                            Montant en euros
                        </label>

                        <div className="input-group">

                            <input
                                type="number"
                                id="amount"
                                name="amount"
                                className="form-control"
                                value={form.amount}
                                onChange={handleChange}
                                min="1"
                                max="10000"
                                step="0.01"
                                required
                            />

                            <span className="input-group-text">
                                €
                            </span>

                        </div>

                    </div>

                    <hr className="my-4" />

                    {/* ==========================================
                        MOYEN DE PAIEMENT
                    ========================================== */}

                    <fieldset className="mb-4">

                        <legend className="h5 mb-3">
                            3. Moyen de paiement
                        </legend>

                        {/* Carte bancaire */}

                        <div className="form-check border rounded p-3 ps-5 mb-3">

                            <input
                                type="radio"
                                id="card"
                                name="method"
                                value="card"
                                className="form-check-input"
                                checked={
                                    form.method === "card"
                                }
                                onChange={handleChange}
                                required
                            />

                            <label
                                htmlFor="card"
                                className="form-check-label"
                            >
                                Carte bancaire
                            </label>

                        </div>

                        {/* PayPal */}

                        <div className="form-check border rounded p-3 ps-5">

                            <input
                                type="radio"
                                id="paypal"
                                name="method"
                                value="paypal"
                                className="form-check-input"
                                checked={
                                    form.method === "paypal"
                                }
                                onChange={handleChange}
                                required
                            />

                            <label
                                htmlFor="paypal"
                                className="form-check-label"
                            >
                                PayPal
                            </label>

                        </div>

                    </fieldset>

                    {/* ==========================================
                        RÉCAPITULATIF DU DON
                    ========================================== */}

                    <div className="bg-light rounded p-3 mb-4">

                        <div className="d-flex justify-content-between">

                            <span>
                                Montant du don
                            </span>

                            <strong className="text-primary">

                                {formatAmount(
                                    Number(form.amount) || 0
                                )}

                            </strong>

                        </div>

                        <div className="d-flex justify-content-between mt-2">

                            <span>
                                Moyen de paiement
                            </span>

                            <strong>

                                {form.method === "card"
                                    ? "Carte bancaire"
                                    : "PayPal"
                                }

                            </strong>

                        </div>

                    </div>

                    {/* Bouton de validation */}

                    <button
                        type="submit"
                        className="btn btn-success btn-lg w-100"
                        disabled={loading}
                    >

                        {loading
                            ? "Enregistrement en cours..."
                            : `${import.meta.env.VITE_STRIPE_MODE === "live" ? "Faire un don de" : "Simuler un don de"} ${formatAmount(
                                Number(form.amount) || 0
                            )}`
                        }

                    </button>

                </fieldset>

                <p className="text-center text-muted small mt-3 mb-0">

                    {import.meta.env.VITE_STRIPE_MODE === "live"
        ? "Votre don sera effectué via un paiement sécurisé par carte bancaire ou PayPal."
        : "Aucun prélèvement bancaire ne sera effectué."}

                </p>

            </form>

        </div>

    );

    // ==========================================
    // 7. AFFICHAGE DANS LA PAGE D'ACCUEIL
    // ==========================================

    if (embedded) {

        return formContent;

    }

    // ==========================================
    // 8. AFFICHAGE DANS UNE PAGE INDÉPENDANTE
    // ==========================================

    return (

        <main className="bg-light min-vh-100 py-5">

            <div className="container">

                {/* Retour à l'accueil */}

                <Link
                    to="/"
                    className="btn btn-outline-secondary mb-4"
                >

                    ← Retour à l'accueil

                </Link>

                {/* Présentation */}

                <div className="text-center mb-5">

                    <h1 className="fw-bold text-primary">
                        Soutenez ACTION MEPHI
                    </h1>

                    <p className="lead">

                        Ensemble, améliorons les conditions
                        de vie des personnes en situation
                        de handicap et des enfants orphelins.

                    </p>

                </div>

                {/* Formulaire réutilisé */}

                {formContent}

            </div>

        </main>

    );

}