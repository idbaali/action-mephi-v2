
import React, { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

// ==========================================
// INSCRIPTION DU DONATEUR
// ==========================================

export default function DonorRegister() {

    // Informations du formulaire
    const [form, setForm] = useState({
        first_name: "",
        last_name: "",
        email: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Modification des champs
    function handleChange(event) {

        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    // Envoi de la demande d'inscription
    async function handleSubmit(event) {

        event.preventDefault();

        if (loading) return;

        setError("");
        setSuccess("");

        if (
            !form.first_name.trim() ||
            !form.last_name.trim() ||
            !form.email.trim()
        ) {
            setError("Veuillez remplir tous les champs.");
            return;
        }

        setLoading(true);

        try {

            const response = await fetch(
                "/api/donor/register",
                {
                    method: "POST",
                    credentials: "same-origin",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        first_name: form.first_name.trim(),
                        last_name: form.last_name.trim(),
                        email: form.email.trim().toLowerCase()
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Inscription impossible."
                );
            }

            setSuccess(data.message);

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);
        }
    }

    // ==========================================
    // AFFICHAGE BOOTSTRAP
    // ==========================================

    return (

        <>

            <Navbar />

            <main
                className="bg-light py-5"
                style={{ minHeight: "80vh" }}
            >

                <div className="container">

                    <div
                        className="card border-0 shadow mx-auto"
                        style={{
                            maxWidth: "460px",
                            borderRadius: "12px"
                        }}
                    >

                        <div className="card-body p-4 p-md-5">

                            <h1
                                className="text-center fs-4 fw-bold mb-3"
                                style={{ color: "#123954" }}
                            >
                                CRÉER MON COMPTE
                            </h1>

                            <p className="text-center text-muted mb-4">
                                Rejoignez notre communauté solidaire.
                            </p>

                            {error && (
                                <div
                                    className="alert alert-danger"
                                    role="alert"
                                >
                                    {error}
                                </div>
                            )}

                            {success && (
                                <div
                                    className="alert alert-success"
                                    role="status"
                                >
                                    <h5>Demande enregistrée</h5>

                                    <p>{success}</p>

                                    <p className="mb-0">
                                        Vérifiez votre boîte e-mail
                                        et vos courriers indésirables.
                                        Le lien est valable 30 minutes.
                                    </p>
                                </div>
                            )}

                            {!success && (

                                <form onSubmit={handleSubmit}>

                                    <fieldset disabled={loading}>

                                        {/* Prénom */}

                                        <div className="mb-3">

                                            <label
                                                htmlFor="first_name"
                                                className="form-label fw-semibold"
                                            >
                                                Prénom
                                            </label>

                                            <input
                                                type="text"
                                                id="first_name"
                                                name="first_name"
                                                className="form-control"
                                                value={form.first_name}
                                                onChange={handleChange}
                                                autoComplete="given-name"
                                                maxLength={100}
                                                required
                                            />

                                        </div>

                                        {/* Nom */}

                                        <div className="mb-3">

                                            <label
                                                htmlFor="last_name"
                                                className="form-label fw-semibold"
                                            >
                                                Nom
                                            </label>

                                            <input
                                                type="text"
                                                id="last_name"
                                                name="last_name"
                                                className="form-control"
                                                value={form.last_name}
                                                onChange={handleChange}
                                                autoComplete="family-name"
                                                maxLength={100}
                                                required
                                            />

                                        </div>

                                        {/* Adresse e-mail */}

                                        <div className="mb-4">

                                            <label
                                                htmlFor="email"
                                                className="form-label fw-semibold"
                                            >
                                                Adresse e-mail
                                            </label>

                                            <input
                                                type="email"
                                                id="email"
                                                name="email"
                                                className="form-control"
                                                value={form.email}
                                                onChange={handleChange}
                                                autoComplete="email"
                                                maxLength={255}
                                                required
                                            />

                                        </div>

                                        {/* Bouton d'inscription */}

                                        <button
                                            type="submit"
                                            className="btn btn-primary w-100 py-3 fw-bold"
                                            style={{
                                                backgroundColor: "#168bab",
                                                borderColor: "#168bab"
                                            }}
                                            disabled={loading}
                                        >
                                            {loading
                                                ? "Inscription en cours..."
                                                : "CRÉER MON COMPTE"}
                                        </button>

                                    </fieldset>

                                </form>

                            )}

                            <hr className="my-4" />

                            <p className="text-center text-muted">
                                Vous avez déjà un compte ?
                            </p>

                            <Link
                                to="/espace-donateur/connexion"
                                className="btn btn-outline-primary w-100"
                            >
                                SE CONNECTER
                            </Link>

                            <div className="text-center mt-4">

                                <Link
                                    to="/"
                                    className="text-decoration-none"
                                >
                                    ← Retour à l'accueil
                                </Link>

                            </div>

                        </div>

                    </div>

                </div>

            </main>

        </>

    );
}
