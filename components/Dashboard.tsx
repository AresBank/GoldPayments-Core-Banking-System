
import React, { useState, useEffect } from 'react';
import { User, Transaction, TransactionType } from '../types';
import { mockApi } from '../services/mockApi';
import { Copy, Check, ArrowUpRight, ArrowDownLeft, Landmark } from 'lucide-react';

interface DashboardProps {
  user: User;
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
    }).format(amount);
};

const TransactionIcon: React.FC<{ type: TransactionType }> = ({ type }) => {
    switch (type) {
        case TransactionType.DEPOSIT:
        case TransactionType.TRANSFER_IN:
            return <ArrowDownLeft className="h-5 w-5 text-green-400" />;
        case TransactionType.TRANSFER_OUT:
            return <ArrowUpRight className="h-5 w-5 text-red-400" />;
        case TransactionType.LOAN:
            return <Landmark className="h-5 w-5 text-blue-400" />;
        default:
            return null;
    }
};

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        setTransactions(mockApi.getTransactions());
    }, [user]);

    const handleCopyClabe = () => {
        navigator.clipboard.writeText(user.clabe);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="space-y-8">
            <div>
                <p className="text-gray-400 text-lg">Welcome back,</p>
                <h1 className="text-3xl font-bold text-white">{user.name}</h1>
            </div>

            <div className="bg-gray-800 border border-gold-900 rounded-lg p-6 space-y-4 shadow-lg shadow-gold-900/10">
                <div>
                    <p className="text-sm text-gray-400">Total Balance</p>
                    <p className="text-4xl font-bold text-gold-400 tracking-tight">{formatCurrency(user.balance)}</p>
                </div>
                <div>
                    <p className="text-sm text-gray-400">CLABE Account</p>
                    <div className="flex items-center space-x-4 mt-1">
                        <p className="text-lg font-mono text-white">{user.clabe.replace(/(.{3})/g, '$1 ')}</p>
                        <button onClick={handleCopyClabe} className="text-gray-400 hover:text-white transition-colors">
                            {copied ? <Check className="h-5 w-5 text-green-400" /> : <Copy className="h-5 w-5" />}
                        </button>
                    </div>
                </div>
            </div>

            <div>
                <h2 className="text-xl font-semibold text-white mb-4">Recent Activity</h2>
                <div className="space-y-3">
                    {transactions.length > 0 ? (
                        transactions.slice(0, 5).map(tx => (
                            <div key={tx.id} className="bg-gray-800 rounded-lg p-4 flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                    <div className="bg-gray-700 p-2 rounded-full">
                                        <TransactionIcon type={tx.type} />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-white">{tx.description}</p>
                                        <p className="text-sm text-gray-400">{new Date(tx.date).toLocaleString()}</p>
                                    </div>
                                </div>
                                <p className={`font-bold ${tx.type === TransactionType.TRANSFER_OUT ? 'text-red-400' : 'text-green-400'}`}>
                                    {tx.type === TransactionType.TRANSFER_OUT ? '-' : '+'}
                                    {formatCurrency(tx.amount)}
                                </p>
                            </div>
                        ))
                    ) : (
                        <p className="text-gray-500 text-center py-4">No transactions yet.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
