import { useWallet } from '../contexts/WalletContext';
import { Wallet, LogOut } from 'lucide-react';

export function Header() {
  const { connected, publicKey, connect, disconnect } = useWallet();

  return (
    <header className="border-b border-border bg-card">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Briefcase className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold">LegalAssist</h1>
        </div>

        <div className="flex items-center gap-4">
          {connected ? (
            <>
              <span className="text-sm text-muted-foreground">
                {publicKey?.slice(0, 8)}...{publicKey?.slice(-4)}
              </span>
              <button
                onClick={disconnect}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80"
              >
                <LogOut className="h-4 w-4" />
                Disconnect
              </button>
            </>
          ) : (
            <button
              onClick={connect}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Wallet className="h-4 w-4" />
              Connect Wallet
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function Briefcase({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  );
}
