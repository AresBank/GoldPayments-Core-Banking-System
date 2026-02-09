
import React, { useState } from 'react';
import { User } from '../types';
import Dashboard from './Dashboard';
import Transfers from './Transfers';
import Loans from './Loans';
import Cards from './Cards';
import Settings from './Settings';
import { LayoutDashboard, ArrowRightLeft, Landmark, CreditCard, Settings as SettingsIcon } from 'lucide-react';

interface LayoutProps {
  user: User;
  onLogout: () => void;
  setUser: (user: User) => void;
}

type View = 'dashboard' | 'transfers' | 'loans' | 'cards' | 'settings';

const Layout: React.FC<LayoutProps> = ({ user, onLogout, setUser }) => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [userData, setUserData] = useState<User>(user);

  const handleUserUpdate = (updatedUser: User) => {
    setUserData(updatedUser);
    setUser(updatedUser);
  };
  
  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard user={userData} />;
      case 'transfers':
        return <Transfers user={userData} onTransaction={handleUserUpdate} />;
      case 'loans':
        return <Loans user={userData} onLoanDisbursed={handleUserUpdate} />;
      case 'cards':
        return <Cards user={userData} />;
      case 'settings':
        return <Settings user={userData} onLimitsUpdate={handleUserUpdate} onLogout={onLogout} />;
      default:
        return <Dashboard user={userData} />;
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transfers', label: 'Transfer', icon: ArrowRightLeft },
    { id: 'loans', label: 'Loans', icon: Landmark },
    { id: 'cards', label: 'Cards', icon: CreditCard },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      <main className="flex-1 pb-20 overflow-y-auto">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
            {renderView()}
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 bg-gray-900/80 backdrop-blur-sm border-t border-gold-900">
        <nav className="flex justify-around items-center h-16 max-w-2xl mx-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id as View)}
              className={`flex flex-col items-center justify-center w-full transition-colors duration-200 ${
                currentView === item.id ? 'text-gold-400' : 'text-gray-400 hover:text-gold-500'
              }`}
            >
              <item.icon className="h-6 w-6 mb-1" />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
      </footer>
    </div>
  );
};

export default Layout;
