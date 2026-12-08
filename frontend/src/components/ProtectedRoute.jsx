import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, agentOnly = false, adminOnly = false }) {
  const { token, role } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  if (agentOnly && role !== 'agent') return <Navigate to={role === 'admin' ? '/admin' : '/my-parcels'} replace />;
  if (adminOnly && role !== 'admin') return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  return children;
}
