
import React, { useState, useEffect } from 'react';
import { User, Transaction } from '../types';
import { mockApi } from '../services/mockApi';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';

interface TransfersProps {
  user: User;
  onTransaction: (user: User) => void;
}

type Status = 'idle' | 'loading' | 'success' | 'error';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
    }).format(amount);
};

const Transfers: React.FC<TransfersProps> = ({ user, onTransaction }) => {
  const [toClabe, setToClabe] = useState('');
  const [amount, setAmount] = useState('');
  const [concept, setConcept] = useState('');
  const [bankName, setBankName] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const [isValidClabe, setIsValidClabe] = useState<boolean | null>(null);

  useEffect(() => {
    if (toClabe.length >= 3) {
        setBankName(mockApi.getBankFromClabe(toClabe));
    } else {
        setBankName(null);
    }
    if(toClabe.length === 18){
        setIsValidClabe(mockApi.validateClabe(toClabe));
    } else {
        setIsValidClabe(null);
    }
  }, [toClabe]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setMessage('');

    try {
      const transferAmount = parseFloat(amount);
      const result = await mockApi.makeTransfer(toClabe, transferAmount, concept);
      onTransaction(result.user);
      setStatus('success');
      setMessage(`Transfer of ${formatCurrency(transferAmount)} successful!`);
      setToClabe('');
      setAmount('');
      setConcept('');
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'An unknown error occurred.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Send Money</h1>
        <p className="text-gray-400">Instantly via SPEI</p>
      </div>

      <div className="bg-gray-800 border border-gold-900 rounded-lg p-6 shadow-lg shadow-gold-900/10">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="clabe" className="text-sm font-medium text-gray-300">Recipient CLABE (18 digits)</label>
            <div className="relative">
                <input
                    id="clabe"
                    type="text"
                    value={toClabe}
                    onChange={(e) => setToClabe(e.target.value.replace(/\D/g, ''))}
                    maxLength={18}
                    placeholder="000000000000000000"
                    className={`mt-1 w-full px-4 py-3 bg-gray-700 border rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 ${
                        isValidClabe === true ? 'border-green-500 focus:ring-green-500' :
                        isValidClabe === false ? 'border-red-500 focus:ring-red-500' :
                        'border-gray-600 focus:ring-gold-500'
                    }`}
                />
                {bankName && <span className="absolute right-3 top-1/2 -translate-y-1/2 mt-0.5 text-xs text-gold-400 font-semibold">{bankName}</span>}
            </div>
            {isValidClabe === false && <p className="text-red-400 text-sm mt-1">Invalid CLABE checksum.</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="amount" className="text-sm font-medium text-gray-300">Amount</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">$</span>
                <input
                    id="amount"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="mt-1 w-full pl-7 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-500"
                />
              </div>
            </div>
            <div>
                <label htmlFor="concept" className="text-sm font-medium text-gray-300">Concept</label>
                <input
                    id="concept"
                    type="text"
                    value={concept}
                    onChange={(e) => setConcept(e.target.value)}
                    placeholder="e.g. Payment"
                    className="mt-1 w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-500"
                />
            </div>
          </div>
          
          <p className="text-sm text-gray-400">Available balance: <span className="text-white font-medium">{formatCurrency(user.balance)}</span></p>

          <button
            type="submit"
            disabled={status === 'loading' || !toClabe || !amount || !concept || !isValidClabe}
            className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-gray-900 bg-gold-400 hover:bg-gold-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-gold-500 disabled:bg-gold-800 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {status === 'loading' ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Processing...
              </>
            ) : (
              'Confirm Transfer'
            )}
          </button>
        </form>
      </div>

      {message && status !== 'idle' && (
        <div className={`mt-4 p-4 rounded-md flex items-center gap-3 ${
            status === 'success' ? 'bg-green-900/50 text-green-300' :
            status === 'error' ? 'bg-red-900/50 text-red-300' : ''
        }`}>
            {status === 'success' && <CheckCircle className="h-5 w-5"/>}
            {status === 'error' && <XCircle className="h-5 w-5"/>}
            <span>{message}</span>
        </div>
      )}
    </div>
  );
};

export default Transfers;
