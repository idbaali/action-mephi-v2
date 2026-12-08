
const bcrypt = require("bcrypt");
const db = require("../db");

async function changePassword() {

    let connection;

    try {

        const email = process.env.ADMIN_EMAIL?.trim();
        const password = process.env.ADMIN_PASSWORD;

        // Validation des informations
        if (!email) {
            throw new Error("Adresse email obligatoire.");
        }

        if (
            !password ||
            password.length < 12 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            throw new Error(
                "Mot de passe : 12 caractères minimum et 72 octets maximum."
            );
        }

        // Hachage du nouveau mot de passe
        const passwordHash = await bcrypt.hash(password, 12);

        connection = await db.getConnection();

        await connection.beginTransaction();

        // Modification du mot de passe
        const [result] = await connection.execute(
            "UPDATE admins SET password_hash = ? WHERE email = ?",
            [passwordHash, email]
        );

        if (result.affectedRows === 0) {
            throw new Error("Administrateur introuvable.");
        }

        // Suppression des anciennes sessions
        await connection.execute("DELETE FROM sessions");

        await connection.commit();

        console.log("Mot de passe modifié avec succès.");
        console.log("Anciennes sessions supprimées.");

    } catch (error) {

        if (connection) {
            await connection.rollback();
        }

        console.error("Erreur :", error.message);
        process.exitCode = 1;

    } finally {

        if (connection) {
            connection.release();
        }

        await db.end();
    }
}

changePassword();
