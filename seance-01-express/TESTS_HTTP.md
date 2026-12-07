# Séance 1 — Résultats des tests HTTP (équivalent des captures Postman)

_Généré automatiquement avec `curl` contre le serveur lancé par `npm start`._

## TP guidé
#### GET / (accueil)
```http
GET http://localhost:3000/
```
**Statut reçu : `200`**
```json
{
    "message": "Bonjour, je suis l'API du blog"
}
```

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

#### GET /api/articles?author=Aya
```http
GET http://localhost:3000/api/articles?author=Aya
```
**Statut reçu : `200`**
```json
{
    "total": 2,
    "articles": [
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

#### GET /api/articles?author=Omar (aucun résultat)
```http
GET http://localhost:3000/api/articles?author=Omar
```
**Statut reçu : `200`**
```json
{
    "total": 0,
    "articles": []
}
```

#### GET /api/articles/2
```http
GET http://localhost:3000/api/articles/2
```
**Statut reçu : `200`**
```json
{
    "id": 2,
    "title": "Mon premier serveur Express",
    "author": "Aya"
}
```

#### GET /api/articles/99 (inexistant)
```http
GET http://localhost:3000/api/articles/99
```
**Statut reçu : `404`**
```json
{
    "error": "Article 99 introuvable"
}
```

#### POST /api/articles (valide)
```http
POST http://localhost:3000/api/articles
Content-Type: application/json

{"title":"Mon premier article","author":"Youssef"}
```
**Statut reçu : `201`**
```json
{
    "message": "Article créé",
    "article": {
        "id": 4,
        "title": "Mon premier article",
        "author": "Youssef"
    }
}
```

#### GET /api/articles/4 (l'article créé)
```http
GET http://localhost:3000/api/articles/4
```
**Statut reçu : `200`**
```json
{
    "id": 4,
    "title": "Mon premier article",
    "author": "Youssef"
}
```

#### POST /api/articles sans auteur
```http
POST http://localhost:3000/api/articles
Content-Type: application/json

{"title":"Sans auteur"}
```
**Statut reçu : `400`**
```json
{
    "error": "Le titre et l'auteur sont obligatoires"
}
```

## Exercice 1
#### Q1 — GET /about
```http
GET http://localhost:3000/about
```
**Statut reçu : `200`**
```json
{
    "application": "API du blog",
    "auteur": "Ahmed Maallem",
    "institution": "École Polytechnique de Sousse",
    "version": "1.0.0"
}
```

#### Q2 — GET /api/users
```http
GET http://localhost:3000/api/users
```
**Statut reçu : `200`**
```json
{
    "total": 3,
    "users": [
        {
            "id": 1,
            "name": "Aya",
            "email": "aya@example.com"
        },
        {
            "id": 2,
            "name": "Omar",
            "email": "omar@example.com"
        },
        {
            "id": 3,
            "name": "Youssef",
            "email": "youssef@example.com"
        }
    ]
}
```

#### Q3 — GET /api/users/2 (succès)
```http
GET http://localhost:3000/api/users/2
```
**Statut reçu : `200`**
```json
{
    "id": 2,
    "name": "Omar",
    "email": "omar@example.com"
}
```

#### Q3 — GET /api/users/42 (erreur 404)
```http
GET http://localhost:3000/api/users/42
```
**Statut reçu : `404`**
```json
{
    "error": "Utilisateur 42 introuvable"
}
```

#### Q4 — POST /contact (succès)
```http
POST http://localhost:3000/contact
Content-Type: application/json

{"email":"aya@example.com","message":"Bonjour !"}
```
**Statut reçu : `200`**
```json
{
    "message": "Merci, votre message a bien été reçu"
}
```

#### Q4 — POST /contact sans message (erreur 400)
```http
POST http://localhost:3000/contact
Content-Type: application/json

{"email":"aya@example.com"}
```
**Statut reçu : `400`**
```json
{
    "error": "L'email et le message sont obligatoires"
}
```

#### Q5 bonus — GET /api/users?name=Aya
```http
GET http://localhost:3000/api/users?name=Aya
```
**Statut reçu : `200`**
```json
{
    "total": 1,
    "users": [
        {
            "id": 1,
            "name": "Aya",
            "email": "aya@example.com"
        }
    ]
}
```

