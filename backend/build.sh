#!/usr/bin/env bash
# exit on error
set -o errexit

# Installer les dépendances
pip install -r requirements.txt

# Collecter les fichiers statiques de production (pour l'admin Django)
python manage.py collectstatic --no-input

# Exécuter les migrations de base de données
python manage.py migrate
