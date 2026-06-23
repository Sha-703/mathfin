import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useEleve } from '../context/EleveContext';

const NAV = [
  { path: '/',               icon: '🏠', label: 'Accueil',           verrou: null },
  { path: '/lecon',          icon: '📚', label: 'Rappel conceptuel', verrou: 'lecon' },
  { path: '/simulation',     icon: '🔬', label: 'Laboratoire',       verrou: 'simulation' },
  { path: '/quiz',           icon: '✏️', label: 'Défis pratiques',   verrou: 'quiz' },
  { path: '/tableau-de-bord',icon: '📊', label: 'Ma progression',    verrou: 'dashboard' },
];

const ETAPES = ['lecon', 'simulation', 'quiz'];

export default function Sidebar() {
  const navigate   = useNavigate();
  const location   = useLocation();
  const { eleve, progression, scoreGlobal, verrous, deconnecter } = useEleve();

  const initiales = eleve ? (eleve.prenom[0] + eleve.nom[0]).toUpperCase() : '?';

  // Calcul état de chaque étape pour les points colorés
  const etapeEtat = (key) => {
    if (key === 'lecon')      return progression.lecon.complete ? 'done' : location.pathname === '/lecon' ? 'current' : '';
    if (key === 'simulation') return (progression.simulation.nbSimulations >= 3) ? 'done' : location.pathname === '/simulation' ? 'current' : '';
    if (key === 'quiz')       return progression.quiz.complete ? 'done' : location.pathname === '/quiz' ? 'current' : '';
    return '';
  };

  const handleNav = (item) => {
    if (verrous[item.verrou]) return;
    navigate(item.path);
  };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-mark">∑</div>
        <div className="sidebar-logo-text">
          <h2>Math Financière</h2>
          <p>Intérêts simples</p>
        </div>
      </div>

      {/* Progression globale */}
      {eleve && (
        <div className="sidebar-progression">
          <div className="sidebar-progression-label">
            <span>Progression</span>
            <span style={{ fontFamily: 'var(--mono)', color: 'rgba(255,255,255,.65)' }}>{scoreGlobal}%</span>
          </div>
          <div className="sidebar-progression-bar">
            <div className="sidebar-progression-fill" style={{ width: `${scoreGlobal}%` }} />
          </div>
          <div className="sidebar-steps">
            {ETAPES.map(k => (
              <div key={k} className={`sidebar-step ${etapeEtat(k)}`} title={k} />
            ))}
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">Modules</div>
        {NAV.map(item => {
          const estVerrouille = !!verrous[item.verrou];
          const estActif      = location.pathname === item.path;
          const moduleKey     = item.verrou && item.verrou !== 'dashboard' ? item.verrou : null;
          const estComplet    = moduleKey ? (
            moduleKey === 'lecon' ? progression.lecon.complete :
            moduleKey === 'simulation' ? progression.simulation.nbSimulations >= 3 :
            progression.quiz.complete
          ) : false;

          return (
            <div
              key={item.path}
              className={`nav-item ${estActif ? 'active' : ''} ${estVerrouille ? 'locked' : ''}`}
              onClick={() => handleNav(item)}
              title={estVerrouille ? 'Complète les modules précédents d\'abord' : item.label}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {estVerrouille && <span className="nav-lock">🔒</span>}
              {!estVerrouille && estComplet && <span className="nav-check">✓</span>}
            </div>
          );
        })}
      </nav>

      {/* Élève connecté */}
      <div className="sidebar-eleve">
        {eleve ? (
          <>
            <div className="eleve-row">
              <div className="eleve-avatar">{initiales}</div>
              <div className="eleve-info">
                <strong>{eleve.prenom} {eleve.nom}</strong>
                <span>{eleve.classe}</span>
              </div>
            </div>
            <button className="btn-deconnecter" onClick={deconnecter}>
              ↩ Se déconnecter
            </button>
          </>
        ) : (
          <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,.3)' }}>Non connecté</div>
        )}
      </div>
    </aside>
  );
}
