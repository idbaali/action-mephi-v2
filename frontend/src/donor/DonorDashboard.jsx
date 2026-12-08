
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function DonorDashboard() {

    const [donor, setDonor] = useState(null);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    // Récupérer le profil personnel
    useEffect(() => {

        const controller = new AbortController();

        async function loadProfile() {

            try {

                const response = await fetch(
                    "/api/donor/profile",
                    {
                        credentials: "same-origin",
                        signal: controller.signal
                    }
                );

                if (response.status === 401 ||
                    response.status === 403) {

                    navigate(
                        "/espace-donateur/connexion",
                        { replace: true }
                    );

                    return;
                }

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Profil inaccessible."
                    );
                }

                setDonor(data.donor);

            } catch (error) {

                if (error.name !== "AbortError") {
                    setError(error.message);
                }

            }

        }

        loadProfile();

        return () => controller.abort();

    }, [navigate]);

    // Déconnexion
    async function handleLogout() {

        try {

            const response = await fetch("/api/donor/logout", {

                method: "POST",

                credentials: "same-origin"

            });

            if (!response.ok && response.status !== 401) {
                throw new Error("Déconnexion impossible.");
            }

            navigate(
                "/espace-donateur/connexion",
                { replace: true }
            );

        } catch (error) {

            setError(error.message);

        }

    }

    return (

        <>

            <Navbar />

            <main className="container py-5">

                {error && (

                    <div className="alert alert-danger" role="alert">
                        {error}
                    </div>

                )}

                {!donor && !error && (
                    <p>Chargement de votre profil...</p>
                )}

                {donor && (

                    <>

                        <div className="d-flex flex-wrap
                            justify-content-between
                            align-items-center mb-4 gap-3">

                            <div>

                                <h1>
                                    Bienvenue, {donor.first_name} !
                                </h1>

                                <p>
                                    Votre espace privé ACTION MEPHI
                                </p>

                            </div>

                            <button
                                className="btn btn-outline-danger"
                                onClick={handleLogout}
                            >
                                Se déconnecter
                            </button>

                        </div>

                        <div className="row g-4">

                            <div className="col-md-6">

                                <article className="card p-4 h-100">

                                    <h2 className="h4">
                                        Mon profil
                                    </h2>

                                    <p>
                                        <strong>Prénom : </strong>
                                        {donor.first_name}
                                    </p>

                                    <p>
                                        <strong>Nom : </strong>
                                        {donor.last_name}
                                    </p>

                                    <p>
                                        <strong>Email : </strong>
                                        {donor.email}
                                    </p>

                                    <p>
                                        <strong>Téléphone : </strong>
                                        {donor.phone || "Non renseigné"}
                                    </p>

                                    <p>
                                        <strong>Pays : </strong>
                                        {donor.country || "Non renseigné"}
                                    </p>

                                </article>

                            </div>

                            <div className="col-md-6">

                                <article className="card p-4 h-100">

                                    <h2 className="h4">
                                        Mes dons
                                    </h2>

                                    <p>
                                        Votre historique personnel
                                        sera disponible prochainement.
                                    </p>

                                    <Link
                                        to="/faire-un-don"
                                        className="btn btn-warning"
                                    >
                                        ♥ Faire un don
                                    </Link>

                                </article>

                            </div>

                        </div>

                    </>

                )}

            </main>

        </>

    );

}
