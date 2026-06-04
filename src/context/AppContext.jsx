import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../firebase';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut 
} from 'firebase/auth';

const AppContext = createContext();

export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  // Simple Theme Management (Light/Dark)
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  // Simple state to track which vehicle is currently selected by the user
  const [activeVehicleId, setActiveVehicleId] = useState(
    localStorage.getItem('activeVehicleId') || ''
  );

  // Listen for Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthenticated(!!currentUser);
      setLoadingAuth(false);
    });
    return unsubscribe;
  }, []);

  // Update HTML class when theme changes for Tailwind Dark Mode
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Save active vehicle ID to localStorage
  useEffect(() => {
    localStorage.setItem('activeVehicleId', activeVehicleId);
  }, [activeVehicleId]);

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const login = async (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const signup = async (email, password, name) => {
    // Basic email/password signup
    // You can optionally update the user profile with the name here using updateProfile
    return createUserWithEmailAndPassword(auth, email, password);
  };

  const logout = async () => {
    return signOut(auth);
  };

  return (
    <AppContext.Provider value={{
      theme,
      toggleTheme,
      isAuthenticated,
      user,
      loadingAuth,
      login,
      signup,
      logout,
      activeVehicleId,
      setActiveVehicleId
    }}>
      {!loadingAuth && children}
    </AppContext.Provider>
  );
};
