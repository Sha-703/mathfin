# Algo-Maths Financières
## Dispositif didactique numérique — Intérêts simples
### Mbanza-Ngungu, 2026

---

## 📋 Présentation

Application web pédagogique conçue pour l'apprentissage des intérêts simples au secondaire.
Architecture : **Django (backend API REST)** + **React (frontend)**.

### Modules inclus
| Module | Description |
|---|---|
| 📚 Rappel conceptuel | Leçon interactive avec 5 sections progressives |
| 🔬 Laboratoire de simulation | Curseurs Capital/Taux/Durée + graphique en temps réel |
| ✏️ Défis autocorrectifs | 5 exercices avec feedback immédiat et explications |
| 📊 Tableau de bord | Progression par module, score, graphique radar |

---

## 🚀 Installation

### Prérequis
- Python 3.10+
- Node.js 18+
- npm ou yarn

---

### 1. Backend Django

```bash
cd backend

# Créer l'environnement virtuel
python -m venv venv
source venv/bin/activate        # Linux/Mac
venv\Scripts\activate           # Windows

# Installer les dépendances
pip install -r requirements.txt

# Créer la base de données
python manage.py makemigrations
python manage.py migrate

# (Optionnel) Créer un compte administrateur
python manage.py createsuperuser

# Lancer le serveur
python manage.py runserver
```

Le backend sera disponible sur : http://localhost:8000

**Endpoints API principaux :**
- `GET /api/eleves/` — Liste des élèves
- `POST /api/eleves/` — Créer un élève
- `POST /api/calculer/` — Calculer un intérêt simple
- `POST /api/verifier/` — Vérifier une réponse de quiz
- `GET /api/progression/<id>/` — Progression d'un élève
- `GET /api/statistiques/` — Statistiques de la classe

---

### 2. Frontend React

```bash
cd frontend

# Installer les dépendances
npm install

# Lancer l'application
npm start
```

L'application sera disponible sur : http://localhost:3000

---

## 📁 Structure du projet

```
algo-maths/
├── backend/
│   ├── algomaths/          # Configuration Django
│   │   ├── settings.py
│   │   └── urls.py
│   ├── api/                # Application principale
│   │   ├── models.py       # Eleve, Session, Log, ResultatQuiz
│   │   ├── views.py        # Vues API REST
│   │   ├── serializers.py  # Sérialiseurs DRF
│   │   ├── urls.py         # Routes API
│   │   └── admin.py        # Interface admin
│   ├── manage.py
│   └── requirements.txt
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── App.js                  # Routeur principal
        ├── index.css               # Styles globaux
        ├── context/
        │   └── EleveContext.js     # État global de l'élève
        ├── components/
        │   └── Sidebar.js          # Navigation latérale
        └── pages/
            ├── Accueil.js          # Page d'accueil + connexion
            ├── Lecon.js            # Rappel conceptuel
            ├── Simulation.js       # Laboratoire interactif
            ├── Quiz.js             # Défis autocorrectifs
            └── TableauDeBord.js    # Progression élève
```

---

## 🎨 Choix techniques justifiés

| Technologie | Justification pédagogique |
|---|---|
| React (curseurs) | Médiation instrumentale — manipulation active des variables (Piaget) |
| Django REST | Stockage sécurisé des logs — traces numériques du parcours d'apprentissage |
| SQLite 3 | Fonctionne hors-ligne — adapté aux contraintes d'infrastructure locale |
| Recharts | Graphiques visuels — abstraction → réalité graphique accessible |
| Feedback immédiat | Zone de Développement Proximal — soutien au moment du blocage (Vygotsky) |

---

## 👨‍💻 Développement

Conçu dans le cadre du projet tutoré :
**"Conception et Expérimentation d'un Dispositif Didactique Numérique pour l'Apprentissage des Mathématiques Financières"**
École secondaire — Mbanza-Ngungu, République Démocratique du Congo, 2026.
