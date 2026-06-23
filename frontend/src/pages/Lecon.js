import React, { useState } from 'react';
import { useEleve } from '../context/EleveContext';

const sections = [
  {
    id: 'definition',
    titre: "1. Qu'est-ce qu'un intérêt simple ?",
    contenu: (
      <div>
        <p style={{ marginBottom: 12, color: 'var(--slate-mid)', fontSize: '0.9rem', lineHeight: 1.75 }}>
          L'<strong>intérêt simple</strong> est la rémunération versée par un emprunteur à un prêteur
          en contrepartie de l'utilisation d'un capital pendant une période donnée.
          On parle d'intérêt <em>simple</em> car la base de calcul reste constante — les intérêts
          ne s'accumulent pas sur eux-mêmes.
        </p>
        <div className="exemple-box">
          <h4>📍 Exemple concret — Mbanza-Ngungu</h4>
          <p>
            La coopérative MWANA place <strong>50 000 FC</strong> à la banque.
            La banque lui promet un taux de <strong>8 %</strong> par an pendant <strong>3 ans</strong>.
            Chaque année, la coopérative reçoit exactement les mêmes intérêts.
          </p>
        </div>
      </div>
    )
  },
  {
    id: 'formule',
    titre: '2. La formule fondamentale',
    contenu: (
      <div>
        <p style={{ marginBottom: 8, fontSize: '0.875rem', color: 'var(--slate-mid)' }}>La formule des intérêts simples relie 4 variables :</p>
        <div className="formule-box">
          I = C × t × n / 100
          <span>Intérêt = Capital × Taux (%) × Durée (années) / 100</span>
        </div>
        <div className="variables-grid">
          {[
            { lettre: 'I', nom: 'Intérêt', desc: 'La somme gagnée ou payée, exprimée en FC, $, €…' },
            { lettre: 'C', nom: 'Capital', desc: 'La somme de départ placée ou empruntée.' },
            { lettre: 't', nom: 'Taux (%)', desc: 'Le pourcentage annuel. Ex : 5 pour 5 %.' },
            { lettre: 'n', nom: 'Durée', desc: 'Le temps en années. Ex : 2 pour 2 ans.' },
          ].map(v => (
            <div key={v.lettre} className="variable-item">
              <strong>{v.lettre}</strong>
              <p><em style={{ color: 'var(--forest-mid)', fontStyle: 'normal', fontWeight: 600 }}>{v.nom}</em> — {v.desc}</p>
            </div>
          ))}
        </div>
      </div>
    )
  },
  {
    id: 'capital-final',
    titre: '3. Le Capital final (Cn)',
    contenu: (
      <div>
        <p style={{ marginBottom: 8, fontSize: '0.875rem', color: 'var(--slate-mid)' }}>
          À la fin du placement, on récupère le capital initial <strong>plus</strong> les intérêts :
        </p>
        <div className="formule-box">
          Cn = C + I = C × (1 + t × n / 100)
          <span>Capital final = Capital initial + Intérêts accumulés</span>
        </div>
        <div className="exemple-box">
          <h4>📍 Application — Coopérative MWANA</h4>
          <p>
            C = 50 000 FC, t = 8 %, n = 3 ans<br />
            I = 50 000 × 8 × 3 / 100 = <strong>12 000 FC</strong><br />
            Cn = 50 000 + 12 000 = <strong>62 000 FC</strong>
          </p>
        </div>
      </div>
    )
  },
  {
    id: 'formules-derivees',
    titre: '4. Retrouver C, t ou n (formules dérivées)',
    contenu: (
      <div>
        <p style={{ marginBottom: 14, fontSize: '0.875rem', color: 'var(--slate-mid)' }}>
          Si on connaît I et deux autres variables, on peut retrouver la troisième :
        </p>
        <div style={{ display: 'grid', gap: 10 }}>
          {[
            { label: 'Trouver le Capital', formule: 'C = I × 100 / (t × n)' },
            { label: 'Trouver le Taux', formule: 't = I × 100 / (C × n)' },
            { label: 'Trouver la Durée', formule: 'n = I × 100 / (C × t)' },
          ].map((f, i) => (
            <div key={f.label} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              background: ['var(--forest)', 'var(--forest-mid)', '#2A9157'][i],
              color: '#fff', borderRadius: 10, padding: '11px 16px',
            }}>
              <span style={{ fontSize: '0.82rem', opacity: 0.8 }}>{f.label}</span>
              <strong style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.9rem' }}>{f.formule}</strong>
            </div>
          ))}
        </div>
      </div>
    )
  },
  {
    id: 'duree-mois',
    titre: '5. Durée en mois ou en jours',
    contenu: (
      <div>
        <p style={{ marginBottom: 12, fontSize: '0.875rem', color: 'var(--slate-mid)' }}>
          Lorsque la durée n'est pas en années, il faut la convertir :
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {[
            { titre: 'En mois', formule: 'n = mois / 12', ex: '6 mois → n = 0,5 an' },
            { titre: 'En jours', formule: 'n = jours / 360', ex: '90 jours → n = 0,25 an' },
          ].map(d => (
            <div key={d.titre} className="variable-item">
              <strong style={{ fontSize: '0.9rem' }}>{d.titre}</strong>
              <p style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.78rem', marginTop: 4 }}>{d.formule}</p>
              <p style={{ fontSize: '0.75rem', marginTop: 2, color: 'var(--slate-muted)' }}>{d.ex}</p>
            </div>
          ))}
        </div>
      </div>
    )
  }
];

export default function Lecon() {
  const { mettreAJourProgression } = useEleve();
  const [sectionsLues, setSectionsLues] = useState(new Set());
  const [termine, setTermine] = useState(false);

  const marquerLue = async (id) => {
    const newSet = new Set([...sectionsLues, id]);
    setSectionsLues(newSet);
    if (newSet.size === sections.length && !termine) {
      setTermine(true);
      await mettreAJourProgression('lecon', { complete: true, score: 100 });
    }
  };

  const pct = Math.round((sectionsLues.size / sections.length) * 100);

  return (
    <div className="lecon-content">
      <div className="page-header">
        <h1>Rappel conceptuel — Intérêts simples</h1>
        <p>Lis chaque section et clique sur "Lu ✓" pour marquer ta progression.</p>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 8, fontWeight: 600 }}>
          <span style={{ color: 'var(--slate-muted)' }}>Progression de lecture</span>
          <span style={{ color: 'var(--forest)', fontFamily: 'DM Mono, monospace' }}>{sectionsLues.size}/{sections.length} sections — {pct}%</span>
        </div>
        <div className="progress-bar-outer" style={{ height: 8 }}>
          <div className="progress-bar-inner" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {sections.map((s) => (
        <div key={s.id} className={`lecon-section ${sectionsLues.has(s.id) ? 'lue' : ''}`}>
          <h3>
            {sectionsLues.has(s.id) && <span style={{ color: 'var(--forest-glow)', marginRight: 8 }}>✓</span>}
            {s.titre}
          </h3>
          {s.contenu}
          {!sectionsLues.has(s.id) && (
            <button className="btn btn-ghost" style={{ marginTop: 16, fontSize: '0.82rem' }}
              onClick={() => marquerLue(s.id)}>
              Lu ✓ — Passer à la suite
            </button>
          )}
        </div>
      ))}

      {termine && (
        <div className="alert-success">
          <span className="alert-success-icon">🎉</span>
          <div>
            <strong style={{ color: '#065F46', display: 'block', marginBottom: 3 }}>Bravo ! Tu as terminé le rappel conceptuel.</strong>
            <span style={{ fontSize: '0.82rem', color: '#047857' }}>
              Tu peux maintenant passer au Laboratoire de simulation pour mettre en pratique.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
