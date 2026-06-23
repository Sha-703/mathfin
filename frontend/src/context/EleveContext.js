import React, { createContext, useContext, useState, useCallback } from 'react';

const EleveContext = createContext();

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const PROG_INIT = {
  lecon:      { complete: false, score: 0 },
  simulation: { complete: false, nbSimulations: 0 },
  quiz:       { complete: false, score: 0, tentatives: 0 },
};

// ── Helpers ──────────────────────────────────────────────────────────────────

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`API ${path} → ${res.status}`);
  return res.json();
}

function scoreGlobalFrom(prog) {
  return Math.round((
    (prog.lecon.complete ? 100 : 0) +
    Math.min((prog.simulation.nbSimulations || 0) * 34, 100) +
    (prog.quiz.score || 0)
  ) / 3);
}

function verrouxFrom(prog) {
  return {
    lecon:      false,
    simulation: !prog.lecon.complete,
    quiz:       !prog.lecon.complete || (prog.simulation.nbSimulations || 0) < 3,
    dashboard:  false,
  };
}

// ── Provider ──────────────────────────────────────────────────────────────────

export function EleveProvider({ children }) {
  // On charge depuis localStorage pour éviter un flash à l'écran au démarrage
  const [eleve, setEleve] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mf_eleve')); } catch { return null; }
  });

  const [progression, setProgression] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mf_progression')) || PROG_INIT; }
    catch { return PROG_INIT; }
  });

  const [chargement, setChargement] = useState(false);
  const [erreurApi,  setErreurApi]  = useState(null);

  // ── Connexion : appelle POST /api/connexion/ ────────────────────────────────
  const connecterEleve = useCallback(async ({ prenom, nom, classe }) => {
    setChargement(true);
    setErreurApi(null);
    try {
      const data = await apiFetch('/connexion/', {
        method: 'POST',
        body: JSON.stringify({ prenom, nom, classe }),
      });

      const eleveData = { id: data.id, prenom: data.prenom, nom: data.nom, classe: data.classe };
      const prog      = data.progression || PROG_INIT;

      setEleve(eleveData);
      setProgression(prog);

      // Cache local pour éviter le flash au prochain rechargement
      localStorage.setItem('mf_eleve',      JSON.stringify(eleveData));
      localStorage.setItem('mf_progression', JSON.stringify(prog));

      return { ok: true, nouveau: data.nouveau };
    } catch (err) {
      // Si l'API est hors ligne → mode dégradé localStorage uniquement
      console.warn('API indisponible, mode local activé :', err.message);
      const eleveLocal = { id: Date.now(), prenom, nom, classe };
      setEleve(eleveLocal);
      setProgression(PROG_INIT);
      localStorage.setItem('mf_eleve',      JSON.stringify(eleveLocal));
      localStorage.setItem('mf_progression', JSON.stringify(PROG_INIT));
      setErreurApi('Serveur indisponible — progression sauvegardée localement.');
      return { ok: true, nouveau: true };
    } finally {
      setChargement(false);
    }
  }, []);

  // ── Mise à jour progression : appelle POST /api/progression/<id>/sauver/ ───
  const mettreAJourProgression = useCallback(async (module, data) => {
    const newProg = {
      ...progression,
      [module]: { ...progression[module], ...data },
    };
    // Mise à jour locale immédiate (UX fluide)
    setProgression(newProg);
    localStorage.setItem('mf_progression', JSON.stringify(newProg));

    // Calcul du score à envoyer selon le module
    let scoreApi = 0;
    if (module === 'lecon')      scoreApi = data.complete ? 100 : 0;
    if (module === 'simulation') scoreApi = data.nbSimulations || 0; // on encode nbSim dans score
    if (module === 'quiz')       scoreApi = data.score || 0;

    if (eleve?.id) {
      try {
        await apiFetch(`/progression/${eleve.id}/sauver/`, {
          method: 'POST',
          body: JSON.stringify({ module, score: scoreApi, temps_passe: 0 }),
        });
      } catch (err) {
        // Échec silencieux — la progression locale reste valide
        console.warn('Impossible de sauvegarder en base :', err.message);
      }
    }
  }, [eleve, progression]);

  // ── Rechargement depuis l'API (ex: changement d'appareil) ──────────────────
  const rechargerProgression = useCallback(async () => {
    if (!eleve?.id) return;
    try {
      const data = await apiFetch(`/progression/${eleve.id}/`);
      const prog = data.progression || PROG_INIT;
      setProgression(prog);
      localStorage.setItem('mf_progression', JSON.stringify(prog));
    } catch (err) {
      console.warn('Rechargement échoué, on garde le cache local :', err.message);
    }
  }, [eleve]);

  // ── Déconnexion ──────────────────────────────────────────────────────────────
  const deconnecter = useCallback(() => {
    setEleve(null);
    setProgression(PROG_INIT);
    setErreurApi(null);
    localStorage.removeItem('mf_eleve');
    localStorage.removeItem('mf_progression');
  }, []);

  const scoreGlobal = scoreGlobalFrom(progression);
  const verrous     = verrouxFrom(progression);

  return (
    <EleveContext.Provider value={{
      eleve, progression, scoreGlobal, verrous,
      chargement, erreurApi,
      connecterEleve, mettreAJourProgression,
      rechargerProgression, deconnecter,
    }}>
      {children}
    </EleveContext.Provider>
  );
}

export const useEleve = () => useContext(EleveContext);
