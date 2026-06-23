# Configuration Render — Variables d'environnement

## Problème résolu
L'erreur `ERR_CONNECTION_REFUSED` sur `localhost:8000` vient du fait que
React cherche le backend sur ta machine locale au lieu de Render.
La solution : déclarer les variables d'environnement **directement dans Render**.

---

## ÉTAPE 1 — Backend (Web Service Django)

Dans ton service **apprentissage-athfin** sur Render :
→ Onglet **Environment** → ajoute ces variables :

| Variable              | Valeur                                      |
|-----------------------|---------------------------------------------|
| `SECRET_KEY`          | (clique Generate pour créer une clé sécurisée) |
| `RENDER`              | `true`                                      |
| `DATABASE_URL`        | (depuis ton PostgreSQL Render → Internal URL) |
| `FRONTEND_URL`        | l'URL exacte de ton frontend (voir étape 2) |
| `PYTHON_VERSION`      | `3.11.0`                                    |

---

## ÉTAPE 2 — Frontend (Static Site React)

Dans ton service frontend sur Render :
→ Onglet **Environment** → ajoute cette variable :

| Variable              | Valeur                                               |
|-----------------------|------------------------------------------------------|
| `REACT_APP_API_URL`   | `https://apprentissage-athfin.onrender.com/api`      |

⚠️  IMPORTANT : après avoir ajouté cette variable,
clique **Manual Deploy → Deploy latest commit** pour que le build React
intègre la nouvelle URL.

---

## ÉTAPE 3 — Redirects React Router (Static Site)

Dans ton service frontend → onglet **Redirects/Rewrites** :

| Source | Destination  | Action  |
|--------|--------------|---------|
| `/*`   | `/index.html`| Rewrite |

Sans cette règle, les URLs comme `/quiz` ou `/lecon` donnent une erreur 404.

---

## Résumé du flux en production

```
Élève (navigateur)
    │
    │  https://ton-frontend.onrender.com
    ▼
React (Static Site Render)
    │
    │  REACT_APP_API_URL = https://apprentissage-athfin.onrender.com/api
    ▼
Django (Web Service Render)
    │
    │  DATABASE_URL → PostgreSQL Render
    ▼
Base de données PostgreSQL
```

---

## En local (développement)

Le fichier `.env.development` pointe vers localhost :
```
REACT_APP_API_URL=http://localhost:8000/api
```
Ce fichier est utilisé automatiquement par `npm start`.
Il n'affecte PAS la production.
