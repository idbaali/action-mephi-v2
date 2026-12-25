
import React from "react";

// ==========================================
// RÉSEAUX SOCIAUX ACTION MEPHI
// ==========================================

export function SocialLinks() {
    return (
        <div className="am-social-icons">

            {/* FACEBOOK */}

            <a
                href="https://www.facebook.com/actionmephi/"
                target="_blank"
                rel="noopener noreferrer"
                className="am-facebook"
                aria-label="Facebook"
            >
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M14 22v-9h3l.5-4H14V7c0-1 .4-2 2-2h2V1.5C17 1.2 16 1 15 1c-4 0-6 2-6 6v2H6v4h3v9z" />
                </svg>
            </a>

            {/* INSTAGRAM */}

            <a
                href="https://www.instagram.com/actionmephi/"
                target="_blank"
                rel="noopener noreferrer"
                className="am-instagram"
                aria-label="Instagram"
            >
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                >
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" />
                </svg>
            </a>

            {/* X - TWITTER */}

            <a
                href="https://x.com/IkeBaali"
                target="_blank"
                rel="noopener noreferrer"
                className="am-twitter"
                aria-label="X Twitter"
            >
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-5-7.5L5.3 22H2.1l7.3-8.4L1.8 2h6.5l4.5 6.8L18.9 2zM17.8 20h1.7L7.3 4H5.5z" />
                </svg>
            </a>

        </div>
    );
}

// ==========================================
// FOOTER OFFICIEL ACTION MEPHI
// ==========================================

export default function Footer({ mobile = false }) {

    return (

        <footer
            className={`am-footer ${
                mobile ? "am-footer-mobile" : "am-footer-main"
            }`}
        >

            <h3>SUIVEZ-NOUS</h3>

            <SocialLinks />

            <div className="am-footer-divider"></div>

            <p>
                © {new Date().getFullYear()} ACTION MEPHI.
                Tous droits réservés.
            </p>

            <p className="am-footer-creator">
                Site conçu et développé par
                <strong>Ike David BAALI</strong>
            </p>

        </footer>
    );
}
