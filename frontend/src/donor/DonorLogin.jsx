
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

// ==========================================
// CONNEXION À L'ESPACE DONATEUR
// ==========================================

export default function DonorLogin() {

    const navigate = useNavigate();

    // Informations de connexion
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    // États du formulaire
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // ==========================================
    // CONNEXION DU DONATEUR
    // ==========================================

    async function handleSubmit(event) {

        event.preventDefault();

        if (loading) return;

        setError("");
        setLoading(true);

        try {

            const response = await fetch(
                "/api/donor/login",
                {
                    method: "POST",

                    credentials: "same-origin",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email: email.trim().toLowerCase(),
                        password: password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "Impossible de vous connecter."
                );
            }

            // Redirection vers l'espace privé
            navigate("/espace-donateur", {
                replace: true
            });

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);
        }
    }

    // ==========================================
    // AFFICHAGE DE LA PAGE
    // ==========================================

    return (

        <>

            {/* Menu principal du site */}

            <Navbar />

            {/* Conteneur principal */}

            <main
                className="bg-light py-5"
                style={{
                    minHeight: "80vh"
                }}
            >

                <div className="container">

                    <div className="row justify-content-center">

                        <div className="col-12 col-sm-10 col-md-7 col-lg-5">

                            {/* Carte de connexion */}

                            <div
                                className="card border-0 shadow mx-auto"
                                style={{
                                    maxWidth: "460px",
                                    borderRadius: "12px"
                                }}
                            >

                                <div className="card-body p-4 p-md-5">

                                    {/* Titre */}

                                    <h1
                                        className="text-center fs-4 fw-bold mb-3"
                                        style={{
                                            color: "#123954"
                                        }}
                                    >

                                        ESPACE DONATEUR

                                    </h1>

                                    <p className="text-center text-muted mb-4">

                                        Connectez-vous à votre
                                        espace personnel.

                                    </p>

                                    {/* Message d'erreur */}

                                    {error && (

                                        <div
                                            className="alert alert-danger"
                                            role="alert"
                                        >

                                            {error}

                                        </div>

                                    )}

                                    {/* Formulaire de connexion */}

                                    <form onSubmit={handleSubmit}>

                                        <fieldset disabled={loading}>

                                            {/* Adresse email */}

                                            <div className="mb-3">

                                                <label
                                                    htmlFor="donor-email"
                                                    className="form-label fw-semibold"
                                                >

                                                    Adresse e-mail

                                                </label>

                                                <input
                                                    type="email"
                                                    id="donor-email"
                                                    className="form-control form-control-lg fs-6"
                                                    placeholder="Votre adresse e-mail"
                                                    value={email}
                                                    onChange={(event) =>
                                                        setEmail(event.target.value)
                                                    }
                                                    autoComplete="email"
                                                    required
                                                />

                                            </div>

                                            {/* Mot de passe */}

                                            <div className="mb-4">

                                                <label
                                                    htmlFor="donor-password"
                                                    className="form-label fw-semibold"
                                                >

                                                    Mot de passe

                                                </label>

                                                <input
                                                    type="password"
                                                    id="donor-password"
                                                    className="form-control form-control-lg fs-6"
                                                    placeholder="Votre mot de passe"
                                                    value={password}
                                                    onChange={(event) =>
                                                        setPassword(event.target.value)
                                                    }
                                                    autoComplete="current-password"
                                                    required
                                                />

                                            </div>

                                            {/* Bouton de connexion */}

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
                                                    ? "Connexion en cours..."
                                                    : "SE CONNECTER"}

                                            </button>

                                        </fieldset>

                                    </form>

                                    <hr className="my-4" />

                                    {/* Inscription du donateur */}

                                    <p className="text-center text-muted mb-3">

                                        Vous n'avez pas encore de compte ?

                                    </p>

                                    <Link
                                        to="/espace-donateur/inscription"
                                        className="btn btn-outline-primary w-100 py-2 fw-semibold"
                                    >

                                        CRÉER MON COMPTE

                                    </Link>

                                    {/* Retour à l'accueil */}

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

                    </div>

                </div>

            </main>

        </>

    );
}
