import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(() => JSON.parse(localStorage.getItem('swiftparcel_customer') || 'null'));
  const [token, setToken] = useState(() => localStorage.getItem('swiftparcel_token'));
  const [role, setRole] = useState(() => localStorage.getItem('swiftparcel_role') || '');

  const login = ({ customer: customerData, token: newToken, role: newRole }) => {
    setCustomer(customerData);
    setToken(newToken);
    setRole(newRole);
    localStorage.setItem('swiftparcel_customer', JSON.stringify(customerData));
    localStorage.setItem('swiftparcel_token', newToken);
    localStorage.setItem('swiftparcel_role', newRole);
  };

  const logout = () => {
    setCustomer(null); setToken(null); setRole('');
    localStorage.removeItem('swiftparcel_customer');
    localStorage.removeItem('swiftparcel_token');
    localStorage.removeItem('swiftparcel_role');
  };

  return <AuthContext.Provider value={{ customer, token, role, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
