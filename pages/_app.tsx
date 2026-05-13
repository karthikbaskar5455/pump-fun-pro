import '../styles/globals.css';
import type { AppProps } from 'next/app';
import { PrivyProvider } from '@privy-io/react-auth';
import { WagmiProvider } from "@privy-io/wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { toSolanaWalletConnectors } from '@privy-io/react-auth/solana';
import { NetworkProvider } from '../context/NetworkContext';
import { wagmiConfig } from '../lib/wagmi';
import { useMemo } from 'react';

const queryClient = new QueryClient();

export default function App({ Component, pageProps }: AppProps) {
  // Use useMemo to ensure connectors are only created once on the client
  const solanaConnectors = useMemo(() => toSolanaWalletConnectors({
    shouldAutoConnect: true,
  }), []);

  return (
    <PrivyProvider 
      appId="cmp1bhtw300bz0dl7j48zpgmo" 
      config={{
        loginMethods: ['google', 'wallet', 'email'],
        appearance: { 
          theme: 'dark', 
          accentColor: '#f97316',
          showWalletLoginFirst: false,
        },
        embeddedWallets: {
          ethereum: { createOnLogin: 'users-without-wallets' },
          solana: { createOnLogin: 'users-without-wallets' },
        },
        externalWallets: {
          solana: { connectors: solanaConnectors },
        },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <WagmiProvider config={wagmiConfig}>
          <NetworkProvider>
            <div className="min-h-screen bg-[#050505] font-mono text-white selection:bg-orange-500/30">
              <Component {...pageProps} />
            </div>
          </NetworkProvider>
        </WagmiProvider>
      </QueryClientProvider>
    </PrivyProvider>
  );
}