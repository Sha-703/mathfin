from django.contrib import admin
from .models import Eleve, SessionApprentissage, LogInteraction, ResultatQuiz

@admin.register(Eleve)
class EleveAdmin(admin.ModelAdmin):
    list_display = ['prenom', 'nom', 'classe', 'date_inscription']
    search_fields = ['nom', 'prenom']

@admin.register(SessionApprentissage)
class SessionAdmin(admin.ModelAdmin):
    list_display = ['eleve', 'module', 'score', 'termine', 'date_session']
    list_filter = ['module', 'termine']

@admin.register(LogInteraction)
class LogAdmin(admin.ModelAdmin):
    list_display = ['eleve', 'module', 'action', 'correct', 'timestamp']
    list_filter = ['module', 'correct']

@admin.register(ResultatQuiz)
class ResultatQuizAdmin(admin.ModelAdmin):
    list_display = ['eleve', 'question_id', 'reponse_correcte', 'nb_tentatives', 'timestamp']
