# Séance 4 — Résultats des tests HTTP (équivalent des captures Postman)

## Campagne de tests du TP (6 requêtes)
#### 1. POST /api/users/register (201) — role:admin envoyé mais ignoré
```http
POST http://localhost:3000/api/users/register
Content-Type: application/json

{"name":"Aya Ben Salah","email":"aya@polytechnique.tn","password":"Secret123","role":"admin"}
```
**Statut reçu : `201`**
```json
{
    "_id": "6b16e656a7e6ff26305971e1",
    "name": "Aya Ben Salah",
    "email": "aya@polytechnique.tn",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZiMTZlNjU2YTdlNmZmMjYzMDU5NzFlMSIsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzk2NjYyODcwLCJleHAiOjE3OTY3NDkyNzB9.sZlqJx00Zs-sCofSl38JgGsuwKA1psAFxEK06gB6670"
}
```

#### POST /api/users/register — même email (409)
```http
POST http://localhost:3000/api/users/register
Content-Type: application/json

{"name":"Aya","email":"aya@polytechnique.tn","password":"Secret123"}
```
**Statut reçu : `409`**
```json
{
    "message": "Cet email est deja utilise"
}
```

#### POST /api/users/register — mot de passe trop court (400)
```http
POST http://localhost:3000/api/users/register
Content-Type: application/json

{"name":"Bob","email":"bob@polytechnique.tn","password":"123"}
```
**Statut reçu : `400`**
```json
{
    "message": "Le mot de passe doit comporter au moins 6 caracteres"
}
```

#### 2. POST /api/users/login (200) -> récupération du token
```http
POST http://localhost:3000/api/users/login
Content-Type: application/json

{"email":"aya@polytechnique.tn","password":"Secret123"}
```
**Statut reçu : `200`**
```json
{
    "_id": "6b16e656a7e6ff26305971e1",
    "name": "Aya Ben Salah",
    "email": "aya@polytechnique.tn",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZiMTZlNjU2YTdlNmZmMjYzMDU5NzFlMSIsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzk2NjYyODcwLCJleHAiOjE3OTY3NDkyNzB9.sZlqJx00Zs-sCofSl38JgGsuwKA1psAFxEK06gB6670"
}
```

#### POST /api/users/login — mauvais mot de passe (401)
```http
POST http://localhost:3000/api/users/login
Content-Type: application/json

{"email":"aya@polytechnique.tn","password":"mauvais"}
```
**Statut reçu : `401`**
```json
{
    "message": "Identifiants invalides"
}
```

#### 3. GET /api/users/profile sans token (401)
```http
GET http://localhost:3000/api/users/profile
```
**Statut reçu : `401`**
```json
{
    "message": "Non autorise, aucun token fourni"
}
```

#### 4. GET /api/users/profile avec Bearer (200)
```http
GET http://localhost:3000/api/users/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```
**Statut reçu : `200`**
```json
{
    "_id": "6b16e656a7e6ff26305971e1",
    "name": "Aya Ben Salah",
    "email": "aya@polytechnique.tn",
    "role": "user",
    "createdAt": "2026-12-07T17:01:10.507Z",
    "updatedAt": "2026-12-07T17:01:10.507Z",
    "__v": 0
}
```

#### GET /api/users/profile avec un token falsifié (401)
```http
GET http://localhost:3000/api/users/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```
**Statut reçu : `401`**
```json
{
    "message": "Non autorise, token invalide ou expire"
}
```

#### 5. POST /api/articles avec token (201) — author vient du token
```http
POST http://localhost:3000/api/articles
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{"title":"Sécuriser une API","content":"bcrypt + JWT + middlewares"}
```
**Statut reçu : `201`**
```json
{
    "title": "Sécuriser une API",
    "content": "bcrypt + JWT + middlewares",
    "author": {
        "_id": "6b16e656a7e6ff26305971e1",
        "name": "Aya Ben Salah",
        "email": "aya@polytechnique.tn",
        "role": "user"
    },
    "_id": "6b16e657a7e6ff26305971e8",
    "createdAt": "2026-12-07T17:01:11.070Z",
    "updatedAt": "2026-12-07T17:01:11.070Z",
    "__v": 0
}
```

#### POST /api/articles sans token (401)
```http
POST http://localhost:3000/api/articles
Content-Type: application/json

{"title":"x","content":"y"}
```
**Statut reçu : `401`**
```json
{
    "message": "Non autorise, aucun token fourni"
}
```

#### 6. GET /api/users avec un compte 'user' (403 Forbidden)
```http
GET http://localhost:3000/api/users
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```
**Statut reçu : `403`**
```json
{
    "message": "Acces refuse : droits administrateur requis"
}
```

## Exercice 1 — Mise à jour du mot de passe
#### PUT /api/users/update-password — ancien mot de passe faux (401)
```http
PUT http://localhost:3000/api/users/update-password
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{"oldPassword":"faux","newPassword":"NouveauPass1"}
```
**Statut reçu : `401`**
```json
{
    "message": "Ancien mot de passe incorrect"
}
```

#### PUT /api/users/update-password — succès (200)
```http
PUT http://localhost:3000/api/users/update-password
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{"oldPassword":"Secret123","newPassword":"NouveauPass1"}
```
**Statut reçu : `200`**
```json
{
    "message": "Mot de passe mis a jour avec succes"
}
```

#### Reconnexion avec l'ANCIEN mot de passe (401)
```http
POST http://localhost:3000/api/users/login
Content-Type: application/json

{"email":"aya@polytechnique.tn","password":"Secret123"}
```
**Statut reçu : `401`**
```json
{
    "message": "Identifiants invalides"
}
```

#### Reconnexion avec le NOUVEAU mot de passe (200)
```http
POST http://localhost:3000/api/users/login
Content-Type: application/json

{"email":"aya@polytechnique.tn","password":"NouveauPass1"}
```
**Statut reçu : `200`**
```json
{
    "_id": "6b16e656a7e6ff26305971e1",
    "name": "Aya Ben Salah",
    "email": "aya@polytechnique.tn",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZiMTZlNjU2YTdlNmZmMjYzMDU5NzFlMSIsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzk2NjYyODcxLCJleHAiOjE3OTY3NDkyNzF9.5zoEvWKkfVcwmEfA74AYHPEeYPKYZfMLHCipzsVdz_4"
}
```

## Exercice 2 — Articles personnels et rôles
#### GET /api/articles/my-articles (200)
```http
GET http://localhost:3000/api/articles/my-articles
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```
**Statut reçu : `200`**
```json
{
    "total": 1,
    "articles": [
        {
            "_id": "6b16e657a7e6ff26305971e8",
            "title": "Sécuriser une API",
            "content": "bcrypt + JWT + middlewares",
            "author": {
                "_id": "6b16e656a7e6ff26305971e1",
                "name": "Aya Ben Salah",
                "email": "aya@polytechnique.tn",
                "role": "user"
            },
            "createdAt": "2026-12-07T17:01:11.070Z",
            "updatedAt": "2026-12-07T17:01:11.070Z",
            "__v": 0
        }
    ]
}
```

#### Omar s'inscrit (201)
```http
POST http://localhost:3000/api/users/register
Content-Type: application/json

{"name":"Omar","email":"omar@polytechnique.tn","password":"OmarPass1"}
```
**Statut reçu : `201`**
```json
{
    "_id": "6b16e657a7e6ff26305971f7",
    "name": "Omar",
    "email": "omar@polytechnique.tn",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZiMTZlNjU3YTdlNmZmMjYzMDU5NzFmNyIsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzk2NjYyODcxLCJleHAiOjE3OTY3NDkyNzF9.-efJMG6Wg2Xfv5A41nHRgAkjowhjGX3GSwsC_UWsTdM"
}
```

#### GET /api/articles/my-articles pour Omar (0 article)
```http
GET http://localhost:3000/api/articles/my-articles
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```
**Statut reçu : `200`**
```json
{
    "total": 0,
    "articles": []
}
```

#### Omar tente de modifier l'article d'Aya (403)
```http
PUT http://localhost:3000/api/articles/6b16e657a7e6ff26305971e8
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{"title":"Piraté"}
```
**Statut reçu : `403`**
```json
{
    "message": "Action interdite : vous n'etes pas l'auteur de cet article"
}
```

#### Aya modifie son propre article (200)
```http
PUT http://localhost:3000/api/articles/6b16e657a7e6ff26305971e8
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{"title":"Sécuriser une API REST"}
```
**Statut reçu : `200`**
```json
{
    "_id": "6b16e657a7e6ff26305971e8",
    "title": "Sécuriser une API REST",
    "content": "bcrypt + JWT + middlewares",
    "author": {
        "_id": "6b16e656a7e6ff26305971e1",
        "name": "Aya Ben Salah",
        "email": "aya@polytechnique.tn",
        "role": "user"
    },
    "createdAt": "2026-12-07T17:01:11.070Z",
    "updatedAt": "2026-12-07T17:01:12.000Z",
    "__v": 0
}
```

_Création du premier administrateur en ligne de commande : `npm run create-admin -- admin@polytechnique.tn AdminPass1 "Admin Polytech"`_

#### Connexion de l'administrateur (200)
```http
POST http://localhost:3000/api/users/login
Content-Type: application/json

{"email":"admin@polytechnique.tn","password":"AdminPass1"}
```
**Statut reçu : `200`**
```json
{
    "_id": "6b16e658a85919c411e6e95c",
    "name": "Admin Polytech",
    "email": "admin@polytechnique.tn",
    "role": "admin",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZiMTZlNjU4YTg1OTE5YzQxMWU2ZTk1YyIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5NjY2Mjg3MiwiZXhwIjoxNzk2NzQ5MjcyfQ.Jy2q6CDk894hNPW0VxquOAn9Zjf5zsZCjtgPF-850aM"
}
```

#### GET /api/users avec le token admin (200)
```http
GET http://localhost:3000/api/users
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```
**Statut reçu : `200`**
```json
[
    {
        "_id": "6b16e656a7e6ff26305971e1",
        "name": "Aya Ben Salah",
        "email": "aya@polytechnique.tn",
        "role": "user",
        "createdAt": "2026-12-07T17:01:10.507Z",
        "updatedAt": "2026-12-07T17:01:11.462Z",
        "__v": 0
    },
    {
        "_id": "6b16e657a7e6ff26305971f7",
        "name": "Omar",
        "email": "omar@polytechnique.tn",
        "role": "user",
        "createdAt": "2026-12-07T17:01:11.855Z",
        "updatedAt": "2026-12-07T17:01:11.855Z",
        "__v": 0
    },
    {
        "_id": "6b16e658a85919c411e6e95c",
        "email": "admin@polytechnique.tn",
        "__v": 0,
        "createdAt": "2026-12-07T17:01:12.352Z",
        "name": "Admin Polytech",
        "role": "admin",
        "updatedAt": "2026-12-07T17:01:12.352Z"
    }
]
```

#### Omar tente PUT /api/users/:id/role (403)
```http
PUT http://localhost:3000/api/users/6b16e657a7e6ff26305971f7/role
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{"role":"admin"}
```
**Statut reçu : `403`**
```json
{
    "message": "Acces refuse : droits administrateur requis"
}
```

#### L'admin promeut Omar : PUT /api/users/:id/role (200)
```http
PUT http://localhost:3000/api/users/6b16e657a7e6ff26305971f7/role
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{"role":"admin"}
```
**Statut reçu : `200`**
```json
{
    "message": "Role mis a jour : admin",
    "user": {
        "_id": "6b16e657a7e6ff26305971f7",
        "name": "Omar",
        "email": "omar@polytechnique.tn",
        "role": "admin",
        "createdAt": "2026-12-07T17:01:11.855Z",
        "updatedAt": "2026-12-07T17:01:12.612Z",
        "__v": 0
    }
}
```

#### L'admin supprime l'article d'Aya (200)
```http
DELETE http://localhost:3000/api/articles/6b16e657a7e6ff26305971e8
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```
**Statut reçu : `200`**
```json
{
    "message": "Article supprime avec succes",
    "id": "6b16e657a7e6ff26305971e8"
}
```

## Exercice 3 — Jeton expiré (serveur relancé avec `JWT_EXPIRES_IN=3s`)
#### Connexion (jeton valable 3 secondes)
```http
POST http://localhost:3000/api/users/login
Content-Type: application/json

{"email":"aya@polytechnique.tn","password":"NouveauPass1"}
```
**Statut reçu : `200`**
```json
{
    "_id": "6b16e656a7e6ff26305971e1",
    "name": "Aya Ben Salah",
    "email": "aya@polytechnique.tn",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZiMTZlNjU2YTdlNmZmMjYzMDU5NzFlMSIsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzk2NjYyODc1LCJleHAiOjE3OTY2NjI4Nzh9.T7xaSLVE2lKCYO0vLcNoQUgGLGNobSzdeJff830wR94"
}
```

#### GET /api/users/profile immédiatement (200)
```http
GET http://localhost:3000/api/users/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```
**Statut reçu : `200`**
```json
{
    "_id": "6b16e656a7e6ff26305971e1",
    "name": "Aya Ben Salah",
    "email": "aya@polytechnique.tn",
    "role": "user",
    "createdAt": "2026-12-07T17:01:10.507Z",
    "updatedAt": "2026-12-07T17:01:11.462Z",
    "__v": 0
}
```

#### GET /api/users/profile 5 secondes plus tard (401 TokenExpiredError)
```http
GET http://localhost:3000/api/users/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```
**Statut reçu : `401`**
```json
{
    "message": "Votre session a expire, veuillez vous reconnecter"
}
```


## Base `mern_auth_db` : les mots de passe sont hachés ($2a$10$...)
### Collection `users` (3 document(s))
```json
[
  {
    "_id": "6b16e656a7e6ff26305971e1",
    "name": "Aya Ben Salah",
    "email": "aya@polytechnique.tn",
    "password": "$2a$10$q46RPM6S8O6iE2aA/OPg1e4TELRZ2bDlvitLw5Y65KYQzFmLmEuQy",
    "role": "user",
    "createdAt": "2026-12-07T17:01:10.507Z",
    "updatedAt": "2026-12-07T17:01:11.462Z",
    "__v": 0
  },
  {
    "_id": "6b16e657a7e6ff26305971f7",
    "name": "Omar",
    "email": "omar@polytechnique.tn",
    "password": "$2a$10$P8CSS7mpRcyAJWjhnOC6W.jwB3dDVAgfzPerp6ANA./JpodxiTEam",
    "role": "admin",
    "createdAt": "2026-12-07T17:01:11.855Z",
    "updatedAt": "2026-12-07T17:01:12.612Z",
    "__v": 0
  },
  {
    "_id": "6b16e658a85919c411e6e95c",
    "email": "admin@polytechnique.tn",
    "__v": 0,
    "createdAt": "2026-12-07T17:01:12.352Z",
    "name": "Admin Polytech",
    "password": "$2a$10$Cvh77BdZp4UfaWsGnKcISO5uyDKTspNUTEv0z9.G0Kd.UXIwO16qe",
    "role": "admin",
    "updatedAt": "2026-12-07T17:01:12.352Z"
  }
]
```
