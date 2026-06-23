import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { EleveProvider, useEleve } from './context/EleveContext';
import Sidebar from './components/Sidebar';
import Connexion from './pages/Connexion';
import Accueil from './pages/Accueil';
import Lecon from './pages/Lecon';
import Simulation from './pages/Simulation';
import Quiz from './pages/Quiz';
import TableauDeBord from './pages/TableauDeBord';

function RequiertConnexion({ children }) {
  const { eleve } = useEleve();
  return eleve ? children : <Navigate to="/connexion" replace />;
}

function Layout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <EleveProvider>
      <BrowserRouter>
        <Routes>
          {/* Page de connexion sans sidebar */}
          <Route path="/connexion" element={<Connexion />} />

          {/* Pages protégées avec sidebar */}
          <Route path="/" element={
            <RequiertConnexion><Layout><Accueil /></Layout></RequiertConnexion>
          } />
          <Route path="/lecon" element={
            <RequiertConnexion><Layout><Lecon /></Layout></RequiertConnexion>
          } />
          <Route path="/simulation" element={
            <RequiertConnexion><Layout><Simulation /></Layout></RequiertConnexion>
          } />
          <Route path="/quiz" element={
            <RequiertConnexion><Layout><Quiz /></Layout></RequiertConnexion>
          } />
          <Route path="/tableau-de-bord" element={
            <RequiertConnexion><Layout><TableauDeBord /></Layout></RequiertConnexion>
          } />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </EleveProvider>
  );
}
