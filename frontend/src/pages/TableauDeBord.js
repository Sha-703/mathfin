import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from 'recharts';
import { useEleve } from '../context/EleveContext';

const MODULE_INFO = {
  lecon: { label: 'Rappel conceptuel', icon: '📚', path: '/lecon', couleur: '#0D4A2F' },
  simulation: { label: 'Laboratoire', icon: '🔬', path: '/simulation', couleur: '#176B43' },
  quiz: { label: 'Défis pratiques', icon: '✏️', path: '/quiz', couleur: '#E8A020' },
};

const getScore = (key, progression) => {
  if (key === 'lecon') return progression.lecon?.complete ? 100 : 0;
  if (key === 'simulation') return Math.min((progression.simulation?.nbSimulations || 0) * 34, 100);
  return progression.quiz?.score || 0;
};

export default function TableauDeBord() {
  const { eleve, progression, rechargerProgression } = useEleve();
  const navigate = useNavigate();
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    await rechargerProgression();
    setSyncing(false);
  };

  if (!eleve) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 48, maxWidth: 400, margin: '0 auto' }}>
        <div style={{ fontSize: '3rem', marginBottom: 14 }}>🔒</div>
        <h2 style={{ marginBottom: 8 }}>Identifie-toi d'abord</h2>
        <p style={{ color: 'var(--slate-muted)', marginBottom: 24, fontSize: '0.875rem' }}>
          Retourne à l'accueil pour te connecter et voir ta progression.
        </p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>← Accueil</button>
      </div>
    );
  }

  const scores = Object.keys(MODULE_INFO).map(k => getScore(k, progression));
  const scoreGlobal = Math.round(scores.reduce((a, b) => a + b, 0) / 3);
  const modulesCompletes = Object.keys(MODULE_INFO).filter(k => {
    if (k === 'lecon') return progression.lecon?.complete;
    if (k === 'simulation') return (progression.simulation?.nbSimulations || 0) >= 3;
    return progression.quiz?.complete;
  }).length;
  const nbSimulations = progression.simulation?.nbSimulations || 0;
  const scoreQuiz = progression.quiz?.score || 0;

  const radarData = [
    { sujet: 'Leçon', valeur: scores[0] },
    { sujet: 'Simulation', valeur: scores[1] },
    { sujet: 'Quiz', valeur: scores[2] },
  ];

  const barData = Object.keys(MODULE_INFO).map((k, i) => ({
    module: MODULE_INFO[k].label,
    score: scores[i],
    couleur: MODULE_INFO[k].couleur,
  }));

  const initiales = (eleve.prenom[0] + eleve.nom[0]).toUpperCase();

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
        <div style={{
          width: 56, height: 56, borderRadius: '50%',
          background: 'var(--forest)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.1rem', fontWeight: 700, color: 'var(--forest-glow)',
          border: '3px solid rgba(52,212,119,.25)', flexShrink: 0
        }}>
          {initiales}
        </div>
        <div>
          <h1 style={{ fontSize: '1.4rem', marginBottom: 2 }}>
            {eleve.prenom} {eleve.nom}
          </h1>
          <p style={{ color: 'var(--slate-muted)', fontSize: '0.875rem' }}>
            {eleve.classe} · Intérêts simples
          </p>
        </div>
        <button className="btn btn-ghost" style={{ fontSize: '0.78rem', marginLeft: 'auto' }}
          onClick={handleSync} disabled={syncing}>
          {syncing ? '⏳' : '🔄'} {syncing ? 'Sync…' : 'Synchroniser'}
        </button>
      </div>

      <div className="dashboard-grid">
        {[
          { val: `${modulesCompletes}/3`, label: 'Modules complétés', icon: '📋', classe: '' },
          { val: `${scoreGlobal}%`, label: 'Score global', icon: '🎯', classe: 'or' },
          { val: nbSimulations, label: 'Simulations faites', icon: '🔬', classe: 'bleu' },
          { val: scoreQuiz > 0 ? `${scoreQuiz}%` : '—', label: 'Score quiz', icon: '✏️', classe: scoreQuiz >= 80 ? '' : scoreQuiz > 0 ? 'or' : 'rouge' },
        ].map((s, i) => (
          <div key={i} className={`stat-card ${s.classe}`}>
            <span className="stat-icon">{s.icon}</span>
            <div className="stat-value">{s.val}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="dashboard-two-col">
        <div className="card">
          <div className="card-title">📋 Progression par module</div>
          {Object.entries(MODULE_INFO).map(([key, info]) => {
            const score = getScore(key, progression);
            return (
              <div className="progression-module" key={key}>
                <span style={{ fontSize: '1.1rem' }}>{info.icon}</span>
                <span className="module-nom">{info.label}</span>
                <div className="barre-progression">
                  <div className="barre-progression-fill" style={{ width: `${score}%`, background: info.couleur }} />
                </div>
                <span className="module-score">{score}%</span>
                {score < 100 && (
                  <button className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: '0.72rem', marginLeft: 6 }}
                    onClick={() => navigate(info.path)}>→</button>
                )}
              </div>
            );
          })}
        </div>

        <div className="card">
          <div className="card-title">🎯 Profil de compétences</div>
          <ResponsiveContainer width="100%" height={210}>
            <RadarChart data={radarData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
              <PolarGrid stroke="#E5E7EB" />
              <PolarAngleAxis dataKey="sujet" style={{ fontSize: '0.78rem' }} tick={{ fill: '#6B7280' }} />
              <Radar dataKey="valeur" stroke="#0D4A2F" fill="#0D4A2F" fillOpacity={0.25} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-title">📊 Scores par module</div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={barData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
            <XAxis dataKey="module" style={{ fontSize: '0.78rem' }} tick={{ fill: '#6B7280' }} />
            <YAxis domain={[0, 100]} tickFormatter={v => `${v}%`} style={{ fontSize: '0.75rem' }} tick={{ fill: '#6B7280' }} />
            <Tooltip formatter={v => [`${v}%`, 'Score']} contentStyle={{ borderRadius: 10, border: '1px solid #E5E7EB', fontSize: '0.82rem' }} />
            <Bar dataKey="score" radius={[6, 6, 0, 0]}>
              {barData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.couleur} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {modulesCompletes < 3 && (
        <div className="card">
          <div className="card-title">🚀 Prochaine étape</div>
          {!progression.lecon?.complete && (
            <div className="prochaine-etape">
              <span style={{ fontSize: '1.4rem' }}>📚</span>
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: '0.9rem', display: 'block' }}>Lis le rappel conceptuel</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--slate-muted)' }}>Maîtrise la formule avant de simuler.</span>
              </div>
              <button className="btn btn-primary" style={{ fontSize: '0.82rem' }} onClick={() => navigate('/lecon')}>Commencer →</button>
            </div>
          )}
          {progression.lecon?.complete && nbSimulations < 3 && (
            <div className="prochaine-etape">
              <span style={{ fontSize: '1.4rem' }}>🔬</span>
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: '0.9rem', display: 'block' }}>Fais {3 - nbSimulations} simulation{3 - nbSimulations > 1 ? 's' : ''} de plus</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--slate-muted)' }}>Manipule les curseurs pour consolider ta compréhension.</span>
              </div>
              <button className="btn btn-primary" style={{ fontSize: '0.82rem' }} onClick={() => navigate('/simulation')}>Simuler →</button>
            </div>
          )}
          {progression.lecon?.complete && nbSimulations >= 3 && !progression.quiz?.complete && (
            <div className="prochaine-etape">
              <span style={{ fontSize: '1.4rem' }}>✏️</span>
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: '0.9rem', display: 'block' }}>Lance-toi dans les défis !</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--slate-muted)' }}>5 exercices avec feedback immédiat t'attendent.</span>
              </div>
              <button className="btn btn-primary" style={{ fontSize: '0.82rem' }} onClick={() => navigate('/quiz')}>Commencer →</button>
            </div>
          )}
        </div>
      )}

      {modulesCompletes === 3 && (
        <div className="alert-success">
          <span className="alert-success-icon">🏆</span>
          <div>
            <strong style={{ color: '#065F46', display: 'block', marginBottom: 3, fontSize: '1rem' }}>
              Félicitations — tous les modules complétés !
            </strong>
            <span style={{ fontSize: '0.855rem', color: '#047857' }}>
              Score global : <strong>{scoreGlobal}%</strong>. Tu maîtrises les intérêts simples.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
