import { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        // Spring Boot usually puts standard payload + custom claims. 
        // We expect custom claim "role" or standard "roles" array.
        // Also ownerCode if it's an owner.
        setUser({
          ...decoded, 
          role: decoded.role || (decoded.roles && decoded.roles[0]) // depends on JWT structure. In backend we set 'role' claim as role enum string
        });
      } catch (err) {
        console.error("Invalid token", err);
        localStorage.removeItem('token');
        setUser(null);
      }
    }
    setLoading(false);
  }, []);

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    const decoded = jwtDecode(token);
    setUser({ ...userData, ...decoded, role: decoded.role });
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
