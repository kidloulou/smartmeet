# 💰 BudgetApp – Application de Suivi Budgétaire

> Application web fullstack moderne de gestion financière personnelle.

**Backend :** Symfony 6.4 (API REST + JWT)  
**Frontend :** React 18 + Vite + Tailwind CSS  
**Base de données :** SQLite (développement) / MySQL (production)

---

## 🚀 Démarrage rapide

### Prérequis
- PHP 8.2+, Composer
- Node.js 18+, npm
- OpenSSL (généré automatiquement)

---

## 🔧 Installation du Backend (Symfony)

```bash
cd backend
composer install

# La base de données SQLite est déjà configurée dans .env
# Créer le schéma + données de demo
php bin/console doctrine:schema:create
php bin/console doctrine:fixtures:load --no-interaction

# Lancer le serveur
php -S localhost:8000 -t public
```

L'API sera accessible sur **http://localhost:8000**

### Variables d'environnement (`backend/.env`)

| Variable | Valeur par défaut | Description |
|----------|------------------|-------------|
| `APP_ENV` | `dev` | Environnement |
| `APP_SECRET` | *(généré)* | Secret Symfony |
| `DATABASE_URL` | `sqlite:///.../var/data.db` | URL de la base |
| `JWT_SECRET_KEY` | `config/jwt/private.pem` | Clé privée RSA |
| `JWT_PUBLIC_KEY` | `config/jwt/public.pem` | Clé publique RSA |
| `JWT_PASSPHRASE` | *(généré)* | Passphrase JWT |
| `CORS_ALLOW_ORIGIN` | `localhost:5173` | Origine React autorisée |

---

## 🎨 Installation du Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

L'application sera accessible sur **http://localhost:5173**

---

## 📁 Structure du projet

```
fullstack/
├── backend/                  # API Symfony REST
│   ├── config/
│   │   ├── packages/
│   │   │   ├── security.yaml     # Config JWT + firewall
│   │   │   ├── nelmio_cors.yaml  # CORS
│   │   │   └── doctrine.yaml     # ORM config
│   │   └── routes/
│   │       └── attributes.yaml   # Auto-routing
│   ├── src/
│   │   ├── Controller/
│   │   │   ├── AuthController.php          # Register, /me
│   │   │   ├── CategoryController.php      # CRUD Catégories
│   │   │   ├── TransactionController.php   # CRUD Transactions
│   │   │   └── StatsController.php         # Statistiques
│   │   ├── Entity/
│   │   │   ├── User.php          # Utilisateur (auth)
│   │   │   ├── Category.php      # Catégorie (income/expense)
│   │   │   └── Transaction.php   # Transaction financière
│   │   ├── Repository/
│   │   │   ├── UserRepository.php
│   │   │   ├── CategoryRepository.php
│   │   │   └── TransactionRepository.php   # Pagination + filtres
│   │   └── DataFixtures/
│   │       └── AppFixtures.php   # Données de démonstration
│   └── var/data.db               # Base SQLite
│
└── frontend/                 # App React
    └── src/
        ├── api/
        │   └── axios.js          # Client HTTP + interceptors JWT
        ├── context/
        │   └── AuthContext.jsx   # Context API authentification
        ├── components/
        │   ├── ProtectedRoute.jsx
        │   └── Sidebar.jsx
        └── pages/
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── DashboardPage.jsx     # Vue d'ensemble + graphiques
            ├── TransactionsPage.jsx  # CRUD + filtres + pagination
            ├── CategoriesPage.jsx    # CRUD avec color/icon picker
            ├── StatsPage.jsx         # Graphiques Recharts
            └── ProfilePage.jsx
```

---

## 🔐 Authentification JWT

### Connexion
```bash
POST /api/login
Content-Type: application/json

{ "email": "demo@budget.fr", "password": "password123" }
```

### Utiliser le token
```bash
GET /api/me
Authorization: Bearer <votre_token_jwt>
```

---

## 📡 Endpoints API

### Auth
| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/api/login` | ❌ | Connexion JWT |
| POST | `/api/register` | ❌ | Inscription |
| GET | `/api/me` | ✅ | Profil utilisateur |
| PUT | `/api/me` | ✅ | Modifier le profil |

### Catégories
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/categories?type=income` | Liste (filtre optionnel) |
| POST | `/api/categories` | Créer |
| PUT | `/api/categories/{id}` | Modifier |
| DELETE | `/api/categories/{id}` | Supprimer |

### Transactions
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/transactions?type=&category=&search=&page=&limit=` | Lister (filtres + pagination) |
| POST | `/api/transactions` | Créer |
| PUT | `/api/transactions/{id}` | Modifier |
| DELETE | `/api/transactions/{id}` | Supprimer |

### Statistiques
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/stats/dashboard?year=&month=` | Tableau de bord complet |
| GET | `/api/stats/monthly?year=&month=` | Stats mensuelles |

---

## 🎯 Compte de démonstration

| Champ | Valeur |
|-------|--------|
| Email | `demo@budget.fr` |
| Mot de passe | `password123` |

---

## 🏛️ Architecture technique

```
React (5173) ──HTTP/JWT──► Symfony API (8000) ──ORM──► SQLite
```

**Flux d'authentification :**
1. React envoie `POST /api/login` avec email/password
2. Symfony vérifie les credentials et retourne un Token JWT
3. React stocke le token dans `localStorage`
4. Chaque requête suivante inclut `Authorization: Bearer <token>`
5. Symfony valide le token et autorise l'accès

---

## ✅ Fonctionnalités réalisées

- [x] Authentification JWT (login + inscription)
- [x] 3 entités : User, Category, Transaction
- [x] CRUD complet sur Catégories et Transactions
- [x] Validation côté serveur (Symfony Validator)
- [x] Validation côté client (React)
- [x] Pagination des transactions
- [x] Filtres avancés (type, catégorie, recherche, date)
- [x] Statistiques mensuelles et annuelles
- [x] Tableau de bord avec graphiques (Recharts)
- [x] CORS configuré (NelmioCorsBundle)
- [x] Data Fixtures pour démonstration
- [x] Routes protégées React (ProtectedRoute)
- [x] Context API React
- [x] Design responsive et dark mode
- [x] Loading skeletons
- [x] Toasts de notification

---

## 🏆 Points bonus réalisés

- ✅ **Pagination** sur les transactions
- ✅ **Filtres avancés** : type, catégorie, recherche textuelle, dates
- ✅ **Context API** React pour l'état global d'authentification
- ✅ **Custom interceptors** Axios (JWT + gestion 401)
- ✅ **Loaders/Skeletons** sur toutes les pages
- ✅ **Design responsive** et **mode sombre**
- ✅ **Graphiques avancés** : Area, Bar, Pie, Line Charts
- ✅ **Logique métier** : taux d'épargne, balance globale, statistiques par catégorie

---

*Projet développé dans le cadre du cours Fullstack B3.*
