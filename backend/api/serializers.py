from rest_framework import serializers
from .models import Eleve, SessionApprentissage, LogInteraction, ResultatQuiz


class EleveSerializer(serializers.ModelSerializer):
    class Meta:
        model = Eleve
        fields = '__all__'


class SessionApprentissageSerializer(serializers.ModelSerializer):
    class Meta:
        model = SessionApprentissage
        fields = '__all__'


class LogInteractionSerializer(serializers.ModelSerializer):
    class Meta:
        model = LogInteraction
        fields = '__all__'


class ResultatQuizSerializer(serializers.ModelSerializer):
    class Meta:
        model = ResultatQuiz
        fields = '__all__'


class ProgressionEleveSerializer(serializers.ModelSerializer):
    """Sérialiseur enrichi pour le tableau de bord de progression."""
    total_sessions = serializers.SerializerMethodField()
    score_moyen = serializers.SerializerMethodField()
    modules_completes = serializers.SerializerMethodField()
    derniere_activite = serializers.SerializerMethodField()

    class Meta:
        model = Eleve
        fields = ['id', 'nom', 'prenom', 'classe', 'total_sessions',
                  'score_moyen', 'modules_completes', 'derniere_activite']

    def get_total_sessions(self, obj):
        return obj.sessions.count()

    def get_score_moyen(self, obj):
        sessions = obj.sessions.filter(termine=True)
        if not sessions.exists():
            return 0
        return round(sum(s.score for s in sessions) / sessions.count(), 1)

    def get_modules_completes(self, obj):
        return list(obj.sessions.filter(termine=True).values_list('module', flat=True).distinct())

    def get_derniere_activite(self, obj):
        derniere = obj.sessions.order_by('-date_session').first()
        return derniere.date_session if derniere else None
