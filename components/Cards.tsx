
import React, { useState, useEffect } from 'react';
import { User, VirtualCard } from '../types';
import { mockApi } from '../services/mockApi';
import { PlusCircle, Loader2, Eye, EyeOff } from 'lucide-react';

interface CardsProps {
  user: User;
}

const VirtualCardDisplay: React.FC<{ card: VirtualCard }> = ({ card }) => {
    const [showCvv, setShowCvv] = useState(false);
    return (
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 shadow-lg border border-gold-900 w-full max-w-sm aspect-[1.586] flex flex-col justify-between text-white relative overflow-hidden">
             <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-gold-500/10"></div>
             <div className="absolute -bottom-12 -left-8 w-32 h-32 rounded-full bg-gold-500/5"></div>
            <div>
                <div className="flex justify-between items-center">
                    <span className="text-xl font-bold">GoldPayments</span>
                    <svg width="60" height="36" viewBox="0 0 74 46" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-8">
                        <circle cx="23" cy="23" r="23" fill="#EB001B"/>
                        <circle cx="51" cy="23" r="23" fill="#F79E1B" fillOpacity="0.8"/>
                    </svg>
                </div>
            </div>
            <div className="text-center font-mono text-2xl tracking-widest">
                {card.cardNumber}
            </div>
            <div className="flex justify-between items-end">
                <div>
                    <p className="text-xs text-gray-400">Card Holder</p>
                    <p className="font-medium">{card.cardHolder}</p>
                </div>
                <div>
                    <p className="text-xs text-gray-400">Expires</p>
                    <p className="font-medium">{card.expiryDate}</p>
                </div>
                <div>
                    <p className="text-xs text-gray-400">CVV</p>
                    <div className="flex items-center gap-2">
                        <p className="font-medium w-8">{showCvv ? card.cvv : '***'}</p>
                        <button onClick={() => setShowCvv(!showCvv)}>
                            {showCvv ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const Cards: React.FC<CardsProps> = ({ user }) => {
  const [cards, setCards] = useState<VirtualCard[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setCards(mockApi.getVirtualCards());
  }, []);

  const handleCreateCard = async () => {
    setIsLoading(true);
    const newCard = await mockApi.createVirtualCard();
    setCards(prev => [newCard, ...prev]);
    setIsLoading(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Virtual Cards</h1>
          <p className="text-gray-400">For secure online spending.</p>
        </div>
        <button
          onClick={handleCreateCard}
          disabled={isLoading}
          className="flex items-center gap-2 py-2 px-4 border border-gold-700 text-gold-400 rounded-md hover:bg-gold-900/50 disabled:opacity-50 transition-colors"
        >
          {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <PlusCircle className="h-5 w-5" />}
          <span>New Card</span>
        </button>
      </div>

      <div className="space-y-6 flex flex-col items-center">
        {cards.length > 0 ? (
          cards.map(card => <VirtualCardDisplay key={card.id} card={card} />)
        ) : (
          <div className="text-center py-10">
            <p className="text-gray-500">You don't have any virtual cards yet.</p>
            <p className="text-gray-500">Click 'New Card' to generate one.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cards;
