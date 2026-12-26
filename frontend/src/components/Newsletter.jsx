import React from "react";
import { SocialLinks } from "./Footer";

export default function Newsletter() {
    return (
        <section className="am-newsletter" id="newsletter">
            <div className="am-newsletter-grid">

                <div>
                    <h2>Nous suivre</h2>
                    <SocialLinks />
                </div>

                <div>
                    <h2>S'inscrire à la newsletter</h2>

                    <form onSubmit={(e) => e.preventDefault()}>
                        <label htmlFor="newsletter-email">
                            Votre adresse e-mail
                        </label>

                        <input
                            id="newsletter-email"
                            type="email"
                            placeholder="exemple@email.com"
                            autoComplete="email"
                            required
                        />

                        <button type="submit" disabled>
                            ENVOYER
                        </button>

                        <p>
                            L'inscription à la newsletter sera
                            prochainement disponible.
                        </p>

                        <small>
                            En vous inscrivant, vous acceptez
                            de recevoir la newsletter
                            d'ACTION MEPHI. Vous pourrez
                            vous désinscrire à tout moment.
                        </small>
                    </form>
                </div>

            </div>
        </section>
    );
}
