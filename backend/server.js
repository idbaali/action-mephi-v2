
const bcrypt = require("bcrypt");
const crypto = require("node:crypto");
const { rateLimit } = require("express-rate-limit");
const express = require("express");
const helmet = require("helmet");
const session = require("express-session");
const MySQLStore = require("express-mysql-session")(session);
const transporter = require("./mailer");

require("dotenv").config();

const db = require("./db");

// Configuration du paiement Stripe
const stripe = require("./stripe");

const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// 1. CONFIGURATION ET SÉCURITÉ
// ==========================================

app.use(helmet());
app.post("/api/stripe/webhook", express.raw({ type: "application/json" }), require("./stripeWebhook"));
app.use(express.json({ limit: "256kb" }));

if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET manquante");
}

// ==========================================
// 2. STOCKAGE DES SESSIONS MYSQL
// ==========================================

const sessionStore = new MySQLStore({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    createDatabaseTable: true,
    clearExpired: true,
    checkExpirationInterval: 900000,
    expiration: 3600000
});

app.set("trust proxy", "loopback");
app.use(session({
    name: "action_mephi.sid",
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,

    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 3600000,
        path: "/"
    }
}));

// Empêcher la mise en cache des données privées
app.use("/api/admin", (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});

app.use("/api/donor", (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});

// ==========================================
// 3. LIMITATION DES TENTATIVES
// ==========================================

// Connexion du donateur
const donorLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Trop de tentatives. Réessayez dans 15 minutes."
    }
});

// Inscription du donateur
const donorRegisterLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Trop de demandes. Réessayez dans 15 minutes."
    }
});

// Activation du compte donateur
const donorVerifyLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Trop de tentatives. Réessayez dans 15 minutes."
    }
});

// ==========================================
// 4. MIDDLEWARE ADMINISTRATEUR
// ==========================================

function requireAdmin(req, res, next) {

    if (
        !req.session?.admin?.id ||
        !["admin", "super_admin"].includes(
            req.session.admin.role
        )
    ) {
        return res.status(401).json({
            message: "Accès non autorisé."
        });
    }

    next();
}

// ==========================================
// 5. MIDDLEWARE DONATEUR
// ==========================================

async function requireDonor(req, res, next) {

    if (!req.session?.donor?.id || req.session?.admin) {

        return res.status(401).json({
            message: "Vous devez vous connecter à votre espace donateur."
        });
    }

    try {

        const [rows] = await db.execute(
            `SELECT
                da.id AS account_id,
                d.id AS donor_id,
                d.first_name,
                d.last_name,
                d.email
             FROM donor_accounts da
             INNER JOIN donors d
                ON d.id = da.donor_id
             WHERE da.id = ?
             AND da.is_active = 1
             AND da.email_verified_at IS NOT NULL
             AND d.archived_at IS NULL
             AND d.email = ?
             LIMIT 1`,
            [
                req.session.donor.id,
                req.session.donor.email
            ]
        );

        if (rows.length === 0) {

            return res.status(401).json({
                message: "Compte indisponible ou désactivé."
            });
        }

        req.donor = rows[0];

        next();

    } catch (error) {

        console.error(
            "Erreur authentification donateur :",
            error.code
        );

        return res.status(500).json({
            message: "Erreur interne du serveur."
        });
    }
}

// ==========================================
// 6. FONCTIONS UTILITAIRES
// ==========================================

function isValidId(id) {
    return Number.isSafeInteger(id) && id > 0;
}

function isValidEmail(email) {
    return (
        typeof email === "string" &&
        email.trim().length <= 255 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
            email.trim()
        )
    );
}

function isValidText(value, maxLength) {
    return (
        typeof value === "string" &&
        value.trim().length > 0 &&
        value.trim().length <= maxLength
    );
}

function isValidOptionalText(value, maxLength) {
    return (
        value == null ||
        (
            typeof value === "string" &&
            value.trim().length <= maxLength
        )
    );
}

function cleanText(value) {
    return value?.trim() || null;
}

// Annuler une transaction en cas d'erreur
async function rollbackTransaction(connection) {

    if (!connection) return;

    try {
        await connection.rollback();
    } catch (error) {
        console.error("Erreur rollback :", error.code);
    }
}

// Validation des informations du donateur
function validateDonor(data) {

    const {
        first_name,
        last_name,
        email,
        phone,
        address,
        postal_code,
        city,
        country
    } = data;

    if (
        !isValidText(first_name, 100) ||
        !isValidText(last_name, 100)
    ) {
        return "Le nom et le prénom sont obligatoires et doivent être valides.";
    }

    if (!isValidEmail(email)) {
        return "Adresse email invalide.";
    }

    if (
        !isValidOptionalText(phone, 30) ||
        !isValidOptionalText(address, 255) ||
        !isValidOptionalText(postal_code, 20) ||
        !isValidOptionalText(city, 100) ||
        !isValidOptionalText(country, 100)
    ) {
        return "Les informations complémentaires sont invalides.";
    }

    return null;
}

function donorValues(data) {

    return [
        data.first_name.trim(),
        data.last_name.trim(),
        data.email.trim().toLowerCase(),
        cleanText(data.phone),
        cleanText(data.address),
        cleanText(data.postal_code),
        cleanText(data.city),
        cleanText(data.country)
    ];
}

// ==========================================
// 7. ROUTE PRINCIPALE
// ==========================================

app.get("/api", (_req, res) => {

    return res.json({
        message: "API ACTION MEPHI V2"
    });
});

// ==========================================
// 8. CONNEXION ADMINISTRATEUR
// ==========================================

app.post("/api/admin/login", async (req, res) => {

    const { email, password } = req.body || {};

    if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        !email.trim() ||
        email.length > 255 ||
        !password ||
        Buffer.byteLength(password, "utf8") > 72
    ) {
        return res.status(400).json({
            message: "Email ou mot de passe invalide."
        });
    }

    try {

        const [rows] = await db.execute(
            `SELECT id, name, email, password_hash, role
             FROM admins
             WHERE email = ?
             LIMIT 1`,
            [email.trim()]
        );

        const admin = rows[0];

        if (
            !admin ||
            !["admin", "super_admin"].includes(admin.role) ||
            !(await bcrypt.compare(
                password,
                admin.password_hash
            ))
        ) {
            return res.status(401).json({
                message: "Identifiants incorrects."
            });
        }

        // Régénérer la session pour éviter
        // la fixation de session
        req.session.regenerate((error) => {

            if (error) {
                return res.status(500).json({
                    message: "Erreur de création de session."
                });
            }

            req.session.admin = {
                id: admin.id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            };

            req.session.save((error) => {

                if (error) {
                    return res.status(500).json({
                        message: "Erreur d'enregistrement de session."
                    });
                }

                console.log(
                    "Administrateur connecté :",
                    admin.id
                );

                return res.json({
                    message: "Connexion réussie.",
                    admin: req.session.admin
                });
            });
        });

    } catch (error) {

        console.error(
            "Erreur connexion administrateur :",
            error.code
        );

        return res.status(500).json({
            message: "Erreur interne du serveur."
        });
    }
});

// ==========================================
// 9. ADMINISTRATEUR CONNECTÉ
// ==========================================

app.get("/api/admin/me", requireAdmin, (req, res) => {

    return res.json({
        admin: req.session.admin
    });
});

// ==========================================
// 10. DÉCONNEXION ADMINISTRATEUR
// ==========================================

app.post("/api/admin/logout", requireAdmin, (req, res) => {

    req.session.destroy((error) => {

        if (error) {
            return res.status(500).json({
                message: "Erreur de déconnexion."
            });
        }

        res.clearCookie("action_mephi.sid", {
            path: "/",
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production"
        });

        return res.json({
            message: "Déconnexion réussie."
        });
    });
});

// ==========================================
// 11. ENREGISTREMENT DES DONS SIMULÉS
// ==========================================

app.post("/api/paypal/webhook", require("./paypalWebhook"));

app.post("/api/donations/paypal/capture", require("./paypalConfirm"));

app.post("/api/donations/checkout", async (req, res) => {

    if (req.body?.method === "paypal" &&
        !["sandbox", "live"].includes(process.env.PAYPAL_MODE)) {
        return res.status(503).json({
            message: "PayPal est actuellement indisponible."
        });
    }


    const {
        first_name,
        last_name,
        email,
        amount,
        method
    } = req.body || {};

    if (
        !isValidText(first_name, 100) ||
        !isValidText(last_name, 100)
    ) {
        return res.status(400).json({
            message: "Le nom et le prénom sont obligatoires."
        });
    }

    if (!isValidEmail(email)) {
        return res.status(400).json({
            message: "Adresse email invalide."
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (
        typeof amount !== "number" ||
        !Number.isFinite(amount) ||
        amount < 1 ||
        amount > 10000 ||
        Math.abs(
            amount * 100 - Math.round(amount * 100)
        ) > 1e-7 ||
        !["card", "paypal"].includes(method)
    ) {
        return res.status(400).json({
            message: "Montant ou moyen de paiement invalide."
        });
    }

    let connection;

    try {

        connection = await db.getConnection();

        await connection.beginTransaction();

        // Association par email pour les dons simulés
        // uniquement : ce n'est pas une preuve d'identité
        const [donorResult] = await connection.execute(
            `INSERT INTO donors (
                first_name,
                last_name,
                email
            ) VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE
                id = LAST_INSERT_ID(id)`,
            [
                first_name.trim(),
                last_name.trim(),
                normalizedEmail
            ]
        );

        const donorId = donorResult.insertId;

        const amountCents = Math.round(amount * 100);

        const [donationResult] = await connection.execute(
            `INSERT INTO donations (
                donor_id,
                amount_cents,
                currency,
                provider,
                status,
                is_test
            ) VALUES (?, ?, ?, ?, ?, ?)`,
            [
                donorId,
                amountCents,
                "EUR",
                method,
                "pending",
                (method === "card" && process.env.STRIPE_MODE === "live") ||
                (method === "paypal" && process.env.PAYPAL_MODE === "live") ? 0 : 1
            ]
        );

        await connection.commit();

        console.log(
            "Demande de don enregistree :",
            donationResult.insertId
        );

        
        if (method === "card") {
            const createStripeCheckout = require("./stripeCheckout");

            const session = await createStripeCheckout({
                donationId: donationResult.insertId,
                amountCents,
                email
            });

            await connection.execute(
                "UPDATE donations SET payment_processor = ?, provider_reference = ? WHERE id = ?",
                ["stripe", session.id, donationResult.insertId]
            );

            return res.status(201).json({
                id: donationResult.insertId,
                checkoutUrl: session.url,
                message: process.env.STRIPE_MODE === "live" ? "Session de paiement creee." : "Session Stripe creee en mode test."
            });
        }

        if (method === "paypal") {
            const createPayPalCheckout = require("./paypalCheckout");

            const order = await createPayPalCheckout({
                donationId: donationResult.insertId,
                amountCents
            });

            await connection.execute(
                "UPDATE donations SET payment_processor = ?, provider_reference = ? WHERE id = ?",
                ["paypal", order.id, donationResult.insertId]
            );

            return res.status(201).json({
                id: donationResult.insertId,
                checkoutUrl: order.checkoutUrl,
                message: process.env.PAYPAL_MODE === "live" ? "Session PayPal creee." : "Commande PayPal creee en mode test."
            });
        }

    } catch (error) {

        await rollbackTransaction(connection);

        console.error(
            "Erreur enregistrement du don :",
            error.type, error.code, error.message
        );

        return res.status(500).json({
            message: "Impossible d'enregistrer le don."
        });

    } finally {

        if (connection) {
            connection.release();
        }
    }
});

        // POST /api/donations/stripe/checkout


// ==========================================
// 12. STATISTIQUES ADMINISTRATEUR
// ==========================================

app.get(
    "/api/admin/stats",
    requireAdmin,
    async (_req, res) => {

        try {

            const [rows] = await db.query(`
                SELECT
                    COUNT(*) AS total_donations,

                    COALESCE(SUM(amount_cents), 0) / 100
                        AS total_amount,

                    COALESCE(SUM(
                        CASE WHEN provider = 'card'
                        THEN amount_cents ELSE 0 END
                    ), 0) / 100 AS card_amount,

                    COALESCE(SUM(
                        CASE WHEN provider = 'paypal'
                        THEN amount_cents ELSE 0 END
                    ), 0) / 100 AS paypal_amount

                FROM donations
                WHERE is_test = ${process.env.STRIPE_MODE === "live" ? 0 : 1}
                AND status = 'paid'
            `);

            return res.json(rows[0]);

        } catch (error) {

            console.error(
                "Erreur statistiques :",
                error.code
            );

            return res.status(500).json({
                message: "Erreur de récupération des statistiques."
            });
        }
    }
);

// ==========================================
// 13. LISTE DES DONS
// ==========================================

app.get(
    "/api/admin/donations",
    requireAdmin,
    async (_req, res) => {

        try {

            const [rows] = await db.query(`
                SELECT
                    id,
                    amount_cents / 100 AS amount,
                    currency,
                    provider,
                    provider_reference,
                    status,
                    is_test,
                    created_at
                FROM donations
                WHERE is_test = ${process.env.STRIPE_MODE === "live" ? 0 : 1}
                AND status = 'paid'
                ORDER BY created_at DESC, id DESC
            `);

            return res.json(rows);

        } catch (error) {

            console.error("Erreur MySQL :", error.code);

            return res.status(500).json({
                message: "Impossible de récupérer les dons."
            });
        }
    }
);

// ==========================================
// 14. LISTE DES DONATEURS
// ==========================================

app.get(
    "/api/admin/donors",
    requireAdmin,
    async (_req, res) => {

        try {

            const [rows] = await db.query(`
                SELECT
                    id,
                    first_name,
                    last_name,
                    email,
                    phone,
                    address,
                    postal_code,
                    city,
                    country,
                    created_at,
                    updated_at,
                    archived_at
                FROM donors
                ORDER BY id DESC
            `);

            return res.json(rows);

        } catch (error) {

            console.error("Erreur MySQL :", error.code);

            return res.status(500).json({
                message: "Impossible de récupérer les donateurs."
            });
        }
    }
);

// ==========================================
// 15. AJOUTER UN DONATEUR
// ==========================================

app.post(
    "/api/admin/donors",
    requireAdmin,
    async (req, res) => {

        try {

            const data = req.body || {};

            const validationError = validateDonor(data);

            if (validationError) {
                return res.status(400).json({
                    message: validationError
                });
            }

            const [existingDonors] = await db.execute(
                "SELECT id FROM donors WHERE email = ?",
                [data.email.trim().toLowerCase()]
            );

            if (existingDonors.length > 0) {
                return res.status(409).json({
                    message: "Ce donateur existe déjà."
                });
            }

            const [result] = await db.execute(
                `INSERT INTO donors (
                    first_name,
                    last_name,
                    email,
                    phone,
                    address,
                    postal_code,
                    city,
                    country
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                donorValues(data)
            );

            return res.status(201).json({
                message: "Donateur ajouté avec succès.",
                id: result.insertId
            });

        } catch (error) {

            if (error.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "Ce donateur existe déjà."
                });
            }

            console.error("Erreur MySQL :", error.code);

            return res.status(500).json({
                message: "Impossible d'ajouter le donateur."
            });
        }
    }
);

// ==========================================
// 16. MODIFIER UN DONATEUR
// ==========================================

app.put(
    "/api/admin/donors/:id",
    requireAdmin,
    async (req, res) => {

        let connection;

        try {

            const id = Number(req.params.id);

            if (!isValidId(id)) {
                return res.status(400).json({
                    message: "Identifiant invalide."
                });
            }

            const data = req.body || {};

            const validationError = validateDonor(data);

            if (validationError) {
                return res.status(400).json({
                    message: validationError
                });
            }

            connection = await db.getConnection();

            await connection.beginTransaction();

            const [donors] = await connection.execute(
                `SELECT id, email
                 FROM donors
                 WHERE id = ?
                 FOR UPDATE`,
                [id]
            );

            if (donors.length === 0) {

                await connection.rollback();

                return res.status(404).json({
                    message: "Donateur introuvable."
                });
            }

            const normalizedEmail =
                data.email.trim().toLowerCase();

            // Protéger l'adresse email d'un compte privé
            // déjà créé. Un changement devra être vérifié.
            if (donors[0].email !== normalizedEmail) {

                const [accounts] = await connection.execute(
                    `SELECT id
                     FROM donor_accounts
                     WHERE donor_id = ?
                     LIMIT 1`,
                    [id]
                );

                if (accounts.length > 0) {

                    await connection.rollback();

                    return res.status(409).json({
                        message: "Le changement d'email de ce compte nécessite une nouvelle vérification."
                    });
                }
            }

            const [existingDonors] =
                await connection.execute(
                    `SELECT id
                     FROM donors
                     WHERE email = ?
                     AND id != ?`,
                    [normalizedEmail, id]
                );

            if (existingDonors.length > 0) {

                await connection.rollback();

                return res.status(409).json({
                    message: "Cette adresse email est déjà utilisée."
                });
            }

            await connection.execute(
                `UPDATE donors SET
                    first_name = ?,
                    last_name = ?,
                    email = ?,
                    phone = ?,
                    address = ?,
                    postal_code = ?,
                    city = ?,
                    country = ?,
                    updated_at = CURRENT_TIMESTAMP
                 WHERE id = ?`,
                [
                    ...donorValues(data),
                    id
                ]
            );

            await connection.commit();

            return res.json({
                message: "Donateur modifié avec succès."
            });

        } catch (error) {

            await rollbackTransaction(connection);

            if (error.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "Cette adresse email est déjà utilisée."
                });
            }

            console.error("Erreur MySQL :", error.code);

            return res.status(500).json({
                message: "Impossible de modifier le donateur."
            });

        } finally {

            if (connection) {
                connection.release();
            }
        }
    }
);

// ==========================================
// 17. ARCHIVER UN DONATEUR
// ==========================================

app.patch(
    "/api/admin/donors/:id/archive",
    requireAdmin,
    async (req, res) => {

        try {

            const id = Number(req.params.id);

            if (!isValidId(id)) {
                return res.status(400).json({
                    message: "Identifiant invalide."
                });
            }

            const [result] = await db.execute(
                `UPDATE donors
                 SET archived_at = CURRENT_TIMESTAMP,
                     updated_at = CURRENT_TIMESTAMP
                 WHERE id = ?
                 AND archived_at IS NULL`,
                [id]
            );

            if (result.affectedRows === 0) {

                const [donors] = await db.execute(
                    "SELECT id FROM donors WHERE id = ?",
                    [id]
                );

                if (donors.length === 0) {
                    return res.status(404).json({
                        message: "Donateur introuvable."
                    });
                }

                return res.status(409).json({
                    message: "Ce donateur est déjà archivé."
                });
            }

            return res.json({
                message: "Donateur archivé avec succès."
            });

        } catch (error) {

            console.error(
                "Erreur archivage :",
                error.code
            );

            return res.status(500).json({
                message: "Impossible d'archiver le donateur."
            });
        }
    }
);

// ==========================================
// 18. RESTAURER UN DONATEUR
// ==========================================

app.patch(
    "/api/admin/donors/:id/restore",
    requireAdmin,
    async (req, res) => {

        try {

            const id = Number(req.params.id);

            if (!isValidId(id)) {
                return res.status(400).json({
                    message: "Identifiant invalide."
                });
            }

            const [result] = await db.execute(
                `UPDATE donors
                 SET archived_at = NULL,
                     updated_at = CURRENT_TIMESTAMP
                 WHERE id = ?
                 AND archived_at IS NOT NULL`,
                [id]
            );

            if (result.affectedRows === 0) {

                const [donors] = await db.execute(
                    "SELECT id FROM donors WHERE id = ?",
                    [id]
                );

                if (donors.length === 0) {
                    return res.status(404).json({
                        message: "Donateur introuvable."
                    });
                }

                return res.status(409).json({
                    message: "Ce donateur est déjà actif."
                });
            }

            return res.json({
                message: "Donateur restauré avec succès."
            });

        } catch (error) {

            console.error(
                "Erreur restauration :",
                error.code
            );

            return res.status(500).json({
                message: "Impossible de restaurer le donateur."
            });
        }
    }
);

// ==========================================
// 19. SUPPRIMER UN DONATEUR
// ==========================================

app.delete(
    "/api/admin/donors/:id",
    requireAdmin,
    async (req, res) => {

        try {

            const id = Number(req.params.id);

            if (!isValidId(id)) {
                return res.status(400).json({
                    message: "Identifiant invalide."
                });
            }

            const [donors] = await db.execute(
                "SELECT id FROM donors WHERE id = ?",
                [id]
            );

            if (donors.length === 0) {
                return res.status(404).json({
                    message: "Donateur introuvable."
                });
            }

            const [donations] = await db.execute(
                `SELECT COUNT(*) AS total
                 FROM donations
                 WHERE donor_id = ?`,
                [id]
            );

            if (Number(donations[0].total) > 0) {
                return res.status(409).json({
                    message: "Impossible de supprimer ce donateur : des dons lui sont associés."
                });
            }

            const [result] = await db.execute(
                "DELETE FROM donors WHERE id = ?",
                [id]
            );

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Donateur introuvable."
                });
            }

            return res.json({
                message: "Donateur supprimé avec succès."
            });

        } catch (error) {

            if (error.code === "ER_ROW_IS_REFERENCED_2") {
                return res.status(409).json({
                    message: "Ce donateur possède des données associées."
                });
            }

            console.error(
                "Erreur suppression :",
                error.code
            );

            return res.status(500).json({
                message: "Impossible de supprimer le donateur."
            });
        }
    }
);

// ==========================================
// 20. HISTORIQUE DES DONS - ADMINISTRATION
// ==========================================

app.get(
    "/api/admin/donors/:id/donations",
    requireAdmin,
    async (req, res) => {

        try {

            const id = Number(req.params.id);

            if (!isValidId(id)) {
                return res.status(400).json({
                    message: "Identifiant invalide."
                });
            }

            const [donors] = await db.execute(
                `SELECT
                    id,
                    first_name,
                    last_name,
                    email,
                    archived_at
                 FROM donors
                 WHERE id = ?`,
                [id]
            );

            if (donors.length === 0) {
                return res.status(404).json({
                    message: "Donateur introuvable."
                });
            }

            const [donations] = await db.execute(
                `SELECT
                    id,
                    amount_cents / 100 AS amount,
                    currency,
                    provider,
                    provider_reference,
                    status,
                    is_test,
                    created_at
                 FROM donations
                 WHERE donor_id = ?
                 AND is_test = ${process.env.STRIPE_MODE === "live" ? 0 : 1}
                 AND status = 'paid'
                 ORDER BY created_at DESC, id DESC`,
                [id]
            );

            const [stats] = await db.execute(
                `SELECT
                    currency,
                    COUNT(*) AS total_donations,

                    COALESCE(
                        SUM(
                            CASE
                                WHEN status = 'paid'
                                THEN amount_cents
                                ELSE 0
                            END
                        ), 0
                    ) / 100 AS total_amount

                 FROM donations
                 WHERE donor_id = ?
                 AND is_test = ${process.env.STRIPE_MODE === "live" ? 0 : 1}
                 AND status = 'paid'
                 GROUP BY currency`,
                [id]
            );

            return res.json({
                donor: donors[0],
                statistics: stats,
                donations: donations
            });

        } catch (error) {

            console.error(
                "Erreur historique des dons :",
                error.code
            );

            return res.status(500).json({
                message: "Impossible de récupérer l'historique des dons."
            });
        }
    }
);

// ==========================================
// 21. INSCRIPTION DES DONATEURS
// POST /api/donor/register
// ==========================================

app.post(
    "/api/donor/register",
    donorRegisterLimiter,
    async (req, res) => {

        const {
            first_name,
            last_name,
            email
        } = req.body || {};

        if (
            !isValidText(first_name, 100) ||
            !isValidText(last_name, 100) ||
            !isValidEmail(email) ||
            email.length > 255
        ) {
            return res.status(400).json({
                message: "Veuillez vérifier les informations saisies."
            });
        }

        const firstName = first_name.trim();
        const lastName = last_name.trim();
        const cleanEmail = email.trim().toLowerCase();

        // Réponse générique pour protéger
        // les adresses déjà enregistrées
        const successMessage = {
            message: "Si votre adresse est éligible, vous recevrez un email de vérification."
        };

        try {

            const [existingDonors] = await db.execute(
                `SELECT id
                 FROM donors
                 WHERE email = ?
                 LIMIT 1`,
                [cleanEmail]
            );

            if (existingDonors.length > 0) {
                return res.json(successMessage);
            }

            // Générer un token sécurisé
            const token = crypto
                .randomBytes(32)
                .toString("hex");

            // Hacher le token avant son stockage
            const tokenHash = crypto
                .createHash("sha256")
                .update(token)
                .digest("hex");

            // Construire le lien de vérification
            const verificationUrl = new URL(
                "/espace-donateur/verification",
                process.env.FRONTEND_URL
            );

            verificationUrl.hash = `token=${token}`;

            // Enregistrer l'inscription temporaire
            await db.execute(
                `INSERT INTO donor_registrations (
                    first_name,
                    last_name,
                    email,
                    token_hash,
                    expires_at
                )
                VALUES (
                    ?, ?, ?, ?,
                    DATE_ADD(NOW(), INTERVAL 30 MINUTE)
                )
                ON DUPLICATE KEY UPDATE
                    first_name = ?,
                    last_name = ?,
                    token_hash = ?,
                    expires_at = DATE_ADD(
                        NOW(), INTERVAL 30 MINUTE
                    )`,
                [
                    firstName,
                    lastName,
                    cleanEmail,
                    tokenHash,
                    firstName,
                    lastName,
                    tokenHash
                ]
            );

            // Envoyer l'email avec LWS
            await transporter.sendMail({

                from: process.env.MAIL_FROM,

                to: cleanEmail,

                subject:
                    "Activez votre espace donateur - ACTION MEPHI",

                text: `
Bonjour,

Merci pour votre inscription sur ACTION MEPHI.

Pour activer votre compte, ouvrez ce lien :

${verificationUrl.toString()}

Ce lien est valable pendant 30 minutes.

Si vous n'êtes pas à l'origine de cette demande,
ignorez ce message.

L'équipe ACTION MEPHI
                `,

                html: `
                    <div style="
                        font-family: Arial, sans-serif;
                        max-width: 600px;
                        margin: auto;
                        padding: 30px;
                    ">

                        <h1 style="color: #126b87;">
                            ACTION MEPHI
                        </h1>

                        <h2>
                            Bienvenue dans notre communauté
                        </h2>

                        <p>Bonjour,</p>

                        <p>
                            Merci pour votre inscription
                            et votre engagement solidaire.
                        </p>

                        <p>
                            Confirmez votre adresse email
                            pour créer votre espace personnel.
                        </p>

                        <p style="margin: 30px 0;">
                            <a
                                href="${verificationUrl.toString()}"
                                style="
                                    background: #126b87;
                                    color: white;
                                    padding: 15px 25px;
                                    text-decoration: none;
                                    border-radius: 5px;
                                    display: inline-block;
                                "
                            >
                                ACTIVER MON COMPTE
                            </a>
                        </p>

                        <p>
                            Ce lien est valable pendant
                            30 minutes.
                        </p>

                        <p>
                            Si vous n'êtes pas à l'origine
                            de cette demande,
                            ignorez ce message.
                        </p>

                        <hr>

                        <p>
                            Cordialement,<br>
                            <strong>
                                L'équipe ACTION MEPHI
                            </strong><br>
                            info@actionmephi.fr
                        </p>

                    </div>
                `
            });

            return res.json(successMessage);

        } catch (error) {

            console.error(
                "Erreur inscription donateur :",
                error.code || "Erreur interne"
            );

            return res.status(503).json({
                message: "Service temporairement indisponible. Veuillez réessayer."
            });
        }
    }
);

// ==========================================
// 22. NOUVEAU : ACTIVATION DU COMPTE DONATEUR
// POST /api/donor/verify
// ==========================================

app.post(
    "/api/donor/verify",
    donorVerifyLimiter,
    async (req, res) => {

        const { token, password } = req.body || {};

        // Vérifier le format du token
        if (
            typeof token !== "string" ||
            !/^[a-f0-9]{64}$/.test(token)
        ) {
            return res.status(400).json({
                message: "Lien de vérification invalide."
            });
        }

        // Vérifier la sécurité du mot de passe
        if (
            typeof password !== "string" ||
            password.length < 12 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Le mot de passe doit contenir au moins 12 caractères et ne pas dépasser 72 octets."
            });
        }

        let connection;

        try {

            // Hacher le token reçu
            const tokenHash = crypto
                .createHash("sha256")
                .update(token)
                .digest("hex");

            // Vérification préliminaire avant bcrypt
            const [pending] = await db.execute(
                `SELECT id
                 FROM donor_registrations
                 WHERE token_hash = ?
                 AND expires_at > NOW()
                 LIMIT 1`,
                [tokenHash]
            );

            if (pending.length === 0) {
                return res.status(400).json({
                    message: "Ce lien est invalide, expiré ou déjà utilisé."
                });
            }

            // Hacher le mot de passe
            const passwordHash = await bcrypt.hash(
                password,
                12
            );

            // Démarrer une transaction MySQL
            connection = await db.getConnection();

            await connection.beginTransaction();

            // Vérifier de nouveau le token
            // et verrouiller l'inscription
            const [registrations] =
                await connection.execute(
                    `SELECT
                        id,
                        first_name,
                        last_name,
                        email
                     FROM donor_registrations
                     WHERE token_hash = ?
                     AND expires_at > NOW()
                     LIMIT 1
                     FOR UPDATE`,
                    [tokenHash]
                );

            if (registrations.length === 0) {

                await connection.rollback();

                return res.status(400).json({
                    message: "Ce lien est invalide, expiré ou déjà utilisé."
                });
            }

            const registration = registrations[0];

            // Protéger les donateurs existants
            const [existingDonors] =
                await connection.execute(
                    `SELECT id
                     FROM donors
                     WHERE email = ?
                     LIMIT 1`,
                    [registration.email]
                );

            if (existingDonors.length > 0) {

                await connection.rollback();

                return res.status(409).json({
                    message: "Activation impossible. Veuillez contacter ACTION MEPHI."
                });
            }

            // Créer le profil du donateur
            const [donorResult] =
                await connection.execute(
                    `INSERT INTO donors (
                        first_name,
                        last_name,
                        email
                    ) VALUES (?, ?, ?)`,
                    [
                        registration.first_name,
                        registration.last_name,
                        registration.email
                    ]
                );

            const donorId = donorResult.insertId;

            // Créer le compte privé et l'activer
            await connection.execute(
                `INSERT INTO donor_accounts (
                    donor_id,
                    password_hash,
                    email_verified_at,
                    is_active
                ) VALUES (?, ?, NOW(), 1)`,
                [
                    donorId,
                    passwordHash
                ]
            );

            // Supprimer le token utilisé
            await connection.execute(
                `DELETE FROM donor_registrations
                 WHERE id = ?`,
                [registration.id]
            );

            // Valider toutes les opérations
            await connection.commit();


            // Notification automatique ACTION MEPHI
            try {
                await transporter.sendMail({
                    from: process.env.MAIL_FROM,
                    to: "info@actionmephi.fr",
                    subject: "Nouveau donateur - ACTION MEPHI",
                    text: [
                        "Un nouveau donateur a active son compte.",
                        "Prenom : " + registration.first_name,
                        "Nom : " + registration.last_name,
                        "Email : " + registration.email,
                        "Statut : Compte active"
                    ].join("\n")
                });
                console.log("Notification association envoyee");
            } catch (mailError) {
                console.error("Erreur notification association :", mailError.message);
            }

            console.log(
                "Compte donateur activé :",
                donorId
            );

            return res.status(201).json({
                message: "Votre compte a été activé avec succès. Vous pouvez maintenant vous connecter."
            });

        } catch (error) {

            await rollbackTransaction(connection);

            if (error.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "Activation impossible. Veuillez contacter ACTION MEPHI."
                });
            }

            console.error(
                "Erreur activation donateur :",
                error.code || "Erreur interne"
            );

            return res.status(500).json({
                message: "Impossible d'activer votre compte."
            });

        } finally {

            if (connection) {
                connection.release();
            }
        }
    }
);

// ==========================================
// 23. CONNEXION DU DONATEUR
// ==========================================

app.post(
    "/api/donor/login",
    donorLoginLimiter,
    async (req, res) => {

        const { email, password } = req.body || {};

        if (
            !isValidEmail(email) ||
            typeof password !== "string" ||
            !password ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Email ou mot de passe invalide."
            });
        }

        try {

            const [rows] = await db.execute(
                `SELECT
                    da.id AS account_id,
                    da.password_hash,
                    da.is_active,
                    da.email_verified_at,
                    d.id AS donor_id,
                    d.first_name,
                    d.last_name,
                    d.email,
                    d.archived_at

                 FROM donor_accounts da

                 INNER JOIN donors d
                    ON d.id = da.donor_id

                 WHERE d.email = ?

                 LIMIT 1`,
                [email.trim().toLowerCase()]
            );

            const donor = rows[0];

            if (
                !donor ||
                !(await bcrypt.compare(
                    password,
                    donor.password_hash
                )) ||
                Number(donor.is_active) !== 1 ||
                !donor.email_verified_at ||
                donor.archived_at
            ) {
                return res.status(401).json({
                    message: "Identifiants incorrects ou compte indisponible."
                });
            }

            // Enregistrer la dernière connexion
            await db.execute(
                `UPDATE donor_accounts
                 SET last_login_at = CURRENT_TIMESTAMP
                 WHERE id = ?`,
                [donor.account_id]
            );

            // Supprimer toute ancienne identité
            // administrateur ou donateur
            req.session.regenerate((error) => {

                if (error) {
                    return res.status(500).json({
                        message: "Erreur de création de session."
                    });
                }

                // Créer uniquement une session donateur
                req.session.donor = {
                    id: donor.account_id,
                    donor_id: donor.donor_id,
                    first_name: donor.first_name,
                    last_name: donor.last_name,
                    email: donor.email,
                    role: "donor"
                };

                req.session.save((error) => {

                    if (error) {
                        return res.status(500).json({
                            message: "Erreur d'enregistrement de session."
                        });
                    }

                    return res.json({
                        message: "Connexion réussie.",
                        donor: req.session.donor
                    });
                });
            });

        } catch (error) {

            console.error(
                "Erreur connexion donateur :",
                error.code
            );

            return res.status(500).json({
                message: "Erreur interne du serveur."
            });
        }
    }
);

// ==========================================
// 24. DONATEUR CONNECTÉ
// ==========================================

app.get(
    "/api/donor/me",
    requireDonor,
    (req, res) => {

        return res.json({
            donor: req.donor
        });
    }
);

// ==========================================
// 25. PROFIL PRIVÉ DU DONATEUR
// ==========================================

app.get(
    "/api/donor/profile",
    requireDonor,
    async (req, res) => {

        try {

            // Utiliser uniquement l'identifiant
            // du donateur authentifié
            const [rows] = await db.execute(
                `SELECT
                    id,
                    first_name,
                    last_name,
                    email,
                    phone,
                    address,
                    postal_code,
                    city,
                    country,
                    created_at
                 FROM donors
                 WHERE id = ?
                 AND archived_at IS NULL`,
                [req.donor.donor_id]
            );

            if (rows.length === 0) {
                return res.status(404).json({
                    message: "Profil introuvable."
                });
            }

            return res.json({
                donor: rows[0]
            });

        } catch (error) {

            console.error(
                "Erreur profil donateur :",
                error.code
            );

            return res.status(500).json({
                message: "Impossible de récupérer le profil."
            });
        }
    }
);

// ==========================================
// 26. DÉCONNEXION DU DONATEUR
// ==========================================

app.post(
    "/api/donor/logout",
    requireDonor,
    (req, res) => {

        req.session.destroy((error) => {

            if (error) {
                return res.status(500).json({
                    message: "Erreur de déconnexion."
                });
            }

            res.clearCookie("action_mephi.sid", {
                path: "/",
                httpOnly: true,
                sameSite: "lax",
                secure: process.env.NODE_ENV === "production"
            });

            return res.json({
                message: "Déconnexion réussie."
            });
        });
    }
);

// ==========================================
// 27. MODULE ACTUALITÉS
// FONCTIONS UTILITAIRES
// ==========================================

function generateNewsSlug(title) {

    return title
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function validateNews(data) {

    if (!isValidText(data.title, 255)) {
        return "Le titre est obligatoire.";
    }

    if (!generateNewsSlug(data.title)) {
        return "Le titre doit permettre de créer une URL valide.";
    }

    if (!isValidText(data.content, 50000)) {
        return "Le contenu est obligatoire.";
    }

    if (!isValidOptionalText(data.summary, 1000)) {
        return "Le résumé est invalide.";
    }

    if (!isValidOptionalText(data.image_url, 500)) {
        return "L'adresse de l'image est invalide.";
    }

    // Autoriser uniquement les images HTTPS
    if (data.image_url?.trim()) {

        try {

            const url = new URL(
                data.image_url.trim()
            );

            if (url.protocol !== "https:") {
                return "L'image doit utiliser une URL HTTPS.";
            }

        } catch {

            return "L'adresse de l'image est invalide.";
        }
    }

    return null;
}

function handleNewsError(res, error) {

    if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
            message: "Un article possède déjà cette adresse URL."
        });
    }

    console.error(
        "Erreur actualités :",
        error.code
    );

    return res.status(500).json({
        message: "Une erreur est survenue dans le module Actualités."
    });
}

// ==========================================
// 28. LISTE DES ARTICLES - ADMINISTRATION
// ==========================================

app.get(
    "/api/admin/news",
    requireAdmin,
    async (_req, res) => {

        try {

            const [rows] = await db.query(`
                SELECT
                    id,
                    title,
                    slug,
                    summary,
                    content,
                    image_url,
                    status,
                    published_at,
                    archived_at,
                    created_at,
                    updated_at
                FROM news
                ORDER BY created_at DESC, id DESC
            `);

            return res.json(rows);

        } catch (error) {

            return handleNewsError(res, error);
        }
    }
);

// ==========================================
// 29. CONSULTER UN ARTICLE PAR SON ID
// ==========================================

app.get(
    "/api/admin/news/:id",
    requireAdmin,
    async (req, res) => {

        try {

            const id = Number(req.params.id);

            if (!isValidId(id)) {
                return res.status(400).json({
                    message: "Identifiant invalide."
                });
            }

            const [rows] = await db.execute(
                "SELECT * FROM news WHERE id = ?",
                [id]
            );

            if (rows.length === 0) {
                return res.status(404).json({
                    message: "Article introuvable."
                });
            }

            return res.json(rows[0]);

        } catch (error) {

            return handleNewsError(res, error);
        }
    }
);

// ==========================================
// 30. CRÉER UN ARTICLE
// ==========================================

app.post(
    "/api/admin/news",
    requireAdmin,
    async (req, res) => {

        try {

            const data = req.body || {};

            const validationError = validateNews(data);

            if (validationError) {
                return res.status(400).json({
                    message: validationError
                });
            }

            const slug = generateNewsSlug(data.title);

            const [result] = await db.execute(
                `INSERT INTO news (
                    title,
                    slug,
                    summary,
                    content,
                    image_url,
                    status
                ) VALUES (?, ?, ?, ?, ?, 'draft')`,
                [
                    data.title.trim(),
                    slug,
                    cleanText(data.summary),
                    data.content.trim(),
                    cleanText(data.image_url)
                ]
            );

            return res.status(201).json({
                id: result.insertId,
                slug: slug,
                message: "Article créé avec succès."
            });

        } catch (error) {

            return handleNewsError(res, error);
        }
    }
);

// ==========================================
// 31. MODIFIER UN ARTICLE
// ==========================================

app.put(
    "/api/admin/news/:id",
    requireAdmin,
    async (req, res) => {

        try {

            const id = Number(req.params.id);

            if (!isValidId(id)) {
                return res.status(400).json({
                    message: "Identifiant invalide."
                });
            }

            const data = req.body || {};

            const validationError = validateNews(data);

            if (validationError) {
                return res.status(400).json({
                    message: validationError
                });
            }

            // Conserver le slug existant
            const [result] = await db.execute(
                `UPDATE news SET
                    title = ?,
                    summary = ?,
                    content = ?,
                    image_url = ?,
                    updated_at = CURRENT_TIMESTAMP
                 WHERE id = ?`,
                [
                    data.title.trim(),
                    cleanText(data.summary),
                    data.content.trim(),
                    cleanText(data.image_url),
                    id
                ]
            );

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Article introuvable."
                });
            }

            return res.json({
                message: "Article modifié avec succès."
            });

        } catch (error) {

            return handleNewsError(res, error);
        }
    }
);

// ==========================================
// 32. PUBLIER UN ARTICLE
// ==========================================

app.patch(
    "/api/admin/news/:id/publish",
    requireAdmin,
    async (req, res) => {

        try {

            const id = Number(req.params.id);

            if (!isValidId(id)) {
                return res.status(400).json({
                    message: "Identifiant invalide."
                });
            }

            const [result] = await db.execute(
                `UPDATE news
                 SET status = 'published',
                     published_at = CURRENT_TIMESTAMP
                 WHERE id = ?
                 AND status = 'draft'
                 AND archived_at IS NULL`,
                [id]
            );

            if (result.affectedRows === 0) {
                return res.status(409).json({
                    message: "Article introuvable, archivé ou déjà publié."
                });
            }

            return res.json({
                message: "Article publié avec succès."
            });

        } catch (error) {

            return handleNewsError(res, error);
        }
    }
);

// ==========================================
// 33. DÉPUBLIER UN ARTICLE
// ==========================================

app.patch(
    "/api/admin/news/:id/unpublish",
    requireAdmin,
    async (req, res) => {

        try {

            const id = Number(req.params.id);

            if (!isValidId(id)) {
                return res.status(400).json({
                    message: "Identifiant invalide."
                });
            }

            const [result] = await db.execute(
                `UPDATE news
                 SET status = 'draft',
                     published_at = NULL
                 WHERE id = ?
                 AND status = 'published'`,
                [id]
            );

            if (result.affectedRows === 0) {
                return res.status(409).json({
                    message: "Article introuvable ou déjà en brouillon."
                });
            }

            return res.json({
                message: "Article dépublié avec succès."
            });

        } catch (error) {

            return handleNewsError(res, error);
        }
    }
);

// ==========================================
// 34. ARCHIVER UN ARTICLE
// ==========================================

app.patch(
    "/api/admin/news/:id/archive",
    requireAdmin,
    async (req, res) => {

        try {

            const id = Number(req.params.id);

            if (!isValidId(id)) {
                return res.status(400).json({
                    message: "Identifiant invalide."
                });
            }

            const [result] = await db.execute(
                `UPDATE news
                 SET archived_at = CURRENT_TIMESTAMP
                 WHERE id = ?
                 AND archived_at IS NULL`,
                [id]
            );

            if (result.affectedRows === 0) {
                return res.status(409).json({
                    message: "Article introuvable ou déjà archivé."
                });
            }

            return res.json({
                message: "Article archivé avec succès."
            });

        } catch (error) {

            return handleNewsError(res, error);
        }
    }
);

// ==========================================
// 35. RESTAURER UN ARTICLE
// ==========================================

app.patch(
    "/api/admin/news/:id/restore",
    requireAdmin,
    async (req, res) => {

        try {

            const id = Number(req.params.id);

            if (!isValidId(id)) {
                return res.status(400).json({
                    message: "Identifiant invalide."
                });
            }

            const [result] = await db.execute(
                `UPDATE news
                 SET archived_at = NULL
                 WHERE id = ?
                 AND archived_at IS NOT NULL`,
                [id]
            );

            if (result.affectedRows === 0) {
                return res.status(409).json({
                    message: "Article introuvable ou déjà actif."
                });
            }

            return res.json({
                message: "Article restauré avec succès."
            });

        } catch (error) {

            return handleNewsError(res, error);
        }
    }
);

// ==========================================
// 36. ACTUALITÉS DU SITE PUBLIC
// ==========================================

app.get("/api/news", async (_req, res) => {

    try {

        const [rows] = await db.query(`
            SELECT
                id,
                title,
                slug,
                summary,
                image_url,
                published_at
            FROM news
            WHERE status = 'published'
            AND archived_at IS NULL
            ORDER BY published_at DESC, id DESC
        `);

        return res.json(rows);

    } catch (error) {

        return handleNewsError(res, error);
    }
});

// ==========================================
// 37. AFFICHER UN ARTICLE PUBLIC
// ==========================================

app.get("/api/news/:slug", async (req, res) => {

    try {

        const slug = req.params.slug;

        if (!isValidText(slug, 255)) {
            return res.status(400).json({
                message: "Adresse de l'article invalide."
            });
        }

        const [rows] = await db.execute(
            `SELECT
                id,
                title,
                slug,
                summary,
                content,
                image_url,
                published_at
             FROM news
             WHERE slug = ?
             AND status = 'published'
             AND archived_at IS NULL`,
            [slug]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "Article introuvable."
            });
        }

        return res.json(rows[0]);

    } catch (error) {

        return handleNewsError(res, error);
    }
});

// ==========================================
// 38. ROUTES INEXISTANTES - ERREUR 404
// ==========================================

app.use((_req, res) => {

    return res.status(404).json({
        message: "Route introuvable."
    });
});

// ==========================================
// 39. DÉMARRAGE DU SERVEUR
// ==========================================

sessionStore.onReady()

    .then(() => {

        console.log(
            "Stockage des sessions MySQL opérationnel"
        );

        app.listen(PORT, "127.0.0.1", () => {

            console.log(
                `API ACTION MEPHI V2 démarrée sur le port ${PORT}`
            );

            console.log(
                "Protection administrateur activée"
            );

            console.log(
                "Protection espace donateur activée"
            );

            console.log(
                "Module inscription donateur disponible"
            );

            console.log(
                "Module activation donateur disponible"
            );
        });
    })

    .catch((error) => {

        console.error(
            "Erreur des sessions :",
            error.message
        );

        process.exit(1);
    });
