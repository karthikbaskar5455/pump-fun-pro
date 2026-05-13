import { useNetwork } from '../context/NetworkContext';

export default function NetworkSelector() {
  const { activeNetwork, networks, setActiveNetwork } = useNetwork();

  return (
    <div className="flex items-center space-x-2 bg-zinc-900 border border-zinc-800 p-1 rounded-full">
      {networks.map((network) => (
        <button
          key={network.id}
          onClick={() => setActiveNetwork(network)}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
            activeNetwork?.id === network.id
              ? 'bg-orange-500 text-black shadow-lg shadow-orange-500/20'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          {network.name.toUpperCase()}
          {network.is_cheap_option && activeNetwork?.id !== network.id && (
            <span className="ml-1 text-[10px] opacity-50">🚀</span>
          )}
        </button>
      ))}
    </div>
  );
}