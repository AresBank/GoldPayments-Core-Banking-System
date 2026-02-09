
import { User, Transaction, TransactionType, VirtualCard, Limits } from '../types';
import { WELCOME_BONUS, BANK_CODES } from '../constants';

const USER_KEY = 'goldpayments_user';
const TRANSACTIONS_KEY = 'goldpayments_transactions';
const CARDS_KEY = 'goldpayments_cards';

// CLABE Generation and Validation Logic
const clabeWeights = [3, 7, 1, 3, 7, 1, 3, 7, 1, 3, 7, 1, 3, 7, 1, 3, 7];

const generateClabeControlDigit = (clabeWithoutControlDigit: string): string => {
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    sum += (parseInt(clabeWithoutControlDigit.charAt(i), 10) * clabeWeights[i]) % 10;
  }
  return ((10 - (sum % 10)) % 10).toString();
};

const generateClabe = (): string => {
  const bankCode = '646'; // STP (Sistema de Transferencias y Pagos)
  const branchCode = '001';
  const accountNumber = Math.floor(10000000000 + Math.random() * 90000000000).toString();
  const clabeBase = `${bankCode}${branchCode}${accountNumber}`;
  const controlDigit = generateClabeControlDigit(clabeBase);
  return `${clabeBase}${controlDigit}`;
};

const validateClabe = (clabe: string): boolean => {
  if (!/^\d{18}$/.test(clabe)) return false;
  const clabeBase = clabe.substring(0, 17);
  const controlDigit = clabe.substring(17);
  return generateClabeControlDigit(clabeBase) === controlDigit;
};

const getBankFromClabe = (clabe: string): string | null => {
    if (clabe.length < 3) return null;
    const bankCode = clabe.substring(0, 3);
    return BANK_CODES[bankCode] || 'Unknown Bank';
};


// API Simulation
export const mockApi = {
  registerUser(phone: string, name: string): User {
    const newUser: User = {
      id: crypto.randomUUID(),
      phone,
      name,
      clabe: generateClabe(),
      balance: WELCOME_BONUS,
      createdAt: new Date().toISOString(),
      limits: {
        daily: 50000,
        perTransaction: 25000,
      },
    };

    const welcomeTransaction: Transaction = {
        id: crypto.randomUUID(),
        type: TransactionType.DEPOSIT,
        amount: WELCOME_BONUS,
        date: new Date().toISOString(),
        description: 'Welcome Bonus',
        status: 'COMPLETED',
    };

    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify([welcomeTransaction]));
    localStorage.setItem(CARDS_KEY, JSON.stringify([]));
    return newUser;
  },

  getUser(): User | null {
    const userJson = localStorage.getItem(USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
  },
  
  logout() {
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TRANSACTIONS_KEY);
    localStorage.removeItem(CARDS_KEY);
  },

  getTransactions(): Transaction[] {
    const transactionsJson = localStorage.getItem(TRANSACTIONS_KEY);
    return transactionsJson ? JSON.parse(transactionsJson).sort((a: Transaction, b: Transaction) => new Date(b.date).getTime() - new Date(a.date).getTime()) : [];
  },
  
  updateUser(updatedUser: User): User {
     localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
     return updatedUser;
  },

  makeTransfer(toClabe: string, amount: number, concept: string): Promise<{user: User, newTransaction: Transaction}> {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = this.getUser();
            if (!user) return reject(new Error('User not found'));
            if (!validateClabe(toClabe)) return reject(new Error('Invalid CLABE'));
            if (amount <= 0) return reject(new Error('Amount must be positive'));
            if (user.balance < amount) return reject(new Error('Insufficient funds'));
            if (amount > user.limits.perTransaction) return reject(new Error(`Amount exceeds per-transaction limit of $${user.limits.perTransaction.toLocaleString()}`));

            const today = new Date().toISOString().split('T')[0];
            const todaysTransfers = this.getTransactions().filter(tx => tx.type === TransactionType.TRANSFER_OUT && tx.date.startsWith(today));
            const dailyTotal = todaysTransfers.reduce((sum, tx) => sum + tx.amount, 0);

            if (dailyTotal + amount > user.limits.daily) return reject(new Error(`Transfer would exceed daily limit of $${user.limits.daily.toLocaleString()}`));

            const updatedUser = { ...user, balance: user.balance - amount };
            const newTransaction: Transaction = {
                id: crypto.randomUUID(),
                type: TransactionType.TRANSFER_OUT,
                amount,
                date: new Date().toISOString(),
                description: concept,
                to: `${getBankFromClabe(toClabe)} - ${toClabe.slice(-4)}`,
                status: 'COMPLETED',
            };

            const allTransactions = [newTransaction, ...this.getTransactions()];
            
            this.updateUser(updatedUser);
            localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(allTransactions));
            
            resolve({ user: updatedUser, newTransaction });
        }, 1500); // Simulate network delay
    });
  },

  requestLoan(amount: number): Promise<{user: User, newTransaction: Transaction}> {
     return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = this.getUser();
            if (!user) return reject(new Error('User not found'));

            const maxLoan = user.balance * 2;
            if (amount <= 0 || amount > maxLoan) return reject(new Error('Invalid loan amount'));
            
            const updatedUser = { ...user, balance: user.balance + amount };
            const newTransaction: Transaction = {
                id: crypto.randomUUID(),
                type: TransactionType.LOAN,
                amount,
                date: new Date().toISOString(),
                description: 'Personal Loan',
                status: 'COMPLETED',
            };
            
            const allTransactions = [newTransaction, ...this.getTransactions()];
            
            this.updateUser(updatedUser);
            localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(allTransactions));

            resolve({ user: updatedUser, newTransaction });
        }, 1000);
     });
  },
  
  getVirtualCards(): VirtualCard[] {
    const cardsJson = localStorage.getItem(CARDS_KEY);
    return cardsJson ? JSON.parse(cardsJson) : [];
  },

  createVirtualCard(): Promise<VirtualCard> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const user = this.getUser();
        if (!user) return reject(new Error('User not found'));

        const newCard: VirtualCard = {
          id: crypto.randomUUID(),
          cardNumber: Array.from({ length: 4 }, () => Math.floor(1000 + Math.random() * 9000)).join(' '),
          cardHolder: user.name.toUpperCase(),
          expiryDate: `${(new Date().getMonth() + 1).toString().padStart(2, '0')}/${(new Date().getFullYear() + 5).toString().slice(-2)}`,
          cvv: Math.floor(100 + Math.random() * 900).toString(),
          createdAt: new Date().toISOString(),
        };
        
        const allCards = [newCard, ...this.getVirtualCards()];
        localStorage.setItem(CARDS_KEY, JSON.stringify(allCards));

        resolve(newCard);
      }, 500);
    });
  },
  
  updateLimits(limits: Limits): Promise<User> {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = this.getUser();
            if (!user) return reject(new Error('User not found'));
            
            if (limits.perTransaction <= 0 || limits.daily <= 0) return reject(new Error('Limits must be positive'));
            if (limits.perTransaction > limits.daily) return reject(new Error('Per-transaction limit cannot exceed daily limit'));

            const updatedUser = { ...user, limits };
            this.updateUser(updatedUser);
            resolve(updatedUser);
        }, 500);
    });
  },
  
  validateClabe,
  getBankFromClabe
};
