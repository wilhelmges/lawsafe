import { useState } from 'react';
import { WalletProvider } from './contexts/WalletContext';
import { DataProvider } from './contexts/DataContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ClientDashboard } from './components/ClientDashboard';
import { LawyerDashboard } from './components/LawyerDashboard';
import { useWallet } from './contexts/WalletContext';

function AppContent() {
  const { connected } = useWallet();
  const [userType, setUserType] = useState<'client' | 'lawyer'>('client');

  if (!connected) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4">Welcome to LegalAssist</h2>
          <p className="text-muted-foreground mb-8">
            Privacy-preserving legal assistance platform on Solana
          </p>
          <p className="text-sm text-muted-foreground">
            Please connect your wallet to continue
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1">
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setUserType('client')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              userType === 'client'
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            }`}
          >
            Client View
          </button>
          <button
            onClick={() => setUserType('lawyer')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              userType === 'lawyer'
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            }`}
          >
            Lawyer View
          </button>
        </div>

        {userType === 'client' ? <ClientDashboard /> : <LawyerDashboard />}
      </div>
    </div>
  );
}

function App() {
  return (
    <WalletProvider>
      <DataProvider>
        <div className="min-h-screen flex flex-col bg-background">
          <Header />
          <AppContent />
          <Footer />
        </div>
      </DataProvider>
    </WalletProvider>
  );
}

export default App;
