from rest_framework import viewsets, status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.db.models import Avg
from .models import Eleve, SessionApprentissage, LogInteraction, ResultatQuiz
from .serializers import (EleveSerializer, SessionApprentissageSerializer,
                           LogInteractionSerializer, ResultatQuizSerializer,
                           ProgressionEleveSerializer)


# ── ViewSets CRUD standard ────────────────────────────────────────────────────

class EleveViewSet(viewsets.ModelViewSet):
    queryset = Eleve.objects.all()
    serializer_class = EleveSerializer

class SessionViewSet(viewsets.ModelViewSet):
    queryset = SessionApprentissage.objects.all()
    serializer_class = SessionApprentissageSerializer

class LogViewSet(viewsets.ModelViewSet):
    queryset = LogInteraction.objects.all()
    serializer_class = LogInteractionSerializer

class ResultatQuizViewSet(viewsets.ModelViewSet):
    queryset = ResultatQuiz.objects.all()
    serializer_class = ResultatQuizSerializer


# ── Endpoint clé : connexion ou création de l'élève ──────────────────────────

@api_view(['POST'])
def connexion_eleve(request):
    """
    Cherche un élève par (prenom + nom + classe).
    S'il existe → retourne ses données + progression.
    Sinon → le crée puis retourne ses données.
    Cela garantit que la progression est restaurée à la reconnexion.
    """
    prenom = request.data.get('prenom', '').strip()
    nom    = request.data.get('nom', '').strip()
    classe = request.data.get('classe', '').strip()

    if not prenom or not nom:
        return Response({'erreur': 'Prénom et nom requis.'}, status=status.HTTP_400_BAD_REQUEST)

    eleve, cree = Eleve.objects.get_or_create(
        prenom__iexact=prenom,
        nom__iexact=nom,
        classe=classe,
        defaults={'prenom': prenom, 'nom': nom, 'classe': classe}
    )

    progression = _construire_progression(eleve)

    return Response({
        'id':        eleve.id,
        'prenom':    eleve.prenom,
        'nom':       eleve.nom,
        'classe':    eleve.classe,
        'nouveau':   cree,
        'progression': progression,
    }, status=status.HTTP_201_CREATED if cree else status.HTTP_200_OK)


# ── Endpoint clé : sauvegarde de la progression ───────────────────────────────

@api_view(['POST'])
def sauvegarder_progression(request, eleve_id):
    """
    Crée ou met à jour une SessionApprentissage pour un module donné.
    Appelé après chaque module complété (lecon, simulation, quiz).
    """
    try:
        eleve = Eleve.objects.get(pk=eleve_id)
    except Eleve.DoesNotExist:
        return Response({'erreur': 'Élève non trouvé.'}, status=status.HTTP_404_NOT_FOUND)

    module = request.data.get('module')
    score  = float(request.data.get('score', 0))
    temps  = int(request.data.get('temps_passe', 0))

    if module not in ['lecon', 'simulation', 'quiz']:
        return Response({'erreur': 'Module invalide.'}, status=status.HTTP_400_BAD_REQUEST)

    # Upsert : on met à jour si la session existe déjà, sinon on crée
    session, _ = SessionApprentissage.objects.update_or_create(
        eleve=eleve,
        module=module,
        defaults={
            'score':       score,
            'temps_passe': temps,
            'termine':     True,
        }
    )

    return Response({
        'ok':      True,
        'session': SessionApprentissageSerializer(session).data,
        'progression': _construire_progression(eleve),
    })


# ── Progression complète d'un élève ──────────────────────────────────────────

@api_view(['GET'])
def progression_eleve(request, eleve_id):
    """Retourne la progression complète d'un élève (utilisé au chargement)."""
    try:
        eleve = Eleve.objects.get(pk=eleve_id)
    except Eleve.DoesNotExist:
        return Response({'erreur': 'Élève non trouvé.'}, status=status.HTTP_404_NOT_FOUND)

    return Response({
        'id':          eleve.id,
        'prenom':      eleve.prenom,
        'nom':         eleve.nom,
        'classe':      eleve.classe,
        'progression': _construire_progression(eleve),
    })


def _construire_progression(eleve):
    """Helper : construit le dict de progression depuis les sessions en base."""
    sessions = {
        s.module: s
        for s in SessionApprentissage.objects.filter(eleve=eleve, termine=True)
    }

    lecon_session      = sessions.get('lecon')
    simulation_session = sessions.get('simulation')
    quiz_session       = sessions.get('quiz')

    # Pour la simulation on stocke nbSimulations dans le champ score (0-3)
    nb_sim = int(simulation_session.score) if simulation_session else 0

    return {
        'lecon': {
            'complete': bool(lecon_session),
            'score':    lecon_session.score if lecon_session else 0,
        },
        'simulation': {
            'complete':      nb_sim >= 3,
            'nbSimulations': nb_sim,
        },
        'quiz': {
            'complete':   bool(quiz_session),
            'score':      quiz_session.score if quiz_session else 0,
            'tentatives': 0,
        },
    }


# ── Statistiques classe ───────────────────────────────────────────────────────

@api_view(['GET'])
def statistiques_classe(request):
    """Statistiques globales pour l'enseignant."""
    total_eleves      = Eleve.objects.count()
    sessions_terminees = SessionApprentissage.objects.filter(termine=True)

    stats_par_module = {}
    for module in ['lecon', 'simulation', 'quiz']:
        qs = sessions_terminees.filter(module=module)
        stats_par_module[module] = {
            'nb_completions': qs.count(),
            'score_moyen':    round(qs.aggregate(Avg('score'))['score__avg'] or 0, 1),
        }

    return Response({
        'total_eleves':    total_eleves,
        'stats_par_module': stats_par_module,
        'taux_engagement': round(
            sessions_terminees.values('eleve').distinct().count() / total_eleves * 100
            if total_eleves > 0 else 0, 1
        ),
    })


# ── Calcul d'intérêt simple ───────────────────────────────────────────────────

@api_view(['POST'])
def calculer_interet_simple(request):
    """Calcule I = C × t × n / 100 côté serveur."""
    try:
        capital = float(request.data.get('capital', 0))
        taux    = float(request.data.get('taux', 0))
        duree   = float(request.data.get('duree', 0))
        if capital <= 0 or taux <= 0 or duree <= 0:
            return Response({'erreur': 'Valeurs doivent être positives.'}, status=400)
        interet       = (capital * taux * duree) / 100
        capital_final = capital + interet
        return Response({
            'capital_initial': round(capital, 2),
            'taux':            round(taux, 2),
            'duree':           round(duree, 2),
            'interet':         round(interet, 2),
            'capital_final':   round(capital_final, 2),
        })
    except (ValueError, TypeError):
        return Response({'erreur': 'Paramètres invalides.'}, status=400)


# ── Vérification réponse quiz ─────────────────────────────────────────────────

QUESTIONS_QUIZ = {
    1: {'reponse': 500,   'tolerance': 1,   'explication': "I = 10 000 × 5 × 1 / 100 = 500 FC."},
    2: {'reponse': 10600, 'tolerance': 1,   'explication': "I = 600 FC. Cn = 10 000 + 600 = 10 600 FC."},
    3: {'reponse': 4,     'tolerance': 0.1, 'explication': "n = 800 × 100 / (5 000 × 4) = 4 ans."},
    4: {'reponse': 6,     'tolerance': 0.1, 'explication': "t = 900 × 100 / (5 000 × 3) = 6 %."},
    5: {'reponse': 8000,  'tolerance': 1,   'explication': "C = 1 200 × 100 / (5 × 3) = 8 000 FC."},
}

@api_view(['POST'])
def verifier_reponse_quiz(request):
    try:
        question_id = int(request.data.get('question_id', 0))
    except (ValueError, TypeError):
        return Response({'erreur': 'question_id invalide.'}, status=400)

    if question_id not in QUESTIONS_QUIZ:
        return Response({'erreur': 'Question inconnue.'}, status=400)

    q      = QUESTIONS_QUIZ[question_id]
    reponse = request.data.get('reponse')
    eleve_id = request.data.get('eleve_id')

    try:
        valeur  = float(str(reponse).replace(',', '.'))
        correct = abs(valeur - q['reponse']) <= q['tolerance']
    except (ValueError, TypeError):
        correct = False

    if eleve_id:
        try:
            eleve = Eleve.objects.get(pk=eleve_id)
            ResultatQuiz.objects.create(
                eleve=eleve,
                question_id=question_id,
                reponse_donnee=str(reponse),
                reponse_correcte=correct,
            )
        except Eleve.DoesNotExist:
            pass

    return Response({
        'correct':          correct,
        'reponse_correcte': q['reponse'],
        'explication':      q['explication'],
    })
