
import React from "react";
import { Link } from "react-router-dom";

// Menu principal réutilisable
import Navbar from "../components/Navbar";

export default function NousDecouvrir() {

    return (

        <>

            {/* 1. MENU PRINCIPAL */}

            <Navbar />

            <main className="am-about">

                {/* 2. BANNIÈRE */}

                <header className="am-about-hero">

                    <div className="container">

                        <h1>NOUS DÉCOUVRIR</h1>

                        <p>
                            Bienvenue sur ACTION MEPHI :
                            Association sociale et culturelle.
                        </p>

                    </div>

                </header>

                <div className="container py-5">

                    {/* 3. NAVIGATION INTERNE */}

                    <nav
                        className="am-about-navigation"
                        aria-label="Présentation de l'association"
                    >

                        <a href="#vision">
                            Notre vision
                        </a>

                        <a href="#histoire">
                            Notre histoire
                        </a>

                        <a href="#fondateur">
                            Notre fondateur
                        </a>

                        <a href="#jcs">
                            Nos initiatives JCS
                        </a>

                    </nav>

                    {/* 4. NOTRE VISION */}

                    <section
                        id="vision"
                        className="am-about-section"
                    >

                        <h2>Notre objectif</h2>

                        <p>
                            ACTION MEPHI est une association
                            sociale et culturelle
                            fondée pour servir l’être humain
                            dans sa globalité :
                            {" "}
                            <strong>
                                corps, âme et esprit
                            </strong>.
                            Elle mène des actions humanitaires
                            en <strong>Europe</strong> et en
                            {" "}
                            <strong>Afrique Kinshasa (RDC)</strong>,
                            en faveur des
                            {" "}
                            <strong>
                                personnes en situation de handicap
                            </strong>,
                            des orphelins et des familles
                            vulnérables.
                        </p>

                        <p>Nous croyons en :</p>

                        <ul>
                            <li>La solidarité active</li>
                            <li>La transmission culturelle</li>
                            <li>L’éducation musicale</li>
                            <li>La transformation morale</li>
                        </ul>

                    </section>

                    {/* 5. NOTRE HISTOIRE */}

                    <section
                        id="histoire"
                        className="am-about-section"
                    >

                        <h2>Notre histoire</h2>

                        <p>
                            ACTION MEPHI a été fondée en 2006
                            par monsieur
                            {" "}
                            <strong>Ike David BAALI</strong>.
                            Depuis sa création, l’association
                            œuvre pour l’aide sociale,
                            la formation musicale et numerique.
                        </p>

                        <h3>Nos implantations</h3>

                        <div className="row g-4 my-3">

                            <div className="col-md-4">

                                <article className="am-history-card">

                                    <strong>2006</strong>

                                    <h3>Kinshasa</h3>

                                    <p>
                                        République démocratique
                                        du Congo
                                    </p>

                                </article>

                            </div>

                            <div className="col-md-4">

                                <article className="am-history-card">

                                    <strong>2012</strong>

                                    <h3>Cologne</h3>

                                    <p>Allemagne</p>

                                </article>

                            </div>

                            <div className="col-md-4">

                                <article className="am-history-card">

                                    <strong>2020</strong>

                                    <h3>Neuilly-sur-Marne</h3>

                                    <p>France</p>

                                </article>

                            </div>

                        </div>

                    </section>

                    {/* 6. LE FONDATEUR */}

                    <section
                        id="fondateur"
                        className="am-about-section"
                    >

                        <h2>
                            À propos du fondateur
                        </h2>

                        <p>
                            Monsieur
                            {" "}
                            <strong>Ike David BAALI</strong>
                            {" "}
                            est le fondateur de l’association
                            ACTION MEPHI.
                            Personne vivant avec un handicap,
                            il a connu l’abandon, le rejet
                            et la mendicité.
                        </p>

                        <p>
                            Restauré à travers la musique
                            gospel, il a découvert que
                            l’adoration peut devenir un chemin
                            de guérison et de transformation.
                        </p>

                        <ul>
                            <li>
                                Aux personnes en situation de handicap, nous voulons dire que vos projets comptent. Vous avez le droit de les poursuivre et de bénéficier du soutien dont vous avez besoin.
                            </li>

                            <li>
                                Aux personnes qui se sentent seules ou abandonnées, nous voulons offrir une écoute, des liens et un soutien dans les moments difficiles.
                            </li>
                        </ul>

                    </section>

                    {/* 7. LES INITIATIVES JCS */}

                    <section
                        id="jcs"
                        className="am-about-section"
                    >

                        <h2>
                            Nos actions de solidarité
                        </h2>

                        <p>
                            <span>ACTION MEPHI</span> mène des initiatives en faveur des personnes en situation de handicap, des enfants privés de soutien familial et des familles vulnérables. L’association agit pour rompre l’isolement, favoriser l’autonomie et permettre à chacun de participer pleinement à la vie de sa communauté.
                        </p>

                        <h3>l’association développe
                            plusieurs initiatives.</h3>

                        <div className="row g-4 mt-3">

                            {/* CENTRE DES ADORATEURS */}

                            <div className="col-md-6 col-lg-4">

                                <article className="am-jcs-card">

                                    <h3>
                                        JCS – Centre des Adorateurs
                                    </h3>

                                    <ul>
                                        <li>
                                            Formation des jeunes chantres
                                        </li>
                                        <li>
                                            Apprentissage des instruments musicaux
                                        </li>
                                        <li>
                                            Encadrement des adorateurs
                                        </li>
                                    </ul>

                                </article>

                            </div>

                            {/* RADIO JCS */}

                            <div className="col-md-6 col-lg-4">

                                <article className="am-jcs-card">

                                    <h3>Radio JCS</h3>

                                    <ul>
                                        <li>
                                            Diffusion des emissions culturelles
                                        </li>
                                        <li>
                                            Musique culturelle
                                        </li>
                                        <li>
                                            Le devoir de la jeunesse
                                        </li>
                                    </ul>

                                </article>

                            </div>

                            {/* ÉMISSION PARLE-MOI */}

                            <div className="col-md-6 col-lg-4">

                                <article className="am-jcs-card">

                                    <h3>Émission : PARLE-MOI</h3>

                                    <ul>
                                        <li>
                                            Motivation
                                        </li>
                                        <li>
                                             Être encouragé
                                        </li>
                                        <li>
                                            Integration
                                        </li>
                                    </ul>

                                </article>

                            </div>

                        </div>

                    </section>

                    {/* 8. SOUTENIR L'ASSOCIATION */}

                    <section className="am-about-support">

                        <h2>Ensemble, changeons des vies !</h2>

                        <p>
                            Soutenez les actions solidaires
                            d’ACTION MEPHI.
                        </p>

                        <Link
                            to="/faire-un-don"
                            className="am-support-button"
                        >
                            ♥ FAIRE UN DON
                        </Link>

                    </section>

                </div>

            </main>

            {/* 9. PIED DE PAGE */}

            <footer className="bg-dark text-white text-center py-4">

                © {new Date().getFullYear()} ACTION MEPHI
                — Tous droits réservés.

            </footer>

        </>

    );
}
