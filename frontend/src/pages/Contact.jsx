import React from "react";

import Navbar from "../components/Navbar";
import Newsletter from "../components/Newsletter";
import FooterInfo from "../components/FooterInfo";
import Footer from "../components/Footer";

export default function Contact() {

    return (
        <>
            <Navbar />

            <main className="am-contact">

                {/* 1. BANNIÈRE */}

                <header className="am-about-hero">
                    <div className="container">
                        <h1>CONTACTEZ-NOUS</h1>
                        <p>
                            ACTION MEPHI est à votre écoute.
                        </p>
                    </div>
                </header>

                <div className="container py-5">

                    <div className="am-contact-grid">

                        {/* 2. NOS COORDONNÉES */}

                        <section className="am-contact-card">

                            <h2>Nos coordonnées</h2>

                            <h3>ACTION MEPHIBOSHETH</h3>

                            <p>
                                Association sociale et culturelle
                            </p>

                            <h3>Adresse du siège social</h3>

                            <address>
                                35 boulevard Anatole France
                                <br />
                                93200 Saint-Denis
                                <br />
                                France
                            </address>

                            <h3>Téléphone</h3>

                            <p>
                                <a href="tel:+33149175760">
                                    +33 (0)1 49 17 57 60
                                </a>
                            </p>

                            <h3>Adresse e-mail</h3>

                            <p>
                                <a href="mailto:info@actionmephi.fr">
                                    info@actionmephi.fr
                                </a>
                            </p>

                            <h3>Site internet</h3>

                            <p>
                                <a href="https://actionmephi.fr">
                                    www.actionmephi.fr
                                </a>
                            </p>

                        </section>

                        {/* 3. FORMULAIRE DE CONTACT */}

                        <section className="am-contact-card">

                            <h2>Envoyez-nous un message</h2>

                            <p>
                                Une question, une demande
                                d’information ou une proposition
                                de partenariat ? Contactez-nous.
                            </p>

                            <form
                                className="am-contact-form"
                                onSubmit={(e) => e.preventDefault()}
                            >

                                <label htmlFor="contact-name">
                                    Nom et prénom *
                                </label>

                                <input
                                    id="contact-name"
                                    name="name"
                                    type="text"
                                    autoComplete="name"
                                    required
                                />

                                <label htmlFor="contact-email">
                                    Adresse e-mail *
                                </label>

                                <input
                                    id="contact-email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                />

                                <label htmlFor="contact-phone">
                                    Téléphone
                                </label>

                                <input
                                    id="contact-phone"
                                    name="phone"
                                    type="tel"
                                    autoComplete="tel"
                                />

                                <label htmlFor="contact-subject">
                                    Objet du message *
                                </label>

                                <select
                                    id="contact-subject"
                                    name="subject"
                                    defaultValue=""
                                    required
                                >
                                    <option value="" disabled>
                                        Sélectionnez un objet
                                    </option>

                                    <option value="information">
                                        Demande d'information
                                    </option>

                                    <option value="aide">
                                        Demande d'accompagnement
                                    </option>

                                    <option value="don">
                                        Dons et soutien
                                    </option>

                                    <option value="benevolat">
                                        Bénévolat
                                    </option>

                                    <option value="partenariat">
                                        Partenariat
                                    </option>

                                    <option value="autre">
                                        Autre demande
                                    </option>

                                </select>

                                <label htmlFor="contact-message">
                                    Votre message *
                                </label>

                                <textarea
                                    id="contact-message"
                                    name="message"
                                    rows={6}
                                    required
                                />

                                <label className="am-contact-consent">

                                    <input
                                        type="checkbox"
                                        name="consent"
                                        required
                                    />

                                    <span>
                                        J’accepte que mes données
                                        soient utilisées pour
                                        répondre à ma demande.
                                    </span>

                                </label>

                                <button type="submit" disabled>
                                    ENVOYER LE MESSAGE
                                </button>

                                <small>
                                    Le formulaire sera prochainement
                                    disponible. Vous pouvez nous
                                    contacter directement par e-mail.
                                </small>

                            </form>

                        </section>

                    </div>

                    {/* 4. LOCALISATION */}

                    <section className="am-contact-location">

                        <h2>Comment nous trouver ?</h2>

                        <iframe
                            title="Localisation ACTION MEPHI"
                            src="https://maps.google.com/maps?q=35%20boulevard%20Anatole%20France%2093200%20Saint-Denis%20France&t=&z=16&ie=UTF8&iwloc=&output=embed"
                            width="100%"
                            height="400"
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            allowFullScreen
                        />

                    </section>

                </div>

            </main>

            {/* 5. NEWSLETTER ET FOOTER */}

            <Newsletter />
            <FooterInfo />
            <Footer />

        </>
    );

}