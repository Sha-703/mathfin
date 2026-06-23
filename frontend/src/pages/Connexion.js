import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEleve } from '../context/EleveContext';

export default function Connexion() {
  const navigate = useNavigate();
  const { connecterEleve, chargement, erreurApi } = useEleve();
  const [form,   setForm]   = useState({ prenom: '', nom: '', classe: '5ème Secondaire' });
  const [erreur, setErreur] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.prenom.trim()) { setErreur('Entre ton prénom.'); return; }
    if (!form.nom.trim())    { setErreur('Entre ton nom.');    return; }
    setErreur('');
    const result = await connecterEleve(form);
    if (result.ok) navigate('/');
  };

  return (
    <div className="connexion-page">
      <div className="connexion-box">
        <div className="connexion-logo">
          <div className="connexion-logo-mark">∑</div>
          <h1>Math Financière</h1>
          <p>Dispositif didactique numérique · Mbanza-Ngungu</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Prénom</label>
            <input className="input-field" placeholder="Ton prénom"
              value={form.prenom} autoFocus
              onChange={e => { setForm({ ...form, prenom: e.target.value }); setErreur(''); }}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Nom de famille</label>
            <input className="input-field" placeholder="Ton nom"
              value={form.nom}
              onChange={e => { setForm({ ...form, nom: e.target.value }); setErreur(''); }}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Classe</label>
            <select className="input-field" value={form.classe}
              onChange={e => setForm({ ...form, classe: e.target.value })}>
              <option>4ème Secondaire</option>
              <option>5ème Secondaire</option>
              <option>6ème Secondaire</option>
            </select>
          </div>

          {(erreur || erreurApi) && (
            <p style={{ color: 'var(--danger)', fontSize: '0.8rem', marginBottom: 10 }}>
              ⚠ {erreur || erreurApi}
            </p>
          )}

          <button type="submit" className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
            disabled={chargement}>
            {chargement ? '⏳ Connexion…' : 'Commencer l\'apprentissage →'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: '0.72rem', color: 'var(--slate-muted)', marginTop: 18 }}>
          Si tu t'es déjà connecté avant, ta progression sera restaurée automatiquement.
        </p>
      </div>
    </div>
  );
}
