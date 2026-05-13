'use client';

import { usePrivy } from '@privy-io/react-auth';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function PortfolioPage() {
  const { user, authenticated, login } = usePrivy();
  const [trades, setTrades] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.wallet) return;

    const fetchTrades = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('trades')
        .select('*')
        .eq('user_address', user.wallet.address);

      if (error) {
        console.error('Error fetching trades:', error);
      } else {
        setTrades(data);
      }
      setLoading(false);
    };

    fetchTrades();
  }, [user]);

  if (!authenticated) {
    return (
        <div className="p-20 text-center">
            <h2 className="text-2xl font-bold mb-4">Please log in to see your trades.</h2>
            <button onClick={login} className="bg-orange-500 px-6 py-2 rounded-full font-bold">Login</button>
        </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-4">My Portfolio</h1>

      {user?.wallet?.address && (
        <div className="mb-8 p-4 bg-zinc-900 rounded-xl">
          <h2 className="text-xl font-bold">Wallet Address</h2>
          <p className="text-zinc-400 font-mono">{user.wallet.address}</p>
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold mb-4">My Trades</h2>
        {loading ? (
          <p className="text-zinc-500">Loading trades...</p>
        ) : trades.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {trades.map((trade) => (
              <div key={trade.id} className="bg-zinc-900 p-4 rounded-xl">
                <p>Token ID: {trade.token_id}</p>
                <p>Amount: {trade.amount_crypto}</p>
                <p>Price: {trade.price_at_trade_inr}</p>
                <p>Date: {new Date(trade.created_at).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-zinc-500">You have no trades yet.</p>
        )}
      </div>
    </div>
  );
}
