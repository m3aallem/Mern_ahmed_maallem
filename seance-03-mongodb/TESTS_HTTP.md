# Séance 3 — Résultats des tests HTTP (équivalent des captures Postman)

_Base MongoDB locale (même code que pour Atlas : seule la variable MONGODB_URI change)._

#### 1. POST /api/users — création valide (201)
```http
POST http://localhost:3000/api/users
Content-Type: application/json

{"name":"Aya Ben Salah","email":"aya@polytechnique.tn","age":22,"role":"admin"}
```
**Statut reçu : `201`**
```json
{
    "name": "Aya Ben Salah",
    "email": "aya@polytechnique.tn",
    "age": 22,
    "role": "admin",
    "_id": "6b16e60aab9cd40903be22ac",
    "createdAt": "2026-12-07T16:59:54.665Z",
    "updatedAt": "2026-12-07T16:59:54.665Z",
    "__v": 0
}
```

#### 2. POST /api/users — email + âge invalides (400 ValidationError)
```http
POST http://localhost:3000/api/users
Content-Type: application/json

{"name":"Test Invalide","email":"adresse_sans_arobase","age":2}
```
**Statut reçu : `400`**
```json
{
    "message": "User validation failed: email: Format d'email invalide (ex : aya@polytechnique.tn), age: L'age minimum autorise est de 4 ans"
}
```

#### POST /api/users — doublon d'email (409 Conflict)
```http
POST http://localhost:3000/api/users
Content-Type: application/json

{"name":"Aya Bis","email":"aya@polytechnique.tn"}
```
**Statut reçu : `409`**
```json
{
    "message": "Cet email est deja utilise"
}
```

#### Exercice 1 — téléphone invalide (400)
```http
POST http://localhost:3000/api/users
Content-Type: application/json

{"name":"Omar","email":"omar@polytechnique.tn","phone":"12ab"}
```
**Statut reçu : `400`**
```json
{
    "message": "User validation failed: phone: Numéro de 8 chiffres requis"
}
```

#### Exercice 1 — utilisateur avec bio et téléphone valides (201)
```http
POST http://localhost:3000/api/users
Content-Type: application/json

{"name":"Omar","email":"omar@polytechnique.tn","phone":"22123456","bio":"Étudiant ingénieur"}
```
**Statut reçu : `201`**
```json
{
    "name": "Omar",
    "email": "omar@polytechnique.tn",
    "role": "user",
    "bio": "Étudiant ingénieur",
    "phone": "22123456",
    "_id": "6b16e60aab9cd40903be22b4",
    "createdAt": "2026-12-07T16:59:54.887Z",
    "updatedAt": "2026-12-07T16:59:54.887Z",
    "__v": 0
}
```

#### 3. POST /api/articles — article lié à Aya (201, author peuplé)
```http
POST http://localhost:3000/api/articles
Content-Type: application/json

{"title":"Maîtriser MongoDB Atlas & Mongoose","content":"L'ODM Mongoose simplifie grandement la validation et les relations NoSQL.","authorId":"6b16e60aab9cd40903be22ac"}
```
**Statut reçu : `201`**
```json
{
    "title": "Maîtriser MongoDB Atlas & Mongoose",
    "content": "L'ODM Mongoose simplifie grandement la validation et les relations NoSQL.",
    "author": {
        "_id": "6b16e60aab9cd40903be22ac",
        "name": "Aya Ben Salah",
        "email": "aya@polytechnique.tn"
    },
    "_id": "6b16e60aab9cd40903be22b7",
    "createdAt": "2026-12-07T16:59:54.961Z",
    "updatedAt": "2026-12-07T16:59:54.961Z",
    "__v": 0
}
```

#### GET /api/articles — auteur peuplé via .populate()
```http
GET http://localhost:3000/api/articles
```
**Statut reçu : `200`**
```json
[
    {
        "_id": "6b16e60aab9cd40903be22b7",
        "title": "Maîtriser MongoDB Atlas & Mongoose",
        "content": "L'ODM Mongoose simplifie grandement la validation et les relations NoSQL.",
        "author": {
            "_id": "6b16e60aab9cd40903be22ac",
            "name": "Aya Ben Salah",
            "email": "aya@polytechnique.tn"
        },
        "createdAt": "2026-12-07T16:59:54.961Z",
        "updatedAt": "2026-12-07T16:59:54.961Z",
        "__v": 0
    }
]
```

#### PUT /api/articles/:id
```http
PUT http://localhost:3000/api/articles/6b16e60aab9cd40903be22b7
Content-Type: application/json

{"title":"Mongoose : le guide"}
```
**Statut reçu : `200`**
```json
{
    "_id": "6b16e60aab9cd40903be22b7",
    "title": "Mongoose : le guide",
    "content": "L'ODM Mongoose simplifie grandement la validation et les relations NoSQL.",
    "author": {
        "_id": "6b16e60aab9cd40903be22ac",
        "name": "Aya Ben Salah",
        "email": "aya@polytechnique.tn"
    },
    "createdAt": "2026-12-07T16:59:54.961Z",
    "updatedAt": "2026-12-07T16:59:55.081Z",
    "__v": 0
}
```

#### Exercice 2 — GET /api/articles/abc (CastError -> 400)
```http
GET http://localhost:3000/api/articles/abc
```
**Statut reçu : `400`**
```json
{
    "message": "Identifiant de ressource invalide (format ObjectId attendu)"
}
```

#### Exercice 2 — GET /api/users/123 (CastError -> 400)
```http
GET http://localhost:3000/api/users/123
```
**Statut reçu : `400`**
```json
{
    "message": "Identifiant de ressource invalide (format ObjectId attendu)"
}
```

#### GET /api/articles/<ObjectId valide mais absent> (404)
```http
GET http://localhost:3000/api/articles/665a1b2c3d4e5f6a7b8c9d0e
```
**Statut reçu : `404`**
```json
{
    "message": "Article non trouve"
}
```

#### Exercice 1 — DELETE d'Aya qui a un article (400)
```http
DELETE http://localhost:3000/api/users/6b16e60aab9cd40903be22ac
```
**Statut reçu : `400`**
```json
{
    "message": "Impossible de supprimer un utilisateur ayant des articles publies"
}
```

#### Exercice 1 — DELETE d'Omar sans article (200)
```http
DELETE http://localhost:3000/api/users/6b16e60aab9cd40903be22b4
```
**Statut reçu : `200`**
```json
{
    "message": "Utilisateur supprime avec succes",
    "id": "6b16e60aab9cd40903be22b4"
}
```

## 4. Persistance : après redémarrage du serveur (Ctrl+C puis npm run dev)
#### GET /api/articles après redémarrage
```http
GET http://localhost:3000/api/articles
```
**Statut reçu : `200`**
```json
[
    {
        "_id": "6b16e60aab9cd40903be22b7",
        "title": "Mongoose : le guide",
        "content": "L'ODM Mongoose simplifie grandement la validation et les relations NoSQL.",
        "author": {
            "_id": "6b16e60aab9cd40903be22ac",
            "name": "Aya Ben Salah",
            "email": "aya@polytechnique.tn"
        },
        "createdAt": "2026-12-07T16:59:54.961Z",
        "updatedAt": "2026-12-07T16:59:55.081Z",
        "__v": 0
    }
]
```


## Contenu de la base `blogDB` (équivalent de la vue Collections d'Atlas)
### Collection `users` (1 document(s))
```json
[
  {
    "_id": "6b16e60aab9cd40903be22ac",
    "name": "Aya Ben Salah",
    "email": "aya@polytechnique.tn",
    "age": 22,
    "role": "admin",
    "createdAt": "2026-12-07T16:59:54.665Z",
    "updatedAt": "2026-12-07T16:59:54.665Z",
    "__v": 0
  }
]
```
### Collection `articles` (1 document(s))
```json
[
  {
    "_id": "6b16e60aab9cd40903be22b7",
    "title": "Mongoose : le guide",
    "content": "L'ODM Mongoose simplifie grandement la validation et les relations NoSQL.",
    "author": "6b16e60aab9cd40903be22ac",
    "createdAt": "2026-12-07T16:59:54.961Z",
    "updatedAt": "2026-12-07T16:59:55.081Z",
    "__v": 0
  }
]
```
