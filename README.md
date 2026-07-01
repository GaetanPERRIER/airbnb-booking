# 🏠 Airbnb Clone - Système de Réservation

Application full-stack de réservation de logements développée dans le cadre du projet final du Master 1 Lead Développeur Full Stack.

## 📋 Description

Système complet de réservation de logements avec recherche avancée, filtres dynamiques et gestion des réservations. L'application permet aux utilisateurs de rechercher des logements par ville, type et prix, puis de créer des réservations en ligne.

## 🏗️ Architecture

L'application utilise une architecture microservices conteneurisée avec Docker :

```
┌──────────────────────────────────────────────────────────────┐
│                    DOCKER COMPOSE                             │
│                                                               │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐  │
│  │   web    │   │   api    │   │    db    │   │  adminer │  │
│  │  nginx   │──▶│ node.js  │──▶│ postgres │   │  :8081   │  │
│  │  :8080   │   │  :3000   │   │  :5432   │   │(optionnel)│  │
│  └──────────┘   └──────────┘   └──────────┘   └──────────┘  │
│       ↑              ↑              ↑                         │
│   Bind mount     Dockerfile     Volume                        │
│   (frontend)     (build)      (persistance)                   │
└──────────────────────────────────────────────────────────────┘
```

### Technologies utilisées

- **Frontend** : HTML5, CSS3, JavaScript vanilla (servi par Nginx)
- **Backend API** : Node.js 18, Express.js
- **Base de données** : PostgreSQL 16
- **Reverse Proxy** : Nginx Alpine
- **Orchestration** : Docker & Docker Compose
- **Administration DB** : Adminer

## 🚀 Installation et lancement

### Prérequis

- Docker (version 20.10+)
- Docker Compose (version 2.0+)
- Git

### Étapes d'installation

1. **Cloner le repository**
```bash
git clone https://github.com/GaetanPERRIER/airbnb-booking.git
cd airbnb-booking
```

2. **Lancer l'application avec Docker Compose**
```bash
docker-compose up -d
```

3. **Vérifier que les conteneurs sont démarrés**
```bash
docker-compose ps
```

4. **Accéder à l'application**
- **Application web** : http://localhost:8080
- **Adminer (gestion DB)** : http://localhost:8081
  - Système : PostgreSQL
  - Serveur : db
  - Utilisateur : admin
  - Mot de passe : secret
  - Base de données : airbnb

## 📡 API Endpoints

L'API REST expose les endpoints suivants :

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/logements` | Liste tous les logements (avec filtres) |
| GET | `/api/logements/:id` | Détail d'un logement spécifique |
| POST | `/api/reservations` | Créer une nouvelle réservation |
| GET | `/api/reservations` | Liste toutes les réservations |
| GET | `/api/health` | Healthcheck de l'API |

### Exemples de requêtes

```bash
# Tous les logements
curl http://localhost:8080/api/logements

# Logements à Paris
curl "http://localhost:8080/api/logements?ville=Paris"

# Logements avec prix max 150€/nuit
curl "http://localhost:8080/api/logements?prix_max=150"

# Logements de type villa
curl "http://localhost:8080/api/logements?type=villa"

# Créer une réservation
curl -X POST http://localhost:8080/api/reservations \
  -H "Content-Type: application/json" \
  -d '{
    "logement_id": 1,
    "nom_client": "Jean Dupont",
    "email": "jean@example.com",
    "date_debut": "2024-07-01",
    "date_fin": "2024-07-05",
    "prix_total": 480
  }'
```

## 🐳 Docker

### Construire l'image Docker de l'API

```bash
cd api
docker build -t gaetanperrier/airbnb-api:1.0 .
```

### Publier l'image sur Docker Hub

```bash
docker login
docker push gaetanperrier/airbnb-api:1.0
```

### Commandes Docker Compose utiles

```bash
# Démarrer les services
docker-compose up -d

# Voir les logs
docker-compose logs -f

# Arrêter les services
docker-compose down

# Arrêter et supprimer les volumes
docker-compose down -v

# Reconstruire les images
docker-compose build --no-cache

# Redémarrer un service spécifique
docker-compose restart api
```

## 📂 Structure du projet

```
airbnb-booking/
├── api/
│   ├── server.js           # Serveur Express
│   ├── package.json        # Dépendances Node.js
│   ├── Dockerfile          # Image Docker de l'API
│   └── .dockerignore       # Exclusions Docker
├── frontend/
│   ├── index.html          # Page principale
│   ├── style.css           # Styles CSS
│   └── app.js              # Logique JavaScript
├── db/
│   └── init.sql            # Script d'initialisation DB
├── nginx/
│   └── default.conf        # Configuration Nginx
├── docker-compose.yml      # Orchestration des services
├── .gitignore              # Exclusions Git
├── .dockerignore           # Exclusions Docker globales
└── README.md               # Documentation
```

## ✨ Fonctionnalités

### Frontend
- ✅ Barre de recherche avec filtres (ville, prix, type)
- ✅ Affichage dynamique des résultats
- ✅ Formulaire de réservation avec modal
- ✅ Calcul automatique du prix total
- ✅ Validation des dates
- ✅ Consultation des réservations
- ✅ Design responsive (mobile-friendly)

### Backend
- ✅ API REST avec Express.js
- ✅ Connexion à PostgreSQL
- ✅ Filtres de recherche avancés
- ✅ Gestion des réservations
- ✅ Healthcheck
- ✅ Gestion des erreurs

### Base de données
- ✅ Tables `logements` et `reservations`
- ✅ Données de test préchargées
- ✅ Relations entre tables
- ✅ Volume persistant

## 🔧 Développement

### Modifier le code

Les modifications du frontend sont immédiatement visibles grâce au bind mount. Pour l'API, il faut reconstruire l'image :

```bash
docker-compose up -d --build api
```

### Ajouter des dépendances Node.js

1. Modifier `api/package.json`
2. Reconstruire l'image : `docker-compose build api`
3. Redémarrer : `docker-compose up -d api`

## 🌳 Git - Branches et commits

Le projet utilise des commits conventionnels et des branches feature :

- `feat:` Nouvelle fonctionnalité
- `fix:` Correction de bug
- `chore:` Maintenance
- `docs:` Documentation

### Branches créées
- `feature/search-filters` - Filtres de recherche avancés
- `feature/reservation-form` - Amélioration du formulaire
- `feature/docker-optimization` - Optimisation Docker

### Visualiser l'historique Git

```bash
git log --oneline --graph --all
```

## 🎓 Projet pédagogique

Ce projet a été réalisé dans le cadre du Master 1 Lead Développeur Full Stack pour démontrer les compétences suivantes :

- ✅ Versionning Git avec branches et pull requests
- ✅ Conteneurisation Docker
- ✅ Orchestration avec Docker Compose
- ✅ Développement API REST
- ✅ Intégration frontend/backend
- ✅ Gestion de base de données
- ✅ Reverse proxy Nginx

## 📸 Captures d'écran

### Page d'accueil avec recherche
![Accueil](./screenshots/home.png)

### Résultats de recherche
![Résultats](./screenshots/results.png)

### Formulaire de réservation
![Réservation](./screenshots/booking.png)

## 📦 Image Docker Hub

L'image Docker de l'API est disponible sur Docker Hub :

🔗 https://hub.docker.com/r/gaetanperrier/airbnb-api

```bash
docker pull gaetanperrier/airbnb-api:1.0
```

## 👤 Auteur

**Gaëtan PERRIER**
- GitHub : [@GaetanPERRIER](https://github.com/GaetanPERRIER)
- Projet : Master 1 Lead Développeur Full Stack

## 📄 Licence

Ce projet est un projet pédagogique réalisé dans le cadre d'une formation.

---

⭐ N'hésitez pas à mettre une étoile si ce projet vous a été utile !
