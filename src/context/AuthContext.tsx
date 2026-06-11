import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged
} from 'firebase/auth';
import type { User as FirebaseUser } from 'firebase/auth';
import { auth, isSandbox } from '../firebase';

interface AuthUser {
  email: string | null;
  uid?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isSandbox: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!isSandbox && auth) {
      // Firebase Auth state listener
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
        if (firebaseUser) {
          setUser({
            email: firebaseUser.email,
            uid: firebaseUser.uid
          });
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return unsubscribe;
    } else {
      // Mock Sandbox Mode authentication state recovery
      const savedMockUser = localStorage.getItem('heypt_mock_user');
      if (savedMockUser) {
        setUser({ email: savedMockUser });
      } else {
        setUser(null);
      }
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    setLoading(true);
    try {
      if (!isSandbox && auth) {
        // Real Firebase Auth
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        // Mock Auth Sandbox Credentials check
        if (email.trim().toLowerCase() === 'admin@heypt.com' && password === 'admin123') {
          setUser({ email: 'admin@heypt.com' });
          localStorage.setItem('heypt_mock_user', 'admin@heypt.com');
        } else {
          throw new Error('Invalid username or password. In Sandbox Mode, use admin@heypt.com and admin123.');
        }
      }
    } catch (error: any) {
      setUser(null);
      // Map Firebase errors to user friendly messages
      let message = error.message;
      if (error.code === 'auth/invalid-credential') {
        message = 'Invalid email address or password.';
      } else if (error.code === 'auth/user-not-found') {
        message = 'No account found with this email.';
      } else if (error.code === 'auth/wrong-password') {
        message = 'Incorrect password.';
      } else if (error.code === 'auth/invalid-email') {
        message = 'Please enter a valid email address.';
      }
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    setLoading(true);
    try {
      if (!isSandbox && auth) {
        await signOut(auth);
      } else {
        localStorage.removeItem('heypt_mock_user');
        setUser(null);
      }
    } catch (error: any) {
      console.error('Logout failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, isSandbox, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
