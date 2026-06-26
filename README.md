# CyberTwin — Simulateur de Risque Cyber

---

## Présentation

**CyberTwin** est une application web fullstack composée d'un frontend Vue 3 et d'un backend Node.js/Express. Elle permet de simuler le risque cyber d'entreprises fictives, de suivre les actifs, d'identifier les vulnérabilités, de générer des notifications et de piloter un plan de remédiation.

Auteur : YU Davis - SANTHAKUMAR Shrijith

---

## Architecture globale

- Frontend : application SPA Vue 3 + Vite
- Backend : API REST Express.js
- Authentification : token de session envoyé dans l'entête `x-session-token`
- Communication : le frontend appelle le backend via `/api/*` grâce à un proxy Vite
- Données : backend branché sur une base MySQL locale
- Schéma SQL de référence : `backend/db.sql` contient la structure des tables et des données d'exemple

---

## Frontend — Vue 3

### Principales technologies

- `vue` 3.4
- `vite` 5
- `pinia` pour l'état global
- `vue-router` 4 pour le routage
- `@vueuse/core` pour des utilitaires Vue
- `chart.js` pour les graphiques

### Fonctionnement

- L'utilisateur se connecte via `/login`
- Le token est stocké en localStorage sous `ct_token`
- Chaque requête API ajoute l'entête `x-session-token`
- Le routeur redirige vers `/login` si la page n'est pas publique et qu'il n'y a pas de token
- Le proxy Vite redirige les appels `/api` vers `http://localhost:3001`

---

## Backend — Node.js / Express

### Principales technologies

- `node` (Type: module)
- `express` 4
- `cors` pour autoriser le frontend local
- `dotenv` pour la configuration d'environnement
- `mysql2` pour la connexion à la base MySQL locale
- `uuid` pour générer les jetons de session et les identifiants

### Authentification et sécurité

- Le middleware `checkAuth` vérifie que le token de session existe dans `backend/config/sessionStore.js`
- Toutes les routes CRUD sensibles passent par `checkAuth`
- Le frontend stocke le token de session en localStorage et le transmet automatiquement
- La route `DELETE /api/companies/:id` est limitée au rôle `admin`

---

## Données et modèle

### Modèle de données

- `companies` : entreprises avec secteur, nombre de serveurs, postes de travail, services exposés
- `users` : comptes avec rôle, entreprise associée, avatar
- `assets` : actifs par entreprise, type, criticité, exposition Internet
- `vulnerabilities` : vulnérabilités liées aux actifs, sévérité, CVSS, statut et remédiation
- `analysis_history` : historique des scores de risque
- `notifications` : alertes et notifications associées à une entreprise
- `remediations` : actions à réaliser, statut, responsable, échéance

### Données d'exemple

- Fichier `backend/db.sql` contient le schéma SQL complet et des insertions de données fictives pour 3 entreprises
- Exemple d'utilisateurs : `admin` / `admin123`, `bob` / `bob123`
- Le backend s'appuie sur `backend/db.sql` pour créer et peupler la base MySQL locale `cybertwin`

---

### Compléments générés

Le backend produit aussi des recommandations et des tendances à partir de :
- le nombre de vulnérabilités critiques ouvertes
- les actifs exposés sur Internet
- les actifs dont le dernier patch date de plus de 3 mois
- la densité de vulnérabilités par actif
- le type d'actifs les plus affectés

---

## Lancer le projet

### Backend

```bash
cd backend
npm install
npm run db:local
npm run dev
```

- La commande `npm run db:local` importe le schéma de `backend/db.sql` dans une base MySQL locale nommée `cybertwin`
- Si besoin, renseigner `DATABASE_URL` dans un fichier `.env`, par exemple `mysql://root:root@localhost:3306/cybertwin`
- Serveur API démarré sur `http://localhost:3001`
- Routes disponibles sous `http://localhost:3001/api/...`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

- Application Vue disponible sur `http://localhost:5173`
- Le frontend appelle le backend via `/api` grâce au proxy Vite