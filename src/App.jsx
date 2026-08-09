import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import DoctorsPage from './pages/DoctorsPage';
import BloodBankPage from './pages/BloodBankPage';
import ForecastingPage from './pages/ForecastingPage';
import LoginPage from './pages/LoginPage';
import DoctorLoginPage from './pages/DoctorLoginPage';
import BloodBankLoginPage from './pages/BloodBankLoginPage';
import DoctorDashboard from './pages/DoctorDashboard';
import BloodBankDashboard from './pages/BloodBankDashboard';
import PatientAppointmentsPage from './pages/PatientAppointmentsPage';

// Simple Protected Route Component
const ProtectedDoctorRoute = ({ children }) => {
  const isDoctorLoggedIn = localStorage.getItem('isDoctorLoggedIn') === 'true';

  if (!isDoctorLoggedIn) {
    return <Navigate to="/doctor-login" replace />;
  }

  return children;
};

const ProtectedBloodBankRoute = ({ children }) => {
  const isBloodBankLoggedIn = localStorage.getItem('isBloodBankLoggedIn') === 'true';

  if (!isBloodBankLoggedIn) {
    return <Navigate to="/blood-bank-login" replace />;
  }

  return children;
};

import Chatbot from './components/Chatbot';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-dark text-white">
        <Navbar />
        <Chatbot />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/doctor-login" element={<DoctorLoginPage />} />
          <Route path="/blood-bank-login" element={<BloodBankLoginPage />} />
          <Route path="/doctors" element={<DoctorsPage />} />
          <Route path="/blood-bank" element={<BloodBankPage />} />
          <Route path="/forecasting" element={<ForecastingPage />} />

          <Route
            path="/doctor-dashboard"
            element={
              <ProtectedDoctorRoute>
                <DoctorDashboard />
              </ProtectedDoctorRoute>
            }
          />

          <Route
            path="/blood-bank-dashboard"
            element={
              <ProtectedBloodBankRoute>
                <BloodBankDashboard />
              </ProtectedBloodBankRoute>
            }
          />
          <Route path="/my-appointments" element={<PatientAppointmentsPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
