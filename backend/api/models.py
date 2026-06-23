from django.db import models


class Eleve(models.Model):
    nom = models.CharField(max_length=100)
    prenom = models.CharField(max_length=100)
    classe = models.CharField(max_length=50, default='5ème')
    date_inscription = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.prenom} {self.nom}"

    class Meta:
        verbose_name = "Élève"
        verbose_name_plural = "Élèves"


class SessionApprentissage(models.Model):
    eleve = models.ForeignKey(Eleve, on_delete=models.CASCADE, related_name='sessions')
    date_session = models.DateTimeField(auto_now_add=True)
    module = models.CharField(max_length=50, choices=[
        ('lecon', 'Rappel conceptuel'),
        ('simulation', 'Laboratoire de simulation'),
        ('quiz', 'Défis autocorrectifs'),
    ])
    score = models.FloatField(default=0)
    temps_passe = models.IntegerField(default=0, help_text="Temps en secondes")
    termine = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.eleve} - {self.module} - {self.date_session.date()}"

    class Meta:
        verbose_name = "Session d'apprentissage"
        verbose_name_plural = "Sessions d'apprentissage"


class LogInteraction(models.Model):
    eleve = models.ForeignKey(Eleve, on_delete=models.CASCADE, related_name='logs')
    timestamp = models.DateTimeField(auto_now_add=True)
    module = models.CharField(max_length=50)
    action = models.CharField(max_length=200)
    valeur = models.CharField(max_length=200, blank=True)
    correct = models.BooleanField(null=True, blank=True)

    def __str__(self):
        return f"{self.eleve} - {self.action} - {self.timestamp}"

    class Meta:
        verbose_name = "Log d'interaction"
        verbose_name_plural = "Logs d'interaction"
        ordering = ['-timestamp']


class ResultatQuiz(models.Model):
    eleve = models.ForeignKey(Eleve, on_delete=models.CASCADE, related_name='resultats_quiz')
    question_id = models.IntegerField()
    reponse_donnee = models.CharField(max_length=500)
    reponse_correcte = models.BooleanField()
    nb_tentatives = models.IntegerField(default=1)
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.eleve} - Q{self.question_id} - {'✓' if self.reponse_correcte else '✗'}"

    class Meta:
        verbose_name = "Résultat de quiz"
        verbose_name_plural = "Résultats de quiz"
