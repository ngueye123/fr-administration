# FR Administration — API

API REST de gestion d'associations : utilisateurs, associations, rôles et procès-verbaux.

![NestJS](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-TypeORM-003B57?logo=sqlite&logoColor=white)
![Auth](https://img.shields.io/badge/Auth-JWT-000000?logo=jsonwebtokens&logoColor=white)

---

## 1. Introduction

**FR Administration** est une application de gestion d'associations. Elle permet de suivre :

- les **utilisateurs** et leurs informations personnelles ;
- les **associations** et la liste de leurs membres ;
- les **rôles** tenus par les membres (Président, Trésorier, etc.) ;
- les **procès-verbaux** des assemblées générales et les votants associés.

Ce dépôt contient le **backend** du projet : une API développée avec **NestJS** (TypeScript).

| Domaine | Technologie |
| --- | --- |
| Framework | NestJS |
| Base de données | SQLite via TypeORM |
| Authentification | Passport, JWT, bcrypt |
| Documentation | Swagger (OpenAPI) |
| Sécurité HTTP | Helmet |
| Tests | Vitest |

Le **frontend**, développé avec **Angular**, se trouve dans un dépôt séparé : [fr-administration-front](https://github.com/M-Oulkhorf/fr-administration-front).

### Contributeurs

| Nom | GitHub |
|---|---|
| Mohamed Oulkhorf | [@M-Oulkhorf](https://github.com/M-Oulkhorf) |
| Ndiaga GUEYE | [@ngueye123](https://github.com/ngueye123)  |

---

## 2. Mise en place du projet

### Prérequis

- Node.js (version LTS récente)
- npm

### Installation et lancement

```bash
# Installer les dépendances
npm install

# Lancer le serveur en mode développement
npm run start:dev
```

Le backend doit être démarré **avant** le frontend.

Une fois le serveur lancé :

| Service | Adresse |
| --- | --- |
| API | http://localhost:3000 |
| Documentation Swagger | http://localhost:3000/api |

### Variables d'environnement

| Variable | Description | Valeur par défaut |
| --- | --- | --- |
| `PORT` | Port d'écoute du serveur | `3000` |
| `JWT_SECRET` | Clé secrète utilisée pour signer les jetons | `development-only-change-this-secret` |

> **Important :** en production, définissez impérativement `JWT_SECRET` avec une valeur longue et confidentielle.

### Base de données

La base est un fichier SQLite, **`mydatabase.db`**, situé à la racine du projet. Les tables sont créées et synchronisées automatiquement au démarrage. Pour repartir d'une base vide, supprimez ce fichier et relancez le serveur.

### Authentification

Toutes les routes, hors connexion, nécessitent un jeton JWT.

**1. Obtenir un jeton**

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{ "username": "1", "password": "votre-mot-de-passe" }'
```

Le champ `username` correspond à l'**identifiant** (id) de l'utilisateur. La réponse contient un `access_token` valable **une heure**.

**2. Utiliser le jeton**

Ajoutez l'en-tête suivant à chaque requête :

```
Authorization: Bearer <access_token>
```

Dans Swagger, cliquez sur **Authorize** et collez le jeton.

### Points d'attention

- **Première utilisation sur une base vide.** La création d'utilisateur (`POST /users`) est elle-même protégée. Le premier utilisateur doit donc être inséré directement en base, avec un mot de passe chiffré en bcrypt.
- **Intégration avec le frontend.** Le serveur n'active pas CORS. En développement, utilisez un proxy Angular ou ajoutez `app.enableCors()` dans `src/main.ts`.
---

## 3. Routes : rôles et procès-verbaux

Toutes les routes ci-dessous nécessitent une authentification JWT.

| Méthode | Route | Opération |
| --- | --- | --- |
| `GET` | `/roles` | Lister les rôles |
| `GET` | `/roles/:idUser/:idAssociation` | Lire le rôle d'un utilisateur dans une association |
| `POST` | `/roles` | Créer un rôle avec `{ "name": "President", "idUser": 1, "idAssociation": 1 }` |
| `PUT` | `/roles/:idUser/:idAssociation` | Modifier son nom avec `{ "name": "Treasurer" }` |
| `DELETE` | `/roles/:idUser/:idAssociation` | Supprimer le rôle |
| `GET` | `/minutes` | Lister les procès-verbaux |
| `GET` | `/minutes/:id` | Lire un procès-verbal |
| `POST` | `/minutes` | Créer un procès-verbal avec `{ "content": "Compte rendu", "idVoters": [1, 2], "date": "12/12/2021", "idAssociation": 1 }` |
| `PUT` | `/minutes/:id` | Modifier les champs envoyés du procès-verbal |
| `DELETE` | `/minutes/:id` | Supprimer le procès-verbal |

La clé d'un rôle est composée de `idUser` et `idAssociation`. Les votants fournis à la création ou à la modification d'un procès-verbal doivent être des membres de l'association sélectionnée.

### Règles de gestion

**Rôles**

- Un utilisateur ne peut avoir qu'un seul rôle par association.
- À la création, l'utilisateur et l'association doivent exister (sinon `404`).
- Seul le nom du rôle est modifiable.
- La suppression d'un utilisateur ou d'une association supprime les rôles associés.

**Procès-verbaux**

- La date est au format `jj/mm/aaaa`.
- Un votant inexistant ou non membre de l'association provoque une erreur `400`.
- Lorsque l'association d'un procès-verbal change, les votants sont revérifiés par rapport aux membres de la nouvelle association.
- La suppression d'une association supprime ses procès-verbaux.

### Codes de réponse en cas d'erreur

| Code | Signification |
| --- | --- |
| `400` | Données invalides (votant inexistant ou non membre, identifiant non numérique) |
| `401` | Jeton absent ou expiré |
| `404` | Rôle, procès-verbal, utilisateur ou association introuvable |

---

## 4. Structure du projet

Chaque dossier de `src/` correspond à une fonctionnalité et suit la même organisation : le **controller** reçoit les requêtes, le **service** applique les règles métier, l'**entity** décrit la table et le **module** assemble l'ensemble.

```
fr-administration/
│
├── src/
│   ├── main.ts                        # Point d'entrée : démarre le serveur, active Helmet et Swagger (/api)
│   ├── app.module.ts                  # Module principal : configure SQLite/TypeORM et charge les modules
│   ├── app.controller.ts              # Route de test GET / (« Hello World! »)
│   ├── app.controller.spec.ts         # Tests de app.controller
│   ├── app.service.ts                 # Service fournissant le message de la route GET /
│   │
│   ├── auth/                          # Connexion et sécurité
│   │   ├── auth.module.ts             # Assemble l'authentification (jeton valable 3600 s)
│   │   ├── auth.controller.ts         # Route POST /auth/login
│   │   ├── auth.controller.spec.ts    # Tests de auth.controller
│   │   ├── auth.service.ts            # Vérifie l'id et le mot de passe, puis génère le jeton JWT
│   │   ├── auth.service.spec.ts       # Tests de auth.service
│   │   ├── local.strategy.ts          # Stratégie de connexion par identifiant et mot de passe
│   │   ├── jwt.strategy.ts            # Stratégie de vérification du jeton (en-tête Authorization)
│   │   └── constants.ts               # Lecture de la clé secrète JWT_SECRET
│   │
│   ├── users/                         # Utilisateurs
│   │   ├── users.module.ts            # Module des utilisateurs
│   │   ├── users.controller.ts        # Routes /users
│   │   ├── users.controller.spec.ts   # Tests de users.controller
│   │   ├── users.service.ts           # Règles métier (chiffrement du mot de passe, recherche, suppression)
│   │   ├── users.service.spec.ts      # Tests de users.service
│   │   ├── user.entity.ts             # Table user : nom, prénom, âge, mot de passe
│   │   ├── user.input.ts              # Données attendues à la création d'un utilisateur
│   │   └── user.update.ts             # Données attendues à la modification d'un utilisateur
│   │
│   ├── associations/                  # Associations et membres
│   │   ├── associations.module.ts     # Module des associations
│   │   ├── associations.controller.ts # Routes /associations (dont membres et procès-verbaux)
│   │   ├── associations.controller.spec.ts  # Tests de associations.controller
│   │   ├── associations.service.ts    # Règles métier (membres, tri des procès-verbaux, conversion en DTO)
│   │   ├── associations.service.spec.ts     # Tests de associations.service
│   │   ├── association.entity.ts      # Table association : nom, membres, rôles, procès-verbaux
│   │   ├── association.input.ts       # Données attendues à la création d'une association
│   │   ├── association.update.ts      # Données attendues à la modification d'une association
│   │   ├── association.dto.ts         # Format de la réponse envoyée au client (id, nom, membres)
│   │   └── association.member.ts      # Format d'un membre dans la réponse (sans mot de passe)
│   │
│   ├── roles/                         # Rôles des membres
│   │   ├── roles.module.ts            # Module des rôles
│   │   ├── roles.controller.ts        # Routes /roles
│   │   ├── roles.service.ts           # Règles métier (vérifie l'existence de l'utilisateur et de l'association)
│   │   ├── roles.service.spec.ts      # Tests de roles.service
│   │   ├── role.entity.ts             # Table role, identifiée par (idUser, idAssociation)
│   │   ├── role.input.ts              # Données attendues à la création d'un rôle
│   │   └── role.update.ts             # Données attendues à la modification d'un rôle (son nom)
│   │
│   └── minutes/                       # Procès-verbaux
│       ├── minutes.module.ts          # Module des procès-verbaux
│       ├── minutes.controller.ts      # Routes /minutes
│       ├── minutes.service.ts         # Règles métier (les votants doivent être membres de l'association)
│       ├── minutes.service.spec.ts    # Tests de minutes.service
│       ├── minute.entity.ts           # Table minute : date, contenu, votants, association
│       ├── minute.input.ts            # Données attendues à la création d'un procès-verbal
│       └── minute.update.ts           # Données attendues à la modification d'un procès-verbal
│
├── test/
│   ├── app.e2e-spec.ts                # Test de bout en bout de l'application
│   └── repository.mock.ts             # Faux repository partagé par les tests (sans vraie base)
│
├── mydatabase.db                      # Base de données SQLite (créée automatiquement si absente)
├── mydatabase.db.old                  # Ancienne sauvegarde de la base (vide)
├── controleurs_et_premiere_api_test.sh      # Script curl testant les routes /users
├── typeorm_repository_et_donnees_test.sh    # Script curl vérifiant le refus d'accès sans jeton
├── package.json                       # Dépendances et scripts npm
├── package-lock.json                  # Versions exactes des dépendances installées
├── nest-cli.json                      # Configuration du CLI NestJS
├── tsconfig.json                      # Configuration TypeScript
├── tsconfig.build.json                # Configuration TypeScript pour la compilation
├── vitest.config.ts                   # Configuration des tests unitaires
├── vitest.config.e2e.ts               # Configuration des tests de bout en bout
├── .oxlintrc.json                     # Règles du linter
├── .prettierrc                        # Règles de mise en forme
└── .gitignore                         # Fichiers ignorés par Git
```

### Convention de nommage

| Suffixe | Rôle |
| --- | --- |
| `.module.ts` | Assemble les éléments d'une fonctionnalité |
| `.controller.ts` | Définit les routes et reçoit les requêtes |
| `.service.ts` | Contient la logique métier |
| `.entity.ts` | Décrit une table de la base de données |
| `.input.ts` / `.update.ts` | Données attendues à la création / à la modification |
| `.spec.ts` | Test automatisé |
