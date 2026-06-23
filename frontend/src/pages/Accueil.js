import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useEleve } from '../context/EleveContext';

const MODULES = [
  {
    path: '/lecon', icon: '📚', num: '01',
    titre: 'Rappel conceptuel',
    desc: 'Maîtrise la formule I = C × t × n / 100 avec des exemples de Mbanza-Ngungu.',
    badge: 'Commencer ici', badgeClass: 'badge-vert', duree: '~15 min',
    verrou: 'lecon',
  },
  {
    path: '/simulation', icon: '🔬', num: '02',
    titre: 'Laboratoire de simulation',
    desc: 'Manipule Capital, Taux et Durée pour voir l\'impact en direct sur les intérêts.',
    badge: 'Interactif', badgeClass: 'badge-or', duree: '~20 min',
    verrou: 'simulation',
  },
  {
    path: '/quiz', icon: '✏️', num: '03',
    titre: 'Défis autocorrectifs',
    desc: '5 exercices avec feedback immédiat. Formule toujours visible.',
    badge: '5 questions', badgeClass: 'badge-bleu', duree: '~15 min',
    verrou: 'quiz',
  },
  {
    path: '/tableau-de-bord', icon: '📊', num: '04',
    titre: 'Ma progression',
    desc: 'Consulte tes scores, modules complétés et l\'évolution de ta maîtrise.',
    badge: 'Tableau de bord', badgeClass: 'badge-vert', duree: '',
    verrou: 'dashboard',
  },
];

export default function Accueil() {
  const navigate = useNavigate();
  const { eleve, verrous, progression } = useEleve();

  const isComplet = (verrou) => {
    if (verrou === 'lecon')      return progression.lecon.complete;
    if (verrou === 'simulation') return progression.simulation.nbSimulations >= 3;
    if (verrou === 'quiz')       return progression.quiz.complete;
    return false;
  };

  return (
    <div>
      <div className="hero">
        <span className="hero-tag">Dispositif didactique numérique · 2026</span>
        <h1>Bienvenue, <span className="accent">{eleve?.prenom}</span> !</h1>
        <p>Apprends les intérêts simples par l'exploration active. Suis les modules dans l'ordre.</p>
        <div className="hero-connected">
          <span style={{ color: 'var(--forest-glow)', fontWeight: 700 }}>✓</span>
          {eleve?.prenom} {eleve?.nom} · {eleve?.classe}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
        <h2 style={{ fontSize: '1rem' }}>Les 4 modules du dispositif</h2>
        <span style={{ fontSize: '0.76rem', color: 'var(--slate-muted)', fontWeight: 500 }}>
          Ordre recommandé →
        </span>
      </div>

      <div className="module-grid">
        {MODULES.map(m => {
          const verrouillee = !!verrous[m.verrou];
          const complete    = isComplet(m.verrou);
          return (
            <div
              key={m.path}
              className={`module-card ${verrouillee ? 'locked-card' : ''}`}
              onClick={() => !verrouillee && navigate(m.path)}
              title={verrouillee ? 'Complète d\'abord les modules précédents' : ''}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div className="module-icon">{verrouillee ? '🔒' : m.icon}</div>
                <span style={{ fontSize: '0.62rem', fontWeight: 700, color: 'var(--slate-muted)', letterSpacing: '.06em', fontFamily: 'var(--mono)' }}>{m.num}</span>
              </div>
              <h3>{m.titre}</h3>
              <p style={{ marginTop: 5 }}>{m.desc}</p>
              <div className="module-card-footer">
                {complete
                  ? <span className="badge badge-vert">✓ Complété</span>
                  : verrouillee
                    ? <span className="badge badge-lock">🔒 Verrouillé</span>
                    : <span className={`badge ${m.badgeClass}`}>{m.badge}</span>
                }
                {m.duree && !verrouillee && (
                  <span style={{ fontSize: '0.69rem', color: 'var(--slate-muted)' }}>⏱ {m.duree}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
