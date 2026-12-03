import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Accueil from './pages/Accueil';
import Plan from './pages/Plan';
import Salle from './pages/Salle';
import Fiche from './pages/Fiche';
import NotFound from './pages/NotFound';

function Bientot({ titre }) {
  return (
    <section>
      <h1>{titre}</h1>
      <p>Page en cours de construction par Bryan.</p>
    </section>
  );
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/plan" element={<Plan />} />
        <Route path="/salles/:id" element={<Salle />} />
        <Route path="/oeuvres/:id" element={<Fiche />} />
        <Route path="/frise" element={<Bientot titre="Frise chronologique (Bryan)" />} />
        <Route path="/visite" element={<Bientot titre="Visite guidée (Bryan)" />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}