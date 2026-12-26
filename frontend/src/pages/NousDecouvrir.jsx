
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
                            Notre fondateur : un parcours de résilience,
                            de foi et d’engagement
                        </h2>

                        <p>
                            Monsieur <strong>Ike David BAALI</strong>,
                            originaire de la République démocratique du Congo
                            et de nationalité allemande, est le fondateur
                            et président de l’association ACTION MEPHI.
                            Évangéliste, chanteur gospel et auteur-compositeur,
                            il incarne un parcours marqué par la persévérance,
                            la foi et l’engagement au service des autres.
                        </p>

                        <p>
                            Atteint de poliomyélite, il vit avec un handicap
                            physique qui a profondément marqué son parcours
                            personnel. Il a connu l’abandon, le rejet,
                            la discrimination, l’exclusion sociale
                            et la mendicité. Confronté à de nombreuses
                            difficultés, il a expérimenté personnellement
                            les réalités auxquelles sont confrontées
                            les personnes en situation de handicap,
                            notamment en Afrique.
                        </p>

                        <p>
                            Cependant, loin de se laisser définir par son
                            handicap ou les circonstances de sa vie,
                            il a puisé dans sa foi en Dieu, sa détermination
                            et son courage la force de surmonter les obstacles.
                        </p>

                        <p>
                            Son parcours l’a conduit de la République
                            démocratique du Congo à l’Allemagne, puis à la
                            France, où il poursuit son engagement artistique,
                            professionnel et humanitaire. Passionné également
                            par les nouvelles technologies, il s’est formé
                            au développement informatique, démontrant que
                            le handicap ne doit pas constituer une limite
                            à l’apprentissage, à l’autonomie et à la
                            réalisation de ses ambitions.
                        </p>

                        <h3>De l’épreuve à l’engagement humanitaire</h3>

                        <p>
                            Ayant personnellement connu la souffrance,
                            le rejet et la mendicité, Ike David BAALI
                            a choisi de transformer son histoire en une
                            mission de solidarité et d’espoir.
                        </p>

                        <p>
                            C’est de cette expérience personnelle qu’est née
                            ACTION MEPHI, également appelée
                            ACTION MEPHIBOSHETH, une association engagée
                            dans l’accompagnement des personnes en situation
                            de handicap, des enfants orphelins et des
                            populations vulnérables.
                        </p>

                        <p>
                            Son ambition est de permettre à ceux qui vivent
                            aujourd’hui les difficultés qu’il a lui-même
                            traversées d’accéder à l’éducation, à la formation
                            professionnelle, à l’autonomie et à une véritable
                            inclusion sociale.
                        </p>

                        <p>
                            À travers ses engagements humanitaires et
                            artistiques, il souhaite transmettre un message
                            fort : le handicap ne doit jamais être une
                            condamnation à la pauvreté, à la mendicité
                            ou à l’exclusion.
                        </p>

                        <h3>Une vision, une mission, un espoir</h3>

                        <p>
                            Son parcours témoigne de la possibilité de
                            transformer les épreuves en opportunités,
                            la souffrance en solidarité et le rejet
                            en engagement pour les autres.
                        </p>

                        <p>
                            Aujourd’hui, à travers ACTION MEPHI, il poursuit
                            une mission profondément ancrée dans ses valeurs :
                            restaurer la dignité humaine, défendre l’égalité
                            des chances et construire une société dans
                            laquelle chaque personne peut trouver sa place,
                            quelles que soient ses difficultés.
                        </p>

                        <blockquote className="am-founder-quote">
                            « Le handicap ne définit pas la valeur d’une
                            personne. Chaque être humain mérite le respect,
                            la dignité et la possibilité de construire
                            son avenir. »
                        </blockquote>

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
