
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

// ==========================================
// ACTIVATION DU COMPTE DONATEUR
// ==========================================

export default function DonorVerify() {

    const navigate = useNavigate();

    // Récupération du token sécurisé depuis le lien
    const [token] = useState(() => {

        const params = new URLSearchParams(
            window.location.hash.substring(1)
        );

        return params.get("token") || "";
    });

    // Retirer le token de la barre d'adresse
    useEffect(() => {

        if (window.location.hash) {

            navigate(
                "/espace-donateur/verification",
                { replace: true }
            );
        }

    }, [navigate]);

    // Informations du formulaire
    const [password, setPassword] = useState("");
    const [confirmation, setConfirmation] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Vérification du format du token
    const validToken = /^[a-f0-9]{64}$/.test(token);

    // ==========================================
    // ACTIVATION DU COMPTE
    // ==========================================

    async function handleSubmit(event) {

        event.preventDefault();

        if (loading) return;

        setError("");

        if (!validToken) {
            setError("Lien de vérification invalide.");
            return;
        }

        // Vérifier la longueur du mot de passe
        if (
            password.length < 12 ||
            new TextEncoder().encode(password).length > 72
        ) {
            setError(
                "Le mot de passe doit contenir au moins 12 caractères et ne pas dépasser 72 octets."
            );
            return;
        }

        // Vérifier la confirmation
        if (password !== confirmation) {

            setError(
                "Les mots de passe ne correspondent pas."
            );

            return;
        }

        setLoading(true);

        try {

            const response = await fetch(
                "/api/donor/verify",
                {
                    method: "POST",
                    credentials: "same-origin",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        token: token,
                        password: password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message || "Activation impossible."
                );
            }

            setSuccess(data.message);

            setPassword("");
            setConfirmation("");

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
                                ACTIVER MON COMPTE
                            </h1>

                            <p className="text-center text-muted mb-4">
                                Créez votre mot de passe sécurisé.
                            </p>

                            {!validToken && (

                                <div
                                    className="alert alert-danger"
                                    role="alert"
                                >
                                    Lien de vérification invalide.
                                    Veuillez rouvrir le lien reçu
                                    par e-mail.
                                </div>

                            )}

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

                                    <h5>Compte activé !</h5>

                                    <p>{success}</p>

                                    <Link
                                        to="/espace-donateur/connexion"
                                        className="btn btn-success w-100"
                                    >
                                        ME CONNECTER
                                    </Link>

                                </div>

                            )}

                            {validToken && !success && (

                                <form onSubmit={handleSubmit}>

                                    <fieldset disabled={loading}>

                                        {/* Nouveau mot de passe */}

                                        <div className="mb-3">

                                            <label
                                                htmlFor="password"
                                                className="form-label fw-semibold"
                                            >
                                                Mot de passe
                                            </label>

                                            <input
                                                type={
                                                    showPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                id="password"
                                                className="form-control"
                                                value={password}
                                                onChange={event =>
                                                    setPassword(event.target.value)
                                                }
                                                autoComplete="new-password"
                                                minLength={12}
                                                required
                                            />

                                            <small className="text-muted">
                                                12 caractères minimum.
                                            </small>

                                        </div>

                                        {/* Confirmation */}

                                        <div className="mb-3">

                                            <label
                                                htmlFor="confirmation"
                                                className="form-label fw-semibold"
                                            >
                                                Confirmer le mot de passe
                                            </label>

                                            <input
                                                type={
                                                    showPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                id="confirmation"
                                                className="form-control"
                                                value={confirmation}
                                                onChange={event =>
                                                    setConfirmation(event.target.value)
                                                }
                                                autoComplete="new-password"
                                                required
                                            />

                                        </div>

                                        {/* Afficher le mot de passe */}

                                        <div className="form-check mb-4">

                                            <input
                                                type="checkbox"
                                                id="showPassword"
                                                className="form-check-input"
                                                checked={showPassword}
                                                onChange={event =>
                                                    setShowPassword(
                                                        event.target.checked
                                                    )
                                                }
                                            />

                                            <label
                                                htmlFor="showPassword"
                                                className="form-check-label"
                                            >
                                                Afficher les mots de passe
                                            </label>

                                        </div>

                                        {/* Bouton d'activation */}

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
                                                ? "Activation en cours..."
                                                : "ACTIVER MON COMPTE"}
                                        </button>

                                    </fieldset>

                                </form>

                            )}

                            <hr className="my-4" />

                            <div className="text-center">

                                <Link to="/espace-donateur/inscription">
                                    Demander un nouveau lien
                                </Link>

                            </div>

                        </div>

                    </div>

                </div>

            </main>

        </>

    );
}
