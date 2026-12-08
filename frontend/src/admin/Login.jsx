
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    async function handleSubmit(e) {

        e.preventDefault();
        setError("");
        setLoading(true);

        try {

            const response = await fetch("/api/admin/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "same-origin",
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Connexion impossible."
                );
            }

            navigate("/admin", { replace: true });

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);
        }
    }

    return (
        <div className="min-vh-100 bg-light d-flex
                        align-items-center justify-content-center p-3">

            <div className="card shadow border-0 rounded-4 p-4"
                 style={{ width: "100%", maxWidth: "420px" }}>

                <div className="text-center mb-4">

                    <h2 className="fw-bold text-primary">
                        ACTION MEPHI
                    </h2>

                    <p className="text-muted">
                        Espace administrateur
                    </p>

                </div>

                {error && (
                    <div className="alert alert-danger" role="alert">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="mb-3">

                        <label htmlFor="email" className="form-label">
                            Adresse e-mail
                        </label>

                        <input
                            id="email"
                            type="email"
                            className="form-control"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="username"
                            required
                        />

                    </div>

                    <div className="mb-3">

                        <label htmlFor="password" className="form-label">
                            Mot de passe
                        </label>

                        <div className="input-group">

                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                className="form-control"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="current-password"
                                required
                            />

                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? "Masquer" : "Afficher"}
                            </button>

                        </div>

                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary w-100"
                        disabled={loading}
                    >
                        {loading ? "Connexion en cours..." : "Se connecter"}
                    </button>

                </form>

                <hr />

                <p className="text-center text-muted small mb-0">
                    © 2026 ACTION MEPHI
                </p>

            </div>

        </div>
    );
}
