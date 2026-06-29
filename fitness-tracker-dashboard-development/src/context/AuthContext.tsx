import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface UserProfile {
  age?: number;
  height?: number;
  weight?: number;
  gender?: 'male' | 'female' | 'other';
}

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  joinDate: string;
  provider?: 'email' | 'google' | 'apple';
  profile?: UserProfile;
  onboardingComplete?: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string, provider?: 'email' | 'google' | 'apple') => Promise<boolean>;
  logout: () => void;
  updateProfile: (profile: UserProfile) => void;
  completeOnboarding: (profile: UserProfile) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS_KEY = 'pulsecore_users';
const CURRENT_USER_KEY = 'pulsecore_current_user';

const clearFitnessData = () => {
  localStorage.removeItem('pulsecore_steps');
  localStorage.removeItem('pulsecore_today');
  localStorage.removeItem('pulsecore_workouts');
};

interface StoredUser extends User {
  password: string;
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem(CURRENT_USER_KEY);
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const getUsers = (): StoredUser[] => {
    const users = localStorage.getItem(USERS_KEY);
    return users ? JSON.parse(users) : [];
  };

  const saveUsers = (users: StoredUser[]) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    const users = getUsers();
    const foundUser = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (foundUser) {
      const { password: _, ...userWithoutPassword } = foundUser;
      setUser(userWithoutPassword);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userWithoutPassword));
      return true;
    }
    return false;
  };

  const signup = async (
    name: string, 
    email: string, 
    password: string, 
    provider: 'email' | 'google' | 'apple' = 'email'
  ): Promise<boolean> => {
    const users = getUsers();
    if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return false;
    }
    const newUser: StoredUser = {
      id: Date.now().toString(),
      name,
      email,
      password,
      avatar: name.charAt(0).toUpperCase(),
      joinDate: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      provider,
      onboardingComplete: false,
    };
    users.push(newUser);
    saveUsers(users);
    const { password: _, ...userWithoutPassword } = newUser;
    setUser(userWithoutPassword);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userWithoutPassword));
    clearFitnessData();
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(CURRENT_USER_KEY);
  };

  const updateProfile = (profile: UserProfile) => {
    if (user) {
      const updatedUser = { ...user, profile };
      setUser(updatedUser);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));
      const users = getUsers();
      const index = users.findIndex(u => u.id === user.id);
      if (index !== -1) {
        users[index] = { ...users[index], profile };
        saveUsers(users);
      }
    }
  };

  const completeOnboarding = (profile: UserProfile) => {
    if (user) {
      const updatedUser = { 
        ...user, 
        profile,
        onboardingComplete: true 
      };
      setUser(updatedUser);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));
      const users = getUsers();
      const index = users.findIndex(u => u.id === user.id);
      if (index !== -1) {
        users[index] = { ...users[index], profile, onboardingComplete: true };
        saveUsers(users);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        signup,
        logout,
        updateProfile,
        completeOnboarding,
      }}
    >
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
