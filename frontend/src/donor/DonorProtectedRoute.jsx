
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

export default function DonorProtectedRoute({ children }) {

    const [status, setStatus] = useState("loading");

    useEffect(() => {

        const controller = new AbortController();

        async function checkSession() {

            try {

                const response = await fetch("/api/donor/me", {

                    credentials: "same-origin",

                    signal: controller.signal

                });

                if (response.ok) {

                    setStatus("authenticated");

                } else if (
                    response.status === 401 ||
                    response.status === 403
                ) {

                    setStatus("unauthenticated");

                } else {

                    setStatus("error");

                }

            } catch (error) {

                if (error.name !== "AbortError") {
                    setStatus("error");
                }

            }

        }

        checkSession();

        return () => controller.abort();

    }, []);

    if (status === "loading") {

        return (

            <div className="text-center py-5">

                <div
                    className="spinner-border text-primary"
                    role="status"
                />

                <p>Vérification de votre session...</p>

            </div>

        );

    }

    if (status === "error") {

        return (

            <div className="alert alert-danger m-4">
                Impossible de vérifier votre session.
                Veuillez actualiser la page.
            </div>

        );

    }

    if (status === "unauthenticated") {

        return (

            <Navigate
                to="/espace-donateur/connexion"
                replace
            />

        );

    }

    return children;

}
