
// ==========================================
// TEST D'ENVOI D'EMAIL - ACTION MEPHI
// ==========================================

// Importation du service de messagerie
const transporter = require("../mailer");

// Fonction d'envoi du message
async function testEmail() {

    try {

        const info = await transporter.sendMail({

            // Expéditeur
            from: process.env.MAIL_FROM,

            // Destinataire
            to: "info@actionmephi.fr",

            // Objet du message
            subject: "Test SMTP - ACTION MEPHI",

            // Version texte
            text: "La messagerie automatique ACTION MEPHI fonctionne.",

            // Version HTML
            html: `
                <div style="font-family: Arial; padding: 30px;">

                    <h1 style="color: #126b87;">
                        ACTION MEPHI
                    </h1>

                    <h2>Test de messagerie réussi</h2>

                    <p>Bonjour,</p>

                    <p>
                        Le système de messagerie automatique
                        ACTION MEPHI fonctionne correctement.
                    </p>

                    <p>
                        Ce message a été envoyé depuis notre
                        application Node.js avec Nodemailer et LWS.
                    </p>

                    <hr>

                    <p>
                        Cordialement,<br>
                        <strong>L'équipe ACTION MEPHI</strong><br>
                        info@actionmephi.fr
                    </p>

                </div>
            `
        });

        console.log("Email envoyé avec succès !");
        console.log("Message ID :", info.messageId);

    } catch (error) {

        console.error("Erreur d'envoi :", error.message);
        process.exitCode = 1;

    }
}

// Exécution du test
testEmail();
