import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Accueil from './pages/Accueil';
import Plan from './pages/Plan';
import Salle from './pages/Salle';
import Fiche from './pages/Fiche';
import Frise from './pages/Frise';
import Visite from './pages/Visite';
import Accessibilite from './pages/Accessibilite';
import NotFound from './pages/NotFound';
import './styles/salles.css';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/plan" element={<Plan />} />
        <Route path="/salles/:id" element={<Salle />} />
        <Route path="/oeuvres/:id" element={<Fiche />} />
        <Route path="/frise" element={<Frise />} />
        <Route path="/visite" element={<Visite />} />
        <Route path="/accessibilite" element={<Accessibilite />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
