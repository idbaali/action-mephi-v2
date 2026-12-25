require("dotenv").config();

const PAYPAL_MODE = process.env.PAYPAL_MODE || "sandbox";

if (!["sandbox", "live"].includes(PAYPAL_MODE)) {
    throw new Error("Mode PayPal invalide.");
}

const BASE_URL = PAYPAL_MODE === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";

async function getAccessToken() {
    const clientId = PAYPAL_MODE === "live"
    ? process.env.PAYPAL_LIVE_CLIENT_ID
    : process.env.PAYPAL_CLIENT_ID;

const clientSecret = PAYPAL_MODE === "live"
    ? process.env.PAYPAL_LIVE_CLIENT_SECRET
    : process.env.PAYPAL_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
        throw new Error("Identifiants PayPal manquants.");
    }

    const auth = Buffer.from(
        `${clientId}:${clientSecret}`
    ).toString("base64");

    const response = await fetch(
        `${BASE_URL}/v1/oauth2/token`,
        {
            method: "POST",
            headers: {
                Authorization: `Basic ${auth}`,
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: "grant_type=client_credentials"
        }
    );

    if (!response.ok) {
        throw new Error(
            `Erreur PayPal : ${response.status}`
        );
    }

    const data = await response.json();
    return data.access_token;
}

module.exports = {
    BASE_URL,
    getAccessToken
};
