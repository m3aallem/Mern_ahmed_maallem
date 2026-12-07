# Séance 9 — Résultats des tests HTTP (proxy IA + préparation cloud)

_Sans clé `GEMINI_API_KEY` le service répond en **mode démo** ; avec une clé, la même route interroge Gemini._

#### Sonde GET /api/health (200)
```http
GET http://localhost:5000/api/health
```
**Statut reçu : `200`**
```json
{
    "status": "OK",
    "database": "memory-demo",
    "uptimeSeconds": 2
}
```

#### 1. POST /api/ai/draft SANS jeton (401) — la clé Gemini est protégée
```http
POST http://localhost:5000/api/ai/draft
Content-Type: application/json

{"titre":"Sécuriser une API MERN"}
```
**Statut reçu : `401`**
```json
{
    "message": "Acces refuse : jeton JWT manquant."
}
```

#### POST /api/auth/login (200)
```http
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{"email":"etudiant@polytecsousse.tn","password":"mern2026"}
```
**Statut reçu : `200`**
```json
{
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InUxIiwibmFtZSI6IkV0dWRpYW50IFBvbHl0ZWNoIiwiZW1haWwiOiJldHVkaWFudEBwb2x5dGVjc291c3NlLnRuIiwicm9sZSI6ImF1dGhvciIsImlhdCI6MTc5NjY2MzEwNSwiZXhwIjoxNzk2NjcwMzA1fQ.ajvwQLmMAKHVwE72QGTGWoWQF4ZUBZvPI0OhdagES6Y",
    "user": {
        "id": "u1",
        "name": "Etudiant Polytech",
        "email": "etudiant@polytecsousse.tn",
        "role": "author"
    }
}
```

#### POST /api/ai/draft avec jeton (200) — ton vulgarisation
```http
POST http://localhost:5000/api/ai/draft
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{"titre":"Sécuriser une API MERN","ton":"vulgarisation"}
```
**Statut reçu : `200`**
```json
{
    "brouillon": "[Mode Demo - ton vulgarisation] Probleme : \"Sécuriser une API MERN\" pose une question concrete aux equipes MERN.\n\nArchitecture : React (Vite + Redux Toolkit) appelle une API Express qui persiste dans MongoDB, derriere un middleware JWT.\n\nBonne pratique : garder les secrets (.env) cote serveur et valider chaque entree."
}
```

#### POST /api/ai/draft titre trop court (400)
```http
POST http://localhost:5000/api/ai/draft
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{"titre":"ab"}
```
**Statut reçu : `400`**
```json
{
    "message": "Titre requis (3 caracteres min)."
}
```

#### POST /api/ai/summarize (200, JSON structuré)
```http
POST http://localhost:5000/api/ai/summarize
Content-Type: application/json

{"titre":"BFF","contenu":"Une cle API LLM ne doit jamais figurer dans le code React. Le serveur Express agit comme proxy."}
```
**Statut reçu : `200`**
```json
{
    "points": [
        "Sujet : BFF",
        "Proxy BFF Express protege par JWT.",
        "Activez GEMINI_API_KEY pour un vrai resume."
    ],
    "tempsLecture": 1
}
```

#### POST /api/articles avec jeton (201)
```http
POST http://localhost:5000/api/articles
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{"titre":"Article publié","categorie":"DevOps","contenu":"Contenu de test."}
```
**Statut reçu : `201`**
```json
{
    "id": "1796663105742",
    "titre": "Article publié",
    "auteur": "Etudiant Polytech",
    "categorie": "DevOps",
    "contenu": "Contenu de test."
}
```

## Défi 2 — limitation à 10 requêtes/minute
#### 12e requête IA de la minute (429 Too Many Requests)
```http
POST http://localhost:5000/api/ai/summarize
Content-Type: application/json

{"contenu":"xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"}
```
**Statut reçu : `429`**
```json
{
    "message": "Trop de requetes IA : reessayez dans une minute."
}
```

## CORS
```
Origine autorisée (http://localhost:5173) :
Access-Control-Allow-Origin: http://localhost:5173
Origine inconnue (https://site-pirate.example) :
HTTP/1.1 200 OK, mais AUCUN en-tête Access-Control-Allow-Origin :
le navigateur bloque la lecture de la réponse (« blocked by CORS policy »).
curl/Postman ne sont pas concernés : CORS est appliqué par le navigateur.
```
