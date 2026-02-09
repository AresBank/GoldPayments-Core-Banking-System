
import React, { useState } from 'react';
import { User, Limits } from '../types';
import { mockApi } from '../services/mockApi';
import { LogOut, Save, Loader2 } from 'lucide-react';

interface SettingsProps {
  user: User;
  onLimitsUpdate: (user: User) => void;
  onLogout: () => void;
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
    }).format(amount);
};

const Settings: React.FC<SettingsProps> = ({ user, onLimitsUpdate, onLogout }) => {
  const [limits, setLimits] = useState<Limits>(user.limits);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleLimitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLimits(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
  };

  const handleSaveLimits = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');
    try {
        const updatedUser = await mockApi.updateLimits(limits);
        onLimitsUpdate(updatedUser);
        setMessage('Limits updated successfully!');
    } catch(error) {
        setMessage(error instanceof Error ? error.message : 'Failed to update limits.');
    } finally {
        setIsLoading(false);
        setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="text-gray-400">Manage your profile and security.</p>
      </div>

      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">User Profile</h2>
        <div className="space-y-3">
            <div className="flex justify-between">
                <span className="text-gray-400">Name</span>
                <span className="text-white">{user.name}</span>
            </div>
            <div className="flex justify-between">
                <span className="text-gray-400">Phone</span>
                <span className="text-white">{user.phone}</span>
            </div>
            <div className="flex justify-between">
                <span className="text-gray-400">Account Open Date</span>
                <span className="text-white">{new Date(user.createdAt).toLocaleDateString()}</span>
            </div>
        </div>
      </div>
      
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Transfer Limits</h2>
        <form onSubmit={handleSaveLimits} className="space-y-4">
            <div>
              <label htmlFor="perTransaction" className="text-sm font-medium text-gray-300">Per Transaction Limit</label>
              <div className="relative mt-1">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">$</span>
                <input
                    id="perTransaction"
                    name="perTransaction"
                    type="number"
                    value={limits.perTransaction}
                    onChange={handleLimitChange}
                    className="w-full pl-7 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-500"
                />
              </div>
            </div>
             <div>
              <label htmlFor="daily" className="text-sm font-medium text-gray-300">Daily Limit</label>
              <div className="relative mt-1">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">$</span>
                <input
                    id="daily"
                    name="daily"
                    type="number"
                    value={limits.daily}
                    onChange={handleLimitChange}
                    className="w-full pl-7 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-500"
                />
              </div>
            </div>
            <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center py-2 px-4 border border-gold-700 text-gold-400 rounded-md hover:bg-gold-900/50 disabled:opacity-50 transition-colors"
            >
                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5 mr-2" />}
                <span>Save Limits</span>
            </button>
            {message && <p className="text-center text-sm text-green-400 pt-2">{message}</p>}
        </form>
      </div>

      <div>
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 border border-red-800 text-red-400 rounded-md hover:bg-red-900/50 transition-colors"
        >
          <LogOut className="h-5 w-5" />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  );
};

export default Settings;
