import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import AddVehicle from './pages/AddVehicle';
import EditVehicle from './pages/EditVehicle';
import ServiceLogs from './pages/ServiceLogs';
import Reminders from './pages/Reminders';
import Profile from './pages/Profile';
import { useAppContext } from './context/AppContext';

export default function App() {
  const { isAuthenticated } = useAppContext();
  const [showLogin, setShowLogin] = useState(true);

  if (!isAuthenticated) {
    if (showLogin) {
      return <Login onSwitchToSignup={() => setShowLogin(false)} />;
    } else {
      return <Signup onSwitchToLogin={() => setShowLogin(true)} />;
    }
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/service-logs" element={<ServiceLogs />} />
        <Route path="/reminders" element={<Reminders />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/add-vehicle" element={<AddVehicle />} />
        <Route path="/edit-vehicle/:id" element={<EditVehicle />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
