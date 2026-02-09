
import React, { useState } from 'react';
import { User } from '../types';
import { mockApi } from '../services/mockApi';
import { CreditCard, Loader2, Award } from 'lucide-react';

interface OnboardingProps {
  onLogin: (user: User) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onLogin }) => {
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) {
        setError('Please enter your full name.');
        return;
    }
    if (!/^\d{10}$/.test(phone)) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    setError('');
    setIsLoading(true);

    setTimeout(() => {
        const newUser = mockApi.registerUser(phone, name);
        onLogin(newUser);
        setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center mb-4">
                <CreditCard className="h-10 w-10 text-gold-400" />
                <h1 className="text-4xl font-bold text-white ml-3">GoldPayments</h1>
            </div>
          <p className="text-gray-400">Your Premium Digital Banking Experience</p>
        </div>
        
        <div className="bg-gray-800 p-8 rounded-lg shadow-2xl shadow-gold-900/20 border border-gold-900">
          <form onSubmit={handleSubmit} className="space-y-6">
            <h2 className="text-2xl font-semibold text-center text-white">Open Your Account</h2>
            
            <div>
              <label htmlFor="name" className="text-sm font-medium text-gray-300">Full Name</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Juan Perez"
                className="mt-1 w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
              />
            </div>

            <div>
              <label htmlFor="phone" className="text-sm font-medium text-gray-300">Phone Number</label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                maxLength={10}
                placeholder="10-digit number"
                className="mt-1 w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
              />
            </div>
            
            {error && <p className="text-red-400 text-sm text-center">{error}</p>}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-gray-900 bg-gold-400 hover:bg-gold-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-gold-500 disabled:bg-gold-700 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Securing Account...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>
          
           <div className="mt-6 text-center text-gray-400 text-sm flex items-center justify-center gap-2">
            <Award className="h-5 w-5 text-gold-500" />
            <span>Includes a <span className="font-bold text-white">$100,000,000 MXN</span> welcome bonus!</span>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Onboarding;
