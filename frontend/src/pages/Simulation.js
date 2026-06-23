import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useEleve } from '../context/EleveContext';

const scenarios = [
  { nom: 'Épargne personnelle', capital: 50000, taux: 6, duree: 2 },
  { nom: 'Prêt coopérative MWANA', capital: 200000, taux: 8, duree: 3 },
  { nom: 'Placement scolaire', capital: 15000, taux: 5, duree: 1 },
];

const fmt = (n) => Math.round(n).toLocaleString('fr-FR');

export default function Simulation() {
  const { mettreAJourProgression } = useEleve();
  const [capital, setCapital] = useState(50000);
  const [taux, setTaux] = useState(6);
  const [duree, setDuree] = useState(2);
  const [nbSimulations, setNbSimulations] = useState(0);

  const interet = (capital * taux * duree) / 100;
  const capitalFinal = capital + interet;

  const donneesCourbe = Array.from({ length: Math.ceil(duree) + 1 }, (_, i) => ({
    annee: `An ${i}`,
    capital_total: Math.round(capital + (capital * taux * i) / 100),
    interets: Math.round((capital * taux * i) / 100),
  }));

  const handleSimuler = async () => {
    const n = nbSimulations + 1;
    setNbSimulations(n);
    await mettreAJourProgression('simulation', { complete: n >= 3, nbSimulations: n });
  };

  return (
    <div>
      <div className="page-header">
        <h1>Laboratoire de simulation</h1>
        <p>Modifie les curseurs et observe en direct l'impact sur les intérêts. Fais au moins 3 simulations pour valider ce module.</p>
      </div>

      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--slate-muted)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 8 }}>
          Scénarios locaux — cliquer pour charger
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {scenarios.map(s => (
            <button key={s.nom} className="scenario-btn"
              onClick={() => { setCapital(s.capital); setTaux(s.taux); setDuree(s.duree); }}>
              📍 {s.nom}
            </button>
          ))}
        </div>
      </div>

      <div className="sim-container">
        <div className="card">
          <div className="card-title">⚙️ Paramètres</div>

          {[
            { label: '💰 Capital initial', val: capital, set: setCapital, min: 5000, max: 500000, step: 5000, fmt: v => `${fmt(v)} FC` },
            { label: '📈 Taux annuel', val: taux, set: setTaux, min: 1, max: 25, step: 0.5, fmt: v => `${v} %` },
            { label: '⏳ Durée', val: duree, set: setDuree, min: 0.5, max: 10, step: 0.5, fmt: v => `${v} an${v > 1 ? 's' : ''}` },
          ].map(s => (
            <div key={s.label} className="slider-group">
              <div className="slider-header">
                <label>{s.label}</label>
                <span className="slider-value">{s.fmt(s.val)}</span>
              </div>
              <input type="range" min={s.min} max={s.max} step={s.step}
                value={s.val} onChange={e => s.set(Number(e.target.value))} />
            </div>
          ))}

          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
            onClick={handleSimuler}>
            Enregistrer cette simulation ({nbSimulations}/3)
          </button>

          {nbSimulations >= 3 && (
            <div style={{ marginTop: 12, textAlign: 'center', fontSize: '0.8rem', color: 'var(--forest-mid)', fontWeight: 600 }}>
              ✅ Module complété !
            </div>
          )}
        </div>

        <div className="resultat-panel">
          <h3>Résultats en direct</h3>
          {[
            { label: 'Capital initial (C)', value: `${fmt(capital)} FC` },
            { label: 'Taux (t)', value: `${taux} %` },
            { label: 'Durée (n)', value: `${duree} an${duree > 1 ? 's' : ''}` },
          ].map(r => (
            <div key={r.label} className="result-row">
              <span className="label">{r.label}</span>
              <span className="value">{r.value}</span>
            </div>
          ))}

          <div className="result-row" style={{ marginTop: 8 }}>
            <span className="label">Intérêts générés (I)</span>
            <span className="value" style={{ color: '#F0A500' }}>{fmt(interet)} FC</span>
          </div>
          <div className="result-row highlight">
            <span className="label">Capital final (Cn)</span>
            <span className="value">{fmt(capitalFinal)} FC</span>
          </div>

          <div className="formule-affichee">
            <div style={{ color: 'rgba(255,255,255,.35)', fontSize: '0.65rem', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '.08em' }}>Formule appliquée</div>
            I = {fmt(capital)} × {taux} × {duree} / 100<br />
            I = <strong style={{ color: 'rgba(255,255,255,.85)' }}>{fmt(interet)} FC</strong>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-title">📈 Évolution du capital dans le temps</div>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={donneesCourbe} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
            <XAxis dataKey="annee" style={{ fontSize: '0.78rem' }} tick={{ fill: '#6B7280' }} />
            <YAxis tickFormatter={v => `${Math.round(v / 1000)}k`} style={{ fontSize: '0.75rem' }} tick={{ fill: '#6B7280' }} />
            <Tooltip
              formatter={(v, n) => [`${fmt(v)} FC`, n === 'capital_total' ? 'Capital total' : 'Intérêts cumulés']}
              contentStyle={{ borderRadius: 10, border: '1px solid #E5E7EB', fontSize: '0.82rem' }}
            />
            <Legend wrapperStyle={{ fontSize: '0.8rem' }} />
            <Line type="monotone" dataKey="capital_total" stroke="#0D4A2F" strokeWidth={2.5} dot={{ r: 4, fill: '#0D4A2F' }} name="Capital total" />
            <Line type="monotone" dataKey="interets" stroke="#E8A020" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 3, fill: '#E8A020' }} name="Intérêts cumulés" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
