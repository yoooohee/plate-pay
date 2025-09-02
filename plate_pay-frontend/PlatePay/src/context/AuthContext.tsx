import React, {createContext, useContext, useState, ReactNode} from 'react';

interface AuthContextType {
  isLoggedIn: boolean;
  plateNumber: string | null;
  login: (plateNumber: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({children}) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [plateNumber, setPlateNumber] = useState<string | null>(null);

  const login = (plateNumber: string) => {
    setIsLoggedIn(true);
    setPlateNumber(plateNumber);
  };

  const logout = () => {
    setIsLoggedIn(false);
    setPlateNumber(null);
  };

  return (
    <AuthContext.Provider value={{isLoggedIn, plateNumber, login, logout}}>
      {children}
    </AuthContext.Provider>
  );
};