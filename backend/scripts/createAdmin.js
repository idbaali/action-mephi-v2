
const bcrypt = require("bcrypt");
const db = require("../db");

async function createAdmin() {
    try {
        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!name || !email || !password) {
            throw new Error("Informations manquantes");
        }

        if (password.length < 12 ||
            Buffer.byteLength(password, "utf8") > 72) {
            throw new Error(
                "Mot de passe : 12 caractères minimum et 72 octets maximum"
            );
        }

        const passwordHash = await bcrypt.hash(password, 12);

        await db.execute(
            `INSERT INTO admins
            (name, email, password_hash, role)
            VALUES (?, ?, ?, ?)`,
            [name, email, passwordHash, "super_admin"]
        );

        console.log("Super administrateur créé avec succès");

    } catch (error) {
        console.error("Erreur :", error.message);
        process.exitCode = 1;
    } finally {
        await db.end();
    }
}

createAdmin();
