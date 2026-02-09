
import React, { useState, useEffect } from 'react';
import { User } from './types';
import { mockApi } from './services/mockApi';
import Onboarding from './components/Onboarding';
import Layout from './components/Layout';
import { Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const existingUser = mockApi.getUser();
    setUser(existingUser);
    setIsLoading(false);
  }, []);

  const handleLogin = (newUser: User) => {
    setUser(newUser);
  };
  
  const handleLogout = () => {
    mockApi.logout();
    setUser(null);
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-12 w-12 text-gold-400 animate-spin" />
            <p className="text-gold-400">Securing Connection...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Onboarding onLogin={handleLogin} />;
  }

  return <Layout user={user} onLogout={handleLogout} setUser={setUser} />;
};

export default App;
