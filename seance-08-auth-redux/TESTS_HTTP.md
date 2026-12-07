# Séance 8 — Tests HTTP de l'API (remplacent les captures Postman)

Serveur : `node server/server.js` (port 5000). Compte de démonstration : `etudiant@polytecsousse.tn` / `mern2026`.

#### 1. Liste publique GET /api/articles (200)
```http
GET http://localhost:5000/api/articles
```
**Statut reçu : `200`**
```json
[
    {
        "id": 1,
        "titre": "Securite Stateless avec JWT",
        "auteur": "Dr. Abdelweheb GUEDDES",
        "categorie": "Cybersecurite",
        "contenu": "Un jeton JWT signe avec HMAC-SHA256 permet au serveur Express de verifier l identite du client sans stocker de session en RAM."
    },
    {
        "id": 2,
        "titre": "Gestion de Session dans Redux Toolkit",
        "auteur": "Ing. Slim",
        "categorie": "Architecture",
        "contenu": "Stocker { user, token } dans un authSlice Redux permet de suivre auth/loginSuccess et auth/logout en direct dans Redux DevTools."
    },
    {
        "id": 3,
        "titre": "Composant Sentinelle ProtectedRoute",
        "auteur": "Dr. Abdelweheb GUEDDES",
        "categorie": "Front-End",
        "contenu": "Un wrapper de 8 lignes lit state.auth.user via useSelector() et redirige les visiteurs non connectes vers /login."
    }
]
```

#### 2. Connexion avec un mauvais mot de passe (401)
```http
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{"email":"etudiant@polytecsousse.tn","password":"faux"}
```
**Statut reçu : `401`**
```json
{
    "message": "Email ou mot de passe incorrect."
}
```

#### 3. Connexion valide (200 + token)
```http
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{"email":"etudiant@polytecsousse.tn","password":"mern2026"}
```
**Statut reçu : `200`**
```json
{
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InUxIiwibmFtZSI6IkV0dWRpYW50IFBvbHl0ZWNoIiwiZW1haWwiOiJldHVkaWFudEBwb2x5dGVjc291c3NlLnRuIiwicm9sZSI6ImF1dGhvciIsImlhdCI6MTc5NjY2MzU1MywiZXhwIjoxNzk2NjcwNzUzfQ.twGeplUimDEZyhvWEOPD2BaDE-MJYr-pg-pyz5hlrk4",
    "user": {
        "id": "u1",
        "name": "Etudiant Polytech",
        "email": "etudiant@polytecsousse.tn",
        "role": "author"
    }
}
```

#### 4. Publier sans jeton (401)
```http
POST http://localhost:5000/api/articles
Content-Type: application/json

{"titre":"Test","categorie":"Architecture","contenu":"Sans jeton"}
```
**Statut reçu : `401`**
```json
{
    "message": "Acces refuse : jeton JWT manquant."
}
```

#### 5. Publier avec un jeton falsifié (dernier caractère modifié) (401)
```http
POST http://localhost:5000/api/articles
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{"titre":"Test","categorie":"Architecture","contenu":"Jeton modifie"}
```
**Statut reçu : `401`**
```json
{
    "message": "Jeton JWT invalide ou expire."
}
```

#### 6. Publier avec le jeton valide (201, auteur = req.user.name)
```http
POST http://localhost:5000/api/articles
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{"titre":"Intercepteurs Axios","categorie":"Front-End","contenu":"Le Bearer est ajoute automatiquement."}
```
**Statut reçu : `201`**
```json
{
    "id": 1796663553426,
    "titre": "Intercepteurs Axios",
    "categorie": "Front-End",
    "auteur": "Etudiant Polytech",
    "contenu": "Le Bearer est ajoute automatiquement."
}
```

#### 7. Inscription d'un second compte (défi 3) (201)
```http
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{"name":"Sami Ben Ali","email":"sami@polytecsousse.tn","password":"sami2026"}
```
**Statut reçu : `201`**
```json
{
    "message": "Compte cree avec succes."
}
```

#### 8. Connexion du second compte (200)
```http
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{"email":"sami@polytecsousse.tn","password":"sami2026"}
```
**Statut reçu : `200`**
```json
{
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InUxNzk2NjYzNTUzNTc2IiwibmFtZSI6IlNhbWkgQmVuIEFsaSIsImVtYWlsIjoic2FtaUBwb2x5dGVjc291c3NlLnRuIiwicm9sZSI6ImF1dGhvciIsImlhdCI6MTc5NjY2MzU1MywiZXhwIjoxNzk2NjcwNzUzfQ.E6xoR1wPgJmThAa2hJVjobk0pK0Eryl19qdbjkNPe6g",
    "user": {
        "id": "u1796663553576",
        "name": "Sami Ben Ali",
        "email": "sami@polytecsousse.tn",
        "role": "author"
    }
}
```

#### 9. Publication par le second compte (201, auteur = Sami Ben Ali)
```http
POST http://localhost:5000/api/articles
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{"titre":"Mon premier article","categorie":"Back-End","contenu":"Publie avec mon propre compte."}
```
**Statut reçu : `201`**
```json
{
    "id": 1796663553782,
    "titre": "Mon premier article",
    "categorie": "Back-End",
    "auteur": "Sami Ben Ali",
    "contenu": "Publie avec mon propre compte."
}
```

#### 10. Supprimer sans jeton (401)
```http
DELETE http://localhost:5000/api/articles/1796663553426
```
**Statut reçu : `401`**
```json
{
    "message": "Acces refuse : jeton JWT manquant."
}
```

#### 11. Supprimer avec jeton (200)
```http
DELETE http://localhost:5000/api/articles/1796663553426
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```
**Statut reçu : `200`**
```json
{
    "message": "Article supprime.",
    "id": 1796663553426
}
```

