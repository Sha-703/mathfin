import React, { useState } from 'react';
import { useEleve } from '../context/EleveContext';
import { useNavigate } from 'react-router-dom';

const QUESTIONS = [
  {
    id: 1,
    enonce: "La coopérative de Mbanza-Ngungu place 10 000 FC à la banque à un taux de 5 % par an pendant 1 an. Quel est l'intérêt obtenu ?",
    unite: 'FC', reponse: 500, tolerance: 1,
    explication: "I = C × t × n / 100 = 10 000 × 5 × 1 / 100 = 500 FC.",
    indice: "Applique directement : I = C × t × n / 100.",
  },
  {
    id: 2,
    enonce: "Un commerçant emprunte 10 000 FC à 3 % par an pendant 2 ans. Quel est le capital final à rembourser ?",
    unite: 'FC', reponse: 10600, tolerance: 1,
    explication: "I = 10 000 × 3 × 2 / 100 = 600 FC. Capital final = 10 000 + 600 = 10 600 FC.",
    indice: "Calcule d'abord I, puis Cn = C + I.",
  },
  {
    id: 3,
    enonce: "Une femme place 5 000 FC à 4 % par an et reçoit 800 FC d'intérêts. Combien d'années a-t-elle laissé son argent ?",
    unite: 'ans', reponse: 4, tolerance: 0.1,
    explication: "n = I × 100 / (C × t) = 800 × 100 / (5 000 × 4) = 4 ans.",
    indice: "Isole n : n = I × 100 / (C × t).",
  },
  {
    id: 4,
    enonce: "Un élève place 5 000 FC pendant 3 ans et reçoit 900 FC d'intérêts. Quel est le taux annuel ?",
    unite: '%', reponse: 6, tolerance: 0.1,
    explication: "t = I × 100 / (C × n) = 900 × 100 / (5 000 × 3) = 6 %.",
    indice: "Isole t : t = I × 100 / (C × n).",
  },
  {
    id: 5,
    enonce: "Un investisseur reçoit 1 200 FC d'intérêts en 3 ans à 5 % par an. Quel était son capital initial ?",
    unite: 'FC', reponse: 8000, tolerance: 1,
    explication: "C = I × 100 / (t × n) = 1 200 × 100 / (5 × 3) = 8 000 FC.",
    indice: "Isole C : C = I × 100 / (t × n).",
  },
];

const MAX_TENTATIVES = 2;

export default function Quiz() {
  const { mettreAJourProgression } = useEleve();
  const navigate = useNavigate();
  const [qIdx, setQIdx] = useState(0);
  const [reponse, setReponse] = useState('');
  const [etat, setEtat] = useState(null);       // null | 'correct' | 'incorrect'
  const [explication, setExplication] = useState('');
  const [tentatives, setTentatives] = useState(0);
  const [showIndice, setShowIndice] = useState(false);
  const [scores, setScores] = useState([]);
  const [termine, setTermine] = useState(false);

  const q = QUESTIONS[qIdx];
  const totalCorrects = scores.filter(Boolean).length;
  const bloque = etat === 'correct' || tentatives >= MAX_TENTATIVES;

  const verifier = () => {
    const val = parseFloat(reponse.replace(',', '.'));
    if (isNaN(val)) { setExplication('Saisis une valeur numérique.'); setEtat('incorrect'); return; }
    const correct = Math.abs(val - q.reponse) <= q.tolerance;
    const nt = tentatives + 1;
    setTentatives(nt);
    setEtat(correct ? 'correct' : 'incorrect');
    if (correct) {
      setExplication(q.explication);
    } else {
      setShowIndice(true);
      setExplication(nt >= MAX_TENTATIVES
        ? `Voici la solution : ${q.explication}`
        : "Pas tout à fait. Relis l'indice et réessaie."
      );
    }
  };

  const suivante = async () => {
    const correct = etat === 'correct';
    const newScores = [...scores, correct];
    setScores(newScores);
    if (qIdx + 1 >= QUESTIONS.length) {
      const score = Math.round((newScores.filter(Boolean).length / QUESTIONS.length) * 100);
      await mettreAJourProgression('quiz', { complete: true, score });
      setTermine(true);
    } else {
      setQIdx(qIdx + 1);
      setReponse(''); setEtat(null); setExplication('');
      setTentatives(0); setShowIndice(false);
    }
  };

  const recommencer = () => {
    setQIdx(0); setScores([]); setReponse('');
    setEtat(null); setExplication(''); setTentatives(0);
    setShowIndice(false); setTermine(false);
  };

  if (termine) {
    const score = Math.round((totalCorrects / QUESTIONS.length) * 100);
    const mention =
      score >= 80 ? { txt: 'Excellent travail !', couleur: 'var(--forest)' } :
      score >= 60 ? { txt: 'Bien joué !',          couleur: 'var(--forest-mid)' } :
                   { txt: 'Continue à pratiquer.', couleur: 'var(--slate-muted)' };
    return (
      <div className="quiz-container">
        <div className="card score-final">
          <div className="score-circle">{score}%</div>
          <h2 style={{ fontSize: '1.2rem', color: mention.couleur, marginBottom: 6 }}>{mention.txt}</h2>
          <p style={{ color: 'var(--slate-muted)', fontSize: '0.875rem' }}>
            {totalCorrects} bonne{totalCorrects > 1 ? 's' : ''} réponse{totalCorrects > 1 ? 's' : ''} sur {QUESTIONS.length}
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 26, flexWrap: 'wrap' }}>
            <button className="btn btn-secondary" onClick={recommencer}>🔄 Recommencer</button>
            <button className="btn btn-primary" onClick={() => navigate('/tableau-de-bord')}>
              📊 Ma progression →
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pct = Math.round((qIdx / QUESTIONS.length) * 100);

  return (
    <div className="quiz-container">
      <div className="page-header">
        <h1>Défis autocorrectifs</h1>
        <p>5 exercices progressifs — formule toujours visible, feedback immédiat.</p>
      </div>

      {/* Formule de référence toujours visible */}
      <div className="quiz-formule-ref">
        <div>
          <small style={{ color: 'rgba(255,255,255,.4)', fontSize: '0.65rem', fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '.08em', display: 'block', marginBottom: 2 }}>
            Formule de référence
          </small>
          <span>I = C × t × n / 100</span>
        </div>
        <div style={{ borderLeft: '1px solid rgba(255,255,255,.12)', paddingLeft: 12, display: 'grid', gap: 1 }}>
          {[['C','capital'],['t','taux (%)'],['n','durée (ans)'],['I','intérêt']].map(([l, d]) => (
            <small key={l} style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,.45)' }}>
              <span style={{ color: 'rgba(52,212,119,.8)', fontFamily: 'var(--mono)', marginRight: 5 }}>{l}</span>{d}
            </small>
          ))}
        </div>
      </div>

      {/* Barre de progression */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem',
          color: 'var(--slate-muted)', marginBottom: 5, fontWeight: 600 }}>
          <span>Question {qIdx + 1} / {QUESTIONS.length}</span>
          <span style={{ fontFamily: 'var(--mono)' }}>{totalCorrects} ✓</span>
        </div>
        <div className="progress-bar-outer">
          <div className="progress-bar-inner" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="question-card">
        <div className="question-num">Question {qIdx + 1}</div>
        <div className="question-text">{q.enonce}</div>

        {/* Compteur de tentatives */}
        <div className="tentatives-counter">
          <span>Tentatives :</span>
          {Array.from({ length: MAX_TENTATIVES }).map((_, i) => (
            <div key={i} className={`tentative-dot ${
              i < tentatives
                ? (etat === 'correct' && i === tentatives - 1 ? 'available' : 'used')
                : 'available'
            }`} />
          ))}
          <span style={{ fontFamily: 'var(--mono)', fontSize: '0.72rem' }}>
            {tentatives}/{MAX_TENTATIVES}
          </span>
        </div>

        {showIndice && (
          <div className="indice-box">
            💡 <strong>Indice :</strong> {q.indice}
          </div>
        )}

        <div className="answer-row">
          <input
            type="text"
            className={`input-field ${etat === 'correct' ? 'correct' : etat === 'incorrect' && tentatives > 0 ? 'incorrect' : ''}`}
            placeholder={`Ta réponse en ${q.unite}…`}
            value={reponse}
            onChange={e => setReponse(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !bloque) verifier(); }}
            disabled={bloque}
            style={{ flex: 1 }}
          />
          <span className="unit-label">{q.unite}</span>
        </div>

        {!bloque && (
          <button
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', marginTop: 12 }}
            onClick={verifier}
            disabled={!reponse.trim()}
          >
            Vérifier
          </button>
        )}

        {bloque && explication && (
          <div className={`feedback-box ${etat === 'correct' ? 'feedback-correct' : 'feedback-incorrect'}`}>
            <strong>{etat === 'correct' ? '✅ Bonne réponse !' : '❌ Réponse incorrecte.'}</strong>
            <p style={{ marginTop: 5 }}>{explication}</p>
            {etat !== 'correct' && (
              <p style={{ marginTop: 5, fontWeight: 700 }}>
                Réponse : <span style={{ fontFamily: 'var(--mono)' }}>{q.reponse} {q.unite}</span>
              </p>
            )}
          </div>
        )}

        {bloque && (
          <button
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', marginTop: 12 }}
            onClick={suivante}
          >
            {qIdx + 1 < QUESTIONS.length ? 'Question suivante →' : 'Voir mon score →'}
          </button>
        )}
      </div>
    </div>
  );
}
