from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'eleves',    views.EleveViewSet)
router.register(r'sessions',  views.SessionViewSet)
router.register(r'logs',      views.LogViewSet)
router.register(r'resultats', views.ResultatQuizViewSet)

urlpatterns = [
    path('', include(router.urls)),

    # Connexion / identification élève
    path('connexion/',                          views.connexion_eleve,         name='connexion-eleve'),

    # Progression
    path('progression/<int:eleve_id>/',         views.progression_eleve,       name='progression-eleve'),
    path('progression/<int:eleve_id>/sauver/',  views.sauvegarder_progression, name='sauvegarder-progression'),

    # Utilitaires pédagogiques
    path('calculer/',                           views.calculer_interet_simple, name='calculer-interet'),
    path('verifier/',                           views.verifier_reponse_quiz,   name='verifier-reponse'),
    path('statistiques/',                       views.statistiques_classe,     name='statistiques-classe'),
]
