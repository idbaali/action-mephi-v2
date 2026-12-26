import React from "react";
import { Link } from "react-router-dom";

export default function FooterInfo() {
    return (
        <section className="am-footer-info">

            <div className="am-footer-info-grid">

                {/* COORDONNÉES */}
                <div>
                    <img
                        src="/images/logo-action-mephi.png"
                        alt="Logo ACTION MEPHI"
                        className="am-footer-logo"
                        loading="lazy"
                    />

                    <address>
                        35 boulevard Anatole France
                        <br />
                        93200 Saint-Denis, France
                        <br />
                        <a href="tel:+33149175760">
                            Tél : +33 (0)1 49 17 57 60
                        </a>
                        <br />
                        <a href="mailto:info@actionmephi.fr">
                            info@actionmephi.fr
                        </a>
                    </address>
                </div>

                {/* NOUS SOUTENIR */}
                <div>
                    <h2>Nous soutenir</h2>

                    <div className="am-payment-methods">
                        <span>VISA</span>
                        <span>PayPal</span>
                        <span>CB</span>
                    </div>

                    <p>
                        Votre aide nous est précieuse afin
                        de concrétiser nos projets et de
                        soutenir les personnes en situation
                        de handicap et les enfants orphelins.
                    </p>

                    <Link to="/faire-un-don">
                        Soutenir nos actions
                    </Link>
                </div>

                {/* À PROPOS */}
                <div>
                    <h2>À propos</h2>

                    <ul>
                        <li>
                            <Link to="/nous-decouvrir">
                                Qui sommes-nous ?
                            </Link>
                        </li>
                        <li>Notre histoire</li>
                        <li>Radio JCS</li>
                        <li>Émission PARLE-MOI</li>
                        <li>JCS Centre des Adorateurs</li>
                        <li>Devenir bénévole</li>
                    </ul>
                </div>

                {/* LIENS UTILES */}
                <div>
                    <h2>Liens utiles</h2>

                    <ul>
                        <li>
                            <Link to="/espace-donateur">
                                Espace donateur
                            </Link>
                        </li>
                        <li>Reçu fiscal</li>
                        <li>
                            <Link to="/faire-un-don">
                                Faire un don
                            </Link>
                        </li>
                        <li>
                            <Link to="/actualites">
                                Actualités
                            </Link>
                        </li>
                        <li>FAQ</li>
                        <li>
                            <a href="mailto:info@actionmephi.fr">
                                Nous contacter
                            </a>
                        </li>
                    </ul>
                </div>

            </div>
        </section>
    );
}
