import { createContext, useContext, useState, ReactNode } from 'react';

interface WalletContextType {
  connected: boolean;
  publicKey: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [connected, setConnected] = useState(false);
  const [publicKey, setPublicKey] = useState<string | null>(null);

  const connect = async () => {
    // Simulate wallet connection
    const mockPublicKey = `${Math.random().toString(36).substring(2, 15)}...${Math.random().toString(36).substring(2, 6)}`;
    setPublicKey(mockPublicKey);
    setConnected(true);
  };

  const disconnect = () => {
    setPublicKey(null);
    setConnected(false);
  };

  return (
    <WalletContext.Provider value={{ connected, publicKey, connect, disconnect }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within WalletProvider');
  }
  return context;
}
