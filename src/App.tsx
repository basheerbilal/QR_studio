import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Generator from './pages/Generator';
import Profile from './pages/Profile';
import DynamicQR from './pages/DynamicQR';
import API from './pages/API';
import AboutUs from './pages/AboutUs';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import HelpCenter from './pages/HelpCenter';
import Contact from './pages/Contact';
import Status from './pages/Status';
import Login from './pages/Login';
import History from './pages/History';
import ScanRedirect from './pages/ScanRedirect';
import ErrorBoundary from './components/ErrorBoundary';
import { AuthProvider } from './context/AuthContext';

export default function App() {
  const profileId = (window as any).__PROFILE_ID__;

  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={profileId ? <Profile id={profileId} /> : <Generator />} />
            <Route path="/p/:id" element={<Profile />} />
            <Route path="/s/:id" element={<ScanRedirect />} />
            <Route path="/dynamic-qr" element={<DynamicQR />} />
            <Route path="/api" element={<API />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/help" element={<HelpCenter />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/status" element={<Status />} />
            <Route path="/login" element={<Login />} />
            <Route path="/history" element={<History />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}
