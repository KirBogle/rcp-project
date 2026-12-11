import { Routes, Route, Navigate } from 'react-router-dom';
import Employees from './employees/components/Employees';
import LoginView from './login/LoginView';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      
      <Route path="/login" element={<LoginView />} />
      
      <Route path="/employees" element={<Employees />} />
    </Routes>
  );
}