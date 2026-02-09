
import React, { useState } from 'react';
import { User } from '../types';
import { mockApi } from '../services/mockApi';
import { Loader2, CheckCircle, XCircle, Landmark } from 'lucide-react';

interface LoansProps {
  user: User;
  onLoanDisbursed: (user: User) => void;
}

type Status = 'idle' | 'loading' | 'success' | 'error';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(amount);
};

const Loans: React.FC<LoansProps> = ({ user, onLoanDisbursed }) => {
  const maxLoanAmount = user.balance * 2;
  const [loanAmount, setLoanAmount] = useState(Math.min(maxLoanAmount, 50000).toString());
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  
  const handleRequestLoan = async () => {
    setStatus('loading');
    setMessage('');
    const amount = parseFloat(loanAmount);
    if(isNaN(amount) || amount <= 0 || amount > maxLoanAmount) {
        setStatus('error');
        setMessage('Invalid loan amount requested.');
        return;
    }

    try {
        const result = await mockApi.requestLoan(amount);
        onLoanDisbursed(result.user);
        setStatus('success');
        setMessage(`Loan of ${formatCurrency(amount)} has been deposited to your account.`);
    } catch (error) {
        setStatus('error');
        setMessage(error instanceof Error ? error.message : 'Could not process loan request.');
    }
  };


  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Loan Center</h1>
        <p className="text-gray-400">Access funds instantly when you need them.</p>
      </div>

      <div className="bg-gray-800 border border-gold-900 rounded-lg p-6 shadow-lg shadow-gold-900/10 text-center space-y-4">
        <Landmark className="h-12 w-12 text-gold-400 mx-auto" />
        <p className="text-gray-400">Based on your account history, you are pre-approved for a loan up to:</p>
        <p className="text-4xl font-bold text-gold-400 tracking-tight">{formatCurrency(maxLoanAmount)}</p>
      </div>
      
      <div className="bg-gray-800 rounded-lg p-6 space-y-6">
          <h2 className="text-xl font-semibold text-white">Request a Loan</h2>
          <div>
            <label htmlFor="loanAmount" className="text-sm font-medium text-gray-300">Amount to request</label>
            <div className="relative mt-1">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">$</span>
                <input
                    id="loanAmount"
                    type="number"
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(e.target.value)}
                    max={maxLoanAmount}
                    className="w-full pl-7 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gold-500"
                />
            </div>
          </div>
          <button
            onClick={handleRequestLoan}
            disabled={status === 'loading'}
            className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-gray-900 bg-gold-400 hover:bg-gold-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-gold-500 disabled:bg-gold-800 disabled:cursor-not-allowed transition-colors"
          >
             {status === 'loading' ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Processing...
              </>
            ) : (
              'Get Instant Loan'
            )}
          </button>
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

export default Loans;
