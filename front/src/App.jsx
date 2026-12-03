import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Accueil from './pages/Accueil';
import NotFound from './pages/NotFound';

function Bientot({ titre }) {
  return (
    <section>
      <h1>{titre}</h1>
      <p>Page en cours de construction.</p>
    </section>
  );
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/plan" element={<Bientot titre="Plan des salles" />} />
        <Route path="/salles/:id" element={<Bientot titre="Salle thématique" />} />
        <Route path="/oeuvres/:id" element={<Bientot titre="Fiche d'une œuvre" />} />
        <Route path="/frise" element={<Bientot titre="Frise chronologique (Bryan)" />} />
        <Route path="/visite" element={<Bientot titre="Visite guidée (Bryan)" />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}