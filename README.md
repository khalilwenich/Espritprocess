# ESPRIT Procedure Hub

> Plateforme centralisée de gestion des procédures administratives de l'École Supérieure Privée d'Ingénierie et de Technologies (ESPRIT), Tunisie.

## Table des matières

- [Vision](#vision)
- [Stack technique](#stack-technique)
- [Démarrage rapide](#démarrage-rapide)
- [Variables d'environnement](#variables-denvironnement)
- [Comptes de démonstration](#comptes-de-démonstration)
- [Architecture](#architecture)
- [Modules](#modules)
- [API](#api)
- [Tests](#tests)
- [Contribution](#contribution)

---

## Vision

ESPRIT Procedure Hub centralise toutes les procédures administratives d'ESPRIT en une seule plateforme interactive. Chaque utilisateur, selon son rôle, peut :

- Trouver la procédure adaptée à sa situation
- Suivre des workflows guidés au lieu de lire des PDFs statiques
- Soumettre, suivre et valider des demandes multi-étapes
- Communiquer avec d'autres rôles lors d'approbations croisées
- Interroger un assistant IA limité aux procédures académiques ESPRIT

**Utilisateurs cibles :** ~10 000 étudiants, ~500 personnels, ~2 000 parents, ~200 fournisseurs.

---

## Stack technique

| Couche | Technologie |
|--------|------------|
| Backend | Node.js 20 LTS, Express.js 4, TypeScript strict |
| Base de données | MongoDB 7 + Mongoose |
| Cache / Sessions | Redis 7 |
| Temps réel | Socket.io |
| Auth | JWT (15min) + Refresh tokens (7j, httpOnly cookie) |
| Fichiers | MinIO / AWS S3 + Multer |
| Emails | Nodemailer + BullMQ |
| Logging | Winston + Morgan |
| Sécurité | Helmet, express-rate-limit, mongo-sanitize, CORS |
| Validation | Zod |
| Tests API | Jest + Supertest |
| Frontend | React 18, Vite, TypeScript |
| UI | TailwindCSS + composants Radix UI |
| État | Zustand + TanStack Query |
| Formulaires | React Hook Form + Zod |
| i18n | i18next (FR / AR / EN) |
| Charts | Recharts |
| IA | xAI Grok (primaire) + OpenAI fallback + LangChain RAG |
| DevOps | Docker, docker-compose, GitHub Actions |

---

## Démarrage rapide

### Prérequis

- [Node.js 20+](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [npm 10+](https://www.npmjs.com/)

### 1. Cloner et configurer

```bash
git clone https://github.com/votre-org/esprit-procedure-hub.git
cd esprit-procedure-hub
cp .env.example .env
# Éditez .env avec vos clés API (Grok, OpenAI, Pinecone)
```

### 2. Démarrer l'infrastructure (avec Docker)

```bash
npm run docker:up
# Démarre : MongoDB, Redis, MinIO, MailHog
```

Services disponibles :
- **MongoDB** : `mongodb://localhost:27017/esprit`
- **Redis** : `redis://localhost:6379`
- **MinIO Console** : http://localhost:9001 (minioadmin / minioadmin)
- **MailHog** : http://localhost:8025 (interface emails de dev)

### 3. Installer les dépendances

```bash
npm install
```

### 4. Peupler la base de données

```bash
npm run seed
```

> ⚠️ Commande de développement uniquement. Efface et recrée toutes les données.

### 5. Démarrer en mode développement

```bash
npm run dev
```

- **API** : http://localhost:4000
- **Frontend** : http://localhost:5173
- **API Docs** : http://localhost:4000/api/docs *(à venir)*
- **Health Check** : http://localhost:4000/api/health

---

## Variables d'environnement

Copiez `.env.example` vers `.env` et renseignez :

| Variable | Description | Requis |
|----------|-------------|--------|
| `MONGO_URI` | URI de connexion MongoDB | ✅ |
| `REDIS_URL` | URL Redis | ✅ |
| `JWT_SECRET` | Secret JWT (≥64 chars) | ✅ |
| `JWT_REFRESH_SECRET` | Secret refresh token | ✅ |
| `GROK_API_KEY` | Clé API xAI Grok | Pour IA |
| `OPENAI_API_KEY` | Clé API OpenAI (embeddings + fallback) | Pour IA |
| `PINECONE_API_KEY` | Clé API Pinecone | Pour IA RAG |
| `S3_ENDPOINT` | Endpoint MinIO ou S3 | ✅ |
| `S3_ACCESS_KEY` | Access key S3 | ✅ |
| `S3_SECRET_KEY` | Secret key S3 | ✅ |
| `SMTP_HOST` | Serveur SMTP | ✅ |
| `CLIENT_URL` | URL du frontend | ✅ |

---

## Comptes de démonstration

> ⚠️ Ces comptes sont créés par le script de seed. **Mot de passe par défaut : `Esprit2026!`**
> **Changez TOUS les mots de passe avant la mise en production.**

| Rôle | Email |
|------|-------|
| Administrateur | admin@esprit.tn |
| Directeur | directeur@esprit.tn |
| Resp. Admin | mgr.adm@esprit.tn |
| Resp. Finance | mgr.fin@esprit.tn |
| Resp. Stages | responsable.stages@esprit.tn |
| Enseignant | prof.ben.ali@esprit.tn |
| Étudiant | etudiant1@esprit.tn … etudiant20@esprit.tn |
| Parent | parent1@gmail.com … parent10@gmail.com |
| Fournisseur | contact@techsolutions.tn |

---

## Architecture

```
esprit-procedure-hub/
├── apps/
│   ├── api/                    # Express API (TypeScript)
│   │   └── src/
│   │       ├── config/         # DB, Redis, env
│   │       ├── modules/        # Modules métier (auth, users, procedures…)
│   │       ├── middlewares/    # Auth, RBAC, erreurs, validation, upload
│   │       ├── sockets/        # Socket.io (notifications temps réel)
│   │       ├── jobs/           # BullMQ workers (email)
│   │       └── server.ts       # Point d'entrée
│   └── web/                    # React SPA (TypeScript)
│       └── src/
│           ├── features/       # Modules fonctionnels
│           ├── components/     # Composants partagés + UI
│           ├── layouts/        # AppLayout, AuthLayout
│           ├── pages/          # Une page par route
│           ├── store/          # Zustand (auth, UI)
│           ├── lib/            # Axios, utils, i18n
│           └── locales/        # fr.json, ar.json, en.json
├── packages/
│   ├── shared-types/           # Types TypeScript partagés
│   └── shared-utils/           # Utilitaires partagés
└── docker-compose.yml
```

---

## Modules

### Moteur de procédures (cœur)
- **Catalogue** : Parcourez et filtrez les procédures par département, catégorie, rôle, tags
- **Initiation** : Créez une instance de procédure en un clic
- **Avancement** : Workflow pas-à-pas avec notifications, commentaires, pièces jointes
- **Arbres de décision** : Branchements conditionnels (ex: flagrant délit vs fraude contestée)
- **Génération de documents** : PDFs auto-générés à certaines étapes
- **Versioning** : Chaque modification de procédure publiée incrémente la version

### Procédure phare : Fraude à l'examen
```
Étape 1: Constatation (Enseignant) → form
    ↓
Étape 2: Décision [Flagrant délit ?] (Resp. Péd.) → decision
    ├─ OUI → Étape 3: Génération PV (Resp. Péd.)
    │              ↓
    │        Étape 4: Sanction (Directeur) [notification]
    │
    └─ NON → Étape 5: Collecte témoignages (Resp. Péd.)
                   ↓
             Étape 6: Délibération (Directeur) [approval]
                   ↓
             Étape 7: Notification décision (Admin Mgr)
```

### Autres modules
- **RH** : Congés, annonces, onboarding
- **Logistique** : Réservation salles, gestion événements
- **Stages** : Marketplace, conventions, évaluations
- **Administration** : Inscriptions, documents, discipline
- **Finance** : Frais de scolarité, factures fournisseurs
- **Portail Parents** : Suivi enfant (lecture seule)
- **Portail Fournisseurs** : Factures, offres de stage

### Assistant IA
- **Architecture RAG** : Grok (primaire) + OpenAI (fallback) + Pinecone (vectors)
- **Classifier** : Questions hors-sujet rejetées avant génération
- **Citations** : Chaque réponse cite les procédures sources
- **Rate limiting** : 30 questions/jour pour étudiants, 100 pour le personnel
- **Multilingue** : Réponses en FR / AR / EN selon préférence

---

## API

### Base URL
```
http://localhost:4000/api
```

### Authentification
```http
POST /auth/register
POST /auth/login
POST /auth/refresh
POST /auth/logout
GET  /auth/me
POST /auth/2fa/setup
POST /auth/2fa/enable
POST /auth/forgot-password
POST /auth/reset-password
```

### Procédures
```http
GET    /procedures
GET    /procedures/:id
GET    /procedures/slug/:slug
POST   /procedures
PATCH  /procedures/:id
POST   /procedures/:id/publish
POST   /procedures/:id/archive
POST   /procedures/:id/initiate
```

### Instances
```http
GET  /instances
GET  /instances/:id
POST /instances/:id/advance
POST /instances/:id/cancel
```

### IA
```http
POST /ai/chat
POST /ai/feedback
GET  /ai/conversations
```

### Santé
```http
GET /api/health
```

---

## Tests

```bash
# Tous les tests
npm test -w apps/api

# Avec couverture
npm run test:coverage -w apps/api

# Tests unitaires seulement
npx jest tests/unit --testPathPattern=unit

# Tests d'intégration
npx jest tests/integration --testPathPattern=integration
```

**Couverture cible :** 70% sur les modules cœur (auth, procedures, instances).

---

## Multilinguisme

| Langue | Code | Direction | Polices |
|--------|------|-----------|---------|
| Français | `fr` | LTR | Inter |
| Arabe | `ar` | RTL | IBM Plex Sans Arabic |
| Anglais | `en` | LTR | Inter |

**Langue par défaut du frontend : Français.**

Le changement de langue est persisté dans `localStorage` et applique automatiquement `dir="rtl"` pour l'arabe.

---

## Sécurité

- JWT (15min) + Refresh token (7j, httpOnly cookie)
- 2FA TOTP obligatoire pour admin, directeur, resp. admin
- Rate limiting : 100 req/15min général, 5 tentatives de login/15min
- Helmet avec CSP stricte
- Validation Zod côté serveur sur tous les endpoints
- mongo-sanitize contre l'injection NoSQL
- Audit log de toutes les actions sensibles
- Fichiers uploadés : MIME whitelist, taille max 25 MB

---

## Contribution

Voir [CONTRIBUTING.md](CONTRIBUTING.md).

**Convention de commits :** `feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`

**Branches :** `main` (production), `develop` (intégration), `feature/*`, `fix/*`

---

## Licence

Propriétaire — ESPRIT Honoris United Universities. Tous droits réservés.
