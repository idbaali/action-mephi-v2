# ACTION MEPHI V2 — atelier React et JavaScript
Prérequis : Node.js 22 ou version LTS compatible, npm, VS Code.

## Installation
1. Décompresser le ZIP et ouvrir le dossier dans VS Code.
2. Terminal 1 : `cd backend`, `npm install`, `npm start`.
3. Terminal 2 (depuis la racine) : `cd frontend`, `npm install`, `npm run dev`.
4. Ouvrir http://localhost:5173 (ou l'adresse affichée par Vite).
5. Choisir un montant et un mode de paiement : le serveur valide la simulation.

## Comprendre les fichiers
- App.jsx : composants, états React, formulaire, appel fetch.
- style.css : présentation responsive et focus clavier.
- main.jsx : démarrage React et import Bootstrap.
- vite.config.js : proxy local vers Express.
- server.js : API JavaScript, validation serveur.
- database/action_mephi.sql : schéma MySQL initial, à importer séparément.

## Limites et prochaines étapes
Prototype pédagogique non testé en navigateur. La base MySQL n'est pas encore connectée. Les paiements sont simulés : intégrer Stripe ou HelloAsso et PayPal côté serveur, configurer les comptes de l'association, vérifier les webhooks et l'idempotence avant d'enregistrer un don payé. Ne jamais stocker les données de carte. Ajouter l'authentification, l'espace donateur, le back-office et les autres pages. Vérifier l'hébergement Node.js, HTTPS et l'accessibilité avant publication. Conserver le site actuel pendant le développement.
