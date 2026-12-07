# Séance 2 — Résultats des tests HTTP (équivalent des captures Postman)

## Refactorisation : la réponse ne change pas
#### GET /api/articles
```http
GET http://localhost:3000/api/articles
```
**Statut reçu : `200`**
```json
{
    "total": 3,
    "articles": [
        {
            "id": 1,
            "title": "Bienvenue sur le blog",
            "author": "Admin"
        },
        {
            "id": 2,
            "title": "Mon premier serveur Express",
            "author": "Aya"
        },
        {
            "id": 3,
            "title": "Tester une API avec Postman",
            "author": "Aya"
        }
    ]
}
```

## PUT et DELETE (articles)
#### PUT /api/articles/2 (succès)
```http
PUT http://localhost:3000/api/articles/2
Content-Type: application/json

{"title":"Express et Architecture SoC Maîtrisés"}
```
**Statut reçu : `200`**
```json
{
    "message": "Article mis à jour",
    "article": {
        "id": 2,
        "title": "Express et Architecture SoC Maîtrisés",
        "author": "Aya"
    }
}
```

#### PUT /api/articles/99 (erreur 404)
```http
PUT http://localhost:3000/api/articles/99
Content-Type: application/json

{"title":"Inexistant"}
```
**Statut reçu : `404`**
```json
{
    "error": "Article 99 introuvable"
}
```

#### DELETE /api/articles/1 (succès)
```http
DELETE http://localhost:3000/api/articles/1
```
**Statut reçu : `200`**
```json
{
    "message": "Article 1 supprimé avec succès"
}
```

#### GET /api/articles (total passé à 2)
```http
GET http://localhost:3000/api/articles
```
**Statut reçu : `200`**
```json
{
    "total": 2,
    "articles": [
        {
            "id": 2,
            "title": "Express et Architecture SoC Maîtrisés",
            "author": "Aya"
        },
        {
            "id": 3,
            "title": "Tester une API avec Postman",
            "author": "Aya"
        }
    ]
}
```

#### DELETE /api/articles/1 une 2e fois (404)
```http
DELETE http://localhost:3000/api/articles/1
```
**Statut reçu : `404`**
```json
{
    "error": "Impossible de supprimer : article 1 introuvable"
}
```

## Exercice 1 & 2 (users)
#### GET /api/users
```http
GET http://localhost:3000/api/users
```
**Statut reçu : `200`**
```json
{
    "total": 2,
    "users": [
        {
            "id": 1,
            "name": "Aya",
            "email": "aya@example.com",
            "role": "admin"
        },
        {
            "id": 2,
            "name": "Omar",
            "email": "omar@example.com",
            "role": "user"
        }
    ]
}
```

#### GET /api/users?role=admin
```http
GET http://localhost:3000/api/users?role=admin
```
**Statut reçu : `200`**
```json
{
    "total": 1,
    "users": [
        {
            "id": 1,
            "name": "Aya",
            "email": "aya@example.com",
            "role": "admin"
        }
    ]
}
```

#### GET /api/users/2
```http
GET http://localhost:3000/api/users/2
```
**Statut reçu : `200`**
```json
{
    "id": 2,
    "name": "Omar",
    "email": "omar@example.com",
    "role": "user"
}
```

#### POST /api/users (valide, 201)
```http
POST http://localhost:3000/api/users
Content-Type: application/json

{"name":"Youssef","email":"youssef@example.com"}
```
**Statut reçu : `201`**
```json
{
    "message": "Utilisateur créé",
    "user": {
        "id": 3,
        "name": "Youssef",
        "email": "youssef@example.com",
        "role": "user"
    }
}
```

#### POST /api/users email invalide (400)
```http
POST http://localhost:3000/api/users
Content-Type: application/json

{"name":"Test","email":"adresse_sans_arobase"}
```
**Statut reçu : `400`**
```json
{
    "error": "L'email est invalide (il doit contenir @ et .)"
}
```

#### POST /api/users nom vide (400)
```http
POST http://localhost:3000/api/users
Content-Type: application/json

{"name":"   ","email":"x@y.com"}
```
**Statut reçu : `400`**
```json
{
    "error": "Le nom est obligatoire et ne peut pas être vide"
}
```

#### DELETE /api/users/2
```http
DELETE http://localhost:3000/api/users/2
```
**Statut reçu : `200`**
```json
{
    "message": "Utilisateur 2 supprimé avec succès"
}
```

#### DELETE /api/users/2 à nouveau (404)
```http
DELETE http://localhost:3000/api/users/2
```
**Statut reçu : `404`**
```json
{
    "error": "Impossible de supprimer : utilisateur 2 introuvable"
}
```

