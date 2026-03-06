import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { SiteProvider } from './context/SiteContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Roster from './pages/Roster';
import PlayerProfile from './pages/PlayerProfile';
import Schedule from './pages/Schedule';
import Contact from './pages/Contact';
import Alumni from './pages/Alumni';

// Admin
import ProtectedRoute from './components/admin/ProtectedRoute';
import AdminLayout from './components/admin/AdminLayout';
import Login from './pages/admin/Login';
import Dashboard from './pages/admin/Dashboard';
import PlayersAdmin from './pages/admin/PlayersAdmin';
import PlayerForm from './pages/admin/PlayerForm';
import CoachesAdmin from './pages/admin/CoachesAdmin';
import CoachForm from './pages/admin/CoachForm';
import ScheduleAdmin from './pages/admin/ScheduleAdmin';
import GameForm from './pages/admin/GameForm';
import SiteSettings from './pages/admin/SiteSettings';
import AlumniAdmin from './pages/admin/AlumniAdmin';
import AlumniForm from './pages/admin/AlumniForm';
import CsvImport from './pages/admin/CsvImport';

export default function App() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <AuthProvider>
      <SiteProvider>
        {isAdmin ? (
          <Routes>
            <Route path="/admin/login" element={<Login />} />
            <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
              <Route index element={<Dashboard />} />
              <Route path="players" element={<PlayersAdmin />} />
              <Route path="players/new" element={<PlayerForm />} />
              <Route path="players/:id/edit" element={<PlayerForm />} />
              <Route path="coaches" element={<CoachesAdmin />} />
              <Route path="coaches/new" element={<CoachForm />} />
              <Route path="coaches/:id/edit" element={<CoachForm />} />
              <Route path="schedule" element={<ScheduleAdmin />} />
              <Route path="schedule/new" element={<GameForm />} />
              <Route path="schedule/:id/edit" element={<GameForm />} />
              <Route path="alumni" element={<AlumniAdmin />} />
              <Route path="alumni/new" element={<AlumniForm />} />
              <Route path="alumni/:id/edit" element={<AlumniForm />} />
              <Route path="import" element={<CsvImport />} />
              <Route path="settings" element={<SiteSettings />} />
            </Route>
          </Routes>
        ) : (
          <Layout>
            <AnimatePresence mode="wait">
              <Routes location={location} key={location.pathname}>
                <Route path="/" element={<Home />} />
                <Route path="/roster" element={<Roster />} />
                <Route path="/player/:id" element={<PlayerProfile />} />
                <Route path="/schedule" element={<Schedule />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/alumni" element={<Alumni />} />
              </Routes>
            </AnimatePresence>
          </Layout>
        )}
      </SiteProvider>
    </AuthProvider>
  );
}
