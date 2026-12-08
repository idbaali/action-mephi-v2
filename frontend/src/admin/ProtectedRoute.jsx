
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {

    const [status, setStatus] = useState("loading");

    useEffect(() => {

        async function checkAuth() {

            try {

                const response = await fetch("/api/admin/me", {
                    credentials: "same-origin",
                    cache: "no-store"
                });

                if (response.ok) {
                    setStatus("authenticated");
                } else if (response.status === 401) {
                    setStatus("unauthorized");
                } else {
                    setStatus("error");
                }

            } catch (error) {

                console.error(error);
                setStatus("error");
            }
        }

        checkAuth();

    }, []);

    if (status === "loading") {
        return (
            <div className="min-vh-100 d-flex
                            justify-content-center
                            align-items-center">

                <div className="spinner-border text-primary"
                     role="status">

                    <span className="visually-hidden">
                        Vérification de la connexion...
                    </span>

                </div>
            </div>
        );
    }

    if (status === "error") {
        return (
            <div className="alert alert-danger m-4">
                Impossible de vérifier la connexion au serveur.
            </div>
        );
    }

    if (status === "unauthorized") {
        return <Navigate to="/admin/login" replace />;
    }

    return children;
}
