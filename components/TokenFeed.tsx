import { useEffect, useState } from 'react';
import { useNetwork } from '../context/NetworkContext';
import TradeModal from './TradeModal';

type Token = {
  id: string;
  name: string;
  symbol: string;
  image_url: string;
  contract_address: string;
  origin_platform: string;
  price_usd: string;
};

export default function TokenFeed() {
  const { activeNetwork } = useNetwork();
  const [tokens, setTokens] = useState<Token[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedToken, setSelectedToken] = useState<Token | null>(null);

  useEffect(() => {
    if (!activeNetwork) return;

    const fetchLiveTokens = async () => {
      setLoading(true);
      try {
        const getDexChainStr = (id: any) => {
          const strId = String(id).toLowerCase();
          if (strId === '8453' || strId === 'base') return 'base';
          if (strId === 'solana' || strId === 'sol') return 'solana';
          return 'base';
        };

        const targetChain = getDexChainStr(activeNetwork?.id);
        const query = targetChain === 'solana' ? 'sol' : 'meme';
        
        const response = await fetch(`https://api.dexscreener.com/latest/dex/search?q=${query}`);
        const data = await response.json();

        const fallbacks: Record<string, any[]> = {
            solana: [
                { id: 's1', name: 'Solana', symbol: 'SOL', price_usd: '145.20', origin_platform: 'solana', contract_address: 'So11111111111111111111111111111111111111112', image_url: '' },
                { id: 's2', name: 'Bonk', symbol: 'BONK', price_usd: '0.00002', origin_platform: 'solana', contract_address: 'DezXAZ8z7Pnrn9wvqbotmFrW8R1EDJ65yp62E9S3oLA', image_url: '' }
            ],
            base: [
                { id: 'b1', name: 'Brett', symbol: 'BRETT', price_usd: '0.12', origin_platform: 'base', contract_address: '0x532f27101965dd16442E59d40670FaF5eBB142E4', image_url: '' },
                { id: 'b2', name: 'Degen', symbol: 'DEGEN', price_usd: '0.01', origin_platform: 'base', contract_address: '0x4ed4E862860beD51a9570b96d89Af5E1B0Efefed', image_url: '' }
            ]
        };

        if (!data.pairs || data.pairs.length === 0) {
            setTokens(fallbacks[targetChain] || fallbacks['base']);
        } else {
            const mapped = data.pairs
                .filter((p: any) => p.chainId === targetChain)
                .slice(0, 15)
                .map((pair: any) => ({
                    id: pair.pairAddress,
                    name: pair.baseToken.name,
                    symbol: pair.baseToken.symbol,
                    price_usd: pair.priceUsd || '0.00',
                    origin_platform: pair.chainId,
                    contract_address: pair.baseToken.address, // Ensure this matches TradeModal
                    image_url: `https://dd.dexscreener.com/ds-data/tokens/${pair.chainId}/${pair.baseToken.address}.png`
                }));
            setTokens(mapped.length > 0 ? mapped : (fallbacks[targetChain] || []));
        }

      } catch (error) {
        console.error("DexScreener Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLiveTokens();
    const interval = setInterval(fetchLiveTokens, 15000);
    return () => clearInterval(interval);
  }, [activeNetwork]);

  if (loading && tokens.length === 0) return <div className="p-10 text-zinc-500 font-mono">Loading...</div>;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
        {tokens.map((token) => (
          <div key={token.id} className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl hover:border-orange-500/50 transition-colors group">
            <div className="flex items-center space-x-4 mb-4">
              <img src={token.image_url} alt={token.name} className="w-12 h-12 rounded-xl" />
              <div>
                <h3 className="font-bold text-lg">{token.name}</h3>
                <p className="text-zinc-500 text-xs">${token.symbol}</p>
              </div>
            </div>
            <div className="text-green-400 font-mono text-sm mb-4">${token.price_usd}</div>
            <button onClick={() => setSelectedToken(token)} className="w-full bg-zinc-800 group-hover:bg-orange-500 group-hover:text-black py-2 rounded-xl font-bold text-sm transition-all">
              BUY
            </button>
          </div>
        ))}
      </div>
      {selectedToken && <TradeModal token={selectedToken} onClose={() => setSelectedToken(null)} />}
    </>
  );
}
